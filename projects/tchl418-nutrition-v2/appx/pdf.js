const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/work/tchl418v2/appx/appx.html');await p.waitForTimeout(1200);
const over=await p.evaluate(()=>[...document.querySelectorAll('.page')].map((pg,i)=>{const r=pg.getBoundingClientRect();let m=0;pg.querySelectorAll('*').forEach(e=>{if(e.closest('.ft'))return;const q=e.getBoundingClientRect();if(q.height)m=Math.max(m,q.bottom-r.top)});return [i,Math.round(m),Math.round(r.height)]}).filter(x=>x[1]>x[2]-55));
console.log('overflow',JSON.stringify(over));
await p.pdf({path:'/home/user/work/tchl418v2/appx/appx.pdf',preferCSSPageSize:true,printBackground:true});await b.close();})();
