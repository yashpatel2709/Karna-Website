/** Shows this folder on this computer only:  node tools/serve.mjs   then open http://127.0.0.1:8200 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const KINDS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' }
export const serve = (port) => new Promise((done) => {
  const server = createServer(async (ask, answer) => {
    const wanted = decodeURIComponent(new URL(ask.url, 'http://x').pathname), file = path.join(root, wanted.endsWith('/') ? `${wanted}index.html` : wanted)
    const content = file.startsWith(root + path.sep) && KINDS[path.extname(file)] ? await readFile(file).catch(() => null) : null
    answer.writeHead(content ? 200 : 404, { 'Content-Type': content ? KINDS[path.extname(file)] : 'text/plain', 'Cache-Control': 'no-store' }).end(content ?? 'Not found')
  }).listen(port, '127.0.0.1', () => done(server))
})
if (process.argv[1] === import.meta.filename) { await serve(8200); console.log('http://127.0.0.1:8200   Ctrl C ends it') }
