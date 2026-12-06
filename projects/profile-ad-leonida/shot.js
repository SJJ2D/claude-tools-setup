const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.evaluate(()=>window.fontsReady);await p.waitForTimeout(300);
for(const t of process.argv.slice(2)){const s=Date.now();await p.evaluate(t=>window.seek(t),+t);await p.screenshot({path:`st_${t}.jpg`,type:'jpeg',quality:80});console.log(t,Date.now()-s,'ms');}
await b.close();})();
