const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/index.html');await p.evaluate(()=>window.fontsReady);await p.waitForTimeout(300);
fs.mkdirSync('fr',{recursive:true});
for(let i=0;i<600;i++){const t=i/30;await p.evaluate(t=>window.seek(t),t);await p.screenshot({path:`fr/${String(i+1).padStart(4,'0')}.png`,omitBackground:true});}
await b.close();console.log('done');})();
