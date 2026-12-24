import { $, $$, configurado, rpc, sb } from './base';
const err = $('[data-error]'), sub = $('[data-sub]'); let factor = '';
const falla = (m = '') => { err.textContent = m; err.hidden = !m; };
const ver = (...p: string[]) => { $$('[data-paso]').forEach((f) => { f.hidden = !p.includes(f.dataset.paso!); }); $<HTMLInputElement>(p.includes('codigo') ? '#codigo' : '#correo').focus(); };
async function seguir() {
  let p: any; try { p = await rpc('mi_acceso'); } catch (e: any) {
    ver('clave'); if (!/JWT|token|signature/i.test(e?.message || '') && e?.code !== '42501') return falla('No hay conexión. Inténtalo de nuevo.');
    await sb.auth.signOut({ scope: 'local' }); return falla('Tu sesión terminó. Vuelve a entrar.');
  }
  if (!p || !p.activo) { await sb.auth.signOut({ scope: 'local' }); ver('clave'); return falla('Tu cuenta no tiene acceso al portal. Pídele a Dirección que te autorice.'); }
  if (p.listo) return location.replace(location.search === '?volver=clave' ? '/admin/clave/' : '/admin/inicio/');
  const { data } = await sb.auth.mfa.listFactors(); const listo = data?.totp?.[0];
  if (listo) { factor = listo.id; sub.textContent = 'Escribe el código de tu aplicación de autenticación.'; return ver('codigo'); }
  for (const f of data?.all ?? []) if (f.status !== 'verified') await sb.auth.mfa.unenroll({ factorId: f.id });
  const { data: n, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Portal PubliFuturo' });
  if (error || !n) return falla('No se pudo preparar el segundo paso. Inténtalo de nuevo.');
  factor = n.id; $<HTMLImageElement>('[data-qr]').src = n.totp.qr_code; $('[data-secreto]').textContent = n.totp.secret; sub.textContent = 'Activa la verificación en dos pasos.'; ver('nuevo', 'codigo');
}
const enviar = (s: string, fn: (f: HTMLFormElement) => Promise<unknown>) => $<HTMLFormElement>(s).addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.currentTarget as HTMLFormElement, b = $<HTMLButtonElement>('[type=submit]', f); falla(); b.disabled = true; try { await fn(f); } catch { falla('No hay conexión. Inténtalo de nuevo.'); } finally { b.disabled = false; }
});
enviar('[data-paso=clave]', async (f) => {
  const c = f.correo.value.trim(), k = f.clave.value; if (!c || !k) return falla('Escribe tu correo y tu contraseña.');
  const { error } = await sb.auth.signInWithPassword({ email: c, password: k }); f.clave.value = '';
  if (error) return falla(error.status === 429 ? 'Demasiados intentos. Espera unos minutos.' : 'El correo o la contraseña no coinciden.');
  await seguir();
});
enviar('[data-paso=codigo]', async (f) => {
  const code = f.codigo.value.replace(/\D/g, ''); if (code.length !== 6) return falla('El código tiene 6 dígitos.');
  const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor, code }); f.codigo.value = '';
  if (error) return falla('El código no coincide o ya venció. Escribe el nuevo.'); await seguir();
});
$('[data-olvido]').addEventListener('click', async () => {
  const c = $<HTMLInputElement>('#correo').value.trim(); if (!c) return falla('Escribe tu correo y vuelve a tocar «Olvidé mi contraseña».'); falla();
  await sb.auth.resetPasswordForEmail(c, { redirectTo: location.origin + '/admin/clave/' }); sub.textContent = 'Si ese correo tiene acceso, le enviamos un enlace para crear una contraseña nueva.';
});
$('[data-otra]').addEventListener('click', async () => { await sb.auth.signOut({ scope: 'local' }); location.reload(); });
if (!configurado) { falla('El portal todavía no está conectado a la base de datos.'); $$<HTMLButtonElement>('button').forEach((b) => (b.disabled = true)); }
else sb.auth.getSession().then(({ data }) => { if (data.session) seguir(); });
