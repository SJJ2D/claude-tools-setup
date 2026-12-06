# TCHL418 – التغذية الصحية (النسخة 2): «سوق الفريج: فطوري يصنع يومي»

Sources for the individual project, parts B and C (lesson plan, deck, speaking guide, appendices).

- `SPEC.md`: the shared data for the plan, deck, appendices and game (items, prices, order cards, visual identity).
- `plan_content.py` and `build_plan.py`: fill the plan into the user's template (`in/template.docx`) with python-docx, then export to PDF.
- `script.py`: the presentation script (16 slides, about 9:45).
- `deck/`:
  - `build_deck.py`: the HTML deck.
  - `shoot.js`: renders each slide to PNG.
  - `build_pptx.js`: builds the PPTX with speaker notes.
  - `build_guide.py` and `guide_pdf.js`: the speaking guide «دليل الإلقاء».
  - `foods.js`: a bridge to the game's art (`art.js`).
- `appx/build_appx.py` and `pdf.js`: the 12 appendices on A4.
- Game: the `breakfast-market` folder on the gh-pages branch.

Restore:
1. Copy these files to `/home/user/work/tchl418v2/`.
2. Download the Marhey and IBM Plex Sans Arabic fonts into `fonts/`.
3. Copy `art.js` from the game into `deck/`.
4. Run the build scripts.
