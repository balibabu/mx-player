import { VALID_EXTS } from './exts.js'

function isVideoFile(name) {
  const ext = '.' + name.split('.').pop().toLowerCase()
  return VALID_EXTS.includes(ext)
}

function ensureSlash(href) {
  return href.endsWith('/') ? href : href + '/'
}

function parseDirectoryListing(html, baseHref) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const urls = []
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href')
    if (!href || href.startsWith('?') || href.startsWith('#')) continue
    let url
    try {
      url = new URL(href, baseHref)
    } catch {
      continue
    }
    if (url.search || url.hash) continue
    url.hash = ''
    url.search = ''
    if (ensureSlash(url.href) === ensureSlash(baseHref)) continue
    urls.push(url)
  }
  return urls
}

async function fetchListing(url) {
  const res = await fetch(url, { headers: { Accept: 'text/html' } })
  if (!res.ok) throw new Error('server responded with ' + res.status)
  const html = await res.text()
  return { finalUrl: ensureSlash(res.url || url), html }
}

async function scanUrl(url, ctx, depth) {
  const videos = []
  if (depth > ctx.maxDepth || ctx.visited.has(url)) return videos
  ctx.visited.add(url)

  let listing
  try {
    listing = await fetchListing(url)
  } catch {
    return videos
  }

  for (const link of parseDirectoryListing(listing.html, listing.finalUrl)) {
    const href = link.href
    if (!href.startsWith(ctx.root) || ctx.visited.has(ensureSlash(href))) continue

    if (isVideoFile(link.pathname)) {
      if (!videos.some((v) => v.url === href)) {
        videos.push({ url: href, name: decodeURIComponent(link.pathname.split('/').pop()) })
      }
    } else if (link.pathname.endsWith('/')) {
      const nested = await scanUrl(ensureSlash(href), ctx, depth + 1)
      for (const v of nested) {
        if (!videos.some((x) => x.url === v.url)) videos.push(v)
      }
    }
  }
  return videos
}

export async function scanRemoteFolder(input, { maxDepth = 3 } = {}) {
  let raw = input.trim().replaceAll('#', '%23')
  if (!/^https?:\/\//i.test(raw)) raw = 'http://' + raw
  const parsed = new URL(raw)
  parsed.username = ''
  parsed.password = ''
  if (!parsed.pathname.endsWith('/')) parsed.pathname += '/'

  if (isVideoFile(parsed.pathname)) {
    const name = decodeURIComponent(parsed.pathname.split('/').pop())
    return { baseUrl: parsed.href, folderName: name, videos: [{ url: parsed.href, name }] }
  }

  if (typeof location !== 'undefined' && location.protocol === 'https:' && parsed.protocol === 'http:') {
    throw new Error('this app is loaded over HTTPS so the browser blocks HTTP folder URLs. Use an HTTPS URL for the server.')
  }

  let first
  try {
    first = await fetchListing(parsed.href)
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error('could not read the folder listing. The server must be reachable and send CORS headers (e.g. run "npx http-server <folder> --cors" instead of python -m http.server).')
    }
    throw err
  }

  const ctx = { root: first.finalUrl, visited: new Set(), maxDepth }
  const videos = []
  for (const link of parseDirectoryListing(first.html, first.finalUrl)) {
    const href = link.href
    if (!href.startsWith(ctx.root)) continue
    if (isVideoFile(link.pathname)) {
      if (!videos.some((v) => v.url === href)) {
        videos.push({ url: href, name: decodeURIComponent(link.pathname.split('/').pop()) })
      }
    } else if (link.pathname.endsWith('/')) {
      const nested = await scanUrl(ensureSlash(href), ctx, 1)
      for (const v of nested) {
        if (!videos.some((x) => x.url === v.url)) videos.push(v)
      }
    }
  }

  const folderName = decodeURIComponent(new URL(ctx.root).pathname.replace(/\/+$/, '').split('/').pop()) || parsed.hostname
  return { baseUrl: ctx.root, folderName, videos }
}
