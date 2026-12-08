// Vercel function: every /api/* request lands here (see vercel.json).
const { handle, redisStore } = require('../lib/core');
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const S = URL_ && TOKEN ? redisStore(URL_, TOKEN) : null;

module.exports = async (req, res) => {
  if (!S) {
    res.statusCode = 503; res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Storage is not connected. In Vercel, add Upstash Redis under Storage and redeploy.' }));
  }
  const done = await handle(req, res, S, { live: false });
  if (!done) { res.statusCode = 404; res.end('Not found'); }
};
