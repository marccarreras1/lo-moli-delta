/**
 * Capturas de las vistas preparadas sobre la compilación (vite preview), para revisión visual.
 *   npm run build && node scripts/views.mjs [filtro] [--ambiente=dia|tarde|noche] [--opciones=json]
 * Guarda las imágenes en ./screenshots/vistas/.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const PORT = 4181;
const OUT = new URL('../screenshots/vistas/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const filter = args.find((a) => !a.startsWith('--')) ?? '';
const ambience = (args.find((a) => a.startsWith('--ambiente=')) ?? '--ambiente=dia').split('=')[1];
const options = JSON.parse((args.find((a) => a.startsWith('--opciones=')) ?? '--opciones={}').slice(11));
const suffix = (args.find((a) => a.startsWith('--sufijo=')) ?? '--sufijo=').split('=')[1];
const calidad = (args.find((a) => a.startsWith('--calidad=')) ?? '--calidad=alta').split('=')[1];
const model = (args.find((a) => a.startsWith('--modelo=')) ?? '--modelo=vinallop').split('=')[1];
// --limpio: sin la interfaz del visor (botones, títulos, mandos), solo la imagen del modelo
const limpio = args.includes('--limpio');
// --visual=json: ajustes del visor (p. ej. {"lightIntensity":1.6,"lampDimmer":0}); --forzar-ambiente: el ambiente
// elegido manda también sobre las vistas que traen el suyo (las de noche salen de día con --ambiente=dia)
const visual = JSON.parse((args.find((a) => a.startsWith('--visual=')) ?? '--visual={}').slice(9));
const forzar = args.includes('--forzar-ambiente');

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe', detached: true });
const stop = () => { try { process.kill(-server.pid); } catch { /* ya detenido */ } };
process.on('exit', stop);
await new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('preview no arrancó')), 20000);
  server.stdout.on('data', (d) => { if (String(d).includes(String(PORT))) { clearTimeout(t); res(); } });
});

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// --escala=2: capturas al doble de resolución (para imprimir en A3)
const escala = Number((args.find((a) => a.startsWith('--escala=')) ?? '--escala=1').split('=')[1]);
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: escala });
const page = await ctx.newPage();
page.setDefaultTimeout(300000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(`http://localhost:${PORT}/?diagnostico`);
await page.waitForFunction(() => document.querySelector('canvas') && !document.querySelector('.state-center.loading'), null, { timeout: 60000 });
await page.evaluate((m) => window.__store.getState().setVisual('modelSource', m), model);
await page.waitForTimeout(3000);
await page.evaluate(({ ambience, options, calidad, visual }) => {
  const s = window.__store.getState();
  s.setVisual('helpDismissed', true);
  s.setVisual('quality', calidad);
  s.setVisual('ambience', ambience);
  s.setVisual('showLabels', false);
  s.setVisual('showDims', false);
  for (const [k, v] of Object.entries(options)) k === 'cubierta' ? s.setRoof(v) : s.setOption(k, v);
  for (const [k, v] of Object.entries(visual)) s.setVisual(k, v);
}, { ambience, options, calidad, visual });
await page.waitForTimeout(1500);
const views = await page.evaluate(() => {
  // las vistas preparadas están en el proyecto activo
  const m = window.__visor;
  return m ? null : null;
});
void views;
const ids = await page.evaluate(() => [...document.querySelectorAll('[data-view]')].map((b) => [b.getAttribute('data-view'), b.getAttribute('data-view-tab')]));
let first = true;
for (const [id, tab] of ids) {
  // filtro: uno o varios trozos de id separados por comas
  if (filter && !filter.split(',').some((f) => id.includes(f))) continue;
  await page.evaluate(({ id, tab }) => window.__store.getState().goView(id, tab), { id, tab });
  if (forzar) await page.evaluate((amb) => window.__store.getState().setVisual('ambience', amb), ambience);
  // la primera vista (y el cambio de modo) tarda más con el renderizado por software
  // --entre=ms: espera entre vistas (con el renderizado por software la cámara tarda en llegar)
  await page.waitForTimeout(first ? Number((args.find((a) => a.startsWith('--espera=')) ?? '--espera=9000').split('=')[1]) : Number((args.find((a) => a.startsWith('--entre=')) ?? '--entre=12000').split('=')[1]));
  first = false;
  if (forzar) {
    // la vista puede volver a poner su ambiente al llegar: se fuerza otra vez y se deja que cargue el cielo
    await page.evaluate((amb) => window.__store.getState().setVisual('ambience', amb), ambience);
    await page.waitForTimeout(6000);
  }
  if (errors.length) console.log('errores en', id, errors.slice(-3).join(' | ').slice(0, 600));
  // con el renderizado por software el bucle continuo no deja capturar: se congela el último fotograma
  await page.evaluate(() => window.__visor?.setFrameloop?.('never'));
  await page.waitForTimeout(800);
  if (limpio) {
    await page.addStyleTag({ content: '.overlay-tl,.overlay-tr,.overlay-br,.walk-pad,.help,.aviso,.room-toast,.ui-restore,.label3d,.html-label{display:none!important}' });
    await page.locator('main.viewport').screenshot({ path: `${OUT}${id}${suffix ? `-${suffix}` : ''}.png` });
  } else await page.screenshot({ path: `${OUT}${id}${suffix ? `-${suffix}` : ''}.png` });
  await page.evaluate(() => window.__visor?.setFrameloop?.('always'));
  console.log('✔', id);
}
if (errors.length) console.log('Errores:', errors.slice(0, 5).join('\n'));
await browser.close();
stop();
process.exit(0);
