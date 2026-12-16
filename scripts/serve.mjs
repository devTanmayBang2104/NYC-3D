import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'

const base = resolve('docs')
const mime = {'.webp':'image/webp', '.html':'text/html; charset=utf-8', '.gz':'application/gzip'}
const port = Number(process.env.PORT || 3000)
createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = resolve(base, name==='/' ? 'index.html' : '.'+name)
    const type = mime[extname(file)]
    if (!file.startsWith(base+sep) || !type) return res.writeHead(404).end()
    const stat = statSync(file)
    if (!stat.isFile()) return res.writeHead(404).end()
    res.writeHead(200, {'Content-Type':type, 'Content-Length':stat.size})
    if (req.method === 'HEAD') return res.end()
    createReadStream(file).on('error', () => res.destroy()).pipe(res)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port, '127.0.0.1', () => console.log('NYC 3D at http://127.0.0.1:'+port+'/'))
