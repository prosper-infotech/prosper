// End-to-end tests of the shop's server functions, run against the local JSON
// store. No network: Razorpay's API is replaced by a stub.  Run: npm test
import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shop-test-'))
Object.assign(process.env, {
  SHOP_LOCAL_DB_DIR: dir,
  SHOP_DISABLE_RATE_LIMIT: 'true',
  ADMIN_EMAILS: 'owner@example.com',
  SALES_NOTIFY_EMAIL: 'sales@example.com',
  RAZORPAY_KEY_ID: 'rzp_test_key',
  RAZORPAY_KEY_SECRET: 'rzp_test_secret',
  RAZORPAY_WEBHOOK_SECRET: 'whsec_test',
  SITE_URL: 'http://localhost:5173',
})
delete process.env.SUPABASE_URL
delete process.env.RESEND_API_KEY
delete process.env.VERCEL

let rzpCounter = 0
globalThis.fetch = async (url) => {
  if (String(url).startsWith('https://api.razorpay.com/v1/orders')) {
    return new Response(JSON.stringify({ id: `order_TEST${++rzpCounter}` }), { status: 200 })
  }
  throw new Error(`Unexpected network call in tests: ${url}`)
}

const { handle } = await import('../server/router.js')
const { createSessionToken } = await import('../server/lib/auth.js')
const { parseCsv, toCsv } = await import('../shared/csv.js')
const { priceCart, gstIncluded } = await import('../shared/pricing.js')
const { SEED_PRODUCTS } = await import('../shared/catalogue.js')
const SEEDED = SEED_PRODUCTS.length

const staffCookie = `pi_staff=${createSessionToken('owner@example.com', 'staff')}`
const customerCookie = (email = 'asha@example.com') => `pi_session=${createSessionToken(email, 'customer')}`
async function api(method, url, body, headers = {}) {
  // Placing an order needs an account: checkout calls are signed in as the order's email unless a test says otherwise.
  if (url === '/api/checkout' && !('Cookie' in headers) && body && typeof body === 'object') headers = { ...headers, Cookie: customerCookie(body.contact?.email) }
  const res = await handle(
    new Request(`http://localhost${url}`, {
      method,
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    })
  )
  const type = res.headers.get('content-type') || ''
  return { status: res.status, headers: res.headers, data: type.includes('json') ? await res.json() : await res.text() }
}
const admin = (method, url, body) => api(method, url, body, { Cookie: staffCookie })
const outbox = () => (fs.existsSync(path.join(dir, 'outbox')) ? fs.readdirSync(path.join(dir, 'outbox')).filter((f) => f.endsWith('.json')) : [])
const lastMail = (type) => {
  const file = outbox().filter((f) => f.includes(`-${type}.json`)).sort().pop()
  return file ? JSON.parse(fs.readFileSync(path.join(dir, 'outbox', file), 'utf8')) : null
}

const contact = { name: 'Asha Rao', email: 'asha@example.com', phone: '98765 43210', company: 'Rao Traders', gstin: '' }
const shipping = { line1: '12 MG Road', line2: '', city: 'Pune', state: 'Maharashtra', pincode: '411001' }
const order = (items, extra = {}) => ({ items, contact, shipping, billing_same: true, payment_method: 'bank_transfer', accept_terms: true, ...extra })

let products
let labels // priced product
let reader // second priced product
const product = async (slug) => (await api('GET', '/api/shop/catalogue')).data.products.find((p) => p.slug === slug)

before(async () => {
  products = (await api('GET', '/api/shop/catalogue')).data.products
})

test('direct orders: sign-in required, no payment, success message, sales email and order saved', async () => {
  const item = products.find((p) => p.price_paise > 0 && p.stock_qty > 0)
  const guest = await api('POST', '/api/checkout', order([{ id: item.id, qty: 1 }]), { Cookie: '' })
  assert.equal(guest.status, 401)
  assert.equal(guest.data.code, 'sign_in')
  assert.equal((await api('GET', '/api/shop/catalogue')).data.config.direct_orders, true)
  // The email always comes from the account, whatever the form says.
  const res = await api('POST', '/api/checkout', order([{ id: item.id, qty: 2 }], { payment_method: undefined, contact: { ...contact, email: 'someone@else.com' } }), { Cookie: customerCookie('ravi@example.com') })
  assert.equal(res.status, 201)
  assert.equal(res.data.razorpay, null)
  const view = (await api('GET', `/api/orders/${res.data.token}`)).data.order
  assert.equal(view.direct, true)
  assert.equal(view.contact.email, 'ravi@example.com')
  assert.equal(view.payment_instructions, null)
  assert.equal(view.can_pay_online, false)
  assert.match(lastMail('orderReceived').subject, /placed$/)
  assert.match(lastMail('orderReceived').text, /sales team will contact you shortly/i)
  assert.ok(lastMail('salesNewOrder'))
  const { orderLeadDetails } = await import('../server/lib/crm.js')
  const raw = (await admin('GET', '/api/admin/orders')).data.orders.find((o) => o.order_number === res.data.order_number)
  const full = (await admin('GET', `/api/admin/orders/${raw.id}`)).data
  const lead = orderLeadDetails(full.order, full.items, 'https://shop.example')
  assert.match(lead, /x 2 @/)
  assert.match(lead, /Delivery address: .*Pune/)
  assert.match(lead, /Mobile: \+919876543210/)
  // Orders go to the CRM's Orders endpoint with the shared secret, and not to its leads webhook.
  const { forwardOrderLead } = await import('../server/lib/crm.js')
  const realFetch = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url, opts) => {
    calls.push({ url: String(url), headers: opts?.headers || {}, body: opts?.body })
    return new Response('{"ok":true}', { status: 200 })
  }
  Object.assign(process.env, { SHOP_FORWARD_LEADS: 'true', CRM_ORDERS_URL: 'https://crm.example/api/orders/ingest', SHOP_ORDERS_SECRET: 'test-secret', CRM_WEBHOOK_URL: 'https://crm.example/leads' })
  try {
    const sent = await forwardOrderLead(full.order, full.items, 'https://shop.example')
    assert.equal(sent.failed, 0)
  } finally {
    globalThis.fetch = realFetch
    for (const k of ['SHOP_FORWARD_LEADS', 'CRM_ORDERS_URL', 'SHOP_ORDERS_SECRET', 'CRM_WEBHOOK_URL']) delete process.env[k]
  }
  const toOrders = calls.find((c) => c.url === 'https://crm.example/api/orders/ingest')
  assert.ok(toOrders)
  assert.equal(toOrders.headers['x-shop-secret'], 'test-secret')
  const payload = JSON.parse(toOrders.body)
  assert.equal(payload.order_number, res.data.order_number)
  assert.equal(payload.items[0].qty, 2)
  assert.equal(payload.city, 'Pune')
  assert.ok(!calls.some((c) => c.url === 'https://crm.example/leads'))
  // Switch to the payment flow for the tests below.
  const current = (await admin('GET', '/api/admin/settings')).data.settings
  assert.equal((await admin('PUT', '/api/admin/settings', { ...current, direct_orders: false })).status, 200)
})

test('catalogue: every seeded product, none with a price; lists carry no long text', async () => {
  assert.equal(products.length, SEEDED)
  assert.ok(SEEDED > 500)
  // Our own launch products wait for a price; the wider range comes priced.
  assert.ok(products.filter((p) => p.sku.startsWith('PI-TAG-0')).every((p) => p.price_paise === null))
  assert.ok(products.filter((p) => p.price_paise > 0).length > 500)
  assert.ok(products.every((p) => p.long_description === undefined && p.seo_description === undefined))
  assert.equal(new Set(products.map((p) => p.slug)).size, SEEDED)
  const full = await api('GET', '/api/shop/product/handheld-uhf-rfid-reader')
  assert.equal(full.status, 200)
  assert.match(full.data.long_description, /handheld UHF RFID reader/i)
  assert.equal((await api('GET', '/api/shop/product/nope')).status, 404)
})

test('launch catalogue: staff can add what is missing, existing products are untouched', async () => {
  assert.equal((await api('POST', '/api/admin/catalogue/load', {})).status, 401)
  const { db } = await import('../server/lib/db.js')
  const gone = SEED_PRODUCTS.at(-1)
  await db().remove('products', { sku: gone.sku })
  const list = await admin('GET', '/api/admin/products')
  assert.equal(list.data.catalogue_missing.products, 1)
  assert.equal(list.data.catalogue_missing.unpriced, 0)
  const done = await admin('POST', '/api/admin/catalogue/load', {})
  assert.deepEqual(done.data, { categories: 0, products: 1, priced: 0 })
  assert.equal((await admin('GET', '/api/admin/products')).data.catalogue_missing.products, 0)
  assert.equal((await admin('POST', '/api/admin/catalogue/load', {})).data.products, 0)
  // A range product still without a price gets the catalogue price; one you priced is kept.
  const range = SEED_PRODUCTS.filter((p) => p.price_paise > 0)
  await db().update('products', { sku: range[0].sku }, { price_paise: null, stock_qty: 0 })
  await db().update('products', { sku: range[1].sku }, { price_paise: 4200 })
  assert.equal((await admin('GET', '/api/admin/products')).data.catalogue_missing.unpriced, 1)
  assert.equal((await admin('POST', '/api/admin/catalogue/load', {})).data.priced, 1)
  const after = (await admin('GET', '/api/admin/products')).data.products
  assert.equal(after.find((p) => p.sku === range[0].sku).price_paise, range[0].price_paise)
  assert.equal(after.find((p) => p.sku === range[1].sku).price_paise, 4200)
  await db().update('products', { sku: range[1].sku }, { price_paise: range[1].price_paise })
})

test('catalogue photos: copied from the second store into our storage, staff only, photos you added are kept', async () => {
  assert.equal((await api('POST', '/api/admin/catalogue/photos', {})).status, 401)
  const { db } = await import('../server/lib/db.js')
  const { RANGE_PHOTOS } = await import('../shared/range-photos.js')
  const all = (await admin('GET', '/api/admin/products')).data
  const want = all.products.filter((p) => !p.images.length && RANGE_PHOTOS[p.sku])
  assert.equal(all.catalogue_missing.photos, want.length)
  // Leave just three products needing photos, one of them with a photo of its own.
  const keep = want.slice(0, 3)
  for (const p of want.slice(3)) await db().update('products', { id: p.id }, { images: ['/x.jpg'] })
  await db().update('products', { id: keep[2].id }, { images: ['/mine.jpg'] })
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  const realFetch = globalThis.fetch
  const asked = []
  globalThis.fetch = async (url, opts) => {
    if (String(url).startsWith('https://cdn.shopify.com/')) {
      asked.push(String(url))
      return new Response(png, { headers: { 'Content-Type': 'image/png' } })
    }
    return realFetch(url, opts)
  }
  try {
    const res = await admin('POST', '/api/admin/catalogue/photos', { limit: 40 })
    assert.equal(res.status, 200)
    assert.deepEqual([res.data.done, res.data.left], [2, 0])
  } finally {
    globalThis.fetch = realFetch
  }
  assert.ok(asked.every((u) => u.endsWith('?width=1200')))
  const after = (await admin('GET', '/api/admin/products')).data.products
  for (const p of keep.slice(0, 2)) {
    const got = after.find((x) => x.id === p.id).images
    assert.equal(got.length, Math.min(RANGE_PHOTOS[p.sku].length, 6))
    assert.match(got[0], /^\/api\/uploads\//)
  }
  assert.deepEqual(after.find((x) => x.id === keep[2].id).images, ['/mine.jpg'])
  for (const p of want) await db().update('products', { id: p.id }, { images: [] })
  products = (await api('GET', '/api/shop/catalogue')).data.products
})

test('pop-up sign-up: phone or email is enough, emailed to sales as a new subscriber', async () => {
  assert.equal((await api('POST', '/api/shop/enquiry', { kind: 'subscribe' })).status, 400)
  assert.equal((await api('POST', '/api/shop/enquiry', { kind: 'subscribe', phone: '123' })).status, 400)
  const res = await api('POST', '/api/shop/enquiry', { kind: 'subscribe', phone: '+91 98765 43210', page: '/' })
  assert.equal(res.status, 200)
  const mail = lastMail('enquiry')
  assert.match(mail.subject, /^New subscriber: \+91 98765 43210/)
  assert.ok(!mail.replyTo)
  assert.equal((await api('POST', '/api/shop/enquiry', { kind: 'subscribe', email: 'asha@example.com' })).status, 200)
  // Saved for staff: newest first, a repeat updates the same entry, and nobody else can see it.
  assert.equal((await api('GET', '/api/admin/subscribers')).status, 401)
  assert.equal((await api('POST', '/api/shop/enquiry', { kind: 'subscribe', phone: '9876543210', email: 'ravi@example.com' })).status, 200)
  let list = (await admin('GET', '/api/admin/subscribers')).data.subscribers
  assert.deepEqual(list.map((s) => s.email || s.phone), ['ravi@example.com', 'asha@example.com'])
  assert.equal(list[0].phone, '9876543210')
  const csv = (await admin('GET', '/api/admin/subscribers.csv')).data
  assert.match(csv, /^signed_up,mobile,email,page/)
  assert.match(csv, /ravi@example\.com/)
  assert.equal((await admin('POST', '/api/admin/subscribers/remove', { email: 'asha@example.com' })).data.removed, 1)
  list = (await admin('GET', '/api/admin/subscribers')).data.subscribers
  assert.equal(list.length, 1)
})

test('enquiry: emailed to sales, checked, and bots are ignored quietly', async () => {
  const ok = await api('POST', '/api/shop/enquiry', {
    name: 'Ravi Shah',
    email: 'ravi@example.com',
    phone: '98200 00000',
    company: 'Shah Retail',
    items: [{ product: 'Zebra ZD421 Direct Thermal & Thermal Transfer Desktop Printer', qty: 12 }],
    message: 'Delivery to Mumbai and Pune.',
  })
  assert.equal(ok.status, 200)
  const mail = lastMail('enquiry')
  assert.deepEqual(mail.to, ['sales@example.com'])
  assert.match(mail.subject, /Bulk enquiry: Zebra ZD421/)
  assert.match(mail.text, /x 12/)
  assert.equal((await api('POST', '/api/shop/enquiry', { name: 'X', email: 'not-an-email', product: 'A' })).status, 400)
  assert.equal((await api('POST', '/api/shop/enquiry', { name: 'X', email: 'x@example.com' })).status, 400)
  const before = outbox().length
  assert.equal((await api('POST', '/api/shop/enquiry', { name: 'Bot', email: 'bot@example.com', product: 'A', website: 'http://spam' })).status, 200)
  assert.equal(outbox().length, before)
})

test('a payment method is refused until it is set up', async () => {
  const res = await api('POST', '/api/checkout', order([{ id: products[0].id, qty: 2 }]))
  assert.equal(res.status, 400)
  const cfg = (await api('GET', '/api/shop/catalogue')).data.config
  assert.deepEqual([cfg.bank_payment, cfg.upi_payment, cfg.online_payment], [false, false, true])
  const current = (await admin('GET', '/api/admin/settings')).data.settings
  const saved = await admin('PUT', '/api/admin/settings', { ...current, upi_id: 'prosper@hdfc', bank: { account_name: 'Prosper Infotech', account_number: '50200012345678', ifsc: 'HDFC0001234', bank_name: 'HDFC Bank', branch: 'Pune' } })
  assert.equal(saved.status, 200)
})

test('checkout refuses products that have no price', async () => {
  const res = await api('POST', '/api/checkout', order([{ id: products.find((p) => p.price_paise === null).id, qty: 1 }]))
  assert.equal(res.status, 409)
  assert.equal(res.data.code, 'cart_changed')
})

test('admin API needs a staff session', async () => {
  assert.equal((await api('GET', '/api/admin/orders')).status, 401)
  const customerCookie = `pi_staff=${createSessionToken('owner@example.com', 'customer')}`
  assert.equal((await api('GET', '/api/admin/orders', undefined, { Cookie: customerCookie })).status, 401)
  const stranger = `pi_staff=${createSessionToken('stranger@example.com', 'staff')}`
  assert.equal((await api('GET', '/api/admin/orders', undefined, { Cookie: stranger })).status, 403)
  assert.equal((await admin('GET', '/api/admin/orders')).status, 200)
})

test('admin sets price and stock, product becomes orderable', async () => {
  const p = products.find((x) => x.slug === 'uhf-rfid-paper-labels')
  const bad = await admin('PUT', `/api/admin/products/${p.id}`, { price: '-5' })
  assert.equal(bad.status, 422)
  const res = await admin('PUT', `/api/admin/products/${p.id}`, { price: '1180', stock_qty: 10, min_order_qty: 2, hsn_code: '8523' })
  assert.equal(res.status, 200)
  const r = products.find((x) => x.slug === 'handheld-uhf-rfid-reader')
  assert.equal((await admin('PUT', `/api/admin/products/${r.id}`, { price: '59000', stock_qty: 3 })).status, 200)
  labels = await product('uhf-rfid-paper-labels')
  reader = await product('handheld-uhf-rfid-reader')
  assert.equal(labels.price_paise, 118000)
  assert.equal(labels.stock_qty, 10)
})

test('pricing: GST split, shipping rule and free-shipping threshold', () => {
  assert.equal(gstIncluded(118000, 18), 18000)
  const settings = { shipping_flat_paise: 15000, free_shipping_threshold_paise: 500000, shipping_gst_percent: 18 }
  const small = priceCart([{ product: labels, qty: 2 }], settings)
  assert.equal(small.subtotal_paise, 236000)
  assert.equal(small.shipping_paise, 15000)
  assert.equal(small.total_paise, 251000)
  assert.equal(small.gst_paise, 36000 + gstIncluded(15000, 18))
  const big = priceCart([{ product: reader, qty: 1 }], settings)
  assert.equal(big.shipping_paise, 0)
  assert.ok(big.free_shipping)
})

test('checkout enforces minimum quantity and stock', async () => {
  assert.equal((await api('POST', '/api/checkout', order([{ id: labels.id, qty: 1 }]))).status, 409)
  assert.equal((await api('POST', '/api/checkout', order([{ id: labels.id, qty: 11 }]))).status, 409)
  assert.equal((await api('POST', '/api/checkout', order([{ id: labels.id, qty: -3 }]))).status, 400)
})

test('checkout validates the form, terms and the bot trap', async () => {
  const noTerms = await api('POST', '/api/checkout', order([{ id: labels.id, qty: 2 }], { accept_terms: false }))
  assert.equal(noTerms.status, 400)
  const bot = await api('POST', '/api/checkout', order([{ id: labels.id, qty: 2 }], { website: 'http://spam' }))
  assert.equal(bot.status, 400)
  const badForm = await api('POST', '/api/checkout', order([{ id: labels.id, qty: 2 }], { contact: { ...contact, email: 'nope', phone: '123' }, shipping: { ...shipping, pincode: '12' } }))
  assert.equal(badForm.status, 422)
  assert.ok(badForm.data.fields['contact.email'] && badForm.data.fields['contact.phone'] && badForm.data.fields['shipping.pincode'])
})

let manualOrder
test('price tampering: the server charges its own total', async () => {
  const lied = await api('POST', '/api/checkout', order([{ id: labels.id, qty: 2 }], { expected_total_paise: 100 }))
  assert.equal(lied.status, 409)
  assert.equal(lied.data.total_paise, 251000)
  // Extra fields that pretend to set a price are ignored.
  const res = await api('POST', '/api/checkout', order([{ id: labels.id, qty: 2, price_paise: 1, unit_price_paise: 1 }], { total_paise: 1, subtotal_paise: 1 }))
  assert.equal(res.status, 201)
  assert.equal(res.data.total_paise, 251000)
  manualOrder = res.data
  const view = await api('GET', `/api/orders/${manualOrder.token}`)
  assert.equal(view.data.order.status, 'pending_payment')
  assert.equal(view.data.order.total_paise, 251000)
  assert.equal(view.data.order.items[0].unit_price_paise, 118000)
  assert.ok(view.data.order.payment_instructions)
  assert.match(manualOrder.order_number, /^PI-\d{4}-000002$/) // 000001 is the direct order test
  assert.ok(lastMail('orderReceived').to.includes('asha@example.com'))
  assert.ok(lastMail('salesNewOrder').to.includes('sales@example.com'))
})

test('order page: unknown token is 404 and hides internal data', async () => {
  assert.equal((await api('GET', '/api/orders/not-a-real-token-000000000000')).status, 404)
  const view = await api('GET', `/api/orders/${manualOrder.token}`)
  assert.equal(view.data.order.id, undefined)
  assert.equal(view.data.order.customer_id, undefined)
})

test('manual payment: UTR, staff marks paid once, stock and invoice follow', async () => {
  const utr = await api('POST', `/api/orders/${manualOrder.token}/utr`, { utr: 'UTR123456789' })
  assert.equal(utr.status, 200)
  const list = await admin('GET', '/api/admin/orders?status=pending_payment')
  const row = list.data.orders.find((o) => o.order_number === manualOrder.order_number)
  assert.equal(row.utr, 'UTR123456789')
  const paid = await admin('POST', `/api/admin/orders/${row.id}/status`, { status: 'paid' })
  assert.equal(paid.status, 200)
  assert.equal((await product('uhf-rfid-paper-labels')).stock_qty, 8)
  const again = await admin('POST', `/api/admin/orders/${row.id}/status`, { status: 'paid' })
  assert.equal(again.data.status, 'paid')
  assert.equal((await product('uhf-rfid-paper-labels')).stock_qty, 8)
  const view = (await api('GET', `/api/orders/${manualOrder.token}`)).data.order
  assert.match(view.invoice_number, /^PI\/\d\d-\d\d\/00001$/)
  assert.equal(view.payment_instructions, null)
  assert.ok(lastMail('paymentReceived'))
  manualOrder.id = row.id
})

test('staff runs the order from paid to delivered; bad jumps are refused', async () => {
  assert.equal((await admin('POST', `/api/admin/orders/${manualOrder.id}/status`, { status: 'delivered' })).status, 409)
  assert.equal((await admin('POST', `/api/admin/orders/${manualOrder.id}/ship`, { courier: '', awb: '' })).status, 422)
  const ship = await admin('POST', `/api/admin/orders/${manualOrder.id}/ship`, { courier: 'Delhivery', awb: 'AWB123', tracking_url: 'https://track.example/AWB123' })
  assert.equal(ship.status, 200)
  assert.ok(lastMail('shipped').text.includes('AWB123'))
  const done = await admin('POST', `/api/admin/orders/${manualOrder.id}/status`, { status: 'delivered' })
  assert.equal(done.status, 200)
  const view = (await api('GET', `/api/orders/${manualOrder.token}`)).data.order
  assert.equal(view.status, 'delivered')
  assert.ok(view.timeline.every((s) => s.done))
  assert.equal(view.shipment.awb, 'AWB123')
  assert.equal((await admin('POST', `/api/admin/orders/${manualOrder.id}/status`, { status: 'cancelled' })).status, 409)
})

test('refund puts stock back', async () => {
  const res = await admin('POST', `/api/admin/orders/${manualOrder.id}/status`, { status: 'refunded', note: 'Refunded in Razorpay dashboard' })
  assert.equal(res.status, 200)
  assert.equal((await product('uhf-rfid-paper-labels')).stock_qty, 10)
  assert.ok(lastMail('refunded'))
})

/* ------------------------------- Razorpay flow ------------------------------ */

const sign = (raw, secret = 'whsec_test') => createHmac('sha256', secret).update(raw).digest('hex')
const webhook = (event, { id = 'evt_1', secret } = {}) => {
  const raw = JSON.stringify(event)
  return api('POST', '/api/payments/razorpay-webhook', raw, { 'x-razorpay-signature': sign(raw, secret), 'x-razorpay-event-id': id })
}
const paymentEvent = (type, rzpOrderId, amount, paymentId = 'pay_1') => ({
  event: type,
  payload: { payment: { entity: { id: paymentId, order_id: rzpOrderId, amount, currency: 'INR', error_description: 'Card declined' } } },
})

let online
test('online order: created server-side, browser signature alone does not mark it paid', async () => {
  const res = await api('POST', '/api/checkout', order([{ id: reader.id, qty: 1 }], { payment_method: 'razorpay' }))
  assert.equal(res.status, 201)
  online = res.data
  assert.equal(online.razorpay.amount_paise, 5900000)
  assert.equal(online.razorpay.key_id, 'rzp_test_key')
  const badSig = await api('POST', '/api/payments/verify', { token: online.token, razorpay_order_id: online.razorpay.order_id, razorpay_payment_id: 'pay_1', razorpay_signature: 'forged' })
  assert.equal(badSig.status, 400)
  const goodSig = createHmac('sha256', 'rzp_test_secret').update(`${online.razorpay.order_id}|pay_1`).digest('hex')
  const ok = await api('POST', '/api/payments/verify', { token: online.token, razorpay_order_id: online.razorpay.order_id, razorpay_payment_id: 'pay_1', razorpay_signature: goodSig })
  assert.equal(ok.status, 200)
  assert.equal(ok.data.status, 'pending_payment')
})

test('webhook: bad signature is rejected and changes nothing', async () => {
  const res = await webhook(paymentEvent('payment.captured', online.razorpay.order_id, 5900000), { secret: 'wrong' })
  assert.equal(res.status, 400)
  assert.equal((await api('GET', `/api/orders/${online.token}`)).data.order.status, 'pending_payment')
})

test('webhook: failed payment emails a retry link, order stays open', async () => {
  const res = await webhook(paymentEvent('payment.failed', online.razorpay.order_id, 5900000, 'pay_0'), { id: 'evt_failed' })
  assert.equal(res.status, 200)
  assert.equal((await api('GET', `/api/orders/${online.token}`)).data.order.status, 'pending_payment')
  assert.ok(lastMail('paymentFailed'))
})

test('webhook: wrong amount is not accepted as payment', async () => {
  const res = await webhook(paymentEvent('payment.captured', online.razorpay.order_id, 100), { id: 'evt_short' })
  assert.equal(res.status, 200)
  assert.equal((await api('GET', `/api/orders/${online.token}`)).data.order.status, 'pending_payment')
})

test('webhook: captured payment marks the order paid, duplicates do nothing extra', async () => {
  const mailsBefore = outbox().length
  const first = await webhook(paymentEvent('payment.captured', online.razorpay.order_id, 5900000), { id: 'evt_cap' })
  assert.equal(first.status, 200)
  assert.equal((await api('GET', `/api/orders/${online.token}`)).data.order.status, 'paid')
  assert.equal((await product('handheld-uhf-rfid-reader')).stock_qty, 2)
  const mailsAfter = outbox().length
  assert.ok(mailsAfter > mailsBefore)

  const dup = await webhook(paymentEvent('payment.captured', online.razorpay.order_id, 5900000), { id: 'evt_cap' })
  assert.equal(dup.data.duplicate, true)
  // Same payment reported by a second event type (order.paid): still only paid once.
  const second = await webhook({ event: 'order.paid', payload: { payment: { entity: { id: 'pay_1', order_id: online.razorpay.order_id, amount: 5900000, currency: 'INR' } }, order: { entity: { id: online.razorpay.order_id, amount_paid: 5900000 } } } }, { id: 'evt_orderpaid' })
  assert.equal(second.status, 200)
  assert.equal((await product('handheld-uhf-rfid-reader')).stock_qty, 2)
  assert.equal(outbox().length, mailsAfter)
})

test('webhook: out-of-order "failed" after "captured" does not reopen the order', async () => {
  const mails = outbox().length
  const res = await webhook(paymentEvent('payment.failed', online.razorpay.order_id, 5900000, 'pay_0'), { id: 'evt_late_fail' })
  assert.equal(res.status, 200)
  assert.equal((await api('GET', `/api/orders/${online.token}`)).data.order.status, 'paid')
  assert.equal(outbox().length, mails)
})

test('webhook: unknown order is acknowledged and ignored', async () => {
  const res = await webhook(paymentEvent('payment.captured', 'order_UNKNOWN', 5900000), { id: 'evt_unknown' })
  assert.equal(res.status, 200)
  assert.ok(res.data.ignored)
})

test('failed online payment can switch to bank transfer without re-entering details', async () => {
  const res = await api('POST', '/api/checkout', order([{ id: reader.id, qty: 1 }], { payment_method: 'razorpay' }))
  const swap = await api('POST', `/api/orders/${res.data.token}/pay`, { payment_method: 'bank_transfer' })
  assert.equal(swap.status, 200)
  assert.equal(swap.data.order.payment_method, 'bank_transfer')
  assert.ok(swap.data.order.payment_instructions)
  const retry = await api('POST', `/api/orders/${res.data.token}/pay`, { payment_method: 'razorpay' })
  assert.ok(retry.data.razorpay.order_id)
})

/* ---------------------------------- Sign-in --------------------------------- */

test('email code sign-in: wrong code fails, right code works once, guest orders are attached', async () => {
  assert.equal((await api('POST', '/api/auth/request-code', { email: 'asha@example.com' })).status, 200)
  const code = lastMail('signInCode').subject.slice(0, 6)
  assert.equal((await api('POST', '/api/auth/verify-code', { email: 'asha@example.com', code: '000000' === code ? '111111' : '000000' })).status, 400)
  const ok = await api('POST', '/api/auth/verify-code', { email: 'asha@example.com', code })
  assert.equal(ok.status, 200)
  const cookie = ok.headers.getSetCookie()[0].split(';')[0]
  assert.match(ok.headers.getSetCookie()[0], /HttpOnly/)
  assert.equal((await api('POST', '/api/auth/verify-code', { email: 'asha@example.com', code })).status, 400)
  const acct = await api('GET', '/api/account', undefined, { Cookie: cookie })
  assert.equal(acct.data.signed_in, true)
  assert.ok(acct.data.orders.length >= 3)
  assert.ok(lastMail('accountCreated'))
  const addr = await api('POST', '/api/account/addresses', { name: 'Asha Rao', phone: '9876543210', ...shipping, is_default: true }, { Cookie: cookie })
  assert.equal(addr.status, 200)
  assert.equal((await api('GET', '/api/account', undefined, { Cookie: cookie })).data.addresses.length, 1)
  assert.equal((await api('GET', '/api/account')).data.signed_in, false)
})

test('staff code is only sent to staff, with the same public answer', async () => {
  const before = outbox().length
  assert.equal((await api('POST', '/api/auth/request-code', { email: 'stranger@example.com', purpose: 'staff' })).status, 200)
  assert.equal(outbox().length, before)
  assert.equal((await api('POST', '/api/auth/request-code', { email: 'owner@example.com', purpose: 'staff' })).status, 200)
  assert.equal(outbox().length, before + 1)
})

test('cross-site POSTs are refused', async () => {
  const res = await api('POST', '/api/auth/sign-out', { purpose: 'customer' }, { Origin: 'https://evil.example', Host: 'localhost' })
  assert.equal(res.status, 403)
})

/* ------------------------------------ CSV ----------------------------------- */

test('CSV: quotes, commas and new lines survive a round trip', () => {
  const rows = [{ sku: 'A-1', name: 'Tag, "large"', note: 'line one\nline two' }]
  assert.deepEqual(parseCsv(toCsv(['sku', 'name', 'note'], rows)), rows)
})

test('product CSV: export, edit, dry run and import; bad rows block the whole file', async () => {
  const csv = (await admin('GET', '/api/admin/products-export.csv')).data
  const rows = parseCsv(csv)
  assert.equal(rows.length, SEEDED)
  const edited = rows.map((r) => (r.sku === 'PI-TAG-002' ? { ...r, price: '250.50', stock_qty: '40' } : r))
  edited.push({ ...rows[0], sku: 'PI-NEW-001', slug: 'new-test-product', name: 'New Test Product', price: '99', stock_qty: '5' })
  const out = toCsv(Object.keys(rows[0]), edited)
  const dry = await admin('POST', '/api/admin/products/import', { csv: out, dry_run: true })
  assert.deepEqual([dry.data.created, dry.data.updated], [1, SEEDED])
  assert.equal((await product('on-metal-rfid-tags')).price_paise, null)
  assert.equal((await admin('POST', '/api/admin/products/import', { csv: out })).status, 200)
  assert.equal((await product('on-metal-rfid-tags')).price_paise, 25050)
  assert.equal((await product('new-test-product')).stock_qty, 5)
  const broken = toCsv(Object.keys(rows[0]), [{ ...rows[1], gst_percent: '99' }])
  const bad = await admin('POST', '/api/admin/products/import', { csv: broken })
  assert.equal(bad.status, 422)
  assert.equal(bad.data.problems[0].line, 2)
})

test('settings: validation and save; feeds list only orderable products', async () => {
  const current = (await admin('GET', '/api/admin/settings')).data.settings
  const bad = await admin('PUT', '/api/admin/settings', { ...current, upi_id: 'not a upi', shipping_flat_paise: -1 })
  assert.equal(bad.status, 422)
  const ok = await admin('PUT', '/api/admin/settings', { ...current, shipping_flat_paise: 9900, upi_id: 'prosper@hdfc' })
  assert.equal(ok.status, 200)
  assert.equal((await api('GET', '/api/shop/catalogue')).data.config.shipping_flat_paise, 9900)
  const feed = (await api('GET', '/api/feeds/merchant.xml')).data
  assert.ok(feed.includes('PI-TAG-001') && !feed.includes('PI-EDG-001'))
  assert.ok((await api('GET', '/api/sitemap-shop.xml')).data.includes('/p/ai-edge-box'))
  const dash = await admin('GET', '/api/admin/dashboard')
  assert.equal(dash.status, 200)
  assert.ok(dash.data.to_ship >= 1)
})

/* ------------------------------ Activity & customers ------------------------------ */

test('activity: shows sign-ins (with browser), failed sign-ins, accounts, orders, payments, shipping and emails', async () => {
  // a failed customer sign-in for a new email
  await api('POST', '/api/auth/request-code', { email: 'ravi@example.com' })
  await api('POST', '/api/auth/verify-code', { email: 'ravi@example.com', code: '999999' === lastMail('signInCode').subject.slice(0, 6) ? '888888' : '999999' })
  // a successful one from an Android phone
  await api('POST', '/api/auth/request-code', { email: 'ravi@example.com' })
  const code = lastMail('signInCode').subject.slice(0, 6)
  const ok = await api('POST', '/api/auth/verify-code', { email: 'ravi@example.com', code }, { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36' })
  assert.equal(ok.status, 200)

  const all = (await admin('GET', '/api/admin/activity?days=7')).data
  const kinds = new Set(all.items.map((i) => i.kind))
  for (const k of ['signin', 'signin_failed', 'account', 'order', 'payment', 'shipping', 'email']) assert.ok(kinds.has(k), `missing ${k}`)
  const signin = all.items.find((i) => i.kind === 'signin' && i.who === 'ravi@example.com')
  assert.equal(signin.detail, 'From Chrome on Android')
  assert.ok(all.items.every((a, i, arr) => i === 0 || arr[i - 1].at >= a.at), 'newest first')

  const signins = (await admin('GET', '/api/admin/activity?type=signins')).data
  assert.ok(signins.items.length > 0 && signins.items.every((i) => i.kind.startsWith('signin')))
  const search = (await admin('GET', `/api/admin/activity?q=${manualOrder.order_number}`)).data
  assert.ok(search.items.length > 0 && search.items.every((i) => i.order?.number === manualOrder.order_number))
  assert.equal((await api('GET', '/api/admin/activity')).status, 401)
})

test('customers: list with orders, spend and last sign-in; detail with orders and activity', async () => {
  const list = (await admin('GET', '/api/admin/customers')).data
  const asha = list.customers.find((c) => c.email === 'asha@example.com')
  assert.ok(asha.orders >= 3)
  assert.equal(asha.has_account, true)
  assert.ok(asha.last_sign_in_at)
  assert.ok(asha.spent_paise > 0)
  assert.ok(list.totals.customers >= 2)
  assert.ok((await admin('GET', '/api/admin/customers?filter=guests')).data.customers.every((c) => !c.has_account))
  assert.equal((await admin('GET', '/api/admin/customers?q=nobody-matches-this')).data.total, 0)

  const detail = (await admin('GET', `/api/admin/customers/${asha.id}`)).data
  assert.equal(detail.customer.email, 'asha@example.com')
  assert.equal(detail.orders.length, asha.orders)
  assert.ok(detail.activity.some((i) => i.kind === 'signin'))
  assert.ok(detail.activity.every((i) => !i.who || i.who === 'asha@example.com' || i.order))
  assert.equal((await admin('GET', '/api/admin/customers/not-a-real-id')).status, 404)
  assert.equal((await api('GET', '/api/admin/customers')).status, 401)
})

/* ---------------------------------- Photos ---------------------------------- */

test('photo upload: staff only, real images only, saved and served back', async () => {
  // 1x1 PNG
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
  assert.equal((await api('POST', '/api/admin/uploads', { name: 'x.png', data: png })).status, 401)

  const ok = await admin('POST', '/api/admin/uploads', { name: 'Handheld Reader Front.PNG', data: `data:image/png;base64,${png}` })
  assert.equal(ok.status, 201)
  assert.match(ok.data.url, /^\/api\/uploads\/\d{4}-\d{2}\/handheld-reader-front-[a-f0-9]{12}\.png$/)
  const served = await api('GET', ok.data.url)
  assert.equal(served.status, 200)
  assert.equal(served.headers.get('content-type'), 'image/png')

  // An SVG or a text file renamed to .jpg is refused.
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>').toString('base64')
  assert.equal((await admin('POST', '/api/admin/uploads', { name: 'evil.jpg', data: svg })).status, 415)
  assert.equal((await admin('POST', '/api/admin/uploads', { name: 'empty.jpg', data: '' })).status, 422)
  assert.equal((await api('GET', '/api/uploads/2026-11/../../db.json')).status, 404)

  // The uploaded photo can be saved on a product and shows on the shop.
  const p = (await admin('GET', '/api/admin/products')).data.products.find((x) => x.sku === 'PI-SCN-001')
  assert.equal((await admin('PUT', `/api/admin/products/${p.id}`, { images: [ok.data.url] })).status, 200)
  assert.deepEqual((await product('handheld-barcode-scanner')).images, [ok.data.url])
})

/* ------------------------------- SEO page HTML ------------------------------- */

test('page HTML: product, category, home, private and unknown pages', async () => {
  const fs = await import('node:fs')
  fs.mkdirSync('dist', { recursive: true })
  const made = !fs.existsSync('dist/_app.html')
  if (made) fs.writeFileSync('dist/_app.html', fs.readFileSync('index.html', 'utf8'))
  try {
    const page = async (p) => {
      const res = await handle(new Request(`http://localhost/api/__html?p=${encodeURIComponent(p)}`))
      return { status: res.status, html: await res.text(), robots: res.headers.get('x-robots-tag') }
    }
    const prod = await page('p/handheld-uhf-rfid-reader')
    assert.equal(prod.status, 200)
    assert.match(prod.html, /<title>Handheld UHF RFID Reader – Android \| Prosper Infotech<\/title>/)
    assert.match(prod.html, /<link rel="canonical" href="http:\/\/localhost:5173\/p\/handheld-uhf-rfid-reader" \/>/)
    assert.match(prod.html, /<meta name="description" content="Android handheld UHF RFID reader/)
    assert.match(prod.html, /"@type":"Product"/) // priced earlier in these tests and has a photo
    assert.match(prod.html, /"priceCurrency":"INR"/)
    assert.match(prod.html, /window\.__SHOP__=/)
    assert.match(prod.html, /<h1[^>]*>Handheld UHF RFID Reader/)
    assert.equal((prod.html.match(/<title>/g) || []).length, 1)

    const quoteOnly = await page('p/ai-edge-box')
    assert.doesNotMatch(quoteOnly.html, /"@type":"Product"/) // no price: no Product markup, so no Search Console errors
    assert.match(quoteOnly.html, /"@type":"BreadcrumbList"/)

    const cat = await page('c/tags-labels')
    assert.match(cat.html, /<title>RFID Tags &amp; Labels – Buy Online in India \| Prosper<\/title>/)
    assert.match(cat.html, /"@type":"ItemList"/)

    const home = await page('')
    assert.match(home.html, /<title>RFID, Barcode, POS &amp; Security Hardware Online \| Prosper<\/title>/)
    assert.doesNotMatch(home.html, /"long_description"/)
    assert.match(prod.html, /"long_description"/) // the product the page is about keeps its full text

    const faq = await page('faq')
    assert.equal(faq.status, 200)
    assert.match(faq.html, /"@type":"FAQPage"/)
    for (const p of ['about', 'brands', 'bulk-order']) assert.equal((await page(p)).status, 200)
    const newCat = await page('c/pos-kiosks')
    assert.match(newCat.html, /<title>POS Machines, Billing Systems &amp; Self-Order Kiosks \| Prosper<\/title>/)

    const cart = await page('cart')
    assert.match(cart.html, /noindex/)
    assert.doesNotMatch(cart.html, /window\.__SHOP__/)

    const missing = await page('p/does-not-exist')
    assert.equal(missing.status, 404)
    assert.equal(missing.robots, 'noindex, nofollow')
    assert.equal((await page('nothing-here')).status, 404)

    const sitemap = await api('GET', '/api/sitemap.xml')
    assert.match(sitemap.data, /<loc>http:\/\/localhost:5173\/p\/handheld-uhf-rfid-reader<\/loc>/)
    assert.match(sitemap.data, /<image:loc>/)
    assert.match(sitemap.data, /\/shipping-policy</)
    assert.match(sitemap.data, /\/bulk-order</)
    assert.match(sitemap.data, /\/c\/security-access</)
  } finally {
    if (made) fs.rmSync('dist/_app.html')
  }
})

test('shop enquiries become CRM leads, once, without the orders endpoint', async () => {
  const realFetch = globalThis.fetch
  const calls = []
  globalThis.fetch = async (url, opts) => {
    calls.push({ url: String(url), body: opts?.body })
    return new Response('{"status":"created"}', { status: 201 })
  }
  Object.assign(process.env, { SHOP_FORWARD_LEADS: 'true', CRM_ENQUIRY_WEBHOOK_URL: 'https://crm.example/enquiry' })
  try {
    const res = await api('POST', '/api/shop/enquiry', { name: 'Asha Rao', email: 'asha@example.com', phone: '98765 43210', items: [{ product: 'UHF tag', qty: 500 }], product: 'UHF tag', city: 'Pune', channel: 'Facebook', page: '/bulk-order' })
    assert.equal(res.status, 200)
    // Pop-up sign-ups are not enquiries, so they stay out of the CRM.
    const signUp = await api('POST', '/api/shop/enquiry', { kind: 'subscribe', phone: '+91 9812345678', page: '/' })
    assert.equal(signUp.status, 200)
  } finally {
    globalThis.fetch = realFetch
    delete process.env.SHOP_FORWARD_LEADS
    delete process.env.CRM_ENQUIRY_WEBHOOK_URL
  }
  const toCrm = calls.filter((c) => c.url === 'https://crm.example/enquiry')
  assert.equal(toCrm.length, 1)
  const lead = JSON.parse(toCrm[0].body)
  assert.equal(lead.phone, '+91 9876543210')
  assert.equal(lead.product, 'RFID Hardware')
  assert.equal(lead.campaign, 'Shop bulk enquiry')
  assert.equal(lead.source, 'Facebook')
  assert.match(lead.message, /UHF tag x 500/)
})
