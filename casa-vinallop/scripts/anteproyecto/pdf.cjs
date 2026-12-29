const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.argv[2],{waitUntil:'load'});await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
await p.pdf({path:process.argv[3],preferCSSPageSize:true,printBackground:true,displayHeaderFooter:process.argv[5]!=='sin-pie',
headerTemplate:'<div></div>',
footerTemplate:'<div style="font-size:7px;color:#777;width:100%;padding:0 15mm;display:flex;justify-content:space-between;font-family:Helvetica,Arial"><span>Anteproyecto · Casa Vinallop · Lo Molí · Delta · '+process.argv[4]+' · documento de trabajo, sin firma técnica</span><span class="pageNumber"></span></div>'});
await b.close();})();
