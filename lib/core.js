// Shared request handling for Wishing Pine. Storage is passed in, so the same rules run
// on a plain Node server (file storage) and on Vercel (Upstash Redis).
const crypto = require('crypto');

const hash = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const rid = () => Date.now().toString(36) + crypto.randomBytes(4).toString('hex');
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const num = (v, d) => (isFinite(+v) ? +v : d);
const ORN = new Set(['red','gold','blue','silver','bell','cane','ginger','flake','heart','gift','drop','owl','star','cone','stocking','snowman','wreath','finial']);
const WRAP = new Set(['red','green','blue','gold','cream','pink']);

const cleanTree = (t, code) => ({
  name: str(t.name, 30), style: t.style === 'painted' ? 'painted' : '3d', color: str(t.color, 12), top: str(t.top, 12),
  bg: str(t.bg, 12), code, pub: str(t.pub, 2000), at: Date.now(),
});
const cleanItem = (kind, o, uid) => ({
  tree: str(o.tree, 8).toUpperCase(), by: uid, from: o.hide ? '' : str(o.from, 30), hide: !!o.hide, open: !!o.open,
  text: o.open ? str(o.text, 1000) : '', seal: o.open ? '' : str(o.seal, 4000), at: Date.now(),
  ...(kind === 'ornaments'
    ? { orn: ORN.has(o.orn) ? o.orn : 'red', x: num(o.x, 300), y: num(o.y, 500), h3: num(o.h3, .5), a3: num(o.a3, 0) }
    : { wrap: WRAP.has(o.wrap) ? o.wrap : 'red' }),
});

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}
function readBody(req) {
  if (req.body !== undefined) return Promise.resolve(typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}));
  return new Promise((ok, no) => {
    let b = '';
    req.on('data', c => { b += c; if (b.length > 64 * 1024) { no(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { no(e); } });
  });
}
/* identity: each browser makes a random id and secret token; the first write registers it */
async function who(req, S) {
  const uid = str(req.headers['x-user'], 64), tok = str(req.headers['x-token'], 128);
  if (!/^u_[A-Za-z0-9_-]{8,60}$/.test(uid) || tok.length < 16) return null;
  const known = await S.userHash(uid);
  if (!known) { await S.setUserHash(uid, hash(tok)); return uid; }
  return known === hash(tok) ? uid : null;
}

/* returns true when the request was an API call and has been answered */
async function handle(req, res, S, opts = {}) {
  const u = new URL(req.url, 'http://x');
  const p = u.pathname, m = req.method;
  if (!p.startsWith('/api/')) return false;
  try {
    if (p === '/api/health') return send(res, 200, { ok: true, live: !!opts.live, store: opts.store || 'file' }), true;
    if (p === '/api/version') {
      const c = str(u.searchParams.get('tree') || '*', 8).toUpperCase();
      return send(res, 200, { v: await S.version(c) }), true;
    }
    if (m !== 'GET' && opts.limited && opts.limited(req)) return send(res, 429, { error: 'Too many changes. Wait a minute.' }), true;
    if (p === '/api/trees' && m === 'GET') return send(res, 200, await S.allTrees()), true;
    if (p === '/api/find' && m === 'GET') {
      const c = str(u.searchParams.get('code'), 8).toUpperCase();
      const uid = c && await S.uidByCode(c);
      const t = uid && await S.getTree(uid);
      return send(res, 200, t ? { ...t, owner: uid } : null), true;
    }
    let mt;
    if ((mt = /^\/api\/trees\/(u_[A-Za-z0-9_-]{8,60})$/.exec(p))) {
      const id = mt[1];
      if (m === 'GET') { const t = await S.getTree(id); return send(res, 200, t ? { ...t, owner: id } : null), true; }
      if (m === 'PUT') {
        const me = await who(req, S); if (me !== id) return send(res, 403, { error: 'You can only change your own tree.' }), true;
        const body = await readBody(req);
        const old = await S.getTree(id);
        let code = old ? old.code : str(body.code, 8).toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (!code || (await S.uidByCode(code) || id) !== id) {
          do code = crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase(); while (await S.uidByCode(code));
        }
        const t = cleanTree(body, code);
        await S.putTree(id, t); await S.bump(code); await S.bump('*');
        return send(res, 200, { ...t, owner: id }), true;
      }
    }
    if (p === '/api/key') {
      const me = await who(req, S); if (!me) return send(res, 401, { error: 'Unknown visitor' }), true;
      if (m === 'GET') return send(res, 200, await S.getKey(me)), true;
      if (m === 'PUT') { const b = await readBody(req); await S.setKey(me, { priv: str(b.priv, 8000) }); return send(res, 200, { ok: true }), true; }
    }
    if ((mt = /^\/api\/items\/(ornaments|gifts)(?:\/([a-z0-9]{6,40}))?$/.exec(p))) {
      const kind = mt[1], id = mt[2];
      if (m === 'GET' && !id) {
        const c = str(u.searchParams.get('tree'), 8).toUpperCase();
        return send(res, 200, await S.items(kind, c)), true;
      }
      if (m === 'POST' && !id) {
        const me = await who(req, S); if (!me) return send(res, 401, { error: 'Unknown visitor' }), true;
        const item = cleanItem(kind, await readBody(req), me);
        if (!await S.uidByCode(item.tree)) return send(res, 404, { error: opts.store === 'temporary' ? 'This site has no storage connected yet, so the tree was lost. The site owner needs to add Upstash Redis in Vercel.' : 'This tree no longer exists.' }), true;
        if (await S.count(kind, item.tree) >= 500) return send(res, 400, { error: 'This tree is full.' }), true;
        const nid = rid(); await S.addItem(kind, nid, item); await S.bump(item.tree);
        return send(res, 200, { id: nid }), true;
      }
      if (m === 'DELETE' && id) {
        const me = await who(req, S); const it = await S.getItem(kind, id);
        if (!it) return send(res, 200, { ok: true }), true;
        const ownerId = await S.uidByCode(it.tree);
        if (!me || (me !== it.by && me !== ownerId)) return send(res, 403, { error: 'Only the writer or the tree owner can remove this.' }), true;
        await S.delItem(kind, id, it.tree); await S.bump(it.tree); return send(res, 200, { ok: true }), true;
      }
    }
    send(res, 404, { error: 'Not found' });
  } catch (e) {
    send(res, 400, { error: 'Bad request' });
  }
  return true;
}

/* storage kept in memory and saved to a JSON file */
function fileStore(file, onChange) {
  const fs = require('fs');
  let db = { users: {}, trees: {}, ornaments: {}, gifts: {}, keys: {}, ver: {} };
  try { db = { ...db, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch (e) { /* first run */ }
  let t = null;
  const save = () => { clearTimeout(t); t = setTimeout(() => { fs.writeFileSync(file + '.tmp', JSON.stringify(db)); fs.renameSync(file + '.tmp', file); }, 150); };
  return {
    userHash: async u => db.users[u], setUserHash: async (u, h) => { db.users[u] = h; save(); },
    getTree: async u => db.trees[u] || null, putTree: async (u, tr) => { db.trees[u] = tr; save(); },
    allTrees: async () => Object.entries(db.trees).slice(-60).map(([k, v]) => ({ ...v, owner: k })),
    uidByCode: async c => Object.keys(db.trees).find(k => db.trees[k].code === c) || null,
    items: async (k, c) => Object.entries(db[k]).filter(([, v]) => v.tree === c).map(([id, v]) => ({ ...v, id })),
    count: async (k, c) => Object.values(db[k]).filter(v => v.tree === c).length,
    addItem: async (k, id, v) => { db[k][id] = v; save(); }, getItem: async (k, id) => db[k][id] || null,
    delItem: async (k, id) => { delete db[k][id]; save(); },
    getKey: async u => db.keys[u] || null, setKey: async (u, v) => { db.keys[u] = v; save(); },
    version: async c => db.ver[c] || 0, bump: async c => { db.ver[c] = (db.ver[c] || 0) + 1; save(); onChange && onChange(c); },
  };
}

/* storage in Upstash Redis over its REST API (Vercel's Redis/KV integration) */
function redisStore(url, token) {
  const cmd = async (...a) => {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: JSON.stringify(a) });
    const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
  };
  const J = v => (v ? JSON.parse(v) : null);
  const pairs = arr => { const o = []; for (let i = 0; i < (arr || []).length; i += 2) o.push([arr[i], arr[i + 1]]); return o; };
  return {
    userHash: u => cmd('HGET', 'wp:users', u), setUserHash: (u, h) => cmd('HSET', 'wp:users', u, h),
    getTree: async u => J(await cmd('HGET', 'wp:trees', u)),
    putTree: async (u, tr) => { const old = J(await cmd('HGET', 'wp:trees', u)); if (old && old.code !== tr.code) await cmd('HDEL', 'wp:codes', old.code); await cmd('HSET', 'wp:trees', u, JSON.stringify(tr)); await cmd('HSET', 'wp:codes', tr.code, u); },
    allTrees: async () => pairs(await cmd('HGETALL', 'wp:trees')).slice(-60).map(([k, v]) => ({ ...J(v), owner: k })),
    uidByCode: c => cmd('HGET', 'wp:codes', c),
    items: async (k, c) => pairs(await cmd('HGETALL', `wp:${k}:${c}`)).map(([id, v]) => ({ ...J(v), id })),
    count: (k, c) => cmd('HLEN', `wp:${k}:${c}`),
    addItem: async (k, id, v) => { await cmd('HSET', `wp:${k}:${v.tree}`, id, JSON.stringify(v)); await cmd('HSET', `wp:${k}:where`, id, v.tree); },
    getItem: async (k, id) => { const c = await cmd('HGET', `wp:${k}:where`, id); return c ? J(await cmd('HGET', `wp:${k}:${c}`, id)) : null; },
    delItem: async (k, id, c) => { await cmd('HDEL', `wp:${k}:${c}`, id); await cmd('HDEL', `wp:${k}:where`, id); },
    getKey: async u => J(await cmd('HGET', 'wp:keys', u)), setKey: (u, v) => cmd('HSET', 'wp:keys', u, JSON.stringify(v)),
    version: async c => +(await cmd('HGET', 'wp:ver', c)) || 0, bump: c => cmd('HINCRBY', 'wp:ver', c, 1),
  };
}

module.exports = { handle, fileStore, redisStore };
