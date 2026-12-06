const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/work/tchl418v2/deck/guide.html');await p.waitForTimeout(800);
const over=await p.evaluate(()=>[...document.querySelectorAll('.blk')].map((e,i)=>[i+1,e.scrollHeight>e.clientHeight+2]).filter(x=>x[1]));console.log('overflow',JSON.stringify(over));
await p.pdf({path:'/home/user/work/tchl418v2/deck/guide.pdf',preferCSSPageSize:true,printBackground:true});await b.close();})();
