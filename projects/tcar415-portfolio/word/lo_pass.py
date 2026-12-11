# /usr/bin/python3 lo_pass.py in.docx out.pdf toc.json  — يحدّث الفهرس في LibreOffice ويصدّر PDF ويستخرج أرقام الصفحات
import sys, time, json, subprocess, uno, os
from com.sun.star.beans import PropertyValue
def pv(n, v): p = PropertyValue(); p.Name = n; p.Value = v; return p
src, pdf, tocj = map(os.path.abspath, sys.argv[1:4])
proc = subprocess.Popen(["soffice", "--headless", "--invisible", "--norestore", "--accept=socket,host=localhost,port=2002;urp;"])
ctx = None
for _ in range(60):
    try:
        local = uno.getComponentContext()
        res = local.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver", local)
        ctx = res.resolve("uno:socket,host=localhost,port=2002;urp;StarOffice.ComponentContext"); break
    except Exception: time.sleep(1)
desk = ctx.ServiceManager.createInstanceWithContext("com.sun.star.frame.Desktop", ctx)
doc = desk.loadComponentFromURL(uno.systemPathToFileUrl(src), "_blank", 0, (pv("Hidden", True),))
idx = doc.getDocumentIndexes()
for i in range(idx.getCount()): idx.getByIndex(i).update()
doc.refresh()
nums = []
if idx.getCount():
    txt = idx.getByIndex(0).getAnchor().getString()
    for line in txt.split("\n"):
        if "\t" in line:
            t, n = line.rsplit("\t", 1); nums.append([t.strip(), n.strip()])
json.dump(nums, open(tocj, "w"), ensure_ascii=False, indent=0)
doc.storeToURL(uno.systemPathToFileUrl(pdf), (pv("FilterName", "writer_pdf_Export"),))
doc.close(True)
try: desk.terminate()
except Exception: pass
proc.wait(timeout=30)
print("indexes:", idx.getCount() if False else "", len(nums), "pages-map")
