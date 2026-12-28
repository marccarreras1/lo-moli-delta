// Pasa a PNG las maquetas estructurales (axo-A.svg, axo-B.svg) para incrustarlas en el documento
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 820 } });
  for (const f of process.argv.slice(2)) { await p.goto('file://' + f); await p.screenshot({ path: f.replace('.svg', '.png') }); }
  await b.close();
})();
