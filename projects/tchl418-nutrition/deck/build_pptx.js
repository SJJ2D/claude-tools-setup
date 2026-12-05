// Builds the PPTX: one full-bleed 1920x1080 render per slide + speaker notes from script.py
const pptxgen = require('/home/user/work/tchl418/node_modules/pptxgenjs');
const fs = require('fs');
const notes = JSON.parse(fs.readFileSync(__dirname + '/notes.json', 'utf8'));
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.rtlMode = true;
pres.title = 'صحني الملوّن: عرض الخطة المحددة';
notes.forEach((n, i) => {
  const s = pres.addSlide();
  s.addImage({ path: `${__dirname}/png/s${String(i + 1).padStart(2, '0')}.png`, x: 0, y: 0, w: 10, h: 5.625 });
  s.addNotes(n);
});
pres.writeFile({ fileName: process.argv[2] }).then(f => console.log('wrote', f));
