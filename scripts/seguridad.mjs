// Revisa dist/ contra vercel.json: todo script dentro del HTML debe tener su huella en la política, y el portal no puede tener ninguno.
// `node scripts/seguridad.mjs --escribir` actualiza las huellas en vercel.json.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const v = JSON.parse(fs.readFileSync('vercel.json', 'utf8')), LIBRE = /^(demo|portafolio|propuesta)\.html$/, huellas = new Set(), mal = [];
(function ver(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name), r = path.relative('dist', p).replace(/\\/g, '/'); if (f.isDirectory()) { ver(p); continue; } if (!f.name.endsWith('.html') || LIBRE.test(r)) continue;
  const h = fs.readFileSync(p, 'utf8'); if (/\son[a-z]+="/i.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) mal.push(`${r}: atributo on…=`);
  for (const [, a, c] of h.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) { if (/\bsrc=|application\/ld\+json/.test(a)) continue; if (r.startsWith('admin')) mal.push(`${r}: script dentro del HTML`); huellas.add(`'sha256-${crypto.createHash('sha256').update(c).digest('base64')}'`); } } })('dist');
const regla = v.headers.find((h) => h.source.includes('?!admin')).headers.find((h) => h.key === 'Content-Security-Policy'), con = regla.value.replace(/script-src 'self'(?: 'sha256-[^']+')*/, ["script-src 'self'", ...[...huellas].sort()].join(' '));
if (process.argv.includes('--escribir')) { regla.value = con; fs.writeFileSync('vercel.json', JSON.stringify(v, null, 2) + '\n'); } else if (con !== regla.value) mal.push('Cambió un script dentro del HTML: corre «npm run seguridad -- --escribir»');
if (mal.length) { console.error('✗ ' + mal.join('\n✗ ')); process.exit(1); } console.log(`Política de seguridad al día (${huellas.size} huellas).`);
