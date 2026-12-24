// Los videos del inicio se activan solos: basta con que exista public/video/inicio/<nombre>.mp4 (y su .webp de portada).
import fs from 'node:fs';
export const videoDe = (k: string) => (fs.existsSync(`public/video/inicio/${k}.mp4`) ? `/video/inicio/${k}.mp4` : undefined);
