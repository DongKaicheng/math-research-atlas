import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {gzipSync} from 'node:zlib';
import {verifyAvbPack,verifyAvbInventory,verifyAvbReaderWrapper,sha256} from '../scripts/check-avb-release.mjs';

async function fixture(t){
 const root=await mkdtemp(path.join(os.tmpdir(),'avb-release-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const edition='v1.0.0',prefix=`public/projects/adelic-riemann-roch/editions/${edition}/`,release=path.join(root,`content/adelic-riemann-roch/releases/${edition}`);
 await mkdir(path.join(release,'packed'),{recursive:true});
 const contents=[['manifest.json',Buffer.from('{"draft":false}\n')],['sources/exact.tex',Buffer.from('Exact mathematical source: α ∧ β.\n')]];
 const group={files:[]};
 for(const [name,bytes] of contents){
  const relative=prefix+name;await mkdir(path.dirname(path.join(root,relative)),{recursive:true});await writeFile(path.join(root,relative),bytes);
  group.files.push({path:relative,bytes:bytes.length,sha256:sha256(bytes),data:bytes.toString('base64')});
 }
 const chunkPath='packed/part-000.json.gz';
 const index={schema:'avb-publication-pack/v1',project:'adelic-riemann-roch',edition,encoding:'gzip-json-base64',draft:false,publicManifestSHA256:sha256(contents[0][1]),files:group.files.map(({data,...row})=>({...row,chunk:chunkPath})),chunks:[]};
 async function repack(){
  const raw=Buffer.from(JSON.stringify(group)),packed=gzipSync(raw);
  index.chunks=[{path:chunkPath,bytes:packed.length,sha256:sha256(packed),unpackedBytes:raw.length,files:group.files.length}];
  await writeFile(path.join(release,chunkPath),packed);return packed;
 }
 const packed=await repack();
 return {root,release,index,group,chunkPath,packed,repack,source:path.join(root,prefix,'sources/exact.tex')};
}

test('AVB pack verification preserves and verifies exact restored source bytes',async t=>{
 const f=await fixture(t),before=await readFile(f.source);
 const report=await verifyAvbPack(f.root,f.release,f.index,{manifestSHA256:f.index.publicManifestSHA256});
 assert.equal(report.files.size,2);assert.equal(report.chunks.size,1);
 assert.deepEqual(await readFile(f.source),before);
});

test('AVB publication rejects damaged compressed payloads before decoding',async t=>{
 const f=await fixture(t),bad=Buffer.from(f.packed);bad[bad.length-1]^=1;
 await writeFile(path.join(f.release,f.chunkPath),bad);
 await assert.rejects(verifyAvbPack(f.root,f.release,f.index),/compressed checksum/);
});

test('Rehashing a corrupted container cannot substitute different mathematical source bytes',async t=>{
 const f=await fixture(t);f.group.files[1].data=Buffer.from('Altered mathematical source.').toString('base64');await f.repack();
 await assert.rejects(verifyAvbPack(f.root,f.release,f.index),/decoded length|decoded checksum/);
});

test('AVB file-to-chunk assignment is checked and draft packs require explicit preview',async t=>{
 const f=await fixture(t);f.index.files[1].chunk='packed/part-001.json.gz';
 await assert.rejects(verifyAvbPack(f.root,f.release,f.index),/different chunk/);
 f.index.files[1].chunk=f.chunkPath;f.index.draft=true;
 await assert.rejects(verifyAvbPack(f.root,f.release,f.index),/still a draft/);
 await verifyAvbPack(f.root,f.release,f.index,{allowDraft:true});
});

test('A changed restored source is rejected instead of overwritten',async t=>{
 const f=await fixture(t);await writeFile(f.source,'Different source');
 await assert.rejects(verifyAvbPack(f.root,f.release,f.index),/restored file length|restored file differs/);
 assert.equal(await readFile(f.source,'utf8'),'Different source');
});

test('AVB payloads cannot escape their edition or use symlink targets',async t=>{
 const f=await fixture(t),original=f.index.files[1].path;
 f.index.files[1].path='../outside.tex';await assert.rejects(verifyAvbPack(f.root,f.release,f.index),/Unsafe packed file path/);
 f.index.files[1].path=original;const exact=await readFile(f.source);await rm(f.source);await writeFile(path.join(f.root,'outside.tex'),exact);await symlink(path.join(f.root,'outside.tex'),f.source);
 await assert.rejects(verifyAvbPack(f.root,f.release,f.index),/Symlink in AVB archive/);
});

test('Publication cannot close AVB-000218 or promote a later manuscript into the baseline',async()=>{
 const root=path.resolve(import.meta.dirname,'..'),release=path.join(root,'content/adelic-riemann-roch/releases/v1.0.0');
 const read=async name=>JSON.parse(await readFile(path.join(release,name+'.json'),'utf8'));
 const records=await read('records'),sources=await read('sources'),manuscripts=await read('manuscripts');
 const manifest=JSON.parse(await readFile(path.join(root,'public/projects/adelic-riemann-roch/editions/v1.0.0/manifest.json'),'utf8'));
 verifyAvbInventory(records,sources,manuscripts,manifest);
 const changed=records.map(r=>r.id==='AVB-000218'?{...r,kind:'theorem'}:r);
 assert.throws(()=>verifyAvbInventory(changed,sources,manuscripts,manifest),/must remain a conjecture/);
 const promoted=manuscripts.map((m,i)=>i===0?{...m,canonical_working02_admitted:true}:m);
 assert.throws(()=>verifyAvbInventory(records,sources,promoted,manifest),/cannot be promoted/);
});

test('Reader wrappers bind an executable module, fixed edition and unduplicated legacy canonical URL',()=>{
 const options={base:'/math-research-atlas',edition:'v1.0.0',canonicalURL:'https://dongkaicheng.github.io/math-research-atlas/projects/adelic-riemann-roch/results/AVB-000218/',noindex:false};
 const good='<link rel="canonical" href="'+options.canonicalURL+'"><script type="module" src="/math-research-atlas/assets/avb-reader.mjs?v=v1.0.0"></script>';
 verifyAvbReaderWrapper(good,options);
 assert.throws(()=>verifyAvbReaderWrapper(good.replace('type="module"','type="text/plain"'),options),/must execute as a module/);
 assert.throws(()=>verifyAvbReaderWrapper(good.replace('v=v1.0.0','v=v1.1.0'),options),/fixed edition/);
 assert.throws(()=>verifyAvbReaderWrapper(good.replace('io/math-research-atlas/projects','io/math-research-atlas/math-research-atlas/projects'),options),/canonical target/);
});
