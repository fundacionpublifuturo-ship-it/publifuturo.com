// Texto con formato sencillo → HTML seguro: ## títulos, listas, **negrita** y [enlaces](https://…).
// Todo se escapa primero, así que ningún contenido del portal puede meter código en el sitio.
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const linea = (s: string) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(((?:https:\/\/|mailto:|\/(?!\/))[^\s)]*)\)/g, '<a href="$2">$1</a>');
export const aHtml = (t: string) => t.replace(/\r/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((b) => {
  const h = b.match(/^(#{2,3}) (.+)$/); if (h) return `<h${h[1].length}>${linea(h[2])}</h${h[1].length}>`;
  const l = b.split('\n');
  if (l.every((x) => /^- /.test(x))) return `<ul>${l.map((x) => `<li>${linea(x.slice(2))}</li>`).join('')}</ul>`;
  if (l.every((x) => /^\d+\. /.test(x))) return `<ol>${l.map((x) => `<li>${linea(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
  return `<p>${l.map(linea).join(' ')}</p>`;
}).join('\n');
// Preguntas: primera línea la pregunta, debajo la respuesta, y una línea en blanco entre una y otra.
export const aPreguntas = (t: string) => t.replace(/\r/g, '').split(/\n{2,}/).map((b) => b.trim().split('\n')).filter((l) => l.length > 1 && l[0]).map(([p, ...r]) => ({ p: p.trim(), r: r.join(' ').trim() }));
export const dePreguntas = (l: { p: string; r: string }[]) => l.map((x) => `${x.p}\n${x.r}`).join('\n\n');
