import {readFile,writeFile,mkdir,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import path from 'node:path';
import assert from 'node:assert/strict';
import {
 CURRENT_SOURCE_SCHEMA,CURRENT_SOURCE_ROUTE,CURRENT_SOURCE_ROUTES,CURRENT_SOURCE_CONFIG_ID,
 MAX_CURRENT_SOURCE_BYTES,MAX_CURRENT_SOURCE_TRANSPORT_BYTES,validateCurrentSourceReceipt,
} from '../assets/current-source-reader.mjs';

const project='/projects/bedford-taylor';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const decode=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const isWrapper=html=>html.includes(CURRENT_SOURCE_CONFIG_ID)||html.includes('data-current-source-reader="v1"')||html.includes('/assets/current-source-reader.mjs');

function receiptFromWrapper(html){
 assert.ok(Buffer.byteLength(html)<=128*1024,'Current source wrapper is unexpectedly large');
 const matches=[...html.matchAll(/<script type="application\/json" id="current-source-reading-config">([\s\S]*?)<\/script>/g)];
 assert.equal(matches.length,1,'Current source wrapper must contain one receipt');
 return validateCurrentSourceReceipt(JSON.parse(matches[0][1]));
}

async function frozenSourceBinding(root,route){
 const sourceRoute=route.slice(project.length),sourceFile=sourceRoute.slice(1)+'index.html';
 const pointerBytes=await readFile(path.join(root,'content/bedford-taylor/current.json'));
 const pointer=JSON.parse(pointerBytes);
 assert.equal(pointer.project,'bedford-taylor','Unexpected current source project');
 assert.match(pointer.revision,/^v\d+\.\d+\.\d+$/,'Invalid Bedford–Taylor current edition');
 const edition=pointer.revision,fixedPath=project+'/editions/'+edition;
 const manifestBytes=await readFile(path.join(root,'content/bedford-taylor/releases',edition,'manifest.json'));
 const frozenRoot=path.join(root,'public',fixedPath.slice(1));
 assert.deepEqual(await readFile(path.join(frozenRoot,'manifest.json')),manifestBytes,'Fixed source manifest differs from release manifest');
 const manifest=JSON.parse(manifestBytes);
 assert.equal(manifest.schemaVersion,1);assert.equal(manifest.project,'bedford-taylor');assert.equal(manifest.revision,edition);
 assert.equal(manifest.publication.projectPath,project);assert.equal(manifest.publication.fixedPath,fixedPath);
 assert.ok(manifest.routes.includes(sourceRoute),'Fixed source route is absent from its manifest');
 const row=manifest.files.find(file=>file.path===sourceFile);
 assert.ok(row,'Fixed source HTML is absent from its manifest');
 assert.ok(Number.isSafeInteger(row.bytes)&&row.bytes>0&&row.bytes<=MAX_CURRENT_SOURCE_BYTES,'Unexpected fixed source size');
 const source=await readFile(path.join(frozenRoot,sourceFile));
 assert.equal(source.length,row.bytes,'Fixed source length differs from its manifest');
 assert.equal(hash(source),row.sha256,'Fixed source hash differs from its manifest');
 return {edition,fixedSource:{file:sourceFile,route:fixedPath+sourceRoute,sha256:row.sha256,bytes:row.bytes,manifestSHA256:hash(manifestBytes),pointerSHA256:hash(pointerBytes)}};
}

function wrapperFor(html,receipt){
 const prefix=html.match(/^([\s\S]*?<head\b[^>]*>)/i)?.[1];
 const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
 assert.ok(prefix&&head,'Current source is missing its document head');
 assert.ok(head.includes('<meta name="robots" content="noindex,follow">'),'Only the unindexed current source may use this transport');
 assert.ok(head.includes('<link rel="canonical" href="'+escape(receipt.origin+receipt.route)+'">'),'Current source canonical does not match its route');
 assert.ok(/<title>[^<]+<\/title>/.test(head),'Current source is missing its title');
 assert.ok(!/<base\b/i.test(head),'Current source must not override relative URL resolution');
 assert.ok(html.includes('data-bt-edition="'+receipt.edition+'"'),'Current source does not identify the selected fixed edition');
 // Metadata, styles and inert structured data survive the loading document.
 // Executable original scripts run only when the exact HTML is restored.
 const inertHead=head.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi,(tag,attributes)=>/\btype=["']application\/ld\+json["']/i.test(attributes)?tag:'');
 return prefix+inertHead+'</head><body data-current-source-reader="v1"><main style="max-width:760px;margin:4rem auto;padding:0 1.5rem;font:17px/1.7 system-ui"><h1>Complete research source</h1><p id="current-source-reading-status" data-state="loading" role="status">Opening the complete source…</p><p><a id="current-source-fixed-fallback" href="'+escape(receipt.fixedSource.route)+'">Read the fixed source edition '+escape(receipt.edition)+'</a></p><noscript><p>The fixed edition contains the complete source and can be read without JavaScript.</p></noscript></main><script type="application/json" id="'+CURRENT_SOURCE_CONFIG_ID+'">'+json(receipt)+'</script><script type="module" src="/assets/current-source-reader.mjs"></script></body></html>\n';
}

/** Pack only the selected final current page on a root-domain deployment.
 * The frozen source, legacy-base deployment and all other routes are untouched.
 */
export async function compressCurrentSourceReading({root,output,base,origin,route=CURRENT_SOURCE_ROUTE}){
 if(base!=='')return null;
 assert.ok(CURRENT_SOURCE_ROUTES.includes(route),'Unexpected current source route');
 const target=path.join(output,route.slice(1),'index.html'),bytes=await readFile(target),html=decode(bytes);
 if(isWrapper(html)){
  const read=await createCurrentSourceFragmentReader({root,dist:output,origin});
  await read(target,html);return receiptFromWrapper(html);
 }
 assert.ok(bytes.length<=MAX_CURRENT_SOURCE_BYTES,'Current source exceeds the supported decoded size');
 const binding=await frozenSourceBinding(root,route),compressed=gzipSync(bytes,{level:9,mtime:0});
 assert.ok(compressed.length<=MAX_CURRENT_SOURCE_TRANSPORT_BYTES,'Current source exceeds the supported transport size');
 const receipt=validateCurrentSourceReceipt({
  schema:CURRENT_SOURCE_SCHEMA,project:'bedford-taylor',route,origin,edition:binding.edition,
  content:{sha256:hash(bytes),bytes:bytes.length},
  transport:{path:'/assets/current-source-'+hash(bytes)+'.html.gz',encoding:'gzip',sha256:hash(compressed),bytes:compressed.length},
  fixedSource:binding.fixedSource,
 });
 const wrapper=wrapperFor(html,receipt);
 assert.ok(compressed.length+Buffer.byteLength(wrapper)<bytes.length,'Current source transport would not reduce publication size');
 await mkdir(path.join(output,'assets'),{recursive:true});
 await writeFile(path.join(output,receipt.transport.path.slice(1)),compressed);
 await writeFile(target,wrapper);
 return receipt;
}

export async function compressCurrentSourceReadings(options){
 for(const route of CURRENT_SOURCE_ROUTES)await compressCurrentSourceReading({...options,route});
}

/** Resolve the exact HTML before full-page link and fragment verification.
 * Unrelated/static pages remain identical. A claimed wrapper must validate;
 * malformed wrappers fail the gate rather than hiding their full content.
 */
export async function createCurrentSourceFragmentReader({root,dist,origin}){
 const bindings=new Map();
 return async(target,html)=>{
  if(!isWrapper(html))return html;
  const receipt=receiptFromWrapper(html);
  assert.equal(path.resolve(target),path.resolve(dist,receipt.route.slice(1),'index.html'),'Current source wrapper is outside its selected route');
  assert.equal(receipt.origin,origin,'Current source wrapper has an unexpected origin');
  if(!bindings.has(receipt.route))bindings.set(receipt.route,frozenSourceBinding(root,receipt.route));
  const frozen=await bindings.get(receipt.route);
  assert.equal(receipt.edition,frozen.edition,'Current source wrapper does not follow the current edition');
  assert.deepEqual(receipt.fixedSource,frozen.fixedSource,'Current source wrapper has a different frozen source binding');
  // The validated path is exactly /assets/current-source-<content SHA>.html.gz.
  const asset=path.join(dist,receipt.transport.path.slice(1)),info=await lstat(asset);
  assert.ok(info.isFile()&&!info.isSymbolicLink(),'Current source transport is not a regular file');
  assert.equal(info.size,receipt.transport.bytes,'Current source transport length differs');
  const compressed=await readFile(asset);
  assert.equal(hash(compressed),receipt.transport.sha256,'Current source transport hash differs');
  const bytes=gunzipSync(compressed,{maxOutputLength:receipt.content.bytes});
  assert.equal(bytes.length,receipt.content.bytes,'Decoded current source length differs');
  assert.equal(hash(bytes),receipt.content.sha256,'Decoded current source hash differs');
  const decoded=decode(bytes);
  assert.equal(html,wrapperFor(decoded,receipt),'Current source wrapper metadata, fallback or runtime changed');
  return decoded;
 };
}
