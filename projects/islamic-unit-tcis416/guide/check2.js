const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:1200}});
await p.goto('file://'+__dirname+'/guide.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
console.log(await p.evaluate(()=>[...document.querySelectorAll('.page')].map(pg=>{const f=pg.querySelector('.foot');if(!f)return null;const d=f.getBoundingClientRect().bottom-pg.getBoundingClientRect().bottom;return d>1?pg.dataset.pn+':+'+Math.round(d):null}).filter(Boolean).join(' ')||'fits'));await b.close();})();
