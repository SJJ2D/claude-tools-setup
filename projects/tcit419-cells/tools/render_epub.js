const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const dir=process.argv[2], out=process.argv[3];const b=await chromium.launch();const p=await b.newPage({viewport:{width:620,height:900}});
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.xhtml')).sort()){await p.goto('file://'+path.join(dir,f));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:path.join(out,f.replace('.xhtml','.png')),fullPage:true});}
await b.close();})();
