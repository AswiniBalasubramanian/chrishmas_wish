// Wishing Pine: a small server with no dependencies.
// Serves the app from ./public and keeps trees, wishes and gifts in DATA_DIR/data.json.
// Run: node server.js   (PORT and DATA_DIR are optional environment variables)
// The same API also runs on Vercel (api/index.js) with Upstash Redis storage.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { handle, fileStore, redisStore } = require('./lib/core');

const PORT = +process.env.PORT || 3000;
// On Vercel the project folder is read-only, so data goes to Upstash Redis (or /tmp as a last resort).
const ON_VERCEL = !!process.env.VERCEL;
const DATA_DIR = process.env.DATA_DIR || (ON_VERCEL ? '/tmp/wishing-pine' : path.join(__dirname, 'data'));
const PUB = path.join(__dirname, 'public');
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) {}
const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const LIVE = !ON_VERCEL;

/* live updates: server-sent events, one channel per tree code plus '*' for the tree list */
const subs = new Map();
function notify(key) {
  const set = subs.get(key);
  if (set) for (const res of set) res.write(`data: ${JSON.stringify({ code: key })}\n\n`);
}
const S = R_URL && R_TOKEN ? redisStore(R_URL, R_TOKEN) : fileStore(path.join(DATA_DIR, 'data.json'), notify);
if (ON_VERCEL && !(R_URL && R_TOKEN)) console.warn('Wishing Pine: no Upstash Redis connected, so data is kept in /tmp and will not last. Add Upstash Redis under Storage.');

/* small write limit per address */
const hits = new Map();
function limited(req) {
  const ip = req.socket.remoteAddress, now = Date.now();
  const h = (hits.get(ip) || []).filter(t => now - t < 60000);
  h.push(now); hits.set(ip, h);
  return h.length > 90;
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };

const app = async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (p === '/api/stream' && LIVE) {
    const key = (new URL(req.url, 'http://x').searchParams.get('tree') || '*').slice(0, 8).toUpperCase() || '*';
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(': hello\n\n');
    if (!subs.has(key)) subs.set(key, new Set());
    subs.get(key).add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => { clearInterval(ping); subs.get(key).delete(res); });
    return;
  }
  if (await handle(req, res, S, { live: LIVE, limited, store: R_URL && R_TOKEN ? 'redis' : (ON_VERCEL ? 'temporary' : 'file') })) return;
  /* static files */
  let f;
  try { f = path.normalize(path.join(PUB, p === '/' ? 'index.html' : decodeURIComponent(p))); } catch (e) { f = ''; }
  if (!f.startsWith(PUB)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
};
const server = http.createServer(app);
server.listen(PORT, () => console.log(`Wishing Pine is running at http://localhost:${PORT}`));
module.exports = app;
