import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

export async function loadAvbPresentation(root,manifest){
 const dir=path.join(root,'content/adelic-riemann-roch/presentation');
 const pointer=JSON.parse(await readFile(path.join(dir,'current.json'),'utf8'));
 assert.equal(pointer.schema,'avb-presentation-pointer/v1');
 assert.match(pointer.revision,/^\d{4}-\d{2}-\d{2}\.\d+$/);
 const bytes=await readFile(path.join(dir,pointer.revision+'.json'));
 const data=JSON.parse(bytes);
 assert.equal(data.schema,'avb-current-presentation/v1');
 assert.equal(data.revision,pointer.revision);
 assert.equal(data.sourceEdition,manifest.edition);
 const frozen=path.join(root,'public',manifest.publication.fixedPath.slice(1));
 const hash=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(data.sourceManifestSHA256,hash(await readFile(path.join(frozen,'manifest.json'))));
 const files=new Map(manifest.files.map(f=>[f.path,f.sha256]));
 for(const [file,sha] of Object.entries(data.sourceBindings))assert.equal(files.get(file),sha,'Presentation source binding: '+file);
 return {data,bytes,metadata:{revision:pointer.revision,path:'avb-presentation-'+pointer.revision+'.json',sha256:hash(bytes),bytes:bytes.length,sourceManifestSHA256:data.sourceManifestSHA256}};
}
