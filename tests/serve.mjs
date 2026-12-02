// Loopback-only, read-only production fixture. No upstream, directory listings or POSTs.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const root = fs.realpathSync(process.env.PARITY_DIST)
const mime = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon'}
http.createServer((req,res) => {
  const fail = n => { res.writeHead(n); res.end() }
  if (!['GET','HEAD'].includes(req.method)) return fail(405)
  const url = new URL(req.url,'http://localhost').pathname
  const file = path.resolve(root,'.'+(['/', '/intro'].includes(url) ? '/index.html' : url))
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.realpathSync(file).startsWith(root+path.sep) || !fs.statSync(file).isFile()) return fail(404)
  const size = fs.statSync(file).size
  const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start = range ? Number(range[1]) : 0, end = range?.[2] ? Math.min(size-1,Number(range[2])) : size-1
  if (start>end) return fail(416)
  res.writeHead(range ? 206 : 200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream','Accept-Ranges':'bytes','Content-Length':end-start+1,...(range ? {'Content-Range':`bytes ${start}-${end}/${size}`} : {}),
    // Defense in depth: even redirects and speculative connections cannot contact vendors.
    'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; worker-src 'none'; form-action 'none'; object-src 'none'",'X-DNS-Prefetch-Control':'off','Cache-Control':url.endsWith('.png') ? 'public, max-age=3600' : 'no-cache'})
  if (req.method==='HEAD') return res.end()
  const stream = fs.createReadStream(file,{start,end}); res.on('close',()=>stream.destroy()); stream.pipe(res)
}).listen(+process.env.PARITY_PORT, '127.0.0.1')
