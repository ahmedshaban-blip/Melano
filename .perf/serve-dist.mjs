import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const DIST = path.resolve('dist')
const PORT = Number(process.env.PORT || 4181)
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.ico': 'image/x-icon',
  '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json',
}
const gz = new Map()

function send(res, status, body, headers) {
  res.writeHead(status, headers)
  res.end(body)
}

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let file = path.join(DIST, urlPath)
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    if (urlPath.startsWith('/assets/') || urlPath.startsWith('/images/') || urlPath.startsWith('/fonts/')) {
      return send(res, 404, 'not found', { 'content-type': 'text/plain' })
    }
    file = path.join(DIST, 'index.html')
  }
  const ext = path.extname(file).toLowerCase()
  const isAsset = urlPath.startsWith('/assets/') || urlPath.startsWith('/images/') || urlPath.startsWith('/fonts/')
  const cacheControl = isAsset ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate'
  const type = TYPES[ext] || 'application/octet-stream'
  const headers = { 'content-type': type, 'cache-control': cacheControl }
  let body = fs.readFileSync(file)
  const compressible = /^(text\/|application\/(json|javascript|xml)|image\/svg)/.test(type)
  if (compressible && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    if (!gz.has(file)) gz.set(file, zlib.gzipSync(body))
    body = gz.get(file)
    headers['content-encoding'] = 'gzip'
  }
  headers['content-length'] = body.length
  send(res, 200, body, headers)
}).listen(PORT, '127.0.0.1', () => console.log('serving dist on http://127.0.0.1:' + PORT))
