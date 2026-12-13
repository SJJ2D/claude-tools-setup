import sys,zipfile,re,shutil
src,dst=sys.argv[1],sys.argv[2]
zin=zipfile.ZipFile(src); zout=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
C={'Heading1':('22543D','40'),'Heading2':('2F855A','32'),'Heading3':('1A202C','27'),'Title':('22543D','48')}
for it in zin.infolist():
    data=zin.read(it.filename)
    if it.filename=='word/styles.xml':
        s=data.decode()
        for sid,(col,sz) in C.items():
            def f(m):
                b=m.group(0)
                b=re.sub(r'<w:color [^>]*/>',f'<w:color w:val="{col}"/>',b)
                b=re.sub(r'<w:sz w:val="\d+"/>',f'<w:sz w:val="{sz}"/>',b); b=re.sub(r'<w:szCs w:val="\d+"/>',f'<w:szCs w:val="{sz}"/>',b)
                return b
            s=re.sub(rf'<w:style [^>]*w:styleId="{sid}".*?</w:style>',f,s,flags=re.S)
        data=s.encode()
    zout.writestr(it,data)
zout.close()
