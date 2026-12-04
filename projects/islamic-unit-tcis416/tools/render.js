// Usage: node render.js in.html out.pdf [shotsDir]
const {chromium}=require('playwright');
(async()=>{
  const [inp,out,shots]=process.argv.slice(2);
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:900,height:1200}});
  await p.goto('file://'+inp); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(400);
  // overflow check: any element whose bottom passes the footer line
  const issues=await p.evaluate(()=>{const r=[];document.querySelectorAll('.page').forEach(pg=>{if(pg.hasAttribute('data-nochrome'))return;const pb=pg.getBoundingClientRect();const limit=pb.bottom-pb.height*(19/297);let max=0;pg.querySelectorAll('*').forEach(e=>{if(e.closest('.foot')||e.closest('.pattern')||e.classList.contains('pattern'))return;const b=e.getBoundingClientRect();if(b.height>0&&b.bottom>max)max=b.bottom;});if(max>limit+1)r.push(pg.dataset.pn+': over by '+Math.round(max-limit)+'px');});return r;});
  console.log('pages:',await p.$$eval('.page',x=>x.length),'overflow:',issues.length?issues.join(' | '):'none');
  if(shots){const els=await p.$$('.page');for(let i=0;i<els.length;i++)await els[i].screenshot({path:`${shots}/p${String(i+1).padStart(2,'0')}.png`});}
  await p.pdf({path:out,format:'A4',printBackground:true,preferCSSPageSize:true});
  await b.close();
})();
