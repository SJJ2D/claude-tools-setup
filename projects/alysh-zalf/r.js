const {chromium}=require('playwright');
(async()=>{const [mode,a,b,out]=process.argv.slice(2);const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/index.html'+(mode==='ghost'?'#ghost':''));await p.evaluate(()=>window.ready);
require('fs').mkdirSync(out,{recursive:true});
for(let f=+a;f<=+b;f++){await p.evaluate(t=>window.seek(t),f/30);await p.screenshot({path:`${out}/${String(f).padStart(4,'0')}.png`,omitBackground:mode!=='ghost'});}
await br.close();})();
