// Taught to Teach: live-room server. Plain Node.js (version 18 or later), no npm install needed.
// Start it with:   node server.js        then open http://your-server:3000
// It serves index.html and the live room at /api.php (the same address the PHP version uses).
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const MEMBER_TTL = 30 * 1000;        // a phone that stops checking in for 30 s is "offline"
const ROOM_TTL = 3 * 60 * 60 * 1000; // empty rooms are forgotten after 3 hours
const MAX_MEMBERS = 300, MAX_BODY = 12 * 1024;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8' };

const rooms = new Map(); // room -> { members: Map(key -> {meta, t}), t }

function view(room, asHost) {
  const now = Date.now(), out = [];
  for (const [key, m] of room.members) {
    if (now - m.t > MEMBER_TTL) { room.members.delete(key); continue; }
    if (!m.meta) continue;
    if (asHost || m.meta.role === 'h') out.push({ key, meta: m.meta });
    else out.push({ key, meta: { role: m.meta.role, pid: m.meta.pid, team: m.meta.team } }); // participants only see team sizes
  }
  return out;
}

function api(req, res, url) {
  const name = String(url.searchParams.get('room') || '');
  if (!/^[a-z0-9_.-]{1,48}$/.test(name)) return send(res, 400, { error: 'bad room' });
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  let body = '', size = 0;
  req.on('data', c => { size += c.length; if (size > MAX_BODY) { req.destroy(); } else body += c; });
  req.on('end', () => {
    let d; try { d = JSON.parse(body || '{}'); } catch (e) { return send(res, 400, { error: 'bad json' }); }
    const key = String(d.key || '').slice(0, 40);
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(key)) return send(res, 400, { error: 'bad key' });
    let room = rooms.get(name);
    if (!room) { room = { members: new Map(), t: Date.now() }; rooms.set(name, room); }
    room.t = Date.now();
    const meta = d.meta && typeof d.meta === 'object' && !Array.isArray(d.meta) ? d.meta : null;
    const prev = room.members.get(key);
    if (!prev && room.members.size >= MAX_MEMBERS) return send(res, 429, { error: 'room full' });
    room.members.set(key, { meta: meta || (prev && prev.meta) || null, t: Date.now() });
    const me = room.members.get(key).meta;
    send(res, 200, { members: view(room, !!(me && me.role === 'h')), now: Date.now() });
  });
}

function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function file(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || p.endsWith('/')) p += 'index.html';
  const full = path.normalize(path.join(ROOT, p));
  if (!full.startsWith(ROOT + path.sep) || /server\.js$|api\.php$/.test(full)) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream' });
    res.end(data);
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.endsWith('/api.php') || url.pathname.endsWith('/api')) return api(req, res, url);
  if (req.method === 'GET' || req.method === 'HEAD') return file(req, res, url);
  res.writeHead(405); res.end();
}).listen(PORT, () => console.log('Taught to Teach is live on port ' + PORT));

setInterval(() => { const now = Date.now(); for (const [k, r] of rooms) if (now - r.t > ROOM_TTL) rooms.delete(k); }, 10 * 60 * 1000);
