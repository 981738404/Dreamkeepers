#!/usr/bin/env python3
"""Read-only static baseline checks; no platform calls or authentication."""
import json, pathlib, re, subprocess, shutil, struct, zipfile, sys
root=pathlib.Path(__file__).resolve().parents[1]
def check(ok,msg):
    if not ok: raise AssertionError(msg)
    print('PASS',msg)
for name in ('game','platforms/xiaohongshu'):
    d=root/name
    html=(d/'index.html').read_text()
    for link in re.findall(r'(?:src|href)="(\./[^"#?]+)"',html):
        check((d/link).is_file(),name+'/'+link)
    for i in range(10): check((d/f'critical/world-{i}.jpg').is_file(),f'{name}: world {i}')
    if shutil.which('node'):
        for js in d.glob('*.js'):
            subprocess.run(['node','--check',str(js)],check=True)
            print('PASS syntax',js.relative_to(root))
    else: print('SKIP node --check: node missing')
# Web evolves independently. Pin the release snapshot to the V0.4 manifest.
import hashlib
rows=[line.split('\t') for line in (root/'FILE_MANIFEST.tsv').read_text().splitlines()[1:]]
snapshot=[(p,h) for p,n,h in rows if p.startswith('platforms/xiaohongshu/')]
check(len(snapshot)==15 and all(hashlib.sha256((root/p).read_bytes()).hexdigest()==h for p,h in snapshot),'XHS snapshot matches V0.4 manifest')
data=(root/'game/models/actors.glb').read_bytes()
magic,ver,total,size,chunk=struct.unpack_from('<4sIIII',data)
check((magic,ver,total,chunk)==(b'glTF',2,len(data),0x4E4F534A),'V0.6 actor GLB header')
doc=json.loads(data[20:20+size])
binary=memoryview(data)[28+size:]
check(len(binary)==doc['buffers'][0]['byteLength'],'actor buffer length')
check(len(doc['animations'])==len(doc['scenes'][0]['nodes'])==73,'73 actor variants with motion tracks')
names={doc['nodes'][node]['name'] for node in doc['scenes'][0]['nodes']}
check(all(f'{w}-normal-1' in names for w in range(10)), 'distinct standard enemy in every world')
check(all(f'{w}-arrow-{st}' in names for w in range(10) for st in range(1,4)), 'all ten opening defenders with three stars')
def view(a):
    b=doc['bufferViews'][a['bufferView']]
    assert b['byteOffset']+b['byteLength']<=len(binary)
    return binary[b['byteOffset']:b['byteOffset']+b['byteLength']]
for mesh in doc['meshes']:
    part=mesh['primitives'][0]
    pos=doc['accessors'][part['attributes']['POSITION']]
    indices=doc['accessors'][part['indices']]
    assert len(view(pos))==pos['count']*40 and len(view(indices))==indices['count']*4
    assert max(i[0] for i in struct.iter_unpack('<I',view(indices)))<pos['count']
check(len(doc['meshes'])==469,'469 interleaved parts with in-bounds triangle indices')
models=root/'assets/models'; manifest=json.loads((models/'manifest.json').read_text()); paths=[m['path'] for m in manifest]
check(len(paths)==len(set(paths))==290,'290 unique manifest entries')
check(len(list(models.rglob('*.glb')))==290,'290 GLB files')
for rel in paths:
    p=models/rel; data=p.read_bytes(); magic,ver,length=struct.unpack_from('<4sII',data)
    if magic!=b'glTF' or ver!=2 or length!=len(data): raise ValueError(rel)
    jlen,jtype=struct.unpack_from('<II',data,12); assert jtype==0x4e4f534a; json.loads(data[20:20+jlen])
check(True,'all GLB headers, lengths and JSON chunks valid (not full mesh validation)')
for k,n in [('defenders',240),('attackers',40),('maps',10)]: check(len(list((models/k).rglob('*.glb')))==n,k+' count')
for z in (root/'history/releases').glob('*.zip'):
    with zipfile.ZipFile(z) as f:
        check(f.testzip() is None,z.name+' CRC')
        check(all(not pathlib.PurePosixPath(n).is_absolute() and '..' not in pathlib.PurePosixPath(n).parts and '\\' not in n for n in f.namelist()),z.name+' paths')
print('Static checks completed. Not official platform validation.')
