import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm,cp,stat} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {compressCurrentSourceReading,createCurrentSourceFragmentReader} from '../lib/current-source-delivery.mjs';
import {
 CURRENT_SOURCE_ROUTE,MAX_CURRENT_SOURCE_BYTES,MAX_CURRENT_SOURCE_TRANSPORT_BYTES,
 validateCurrentSourceReceipt,decodeCurrentSourceTransport,
} from '../assets/current-source-reader.mjs';

const root=path.resolve(import.meta.dirname,'..'),origin='https://openmath-atlas.org';
const relative=CURRENT_SOURCE_ROUTE.slice(1)+'index.html';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const pointer=JSON.parse(await readFile(path.join(root,'content/bedford-taylor/current.json')));
const fixed='projects/bedford-taylor/editions/'+pointer.revision;
const frozenFile=path.join(root,'public',fixed,'sources/view/854252899cbb/index.html');
const frozenBefore=hash(await readFile(frozenFile));
const receiptPattern=/(<script type="application\/json" id="current-source-reading-config">)([\s\S]*?)(<\/script>)/;
const replaceReceipt=(html,mutate)=>html.replace(receiptPattern,(_all,open,body,close)=>{
 const receipt=JSON.parse(body);mutate(receipt);return open+JSON.stringify(receipt)+close;
});

let sourcePromise;
function builtCurrentSource(){
 return sourcePromise??=(async()=>{
  const target=path.join(root,'dist',relative);let html=await readFile(target,'utf8');
  const receipt=html.match(receiptPattern);
  if(receipt){const read=await createCurrentSourceFragmentReader({root,dist:path.join(root,'dist'),origin:JSON.parse(receipt[2]).origin});html=await read(target,html);}
  // The main suite normally follows a legacy-base build. Only its canonical
  // URL needs projecting in this isolated production transport fixture; the
  // complete final source content and executable scripts remain the input.
  return html.replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+origin+CURRENT_SOURCE_ROUTE+'">');
 })();
}

async function fixture(t){
 const temp=await mkdtemp(path.join(os.tmpdir(),'current-source-delivery-')),dist=path.join(temp,'dist'),target=path.join(dist,relative);
 t.after(()=>rm(temp,{recursive:true,force:true}));
 const source=await builtCurrentSource();await mkdir(path.dirname(target),{recursive:true});await writeFile(target,source);
 const receipt=await compressCurrentSourceReading({root,output:dist,base:'',origin});
 const wrapper=await readFile(target,'utf8'),asset=path.join(dist,receipt.transport.path.slice(1));
 const bytes=await readFile(asset),read=await createCurrentSourceFragmentReader({root,dist,origin});
 return {temp,dist,target,source,receipt,wrapper,asset,bytes,read};
}

test('One current source transports its exact final HTML and preserves metadata and frozen source bytes',async t=>{
 const f=await fixture(t),restored=await f.read(f.target,f.wrapper);
 assert.equal(restored,f.source,'Decoded output must be the exact input string');
 assert.deepEqual(gunzipSync(f.bytes),Buffer.from(f.source),'Decoded bytes must be identical');
 assert.equal(f.receipt.content.sha256,hash(Buffer.from(f.source)));
 assert.equal(f.receipt.content.bytes,Buffer.byteLength(f.source));
 assert.equal(f.receipt.transport.sha256,hash(f.bytes));assert.equal(f.receipt.transport.bytes,f.bytes.length);
 assert.ok(f.receipt.content.bytes>18_000_000,'Exercise the complete large current source');
 assert.ok(f.receipt.content.bytes-f.bytes.length-Buffer.byteLength(f.wrapper)>16_000_000,'The narrow change must materially reduce publication size');
 for(const expression of [/<title>[^<]+<\/title>/,/<link rel="canonical" href="[^"]+">/,/<meta name="robots" content="[^"]+">/,/<script type="application\/ld\+json">[\s\S]*?<\/script>/]){
  assert.equal(f.wrapper.match(expression)?.[0],f.source.match(expression)?.[0]);
 }
 assert.doesNotMatch(f.wrapper,/<script\b[^>]*src="[^"]*(?:site\.js|atlas-feedback\.js)/);
 assert.match(restored,/<script defer src="[^"]*atlas-feedback\.js/);
 assert.ok([...restored.matchAll(/\bid="/g)].length>850,'The full source anchors survive');
 assert.match(f.wrapper,/<noscript>[\s\S]*complete source[\s\S]*<\/noscript>/);
 assert.ok(f.wrapper.includes('id="current-source-fixed-fallback" href="/projects/bedford-taylor/editions/'+pointer.revision+'/sources/view/854252899cbb/"'));
 assert.equal(hash(await readFile(frozenFile)),frozenBefore,'No frozen source byte is rewritten');
 assert.deepEqual(await compressCurrentSourceReading({root,output:f.dist,base:'',origin}),f.receipt,'Re-running must not pack the loading wrapper');
});

test('Legacy-base builds and nonwrapper content stay unchanged',async t=>{
 const f=await fixture(t),staticHtml='<html><h1 id="untouched">Static page</h1></html>';
 assert.equal(await f.read(f.target,staticHtml),staticHtml);
 assert.equal(await f.read(path.join(f.dist,'unrelated/index.html'),staticHtml),staticHtml);
 await assert.rejects(f.read(path.join(f.dist,'unrelated/index.html'),f.wrapper),/outside its selected route/);
 await writeFile(f.target,f.source);
 assert.equal(await compressCurrentSourceReading({root,output:f.dist,base:'/math-research-atlas',origin:'https://dongkaicheng.github.io/math-research-atlas'}),null);
 assert.equal(await readFile(f.target,'utf8'),f.source);
 // The skip happens before reading or writing any source or output path.
 assert.equal(await compressCurrentSourceReading({root:'/absent',output:'/absent',base:'/preview',origin}),null);
});

test('The fragment reader rejects changed transport, decoded identity, metadata, route and size',async t=>{
 const f=await fixture(t);
 const damaged=Buffer.from(f.bytes);damaged[damaged.length-1]^=1;await writeFile(f.asset,damaged);
 await assert.rejects(f.read(f.target,f.wrapper),/transport hash differs/);await writeFile(f.asset,f.bytes);
 await assert.rejects(f.read(f.target,replaceReceipt(f.wrapper,r=>{r.transport.bytes--;})),/transport length differs/);
 await assert.rejects(f.read(f.target,replaceReceipt(f.wrapper,r=>{r.transport.path='/assets/../escape.html.gz';})),/content-addressed/);
 await assert.rejects(f.read(f.target,replaceReceipt(f.wrapper,r=>{r.content.bytes=MAX_CURRENT_SOURCE_BYTES+1;})),/decoded source identity or size/);
 await assert.rejects(f.read(f.target,replaceReceipt(f.wrapper,r=>{r.transport.bytes=MAX_CURRENT_SOURCE_TRANSPORT_BYTES+1;})),/transport identity or size/);
 await assert.rejects(f.read(f.target,replaceReceipt(f.wrapper,r=>{r.content.bytes--;})),/larger than|length|size/i);
 const badHash='0'.repeat(64),changedHashWrapper=replaceReceipt(f.wrapper,r=>{r.content.sha256=badHash;r.transport.path='/assets/current-source-'+badHash+'.html.gz';});
 await writeFile(path.join(f.dist,'assets/current-source-'+badHash+'.html.gz'),f.bytes);
 await assert.rejects(f.read(f.target,changedHashWrapper),/Decoded current source hash differs/);
 await assert.rejects(f.read(f.target,replaceReceipt(f.wrapper,r=>{r.fixedSource.sha256=badHash;})),/different frozen source binding/);
 await assert.rejects(f.read(f.target,f.wrapper.replace('Read the fixed source edition','Altered fallback')),/metadata, fallback or runtime changed/);
 await assert.rejects(f.read(f.target,f.wrapper.replace('href="'+origin+CURRENT_SOURCE_ROUTE+'"','href="'+origin+'/wrong/"')),/metadata, fallback or runtime changed/);
});

test('The browser decoder verifies both hashes and caps decompression before returning HTML',async t=>{
 const f=await fixture(t);
 assert.equal(await decodeCurrentSourceTransport(new Uint8Array(f.bytes),f.receipt),f.source);
 const damaged=Buffer.from(f.bytes);damaged[0]^=1;
 await assert.rejects(decodeCurrentSourceTransport(damaged,f.receipt),/transport failed its integrity check/);
 await assert.rejects(decodeCurrentSourceTransport(f.bytes,{...f.receipt,content:{...f.receipt.content,bytes:100}}),/exceeds its declared size/);
 const differentContent={...f.receipt,content:{...f.receipt.content,sha256:'1'.repeat(64)},transport:{...f.receipt.transport,path:'/assets/current-source-'+'1'.repeat(64)+'.html.gz'}};
 await assert.rejects(decodeCurrentSourceTransport(f.bytes,differentContent),/decoded source failed its integrity check/);
 assert.throws(()=>validateCurrentSourceReceipt({...f.receipt,transport:{...f.receipt.transport,path:'https://elsewhere.example/payload.gz'}}),/content-addressed/);
});

test('The fragment reader requires the selected pointer, both manifests and actual frozen bytes',async t=>{
 const f=await fixture(t),copyRoot=path.join(f.temp,'source-binding');
 const files=['content/bedford-taylor/current.json','content/bedford-taylor/releases/'+pointer.revision+'/manifest.json','public/'+fixed+'/manifest.json','public/'+fixed+'/sources/view/854252899cbb/index.html'];
 for(const file of files){await mkdir(path.dirname(path.join(copyRoot,file)),{recursive:true});await cp(path.join(root,file),path.join(copyRoot,file));}
 const read=()=>createCurrentSourceFragmentReader({root:copyRoot,dist:f.dist,origin});
 assert.equal(await (await read())(f.target,f.wrapper),f.source);
 const file=path.join(copyRoot,files[3]),bytes=await readFile(file);bytes[bytes.length-1]^=1;await writeFile(file,bytes);
 await assert.rejects((await read())(f.target,f.wrapper),/Fixed source hash differs/);
 await cp(frozenFile,file);
 const manifestFile=path.join(copyRoot,files[2]);await writeFile(manifestFile,(await readFile(manifestFile,'utf8'))+'\n');
 await assert.rejects((await read())(f.target,f.wrapper),/manifest differs from release manifest/);
 assert.equal((await stat(frozenFile)).size,f.receipt.fixedSource.bytes);
 assert.equal(hash(await readFile(frozenFile)),frozenBefore,'Fixture corruption never changes the real frozen source');
});

test('The second allowed current source preserves its own frozen fallback and exact decoded HTML',async t=>{
 const route='/projects/bedford-taylor/sources/view/e5cfb0148dc0/';
 const temp=await mkdtemp(path.join(os.tmpdir(),'current-source-two-'));
 t.after(()=>rm(temp,{recursive:true,force:true}));
 const dist=path.join(root,'dist'),sourcePath=path.join(dist,route.slice(1),'index.html');
 const existing=await readFile(sourcePath,'utf8');
 const configuredOrigin=existing.match(receiptPattern);
 const read=await createCurrentSourceFragmentReader({root,dist,origin:configuredOrigin?JSON.parse(configuredOrigin[2]).origin:origin});
 const source=(await read(sourcePath,existing)).replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+origin+route+'">');
 const target=path.join(temp,route.slice(1),'index.html');
 await mkdir(path.dirname(target),{recursive:true});await writeFile(target,source);
 const receipt=await compressCurrentSourceReading({root,output:temp,base:'',origin,route});
 assert.equal(receipt.fixedSource.route,'/projects/bedford-taylor/editions/'+pointer.revision+'/sources/view/e5cfb0148dc0/');
 const wrapper=await readFile(target,'utf8');
 const restore=await createCurrentSourceFragmentReader({root,dist:temp,origin});
 assert.equal(await restore(target,wrapper),source);
 await assert.rejects(restore(path.join(temp,relative),wrapper),/outside its selected route/);
 assert.throws(()=>validateCurrentSourceReceipt({...receipt,route:CURRENT_SOURCE_ROUTE}),/fixed source fallback/);
 assert.ok(receipt.content.bytes-receipt.transport.bytes-Buffer.byteLength(wrapper)>12_000_000);
});
