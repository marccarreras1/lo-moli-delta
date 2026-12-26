/** Exportaciones: PNG de la vista, planta SVG y configuración JSON. */
import type { Layout } from '../data/types';
import { planSvg, type PlanOptions } from '../plan/planSvg';
import { bathPlanSvg } from '../plan/bathPlan';
import { glRef } from '../viewer/support';
import { makeZip } from './zip';

export const AVISO = 'Modelo de estudio y visualización. No es un proyecto técnico de ejecución.';
export const APP_VERSION = '0.3.0';

const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function exportName(kind: string, projectName: string, variantName: string, ext: string) {
  const date = new Date().toISOString().slice(0, 10);
  return `${slug(projectName)}_v${slug(APP_VERSION)}_${slug(variantName)}_${slug(kind)}_${date}.${ext}`;
}

/**
 * Cómo se entregan los archivos:
 *  - «claude»: dentro de claude.ai, con la capacidad «downloads» (el visitante confirma la descarga);
 *  - «enlace»: fuera de claude.ai (desarrollo local o servidor propio), con un enlace de descarga;
 *  - «no»: la vista no permite descargar: se ocultan los botones.
 */
export type ExportMode = 'claude' | 'enlace' | 'no';
interface DownloadsApi { save: (r: { filename: string; data: Blob | string | ArrayBuffer }) => Promise<{ status: string }> }
let downloadsApi: DownloadsApi | null = null;

export async function detectExport(): Promise<ExportMode> {
  const claude = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
  if (!claude?.use) return 'enlace';
  try {
    downloadsApi = (await claude.use('downloads')) as DownloadsApi | null;
  } catch {
    downloadsApi = null;
  }
  return downloadsApi ? 'claude' : 'no';
}

export async function download(name: string, data: Blob | string, type = 'application/octet-stream') {
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data;
  if (downloadsApi) {
    try {
      await downloadsApi.save({ filename: name, data: blob });
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'declined') throw new Error('Descarga cancelada.');
      if (code === 'rate_limited') throw new Error('Ya hay una descarga esperando confirmación: acéptala o ciérrala y vuelve a intentarlo en unos segundos.');
      const ext = name.split('.').pop()?.toUpperCase() ?? '';
      if (code === 'rejected_extension' || code === 'extension_not_enabled') throw new Error(`El formato ${ext} no se puede descargar desde esta vista.`);
      throw new Error('No se pudo descargar el archivo en esta vista.');
    }
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * PNG de la vista actual con un pie que identifica proyecto, vista, variante y versión.
 * `scale` > 1 genera una captura de alta resolución (se vuelve a dibujar a más píxeles y se
 * restaura el visor), distinta del modo interactivo.
 */
export async function exportPng(projectName: string, variantName: string, viewLabel: string, scale = 1) {
  const gl = glRef.current;
  if (!gl || !glRef.scene || !glRef.camera) throw new Error('El visor 3D no está disponible.');
  const prevRatio = gl.getPixelRatio();
  // sin importar three aquí (se carga solo con el visor)
  const size = { x: Math.round(gl.domElement.width / prevRatio), y: Math.round(gl.domElement.height / prevRatio) };
  const target = Math.min(scale, 4096 / Math.max(size.x, size.y));
  if (scale > 1 && target > prevRatio) {
    gl.setPixelRatio(target);
    gl.setSize(size.x, size.y, false);
  }
  gl.render(glRef.scene, glRef.camera);
  const src = document.createElement('canvas');
  src.width = gl.domElement.width;
  src.height = gl.domElement.height;
  src.getContext('2d')!.drawImage(gl.domElement, 0, 0);
  if (gl.getPixelRatio() !== prevRatio) {
    gl.setPixelRatio(prevRatio);
    gl.setSize(size.x, size.y, false);
    gl.render(glRef.scene, glRef.camera);
  }
  await savePngWithFooter(src, projectName, variantName, viewLabel, scale > 1 ? '-alta' : '');
}

/** Añade el pie (proyecto, vista, variante, aviso) a una imagen del visor y la descarga en PNG. */
export async function savePngWithFooter(src: HTMLCanvasElement, projectName: string, variantName: string, viewLabel: string, suffix = '', extra = '') {
  if (src.width < 2 || src.height < 2) throw new Error('El visor no tiene tamaño visible: no se ha exportado nada.');
  const foot = Math.round(Math.max(48, src.height * 0.06));
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height + foot;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fefdfb';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(src, 0, 0);
  // comprobación: la imagen no puede estar vacía (un único color)
  const sample = ctx.getImageData(0, 0, src.width, src.height).data;
  let varied = false;
  for (let i = 4; i < sample.length; i += 4 * 97) if (Math.abs(sample[i] - sample[0]) > 6 || Math.abs(sample[i + 1] - sample[1]) > 6) { varied = true; break; }
  if (!varied) throw new Error('La vista está vacía: no se ha exportado la imagen.');
  const fs = Math.round(foot * 0.32);
  ctx.fillStyle = '#252923';
  ctx.font = `600 ${fs}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText(`${projectName} · ${viewLabel} · ${variantName}`, fs, src.height + fs * 1.3);
  ctx.fillStyle = '#687066';
  ctx.font = `400 ${Math.round(fs * 0.8)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.fillText(`${extra ? `${extra} · ` : ''}Estudio v${APP_VERSION} · ${new Date().toLocaleString('es-ES')} · ${AVISO}`, fs, src.height + fs * 2.5);
  const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo generar el PNG.'))), 'image/png'));
  await download(exportName(`${slug(viewLabel)}${suffix}`, projectName, variantName, 'png'), blob);
}

/**
 * Modelo 3D en GLB con materiales y texturas, dentro de un ZIP (el formato GLB no se puede
 * descargar directamente desde claude.ai). Se exporta la escena tal como se ve.
 */
export async function exportGlb(projectName: string, variantName: string) {
  const scene = glRef.scene;
  if (!scene) throw new Error('El visor 3D no está disponible.');
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
  const exporter = new GLTFExporter();
  const glb = (await exporter.parseAsync(scene, { binary: true, onlyVisible: true, maxTextureSize: 1024 })) as ArrayBuffer;
  const name = exportName('modelo', projectName, variantName, 'glb');
  const readme = `${projectName} · ${variantName}\nModelo 3D exportado desde el estudio v${APP_VERSION} el ${new Date().toLocaleString('es-ES')}.\nUnidades: metros. Eje Y hacia arriba.\n${AVISO}\n`;
  const zip = makeZip([{ name, data: new Uint8Array(glb) }, { name: 'LEEME.txt', data: new TextEncoder().encode(readme) }]);
  await download(name.replace(/\.glb$/, '.zip'), new Blob([zip], { type: 'application/zip' }));
}


export async function exportSvg(layout: Layout, opts: Omit<PlanOptions, 'forExport' | 'overlay' | 'selection'>, variantName: string) {
  const svg = planSvg(layout, {
    ...opts, selection: null, overlay: null,
    forExport: { title: `${layout.name} · ${(layout.levels.find((l) => l.id === opts.levelId) ?? layout.levels[0])?.name ?? 'Planta'}`, subtitle: `${variantName} · estudio v${APP_VERSION} · ${new Date().toLocaleDateString('es-ES')}` },
  });
  await download(exportName(`planta-${(layout.levels.find((l) => l.id === opts.levelId) ?? layout.levels[0])?.name ?? ''}`, layout.name, variantName, 'svg'), `<?xml version="1.0" encoding="UTF-8"?>\n${svg}`, 'image/svg+xml');
}

/** varios SVG en un solo ZIP: una sola descarga (en claude.ai cada descarga pide confirmación) */
async function downloadSvgZip(zipName: string, files: { name: string; svg: string }[]) {
  const enc = new TextEncoder();
  const zip = makeZip(files.map((f) => ({ name: f.name, data: enc.encode(`<?xml version="1.0" encoding="UTF-8"?>\n${f.svg}`) })));
  await download(zipName, new Blob([zip], { type: 'application/zip' }));
}

export async function exportElevationsSvg(layout: Layout, variantName: string, finishes?: Record<string, string>) {
  const { elevationSvg, FACADES } = await import('../plan/elevationSvg');
  await downloadSvgZip(exportName('alzados', layout.name, variantName, 'zip'), FACADES.map((f) => ({
    name: exportName(`alzado-${f.id === 'A' || f.id === 'B' ? `frontal-${f.id}` : `lateral-${f.id}`}`, layout.name, variantName, 'svg'),
    svg: elevationSvg(layout, f.id, { forExport: true, variantName, finishes }),
  })));
}

export async function exportSheetSet(layout: Layout, variantName: string, finishes?: Record<string, string>) {
  const { sheetSet } = await import('../plan/sheets');
  const sheets = sheetSet(layout, { forExport: true, variantName, finishes });
  await downloadSvgZip(exportName('juego-de-planos-svg', layout.name, variantName, 'zip'), sheets.map((s) => ({ name: exportName(`${s.id}-${s.name}`, layout.name, variantName, 'svg'), svg: s.svg })));
}

/** tamaño de papel de un SVG en mm (atributos width/height en mm; si no, por su viewBox a 1:50) */
function svgPaper(svg: string): { w: number; h: number } {
  const head = svg.slice(0, svg.indexOf('>') + 1);
  const mm = (k: string) => Number(new RegExp(`\\s${k}="([\\d.]+)mm"`).exec(head)?.[1]);
  const w = mm('width');
  const h = mm('height');
  if (w > 0 && h > 0) return { w, h };
  const vb = /viewBox="([-\d.]+)\s+([-\d.]+)\s+([\d.]+)\s+([\d.]+)"/.exec(head);
  return vb ? { w: Number(vb[3]) * 20, h: Number(vb[4]) * 20 } : { w: 420, h: 297 };
}

/** dibuja un SVG en un lienzo a `pxPerMm` sobre fondo blanco y lo devuelve en PNG */
async function rasterSvg(svg: string, paper: { w: number; h: number }, pxPerMm: number): Promise<string> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('No se pudo dibujar el plano.')); img.src = url; });
    const c = document.createElement('canvas');
    c.width = Math.round(paper.w * pxPerMm);
    c.height = Math.round(paper.h * pxPerMm);
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('El navegador no permite dibujar el plano.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Juego de planos en un solo PDF: plantas y alzados a escala 1:50 (cada página del tamaño de su
 * lámina) y la planta acotada del baño. Las láminas se rasterizan a ≈200 ppp.
 */
export async function exportPlansPdf(layout: Layout, variantName: string, finishes?: Record<string, string>) {
  const [{ sheetSet }, { jsPDF }] = await Promise.all([import('../plan/sheets'), import('jspdf')]);
  const pages = sheetSet(layout, { forExport: true, variantName, finishes }).map((s) => ({ title: `${s.id} · ${s.name}`, svg: s.svg }));
  const bath = bathPlanSvg(layout, { forExport: true });
  if (bath) pages.push({ title: 'Baño acotado', svg: bath });
  if (!pages.length) throw new Error('No hay planos que exportar.');
  let doc: InstanceType<typeof jsPDF> | null = null;
  for (const p of pages) {
    const paper = svgPaper(p.svg);
    // ≈200 ppp, con un tope de 6000 px por lado para no agotar la memoria en móviles
    const pxPerMm = Math.min(7.87, 6000 / Math.max(paper.w, paper.h));
    const png = await rasterSvg(p.svg, paper, pxPerMm);
    const orientation = paper.w >= paper.h ? 'landscape' : 'portrait';
    if (!doc) doc = new jsPDF({ unit: 'mm', format: [paper.w, paper.h], orientation, compress: true });
    else doc.addPage([paper.w, paper.h], orientation);
    doc.addImage(png, 'PNG', 0, 0, paper.w, paper.h, undefined, 'FAST');
  }
  doc!.setProperties({ title: `${layout.name} · planos · ${variantName}`, subject: AVISO, creator: `Estudio v${APP_VERSION}` });
  await download(exportName('planos', layout.name, variantName, 'pdf'), doc!.output('blob'), 'application/pdf');
}

/**
 * Juego para imprimir en A3 a 1:75: plantas, plantas acotadas y los cuatro alzados, cada lámina centrada en una
 * hoja A3 apaisada (420 × 297 mm). Es el mismo juego que se prepara para la obra.
 */
export async function exportPlansA3Pdf(layout: Layout, variantName: string, finishes?: Record<string, string>) {
  const [{ planSheetSvg }, { elevationSvg, FACADES }, { jsPDF }] = await Promise.all([import('../plan/sheets'), import('../plan/elevationSvg'), import('jspdf')]);
  const o = { forExport: true, variantName, finishes, escala: 75 };
  const levels = [...layout.levels].sort((a, b) => a.elevation - b.elevation);
  const svgs = [
    ...levels.map((l) => planSheetSvg(layout, l.id, o)),
    ...levels.map((l) => planSheetSvg(layout, l.id, { ...o, cotas: true })),
    ...FACADES.map((f) => elevationSvg(layout, f.id, o)),
  ];
  const A3 = { w: 420, h: 297 };
  const doc = new jsPDF({ unit: 'mm', format: 'a3', orientation: 'landscape', compress: true });
  for (const [k, svg] of svgs.entries()) {
    const paper = svgPaper(svg);
    const f = Math.min(1, (A3.w - 10) / paper.w, (A3.h - 10) / paper.h);
    const w = paper.w * f;
    const h = paper.h * f;
    const png = await rasterSvg(svg, paper, Math.min(7.87, 6000 / Math.max(paper.w, paper.h)));
    if (k) doc.addPage('a3', 'landscape');
    doc.addImage(png, 'PNG', (A3.w - w) / 2, (A3.h - h) / 2, w, h, undefined, 'FAST');
  }
  doc.setProperties({ title: `${layout.name} · planos A3 1:75 · ${variantName}`, subject: AVISO, creator: `Estudio v${APP_VERSION}` });
  await download(exportName('planos-A3-1-75', layout.name, variantName, 'pdf'), doc.output('blob'), 'application/pdf');
}

export async function exportBathSvg(layout: Layout, variantName: string) {
  const svg = bathPlanSvg(layout, { forExport: true });
  if (!svg) throw new Error('El proyecto no tiene baño.');
  await download(exportName('bano-acotado', layout.name, variantName, 'svg'), `<?xml version="1.0" encoding="UTF-8"?>\n${svg}`, 'image/svg+xml');
}

export async function exportJson(config: unknown, projectName: string, variantName: string) {
  await download(exportName('configuracion', projectName, variantName, 'json'), JSON.stringify(config, null, 2), 'application/json');
}
