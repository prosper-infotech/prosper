// Post-build prerender. The site is a client-rendered SPA, so every URL used to
// serve the same empty shell. Search engines that run JavaScript (Googlebot) cope,
// but most AI crawlers (GPTBot, ClaudeBot, PerplexityBot, ...) do not, so they saw
// none of the page content. This script opens each page of the built site in a
// headless browser and saves the rendered HTML to dist/<route>/index.html. The
// React app still boots on top of it for real visitors.
//
// It never fails the build: any problem leaves that page (or the whole site) as the
// plain SPA, exactly as before.
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir, copyFile, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const SITE = 'https://www.prosperinfotech.com'
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
}

async function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].filter(Boolean)
  for (const c of candidates) if (existsSync(c)) return { executablePath: c, args: [] }
  const { default: chromium } = await import('@sparticuz/chromium')
  return { executablePath: await chromium.executablePath(), args: chromium.args }
}

function staticServer(shellFile) {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      let file = path.join(DIST, urlPath)
      try {
        if (!file.startsWith(DIST)) throw new Error('outside')
        const s = await stat(file)
        if (s.isDirectory()) file = path.join(file, 'index.html')
        await stat(file)
      } catch {
        // Unknown paths get the original, unrendered SPA shell, like Vercel's rewrite.
        file = path.join(DIST, shellFile)
      }
      try {
        const body = await readFile(file)
        res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' })
        res.end(body)
      } catch {
        res.writeHead(404)
        res.end()
      }
    })
    server.listen(0, '127.0.0.1', () => resolve(server))
  })
}

async function routesFromSitemap() {
  const xml = await readFile(path.join(ROOT, 'public', 'sitemap.xml'), 'utf8')
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  return [...new Set(urls.map((u) => new URL(u).pathname.replace(/\/$/, '') || '/'))]
}

async function writeLlmsTxt() {
  const { BLOG_POSTS } = await import(pathToFileURL(path.join(ROOT, 'src/data/blogPosts.js')).href)
  const base = await readFile(path.join(ROOT, 'scripts', 'llms-base.txt'), 'utf8')
  const posts = BLOG_POSTS.map(
    (p) => `- [${p.title}](${SITE}/resources/blog/${p.slug}): ${p.excerpt}`,
  ).join('\n')
  const out = `${base.trim()}\n\n## Blog\n\n${posts}\n`
  await writeFile(path.join(DIST, 'llms.txt'), out)
  console.log(`[prerender] llms.txt written (${BLOG_POSTS.length} blog posts)`)
}

async function main() {
  if (!existsSync(path.join(DIST, 'index.html'))) {
    console.log('[prerender] dist/index.html missing, skipping')
    return
  }
  // Keep the untouched shell first: it is what unknown URLs fall back to (see vercel.json).
  await copyFile(path.join(DIST, 'index.html'), path.join(DIST, 'spa.html'))
  try {
    await writeLlmsTxt()
  } catch (e) {
    console.log('[prerender] llms.txt skipped:', e.message)
  }
  if (process.env.SKIP_PRERENDER === '1') {
    console.log('[prerender] SKIP_PRERENDER=1, skipping page snapshots')
    return
  }

  const routes = await routesFromSitemap()
  const server = await staticServer('spa.html')
  const origin = `http://127.0.0.1:${server.address().port}`
  let browser
  try {
    const puppeteer = (await import('puppeteer-core')).default
    const { executablePath, args } = await findChrome()
    browser = await puppeteer.launch({ executablePath, args: [...args, '--no-sandbox'], headless: true })
  } catch (e) {
    console.log('[prerender] could not start a browser, shipping the plain SPA:', e.message)
    server.close()
    return
  }

  const started = Date.now()
  let ok = 0
  const failed = []
  const queue = [...routes]
  async function worker() {
    const page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 900 })
    await page.setRequestInterception(true)
    page.on('request', (req) => {
      // Only the local build: no analytics, pixels, CRM widget, fonts or video at build time.
      if (req.url().startsWith(origin)) req.continue()
      else req.abort()
    })
    while (queue.length) {
      const route = queue.shift()
      try {
        await page.goto(origin + route, { waitUntil: 'networkidle0', timeout: 30000 })
        await page.waitForFunction(
          (expected) => {
            const c = document.querySelector('link[rel="canonical"]')
            return (
              document.querySelector('#root h1') &&
              c &&
              c.href.replace(/\/$/, '') === expected
            )
          },
          { timeout: 15000 },
          (SITE + (route === '/' ? '' : route)).replace(/\/$/, ''),
        )
        await new Promise((r) => setTimeout(r, 400))
        const html = await page.evaluate(() => {
          // The pixel snippet injects its own <script> tag; remove it so the inline
          // snippet (kept in the page) adds it once when a visitor loads the page.
          document.querySelectorAll('script[src*="bzrcdn.openai.com"]').forEach((s) => s.remove())
          return '<!doctype html>\n' + document.documentElement.outerHTML
        })
        const dir = route === '/' ? DIST : path.join(DIST, route)
        await mkdir(dir, { recursive: true })
        await writeFile(path.join(dir, 'index.html'), html)
        ok++
      } catch (e) {
        failed.push(`${route} (${e.message.split('\n')[0]})`)
      }
    }
    await page.close()
  }
  await Promise.all([worker(), worker(), worker()])
  await browser.close()
  server.close()
  console.log(`[prerender] ${ok}/${routes.length} pages in ${((Date.now() - started) / 1000).toFixed(0)}s`)
  if (failed.length) console.log('[prerender] left as SPA:\n  ' + failed.join('\n  '))
}

main().catch((e) => console.log('[prerender] skipped after error:', e.message))
