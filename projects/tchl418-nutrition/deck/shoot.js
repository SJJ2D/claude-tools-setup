const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
await p.goto('file:///home/user/work/tchl418/deck/index.html');await p.waitForTimeout(800);
const n=await p.evaluate(()=>document.querySelectorAll('.slide').length);
for(let i=0;i<n;i++){await p.evaluate(k=>{location.hash=k;},String(i+1));await p.evaluate(k=>show(k),i);await p.waitForTimeout(3200);
await p.screenshot({path:`/home/user/work/tchl418/deck/png/s${String(i+1).padStart(2,'0')}.png`});}
await b.close();})();
