// Wishing Pine: a small server with no dependencies.
// Serves the app from ./public and keeps trees, wishes and gifts in DATA_DIR/data.json.
// Run: node server.js   (PORT and DATA_DIR are optional environment variables)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const PUB = path.join(__dirname, 'public');
const FILE = path.join(DATA_DIR, 'data.json');
fs.mkdirSync(DATA_DIR, { recursive: true });

let db = { users: {}, trees: {}, ornaments: {}, gifts: {}, keys: {} };
try { db = { ...db, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch (e) { /* first run */ }
let saveT = null;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(db));
    fs.renameSync(tmp, FILE);
  }, 150);
}

const hash = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const rid = () => Date.now().toString(36) + crypto.randomBytes(4).toString('hex');
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const num = (v, d) => (isFinite(+v) ? +v : d);
const KINDS = new Set(['ornaments', 'gifts']);
const ORN = new Set(['red','gold','blue','silver','bell','cane','ginger','flake','heart','gift','drop','owl','star','cone','stocking','snowman','wreath','finial']);
const WRAP = new Set(['red','green','blue','gold','cream','pink']);

/* live updates: server-sent events, one channel per tree code plus 'all' */
const subs = new Map();
function notify(code) {
  for (const key of [code, '*']) {
    const set = subs.get(key);
    if (set) for (const res of set) res.write(`data: ${JSON.stringify({ code })}\n\n`);
  }
}

/* small write limit per address */
const hits = new Map();
function limited(ip) {
  const now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 60000);
  h.push(now); hits.set(ip, h);
  return h.length > 90;
}

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}
function readBody(req) {
  return new Promise((ok, no) => {
    let b = '';
    req.on('data', c => { b += c; if (b.length > 64 * 1024) { no(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { no(e); } });
  });
}
/* identity: each browser makes a random id and secret token; the first write registers it */
function who(req) {
  const uid = str(req.headers['x-user'], 64), tok = str(req.headers['x-token'], 128);
  if (!/^u_[A-Za-z0-9_-]{8,60}$/.test(uid) || tok.length < 16) return null;
  const known = db.users[uid];
  if (!known) { db.users[uid] = hash(tok); save(); return uid; }
  return known === hash(tok) ? uid : null;
}
const cleanTree = (t, code) => ({
  name: str(t.name, 24), style: t.style === 'painted' ? 'painted' : '3d', color: str(t.color, 12), top: str(t.top, 12),
  bg: str(t.bg, 12), code, pub: str(t.pub, 2000), at: Date.now(),
});
const cleanItem = (kind, o, uid) => ({
  tree: str(o.tree, 8).toUpperCase(), by: uid, from: o.hide ? '' : str(o.from, 30), hide: !!o.hide, open: !!o.open,
  text: o.open ? str(o.text, 1000) : '', seal: o.open ? '' : str(o.seal, 4000), at: Date.now(),
  ...(kind === 'ornaments'
    ? { orn: ORN.has(o.orn) ? o.orn : 'red', x: num(o.x, 300), y: num(o.y, 500), h3: num(o.h3, .5), a3: num(o.a3, 0) }
    : { wrap: WRAP.has(o.wrap) ? o.wrap : 'red' }),
});
const publicTree = (uid, t) => ({ ...t, owner: uid });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon' };

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const p = u.pathname, m = req.method;
  try {
    if (p === '/api/health') return send(res, 200, { ok: true });
    if (p === '/api/stream') {
      const key = str(u.searchParams.get('tree') || '*', 8).toUpperCase() || '*';
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(': hello\n\n');
      if (!subs.has(key)) subs.set(key, new Set());
      subs.get(key).add(res);
      const ping = setInterval(() => res.write(': ping\n\n'), 25000);
      req.on('close', () => { clearInterval(ping); subs.get(key).delete(res); });
      return;
    }
    if (p.startsWith('/api/')) {
      const ip = req.socket.remoteAddress || '';
      if (m !== 'GET' && limited(ip)) return send(res, 429, { error: 'Too many changes. Wait a minute.' });
      if (p === '/api/trees' && m === 'GET') return send(res, 200, Object.entries(db.trees).slice(-60).map(([k, t]) => publicTree(k, t)));
      if (p === '/api/find' && m === 'GET') {
        const c = str(u.searchParams.get('code'), 8).toUpperCase();
        const e = Object.entries(db.trees).find(([, t]) => t.code === c);
        return send(res, 200, e ? publicTree(e[0], e[1]) : null);
      }
      let mt;
      if ((mt = /^\/api\/trees\/(u_[A-Za-z0-9_-]{8,60})$/.exec(p))) {
        const id = mt[1];
        if (m === 'GET') return send(res, 200, db.trees[id] ? publicTree(id, db.trees[id]) : null);
        if (m === 'PUT') {
          const me = who(req); if (me !== id) return send(res, 403, { error: 'You can only change your own tree.' });
          const body = await readBody(req);
          const old = db.trees[id];
          let code = old ? old.code : str(body.code, 8).toUpperCase().replace(/[^A-Z0-9]/g, '');
          if (!code || Object.entries(db.trees).some(([k, t]) => k !== id && t.code === code)) {
            do code = crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase(); while (Object.values(db.trees).some(t => t.code === code));
          }
          db.trees[id] = cleanTree(body, code); save(); notify(code); notify('*');
          return send(res, 200, publicTree(id, db.trees[id]));
        }
      }
      if (p === '/api/key') {
        const me = who(req); if (!me) return send(res, 401, { error: 'Unknown visitor' });
        if (m === 'GET') return send(res, 200, db.keys[me] || null);
        if (m === 'PUT') { const b = await readBody(req); db.keys[me] = { priv: str(b.priv, 8000) }; save(); return send(res, 200, { ok: true }); }
      }
      if ((mt = /^\/api\/items\/(ornaments|gifts)(?:\/([a-z0-9]{6,40}))?$/.exec(p))) {
        const kind = mt[1], id = mt[2];
        if (m === 'GET' && !id) {
          const c = str(u.searchParams.get('tree'), 8).toUpperCase();
          return send(res, 200, Object.entries(db[kind]).filter(([, v]) => v.tree === c).map(([k, v]) => ({ ...v, id: k })));
        }
        if (m === 'POST' && !id) {
          const me = who(req); if (!me) return send(res, 401, { error: 'Unknown visitor' });
          const b = await readBody(req); const item = cleanItem(kind, b, me);
          if (!Object.values(db.trees).some(t => t.code === item.tree)) return send(res, 404, { error: 'No such tree' });
          if (Object.values(db[kind]).filter(v => v.tree === item.tree).length >= 500) return send(res, 400, { error: 'This tree is full.' });
          const nid = rid(); db[kind][nid] = item; save(); notify(item.tree);
          return send(res, 200, { id: nid });
        }
        if (m === 'DELETE' && id) {
          const me = who(req); const it = db[kind][id];
          if (!it) return send(res, 200, { ok: true });
          const ownerId = Object.keys(db.trees).find(k => db.trees[k].code === it.tree);
          if (!me || (me !== it.by && me !== ownerId)) return send(res, 403, { error: 'Only the writer or the tree owner can remove this.' });
          delete db[kind][id]; save(); notify(it.tree); return send(res, 200, { ok: true });
        }
      }
      return send(res, 404, { error: 'Not found' });
    }
    /* static files */
    let f = path.normalize(path.join(PUB, p === '/' ? 'index.html' : decodeURIComponent(p)));
    if (!f.startsWith(PUB)) return send(res, 403, 'Forbidden', 'text/plain');
    fs.readFile(f, (err, buf) => {
      if (err) return send(res, 404, 'Not found', 'text/plain');
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(buf);
    });
  } catch (e) {
    send(res, 400, { error: 'Bad request' });
  }
}).listen(PORT, () => console.log(`Wishing Pine is running at http://localhost:${PORT}`));
