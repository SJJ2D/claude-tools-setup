const {chromium}=require('playwright'); const fs=require('fs');
const [A,B]=[+process.argv[2],+process.argv[3]];
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920}});
 p.setDefaultTimeout(120000);
 await p.goto('file://'+process.cwd()+'/index.html'); await p.evaluate(()=>window.fontsReady); await p.waitForTimeout(400);
 for(let i=A;i<B;i++){ const f=`fr/${String(i).padStart(5,'0')}.jpg`; if(fs.existsSync(f)&&fs.statSync(f).size>5000)continue;
  for(let tr=0;tr<3;tr++){ try{ await p.evaluate(t=>window.seek(t),i/240); await p.screenshot({path:f,type:'jpeg',quality:93}); break;}catch(e){} } }
 console.log('DONE',A,B); await b.close();
})();
