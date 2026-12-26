/**
 * Sección «Pendientes»: lo que está abierto en la obra, quién lo resuelve y su estado, para llevarlo a las
 * reuniones. La lista inicial está en data/pendientes.ts; el estado, las notas y los pendientes añadidos se guardan
 * solo en este navegador.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  PENDIENTES, PENDIENTE_ESTADOS, PENDIENTE_QUIEN, PENDIENTE_TEMAS,
  type Pendiente, type PendienteEstado, type PendientePrioridad, type PendienteQuien, type PendienteTema,
} from '../data/pendientes';
import { Icon } from '../ui/icons';
import '../gestion/gestion.css';

const KEY = 'casa-vinallop/estudio/v2/pendientes';
const TODOS = '__todos';

interface Seguimiento { estado: PendienteEstado; nota: string; actualizado: string }
interface Guardado { seg: Record<string, Seguimiento>; propios: Pendiente[] }

const hoy = () => new Date().toISOString().slice(0, 10);
const fmt = (d: string) => (d ? d.split('-').reverse().join('/') : '');

function cargar(): Guardado {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Guardado>;
    const seg: Record<string, Seguimiento> = {};
    for (const [k, v] of Object.entries(o.seg ?? {})) {
      if (v && (PENDIENTE_ESTADOS as readonly string[]).includes(v.estado)) seg[k] = { estado: v.estado, nota: String(v.nota ?? ''), actualizado: String(v.actualizado ?? '') };
    }
    const propios = Array.isArray(o.propios) ? o.propios.filter((x) => x && typeof x.id === 'string' && typeof x.titulo === 'string') : [];
    return { seg, propios };
  } catch {
    return { seg: {}, propios: [] };
  }
}

const PRIORIDADES: { id: PendientePrioridad; label: string }[] = [
  { id: 'alta', label: 'Prioridad alta' }, { id: 'media', label: 'Prioridad media' }, { id: 'baja', label: 'Prioridad baja' },
];
const TONO: Record<PendienteEstado, string> = { abierto: 'gx-warn', 'en curso': 'gx-info', resuelto: 'gx-ok' };

export function PendientesPage() {
  const [g, setG] = useState<Guardado>(cargar);
  const [estado, setEstado] = useState<string>('pendientes');
  const [quien, setQuien] = useState<string>(TODOS);
  const [copiado, setCopiado] = useState('');
  const [nuevo, setNuevo] = useState<{ titulo: string; quien: PendienteQuien; prioridad: PendientePrioridad; tema: PendienteTema } | null>(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(g)); } catch { /* sin almacenamiento */ }
  }, [g]);

  const todos = useMemo(() => [...PENDIENTES, ...g.propios], [g.propios]);
  const est = (id: string): Seguimiento => g.seg[id] ?? { estado: 'abierto', nota: '', actualizado: '' };
  const set = (id: string, patch: Partial<Seguimiento>) => setG((x) => ({ ...x, seg: { ...x.seg, [id]: { ...est(id), ...patch, actualizado: hoy() } } }));
  const cuenta = (e: PendienteEstado) => todos.filter((p) => est(p.id).estado === e).length;
  const visibles = todos.filter((p) => {
    const e = est(p.id).estado;
    const okE = estado === TODOS || (estado === 'pendientes' ? e !== 'resuelto' : e === estado);
    return okE && (quien === TODOS || p.quien === quien);
  });

  const copiar = async () => {
    const abiertos = todos.filter((p) => est(p.id).estado !== 'resuelto' && (quien === TODOS || p.quien === quien));
    const txt = [
      `Pendientes de la obra · Casa Vinallop · ${fmt(hoy())}`,
      ...PRIORIDADES.flatMap((pr) => {
        const l = abiertos.filter((p) => p.prioridad === pr.id);
        return l.length ? ['', `${pr.label.toUpperCase()}`, ...l.map((p) => `• ${p.titulo} (${p.quien}${est(p.id).estado === 'en curso' ? ', en curso' : ''})${est(p.id).nota ? ` — ${est(p.id).nota}` : ''}`)] : [];
      }),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopiado(`Copiados ${abiertos.length} pendientes: pégalos en un mensaje o un correo.`);
    } catch {
      setCopiado('El navegador no deja copiar. Selecciona el texto de la lista a mano.');
    }
  };

  const anadir = () => {
    if (!nuevo?.titulo.trim()) return;
    const p: Pendiente = { id: `propio-${Date.now().toString(36)}`, titulo: nuevo.titulo.trim(), detalle: '', quien: nuevo.quien, tema: nuevo.tema, prioridad: nuevo.prioridad, desde: hoy() };
    setG((x) => ({ ...x, propios: [...x.propios, p] }));
    setNuevo(null);
  };
  const quitar = (id: string) => setG((x) => {
    const seg = { ...x.seg };
    delete seg[id];
    return { seg, propios: x.propios.filter((p) => p.id !== id) };
  });

  return (
    <div className="gx-page" data-testid="pendientes">
      <div className="gx-inner">
        <header className="gx-head">
          <div className="gx-head-text">
            <span className="eyebrow">Seguimiento de la obra</span>
            <h1>Pendientes</h1>
          </div>
          <div className="gx-head-actions">
            <button type="button" className="btn" onClick={copiar} data-action="pendientes-copiar"><Icon name="download" size={16} /> Copiar la lista</button>
            <button type="button" className="btn primary" onClick={() => setNuevo({ titulo: '', quien: 'Propiedad', prioridad: 'media', tema: 'Obra' })} data-action="pendientes-nuevo"><Icon name="plus" size={16} /> Añadir</button>
          </div>
        </header>
        <p className="hint">
          Lo que está abierto, quién lo resuelve y su estado, para llevarlo a las reuniones de obra. Los puntos de estructura vienen de un predimensionado orientativo, no de un técnico.
          El estado y las notas se guardan solo en este navegador.
        </p>
        {copiado && <p className="callout" role="status">{copiado}</p>}

        {nuevo && (
          <div className="gx-card" data-testid="pendiente-nuevo">
            <h2>Nuevo pendiente</h2>
            <div className="gx-form">
              <div className="gx-field wide"><label htmlFor="pn-t">Qué hay que resolver</label><input id="pn-t" value={nuevo.titulo} autoFocus onChange={(e) => setNuevo({ ...nuevo, titulo: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') anadir(); }} /></div>
              <div className="gx-field"><label htmlFor="pn-q">Quién</label><select id="pn-q" value={nuevo.quien} onChange={(e) => setNuevo({ ...nuevo, quien: e.target.value as PendienteQuien })}>{PENDIENTE_QUIEN.map((q) => <option key={q}>{q}</option>)}</select></div>
              <div className="gx-field"><label htmlFor="pn-p">Prioridad</label><select id="pn-p" value={nuevo.prioridad} onChange={(e) => setNuevo({ ...nuevo, prioridad: e.target.value as PendientePrioridad })}>{PRIORIDADES.map((x) => <option key={x.id} value={x.id}>{x.id}</option>)}</select></div>
              <div className="gx-field"><label htmlFor="pn-m">Tema</label><select id="pn-m" value={nuevo.tema} onChange={(e) => setNuevo({ ...nuevo, tema: e.target.value as PendienteTema })}>{PENDIENTE_TEMAS.map((t) => <option key={t}>{t}</option>)}</select></div>
            </div>
            <div className="row wrap">
              <button type="button" className="btn primary" disabled={!nuevo.titulo.trim()} onClick={anadir}>Añadir</button>
              <button type="button" className="btn" onClick={() => setNuevo(null)}>Cancelar</button>
            </div>
          </div>
        )}

        <div className="chips pend-chips" role="group" aria-label="Filtrar por estado">
          <button type="button" className={`chip${estado === 'pendientes' ? ' on' : ''}`} aria-pressed={estado === 'pendientes'} onClick={() => setEstado('pendientes')}>Sin resolver ({cuenta('abierto') + cuenta('en curso')})</button>
          {PENDIENTE_ESTADOS.map((e) => (
            <button key={e} type="button" className={`chip${estado === e ? ' on' : ''}`} aria-pressed={estado === e} onClick={() => setEstado(e)}>{e} ({cuenta(e)})</button>
          ))}
          <button type="button" className={`chip${estado === TODOS ? ' on' : ''}`} aria-pressed={estado === TODOS} onClick={() => setEstado(TODOS)}>Todos ({todos.length})</button>
        </div>
        <div className="chips pend-chips" role="group" aria-label="Filtrar por quién lo resuelve">
          {[TODOS, ...PENDIENTE_QUIEN].map((q) => (
            <button key={q} type="button" className={`chip${quien === q ? ' on' : ''}`} aria-pressed={quien === q} onClick={() => setQuien(q)}>
              {q === TODOS ? 'Todos' : q} ({todos.filter((p) => (q === TODOS || p.quien === q) && est(p.id).estado !== 'resuelto').length})
            </button>
          ))}
        </div>

        {PRIORIDADES.map((pr) => {
          const l = visibles.filter((p) => p.prioridad === pr.id);
          if (!l.length) return null;
          return (
            <section key={pr.id} className="pend-grupo" aria-label={pr.label}>
              <h2 className="gx-h2">{pr.label} <span className="hint">· {l.length}</span></h2>
              <div className="pend-lista">
                {l.map((p) => {
                  const s = est(p.id);
                  return (
                    <article key={p.id} className={`gx-card pend pend-${s.estado.replace(' ', '-')}`} data-pendiente={p.id}>
                      <div className="pend-cab">
                        <h3 className="pend-titulo">{p.titulo}</h3>
                        <span className={`gx-badge ${TONO[s.estado]}`}>{s.estado}</span>
                      </div>
                      <p className="pend-meta">{p.quien} · {p.tema} · desde {fmt(p.desde)}{s.actualizado ? ` · actualizado ${fmt(s.actualizado)}` : ''}</p>
                      {p.detalle && <p className="pend-detalle">{p.detalle}</p>}
                      <div className="pend-acciones">
                        <div className="segmented" role="group" aria-label={`Estado de «${p.titulo}»`}>
                          {PENDIENTE_ESTADOS.map((e) => (
                            <button key={e} type="button" className={s.estado === e ? 'on' : ''} aria-pressed={s.estado === e} onClick={() => set(p.id, { estado: e })}>{e}</button>
                          ))}
                        </div>
                        {p.id.startsWith('propio-') && <button type="button" className="btn ghost" onClick={() => quitar(p.id)}>Quitar</button>}
                      </div>
                      <label className="pend-nota">
                        <span className="sr-only">Nota sobre «{p.titulo}»</span>
                        <textarea rows={1} placeholder="Nota (qué ha dicho el constructor, fecha prevista…)" value={s.nota} onChange={(e) => set(p.id, { nota: e.target.value })} />
                      </label>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
        {!visibles.length && <p className="gx-muted">No hay pendientes con estos filtros.</p>}
      </div>
    </div>
  );
}
