#!/usr/bin/env python3
"""Package only the Web runtime and create a double-clickable offline build."""
from base64 import b64encode
from pathlib import Path
import json, re, zipfile

root = Path(__file__).resolve().parents[1]
src = root / 'game'
dest = root / 'dist'
dest.mkdir(exist_ok=True)
name = 'Dreamkeepers-V0.6'
files = json.loads(re.search(r'const FILES=(\[.*?\]);', (src/'sw.js').read_text())[1])
paths = sorted({p[2:] for p in files} | {'sw.js'})
assert all(p.startswith('./') and '..' not in p and '\\' not in p for p in files)
assert len(files)+1 == len(paths)
assert set(paths) == {p.relative_to(src).as_posix() for p in src.rglob('*') if p.is_file() and not p.name.startswith('.')}
archive = dest / (name+'-Web.zip')
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in paths:
        z.write(src/p,p)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None and 'index.html' in z.namelist()
    print(archive.name, len(z.namelist()),'files, CRC OK,',archive.stat().st_size,'bytes, unpacked',sum(i.file_size for i in z.infolist()))

def encode(p):
    return b64encode((src/p).read_bytes()).decode('ascii')
def picture(p):
    return 'data:image/'+('jpeg' if p.endswith('.jpg') else 'png')+';base64,'+encode(p)
def script(m):
    if m[1]=='pwa.js':
        return ''
    js=(src/m[1]).read_text()
    assert '</script' not in js.lower()
    return '<script>\n'+js+'\n</script>'

html=(src/'index.html').read_text()
html=re.sub(r'<link rel="manifest"[^>]*>', '', html)
html=re.sub(r'<link rel="stylesheet" href="\./(.*?)">',lambda m:'<style>'+ (src/m[1]).read_text()+'</style>',html)
html=re.sub(r'\./(critical/[^"]+)', lambda m:picture(m[1]),html)
html=re.sub(r'<script src="\./([^"]+)"></script>',script,html)
images=[picture(f'critical/world-{i}.jpg') for i in range(10)]
inline='<script>window.DK_IMAGES='+json.dumps(images)+'</script>'
inline+='<script type="application/octet-stream" id="actor-data">'+encode('models/actors.glb')+'</script>'
html=html.replace('</head>',inline+'</head>')
assert not re.search(r'(src|href)="\./',html)
out=dest/(name+'.html')
out.write_text(html)
print(out.name,out.stat().st_size,'bytes')
