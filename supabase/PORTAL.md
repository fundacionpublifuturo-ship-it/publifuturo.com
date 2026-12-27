# Portal PubliFuturo: instalación en Supabase

Aplicado el 2026-12-27: pasos 1 a 5 y 9 (la dirección y la clave publicable van en `buildCommand` de `vercel.json`, no en variables de Vercel). Falta la primera persona de Dirección (6 y 7) y lo que sigue. Orden completo:

1. **Copia de seguridad** del proyecto `ridywcwtoikfjrbrljmh`.
2. **Authentication → Sign In / Providers:** apagar «Allow new users to sign up». Contraseña mínima de 12 caracteres y protección contra contraseñas filtradas, si el plan la incluye.
3. **Authentication → Multi-Factor:** activar TOTP.
4. **Authentication → URL Configuration:** Site URL `https://www.publifuturo.com` y redirección `https://www.publifuturo.com/admin/clave/`.
5. Aplicar `supabase/migrations/` en orden. No tocan `app_state`.
6. **Primera persona de Dirección** (SQL Editor, una sola vez, con el correo real):
   ```sql
   insert into public.invitaciones (correo, nombre, rol) values ('correo@ejemplo.com', 'Nombre', 'direccion');
   ```
   Si ese correo ya tiene cuenta confirmada, crear el perfil:
   ```sql
   insert into public.perfiles (user_id, nombre, correo, rol)
   select id, 'Nombre', lower(email), 'direccion' from auth.users where lower(email) = 'correo@ejemplo.com';
   ```
7. **Authentication → Users → Invite:** en el enlace del correo la persona crea su contraseña; al entrar activa el código de 6 dígitos.
8. Las demás personas se autorizan en el portal (Usuarios) y luego se invitan igual.
9. En Vercel: `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_KEY` (la publicable, nunca la `service_role`). `PUBLIC_FORMULARIO=1` solo cuando la política de datos esté vigente.

10. **Certificados:** en el portal, Empresa → quién firma, cargo y firma (PNG transparente). La firma vive solo en la base; no se guarda en el repositorio. Después, `PUBLIC_VERIFICAR=1` en Vercel.
11. **Contenido web:** `PUBLIC_CONTENIDO=1` en Vercel. El sitio lee lo publicado al construirse, así que cada cambio necesita una nueva publicación en Vercel. Si la base no responde, la construcción falla y queda en línea la versión anterior.

## Probar en este equipo

```
npm run build
npm run portal:local
```

Abre `http://localhost:4345/prueba`: lista los accesos de prueba y sus códigos. Los datos son inventados y se borran al cerrar.

`npm run portal:probar` revisa qué puede y qué no puede hacer cada rol.
