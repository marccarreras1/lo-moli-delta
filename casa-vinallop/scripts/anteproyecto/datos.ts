/**
 * Anteproyecto: vuelca del modelo y de la gestión los datos que necesita el documento (variante «R11 · caracol»)
 * y las láminas del estudio (plantas, cotas y alzados) en SVG.
 *   npx vite-node scripts/anteproyecto/datos.ts <carpeta de salida>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { VINALLOP } from '../../src/data/vinallop';
import { PENDIENTES } from '../../src/data/pendientes';
import { resolveLayout } from '../../src/model/resolve';
import { planSheetSvg, sheetSet } from '../../src/plan/sheets';
import { baseVariant } from '../../src/state/store';
import { seedGestion } from '../../src/gestion/seed';

const OUT = process.argv[2];
if (!OUT) throw new Error('falta la carpeta de salida');
mkdirSync(OUT, { recursive: true });
const w = (f: string, v: unknown) => writeFileSync(`${OUT}/${f}`, typeof v === 'string' ? v : JSON.stringify(v, null, 1));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const l: any = resolveLayout(VINALLOP, { ...baseVariant(), options: { ...baseVariant().options, plantaAlta: 'caracol' } } as any);
w('layout.json', {
  options: l.options, levels: l.levels, topHeight: l.topHeight, bounds: l.bounds,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  walls: l.walls.map((x: any) => ({ id: x.id, lv: x.levelId, a: x.a, b: x.b, t: x.thickness, h: x.height, kind: x.kind, facade: x.facade, base: x.base })),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  openings: l.openings.map((o: any) => ({ id: o.id, label: o.label, wall: o.wallId, kind: o.kind, off: o.offset, w: o.width, sill: o.sill, h: o.height, sys: o.system?.type ?? null })),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  furn: l.furniture.map((f: any) => ({ id: f.id, type: f.type, label: f.label, room: f.roomId, x: f.x, y: f.y, w: f.w, d: f.d, rot: f.rot })),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  traces: l.traces.filter((t: any) => t.kind === 'obra'),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rooms: l.rooms.map((r: any) => ({ id: r.id, lv: r.levelId, name: r.name, poly: r.polygon })),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stairs: l.stairs, slabs: (l.slabs ?? []).map((s: any) => ({ id: s.id, lv: s.levelId, poly: s.polygon ?? s.points, label: s.label })),
});
w('outdoor.json', { outdoor: l.outdoor });
w('pendientes.json', PENDIENTES);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g: any = seedGestion();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
w('partidas.json', g.presupuesto.partidas.filter((p: any) => !p.noSeleccionada).map((p: any) => [p.codigo, p.descripcion, p.proveedor, p.precio ?? null]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
for (const s of sheetSet(l, { forExport: true, escala: 75 } as any)) w(`${s.name}.svg`, s.svg);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
for (const lv of ['pb', 'altell']) w(`cotas-${lv}.svg`, planSheetSvg(l, lv, { forExport: true, escala: 75, cotas: true } as any));
console.log('datos y láminas en', OUT);
