// OpenAI Ads measurement events. The pixel itself is loaded in index.html.
// Never pass names, emails, phone numbers or other personal data here.

let lastPath

export function trackPageViewed(path) {
  // The same route can mount more than once while its page loads, so count it once.
  if (path === lastPath) return
  lastPath = path
  window.oaiq?.('measure', 'page_viewed', {
    type: 'contents',
    // The address is used as the name: the page title can still be the previous page's here.
    contents: [{ id: path, name: path, content_type: 'page' }],
  })
}

// A visitor submitted a lead, contact or quote form.
export function trackLead() {
  window.oaiq?.('measure', 'lead_created', { type: 'customer_action' })
}
