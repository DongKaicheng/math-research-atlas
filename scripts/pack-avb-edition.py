#!/usr/bin/env python3
"""Store a new, frozen AVB edition in small checksum-bound public chunks.

The archive contains only already reviewed publication files. It is not a
research-workspace backup. Normal builds restore the identical public bytes.
"""
from pathlib import Path
import base64,gzip,hashlib,json,sys,shutil
root=Path(__file__).resolve().parent.parent
release=root/'content/adelic-riemann-roch/releases/v1.0.0'
public=root/'public/projects/adelic-riemann-roch/editions/v1.0.0'
sha=lambda b:hashlib.sha256(b).hexdigest()
manifest=json.loads((public/'manifest.json').read_text())
preview='--preview' in sys.argv
assert not manifest['draft'] or preview,'Finish publication review before packing'
if (release/'pack-index.json').exists():
 old=json.loads((release/'pack-index.json').read_text())
 assert old.get('draft'),'Never rewrite a stored edition'
 shutil.rmtree(release/'packed')
files=sorted([p for parent in [release,public] for p in parent.rglob('*') if p.is_file() and not set(p.relative_to(parent).parts)&{'packed','downloads'} and p.name not in {'pack-index.json','web-index.json.gz'}])
index={'schema':'avb-publication-pack/v1','project':'adelic-riemann-roch','edition':'v1.0.0','encoding':'gzip-json-base64','draft':manifest['draft'],'publicManifestSHA256':sha((public/'manifest.json').read_bytes()),'files':[],'chunks':[]}
(release/'packed').mkdir(exist_ok=True)
group=[];group_bytes=0
def save():
 global group,group_bytes
 if not group:return
 raw=json.dumps({'files':group},ensure_ascii=False,separators=(',',':')).encode()
 compressed=gzip.compress(raw,compresslevel=9,mtime=0)
 name='packed/part-%03d.json.gz'%len(index['chunks'])
 (release/name).write_bytes(compressed)
 for item in group:
  next(row for row in reversed(index['files']) if row['path']==item['path'])['chunk']=name
 index['chunks'].append({'path':name,'bytes':len(compressed),'sha256':sha(compressed),'unpackedBytes':len(raw),'files':len(group)})
 group=[];group_bytes=0
for p in files:
 data=p.read_bytes();relative=p.relative_to(root).as_posix()
 row={'path':relative,'bytes':len(data),'sha256':sha(data)}
 item={**row,'data':base64.b64encode(data).decode()}
 if group and group_bytes+len(item['data'])>4*1024*1024:save()
 group.append(item);group_bytes+=len(item['data']);index['files'].append(row)
save()
(release/'pack-index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(index['files']),'chunks':len(index['chunks']),'bytes':sum(c['bytes'] for c in index['chunks']),'largestChunk':max(c['bytes'] for c in index['chunks'])}))

# A small externally delivered map is bound by SHA in the Pages reader config.
web={'schema':'avb-web-index/v1','edition':index['edition'],'publicManifestSHA256':index['publicManifestSHA256'],'chunks':{c['path']:c for c in index['chunks']},'files':{i['path'][len(public.relative_to(root).as_posix())+1:]:i for i in index['files'] if i['path'].startswith(public.relative_to(root).as_posix()+'/')}}
webraw=json.dumps(web,ensure_ascii=False,separators=(',',':')).encode()
(release/'web-index.json.gz').write_bytes(gzip.compress(webraw,compresslevel=9,mtime=0))
# Large unchanged binary downloads are directly addressable in the public repository.
for p in sorted(public.rglob('*')):
 if p.is_file() and p.suffix in {'.pdf','.zip'}:
  dest=release/'downloads'/p.name;dest.parent.mkdir(exist_ok=True);shutil.copyfile(p,dest)
print(json.dumps({'webIndexBytes':(release/'web-index.json.gz').stat().st_size,'webIndexSHA256':sha((release/'web-index.json.gz').read_bytes())}))
