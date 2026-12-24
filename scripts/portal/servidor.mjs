// Portal de prueba: sirve dist/ y una imitación mínima de Supabase (acceso, 2FA y tablas) sobre PGlite.
// Solo escucha en este equipo. No se publica ni se conecta a Supabase. shortcut: cubre lo que usa el portal, no toda la API.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { crearBase, como } from './base.mjs'; import { CLAVE, PERSONAS, sembrar } from './datos.mjs';
const PUERTO = Number(process.env.PUERTO || 4345), DIST = path.resolve(process.env.DIST || 'dist');
const db = await crearBase(), ids = await sembrar(db, como);
const secreto = crypto.randomBytes(32), b64 = (x) => Buffer.from(x).toString('base64url'), firma = (s) => crypto.createHmac('sha256', secreto).update(s).digest('base64url');
const token = (c) => { const s = b64('{"alg":"HS256","typ":"JWT"}') + '.' + b64(JSON.stringify(c)); return s + '.' + firma(s); };
const leer = (t) => { const [h, p, s] = String(t).split('.'); if (!s || firma(h + '.' + p) !== s) return null; const c = JSON.parse(Buffer.from(p, 'base64url')); return c.exp > Date.now() / 1000 ? c : null; };
const claves = new Map(PERSONAS.map((p) => [p.correo, CLAVE])), refresco = new Map(), factores = new Map();
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const de32 = (s) => { let b = ''; for (const c of s) b += B32.indexOf(c).toString(2).padStart(5, '0'); return Buffer.from(b.match(/.{8}/g).map((x) => parseInt(x, 2))); };
const totp = (sec, d = 0) => { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + d)); const h = crypto.createHmac('sha1', de32(sec)).update(b).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); };
for (const r of ['direccion', 'cartera']) factores.set(ids[r], [{ id: crypto.randomUUID(), secret: Array.from(crypto.randomBytes(32), (x) => B32[x & 31]).join(''), status: 'verified' }]);
const usuario = async (sub) => { const u = (await db.query('select * from auth.users where id = $1', [sub])).rows[0]; return u && { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString(), factors: (factores.get(sub) || []).map((f) => ({ id: f.id, factor_type: 'totp', status: f.status, friendly_name: 'Portal', created_at: '', updated_at: '' })) }; };
const sesion = async (sub, aal) => { const exp = Math.floor(Date.now() / 1000) + 3600, r = crypto.randomUUID(); refresco.set(r, { sub, aal }); return { access_token: token({ sub, aal, role: 'authenticated', aud: 'authenticated', exp, amr: [{ method: 'password', timestamp: exp - 3600 }], session_id: r }), token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: r, user: await usuario(sub) }; };
const id = (x) => { if (!/^[a-z_0-9]+$/.test(x)) throw Object.assign(new Error('columna'), { http: 400 }); return `"${x}"`; };
async function rest(q, url, cuerpo, claims) {
  const [, tipo, fn] = url.pathname.match(/^\/rest\/v1\/(rpc\/)?([a-z_0-9]+)$/) || []; if (!fn) return [404, { message: 'no existe' }];
  const cab = { 'x-forwarded-for': q.socket.remoteAddress };
  if (tipo) { const k = Object.keys(cuerpo || {}); const r = await como(db, claims, (t) => t.query(`select to_jsonb(public.${id(fn)}(${k.map((x, i) => `${id(x)} => $${i + 1}`).join(', ')})) r`, k.map((x) => (cuerpo[x] && typeof cuerpo[x] === 'object' && !Array.isArray(cuerpo[x]) ? JSON.stringify(cuerpo[x]) : cuerpo[x]))), cab); return [200, r.rows[0]?.r ?? null]; }
  const a = [], donde = []; let orden = '', lim = ''; const val = (v) => `$${a.push(v)}`;
  const escribe = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? JSON.stringify(v) : v); let sql;
  const cols = (url.searchParams.get('select') || '*').split(',').map((x) => (x === '*' ? '*' : id(x))).join(', ');
  if (q.method === 'POST') { const f = Array.isArray(cuerpo) ? cuerpo : [cuerpo], k = Object.keys(f[0]); sql = `insert into public.${id(fn)} (${k.map(id)}) values ${f.map((x) => `(${k.map((c) => val(escribe(x[c])))})`)}`; if (/merge-duplicates/.test(q.headers.prefer || '')) sql += ` on conflict (id) do update set ${k.map((c) => `${id(c)} = excluded.${id(c)}`)}`; }
  if (q.method === 'PATCH') sql = `update public.${id(fn)} set ${Object.keys(cuerpo).map((c) => `${id(c)} = ${val(escribe(cuerpo[c]))}`)}`;
  if (q.method === 'DELETE') sql = `delete from public.${id(fn)}`;
  if (q.method === 'GET') sql = `select ${cols} from public.${id(fn)}`;
  for (const [k, v] of url.searchParams) {
    if (['select', 'columns'].includes(k)) continue;
    if (k === 'order') { orden = ' order by ' + v.split(',').map((x) => { const [c, d, n] = x.split('.'); return `${id(c)} ${d === 'desc' ? 'desc' : 'asc'}${n === 'nullslast' ? ' nulls last' : ''}`; }); continue; }
    if (k === 'limit') { lim = ` limit ${Number(v)}`; continue; } if (k === 'offset') continue;
    const [, neg, op, x] = v.match(/^(not\.)?(eq|neq|gt|gte|lt|lte|ilike|is|in)\.(.*)$/s) || []; if (!op) throw Object.assign(new Error('filtro ' + v), { http: 400 });
    const c = op === 'is' ? `${id(k)} is ${x === 'null' ? 'null' : x === 'true'}` : op === 'in' ? `${id(k)}::text = any(${val(x.slice(1, -1).split(',').map((y) => y.replace(/^"|"$/g, '')))}::text[])` : `${id(k)}${op === 'ilike' ? '::text' : ''} ${{ eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=', ilike: 'ilike' }[op]} ${val(op === 'ilike' ? x.replace(/\*/g, '%') : x)}`;
    donde.push(neg ? `not (${c})` : c);
  }
  if (q.method !== 'POST' && donde.length) sql += ' where ' + donde.join(' and ');
  const vuelve = /return=representation/.test(q.headers.prefer || '');
  if (q.method === 'GET') sql += orden + lim; else if (vuelve) sql += ` returning ${cols}`;
  const { rows } = await como(db, claims, (t) => t.query(sql, a), cab);
  // Como PostgREST: fechas en texto y numéricos como número.
  const sal = rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v instanceof Date ? (v.getUTCHours() + v.getUTCMinutes() + v.getUTCSeconds() + v.getUTCMilliseconds() === 0 ? v.toISOString().slice(0, 10) : v.toISOString()) : typeof v === 'string' && /^-?\d+\.\d+$/.test(v) ? Number(v) : v])));
  if (/vnd\.pgrst\.object/.test(q.headers.accept || '')) return sal.length === 1 ? [200, sal[0]] : [406, { code: 'PGRST116', message: 'sin filas', details: `The result contains ${sal.length} rows` }];
  return [q.method === 'POST' ? 201 : 200, q.method === 'GET' || vuelve ? sal : null];
}
async function auth(q, url, c, claims) {
  const r = url.pathname.slice(9), g = url.searchParams.get('grant_type');
  if (r === 'token' && g === 'password') { const u = (await db.query('select id from auth.users where email = $1', [String(c.email).toLowerCase()])).rows[0]; return u && claves.get(String(c.email).toLowerCase()) === c.password ? [200, await sesion(u.id, 'aal1')] : [400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }]; }
  if (r === 'token' && g === 'refresh_token') { const s = refresco.get(c.refresh_token); refresco.delete(c.refresh_token); return s ? [200, await sesion(s.sub, s.aal)] : [400, { error_code: 'refresh_token_not_found', msg: 'x' }]; }
  if (r === 'signup') return [422, { error_code: 'signup_disabled', msg: 'Signups not allowed' }];
  if (r === 'recover') return [200, {}];
  if (!claims) return [401, { error_code: 'bad_jwt', msg: 'invalid JWT' }];
  if (r === 'logout') return [204, null];
  if (r === 'user') { if (q.method === 'PUT' && c.password) claves.set((await usuario(claims.sub)).email, c.password); return [200, await usuario(claims.sub)]; }
  const fs2 = factores.get(claims.sub) || [];
  if (r === 'factors' && q.method === 'POST') { const f = { id: crypto.randomUUID(), secret: Array.from(crypto.randomBytes(32), (x) => B32[x & 31]).join(''), status: 'unverified' }; factores.set(claims.sub, [...fs2, f]); return [200, { id: f.id, type: 'totp', totp: { qr_code: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#fff"/><path d="M1 1h3v3H1zM6 1h3v3H6zM1 6h3v3H1z"/></svg>', secret: f.secret, uri: 'otpauth://totp/x' } }]; }
  const [, fid, acc] = r.match(/^factors\/([^/]+)(?:\/(\w+))?$/) || [], f = fs2.find((x) => x.id === fid); if (!f) return [404, { msg: 'x' }];
  if (acc === 'challenge') return [200, { id: crypto.randomUUID(), type: 'totp', expires_at: Math.floor(Date.now() / 1000) + 300 }];
  if (acc === 'verify') { if (![0, -1, 1].some((d) => totp(f.secret, d) === c.code)) return [422, { error_code: 'mfa_verification_failed', msg: 'Invalid TOTP code entered' }]; f.status = 'verified'; return [200, await sesion(claims.sub, 'aal2')]; }
  if (q.method === 'DELETE') { factores.set(claims.sub, fs2.filter((x) => x !== f)); return [200, { id: f.id }]; }
  return [404, { msg: 'x' }];
}
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml' };
const cabeceras = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).headers; // las mismas que tendrá en Vercel
http.createServer(async (q, r) => {
  const url = new URL(q.url, 'http://x'), json = (n, x) => { r.writeHead(n, { 'content-type': 'application/json' }); r.end(x === null && n === 204 ? '' : JSON.stringify(x)); };
  try {
    if (/^\/(rest|auth)\/v1\//.test(url.pathname)) {
      let t = ''; for await (const x of q) t += x; const c = t ? JSON.parse(t) : null, claims = leer((q.headers.authorization || '').replace('Bearer ', ''));
      return json(...(await (url.pathname.startsWith('/rest') ? rest : auth)(q, url, c, claims)));
    }
    if (url.pathname === '/prueba') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', refresh: '5' }); return r.end(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Accesos de prueba</title><style>body{font:17px/1.6 system-ui;max-width:760px;margin:40px auto;padding:0 20px;color:#00012E}td,th{text-align:left;padding:10px 14px;border-bottom:1px solid #d6e0fa}code{font-size:1.1em}</style><h1>Accesos de prueba</h1><p>Datos inventados, solo en este equipo. Clave de todos: <code>${CLAVE}</code></p><table><tr><th>Correo<th>Rol<th>Código de 6 dígitos</tr>${PERSONAS.map((p) => `<tr><td>${p.correo}<td>${p.nombre.split(' ')[0]}<td><code>${(factores.get(ids[p.rol]) || []).map((f) => totp(f.secret)).join(' ') || 'no lo pide'}</code>`).join('')}</table><p><a href="/admin/">Entrar al portal</a></p>`); }
    let f = path.join(DIST, decodeURIComponent(url.pathname)); if (!(f + path.sep).startsWith(DIST + path.sep)) return json(403, {});
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!url.pathname.endsWith('/')) { r.writeHead(308, { location: url.pathname + '/' + url.search }); return r.end(); } f = path.join(f, 'index.html'); }
    const hay = fs.existsSync(f); for (const h of cabeceras) if (new RegExp('^' + h.source + '$').test(url.pathname)) for (const x of h.headers) if (x.key !== 'Cache-Control') r.setHeader(x.key, x.value);
    if (!hay) f = path.join(DIST, '404.html'); const cuerpo = fs.readFileSync(f); r.writeHead(hay ? 200 : 404, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(cuerpo);
  } catch (e) { if (r.headersSent) return r.end(); json(e.http || (e.code === '42501' ? 403 : 400), { code: e.code || '', message: e.message, details: null, hint: null }); }
}).listen(PUERTO, '127.0.0.1', () => console.log(`Portal de prueba: http://localhost:${PUERTO}/admin/ · accesos: http://localhost:${PUERTO}/prueba`));
