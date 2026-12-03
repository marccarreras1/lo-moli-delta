/** Memoria de materiales y calidades: se lee de MEMORIA_CALIDADES.md (Markdown sencillo: títulos, tablas, listas y negritas). */
import { Fragment, type ReactNode } from 'react';
import texto from '../../MEMORIA_CALIDADES.md?raw';

/** texto en línea: **negrita** y `código` */
function inline(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean).map((p, i) => {
    if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

const celdas = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function MemoriaPage() {
  const lines = texto.split('\n');
  const out: ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim() || l.trim() === '---') continue;
    if (l.startsWith('# ')) out.push(<h1 key={i}>{inline(l.slice(2))}</h1>);
    else if (l.startsWith('## ')) out.push(<h2 key={i}>{inline(l.slice(3))}</h2>);
    else if (l.startsWith('|')) {
      const filas: string[][] = [];
      while (i < lines.length && lines[i].startsWith('|')) { if (!/^\|[\s|:-]+\|$/.test(lines[i].trim())) filas.push(celdas(lines[i])); i++; }
      i--;
      const [cab, ...cuerpo] = filas;
      out.push(
        <div key={i} className="memoria-tabla"><table>
          <thead><tr>{cab.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead>
          <tbody>{cuerpo.map((f, k) => <tr key={k}>{f.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
        </table></div>,
      );
    } else if (/^(- |\d+\. )/.test(l)) {
      const ordenada = /^\d+\. /.test(l);
      const items: string[] = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) { items.push(lines[i].replace(/^(- |\d+\. )/, '')); i++; }
      i--;
      const li = items.map((t, k) => <li key={k}>{inline(t)}</li>);
      out.push(ordenada ? <ol key={i}>{li}</ol> : <ul key={i}>{li}</ul>);
    } else out.push(<p key={i}>{inline(l)}</p>);
  }
  return <article className="memoria-page" data-testid="memoria">{out}</article>;
}
