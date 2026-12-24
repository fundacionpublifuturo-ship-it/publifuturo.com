// Las imágenes de los casos viajan en la base y aquí se vuelven archivos del sitio.
import type { APIRoute } from 'astro';
import { REMOTO } from '../../data/remoto';
const con = REMOTO.casos.filter((c: any) => /^data:image\/webp;base64,/.test(c.imagen || ''));
export const getStaticPaths = () => con.map((c: any) => ({ params: { slug: c.slug }, props: { b: c.imagen.split(',')[1] } }));
export const GET: APIRoute = ({ props }) => new Response(Buffer.from(props.b, 'base64'), { headers: { 'content-type': 'image/webp' } });
