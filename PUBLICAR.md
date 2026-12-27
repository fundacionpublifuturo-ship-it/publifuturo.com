# Publicar el sitio nuevo

`main` es lo que está en línea. El sitio nuevo se trabaja en una rama aparte. Al llegar a `main`, Vercel publica solo.

Se puede publicar en dos momentos: **primero el sitio** y **después el portal**. El sitio funciona completo sin la base de datos.

## Parte 1. El sitio

1. **Entrar a GitHub con la cuenta de la Fundación** en este equipo, sin afectar las otras cuentas (PowerShell):
   ```powershell
   $env:GH_CONFIG_DIR = "$HOME\.gh-publifuturo"; gh auth login --hostname github.com --git-protocol https --web
   ```
2. **Subir la rama** `web-nueva`. Vercel crea una dirección de prueba; `publifuturo.com` no cambia.
3. **Revisar esa dirección** en el celular y medir la velocidad ahí.
4. **Con la orden de publicar:** unir `web-nueva` con `main`.
5. **Después:** abrir el inicio, un servicio, `/demo`, `/portafolio` y un enlace viejo como `/#/servicios/campanas`. Enviar `https://www.publifuturo.com/sitemap-index.xml` en Google Search Console.

No sirve subir los archivos a mano por la web de GitHub: son más de cien, en carpetas, y varios cambian de lugar.

**Si algo sale mal:** Vercel → Deployments → la versión anterior → Instant Rollback. Vuelve en segundos.

Los textos legales pueden salir como borrador: lo dicen en pantalla y Google no los indexa. Para darlos por vigentes, completar el NIT y poner `borrador: false` en `src/content/legal/`; ahí también hay que quitar `legal` del filtro del sitemap en `astro.config.mjs`.

## Parte 2. El portal

Seguir [supabase/PORTAL.md](supabase/PORTAL.md). Orden: cerrar el registro público, copia de seguridad, migraciones, primera persona de Dirección, variables en Vercel y prueba con cada rol.

## Variables en Vercel

| Variable | Cuándo |
|---|---|
| `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_KEY` | Con el portal. Es la clave publicable, nunca la `service_role` |
| `PUBLIC_VERIFICAR=1` | Cuando se emitan certificados desde el portal |
| `PUBLIC_FORMULARIO=1` | Cuando la política de datos esté vigente |
| `PUBLIC_CONTENIDO=1` | Cuando se edite el sitio desde el portal |
| `PUBLIC_GA4_ID`, `PUBLIC_GOOGLE_ADS_ID`, `PUBLIC_META_PIXEL_ID` | Al empezar campañas |

Después de cambiar una variable hay que volver a publicar en Vercel (Redeploy).

## Comprobar antes de subir

```
npm run build          # construye y revisa la política de seguridad
npm run portal:probar  # permisos por rol
```
