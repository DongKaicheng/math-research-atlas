import {loadSharedReading,guideEdition} from '../lib/avb-integration.mjs';
import {localPath, localReadingPath, adelicReadingPath} from '../lib/avb-reader-paths.mjs';
import {books,topicRoute} from '../lib/avb-theory-sources.mjs';
/** Read-only AVB publication verification. This verifies source and delivery
 * identities; it does not rerun the mathematical SDK or certify a proof. */
import {readFile,readdir,lstat,access} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {compactAvbStaticHTML,avbReaderWrapper,avbReaderBootstrap} from './deliver-avb-edition.mjs';
import {loadAvbPresentation,decodeAvbPresentationAsset} from '../lib/avb-presentation.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {renderAvbFeaturedPage,avbFeaturedRoutes} from '../lib/avb-featured-pages.mjs';
import {renderAvbGuidePage,avbGuideRoutes} from '../lib/avb-guide-pages.mjs';
import {renderAvbConceptPage,avbConceptRoutes} from '../lib/avb-concept-pages.mjs';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {createAdelicRiemannRochCollaborationLinks} from '../assets/adelic-riemann-roch-collaboration-links.mjs';
import {loadAvbMonograph} from '../lib/avb-monograph.mjs';
import {renderAvbR9Page,avbR9Routes} from '../lib/avb-r9-pages.mjs';

const HERE=path.dirname(fileURLToPath(import.meta.url));
const PROJECT='adelic-riemann-roch',P='/projects/'+PROJECT;
const BASELINE='c534b03b2b78937509923ea3f3930873756fd9ebc780fff868d7e9509424237e';
const COUNTS={canonicalObjects:2929,canonicalSources:724,recordedProofs:2104,recordedReviews:2211,laterSourceReviewedManuscripts:31};
const HASH=/^[a-f0-9]{64}$/;
const LIMIT=48*1024*1024;
export const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
export const safeRelative=value=>typeof value==='string'&&value.length>0&&!value.startsWith('/')&&!/[\\\0]/.test(value)&&value.split('/').every(part=>part&&part!=='.'&&part!=='..');
const decode=s=>String(s).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&(amp|lt|gt|quot|apos);/g,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[n]));
const exists=async p=>{try{await access(p);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}};
const readJSON=async p=>JSON.parse(await readFile(p,'utf8'));
const routeFile=route=>route.slice(1)+(route.endsWith('/')?'index.html':'');
const anchors=html=>new Set([...html.matchAll(/\b(?:id|name)=(?:"([^"]*)"|'([^']*)')/g)].map(m=>decode(m[1]??m[2])));
const links=html=>[...html.matchAll(/\b(?:href|src)=(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)].map(m=>decode(m[1]??m[2]??m[3]));
const attributes=tag=>Object.fromEntries([...tag.matchAll(/\b([\w-]+)=(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)].map(m=>[m[1].toLowerCase(),decode(m[2]??m[3]??m[4])]));

export function avbReaderEdition(html){
 for(const match of html.matchAll(/<script\b[^>]*>/gi)){
  const src=attributes(match[0]).src||'';
  const edition=src.match(/\/(?:assets\/avb-reader\.mjs\?v=|avb\.js\?)(v\d+\.\d+\.\d+)$/);
  if(edition)return edition[1];
 }
 return null;
}

export function verifyAvbReaderWrapper(html,{base='',edition,canonicalURL,pageURL=canonicalURL,noindex}={}){
 const scripts=[...html.matchAll(/<script\b[^>]*>/gi)].map(m=>attributes(m[0]));
 assert.equal(scripts.length,1,'An AVB wrapper must load exactly one reader');
 if(scripts[0].src===base+'/avb.js?'+edition){
  assert.match(html,/<script\s+defer\s+src=/,'AVB bootstrap must defer until its document is parsed');
  assert.equal(scripts[0].type,undefined,'AVB bootstrap must capture its own script URL');
 }else{
  assert.equal(scripts[0].type,'module','AVB reader must execute as a module');
  assert.equal(scripts[0].src,base+'/assets/avb-reader.mjs?v='+edition,'AVB reader is not bound to its fixed edition');
 }
 if(canonicalURL){
  const canonical=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>attributes(m[0])).filter(a=>a.rel==='canonical');
  assert.equal(canonical.length,1,'Missing unique AVB canonical link');assert.equal(new URL(canonical[0].href,pageURL).href,canonicalURL,'Incorrect AVB canonical target');
 }
 if(noindex!==undefined){
  const meta=[...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>attributes(m[0])).filter(a=>a.name==='robots');
  assert.equal(meta.some(a=>(a.content||'').split(',').includes('noindex')),!!noindex,'AVB indexability changed');
 }
}

async function walk(root,relative=''){
 const result=[];
 for(const entry of await readdir(path.join(root,relative),{withFileTypes:true})){
  const next=path.posix.join(relative,entry.name);
  assert.ok(!entry.isSymbolicLink(),'AVB publication symlink: '+next);
  if(entry.isDirectory())result.push(...await walk(root,next));
  else{assert.ok(entry.isFile(),'Nonregular AVB file: '+next);result.push(next);}
 }
 return result;
}

async function checkedPath(root,relative,cache=new Set()){
 assert.ok(safeRelative(relative),'Unsafe AVB path: '+relative);
 let current=root;
 for(const part of relative.split('/')){
  current=path.join(current,part);
  if(!cache.has(current)){
   assert.ok(!(await lstat(current)).isSymbolicLink(),'Symlink in AVB archive: '+relative);
   cache.add(current);
  }
 }
 return current;
}

function checkFileRow(row,label){
 assert.ok(safeRelative(row.path),'Unsafe '+label+' path');
 assert.match(row.sha256,HASH,'Invalid '+label+' SHA256');
 assert.ok(Number.isSafeInteger(row.bytes)&&row.bytes>=0&&row.bytes<32*1024*1024,'Invalid '+label+' byte length');
}

/** Verify every packed byte without restoring, rewriting, or executing it. */
export async function verifyAvbPack(root,release,index,{manifestSHA256,allowDraft=false}={}){
 assert.equal(index.schema,'avb-publication-pack/v1');
 assert.equal(index.project,PROJECT);assert.match(index.edition,/^v\d+\.\d+\.\d+$/);
 assert.equal(index.encoding,'gzip-json-base64');
 if(!allowDraft)assert.equal(index.draft,false,'AVB archive is still a draft');
 if(manifestSHA256)assert.equal(index.publicManifestSHA256,manifestSHA256,'AVB packed manifest identity');
 assert.match(index.publicManifestSHA256,HASH);
 const content=`content/${PROJECT}/releases/${index.edition}/`,pub=`public${P}/editions/${index.edition}/`;
 const files=new Map(),chunks=new Map(),checked=new Set();
 for(const row of index.files){
  checkFileRow(row,'packed file');
  assert.ok(row.path.startsWith(content)||row.path.startsWith(pub),'AVB archive escapes its edition');
  assert.ok(!row.path.includes('/packed/')&&!row.path.endsWith('/pack-index.json')&&!row.path.endsWith('/web-index.json.gz'),'Recursive AVB archive');
  assert.ok(!files.has(row.path),'Duplicate AVB packed file declaration');files.set(row.path,row);
 }
 for(const row of index.chunks){
  assert.match(row.path,/^packed\/part-\d{3}\.json\.gz$/,'Unsafe AVB chunk');
  assert.match(row.sha256,HASH);
  assert.ok(Number.isSafeInteger(row.bytes)&&row.bytes>0&&row.bytes<LIMIT,'Invalid compressed AVB length');
  assert.ok(Number.isSafeInteger(row.unpackedBytes)&&row.unpackedBytes>0&&row.unpackedBytes<LIMIT,'Invalid unpacked AVB length');
  assert.ok(Number.isSafeInteger(row.files)&&row.files>0,'Invalid AVB chunk count');
  assert.ok(!chunks.has(row.path),'Duplicate AVB chunk declaration');chunks.set(row.path,row);
 }
 const seen=new Set();let bytesChecked=0;
 for(const row of chunks.values()){
  const packed=await readFile(await checkedPath(release,row.path,checked));
  assert.equal(packed.length,row.bytes,'AVB compressed length: '+row.path);
  assert.equal(sha256(packed),row.sha256,'AVB compressed checksum: '+row.path);
  const raw=gunzipSync(packed,{maxOutputLength:row.unpackedBytes});
  assert.equal(raw.length,row.unpackedBytes,'AVB unpacked length: '+row.path);
  const group=JSON.parse(raw.toString('utf8'));
  assert.ok(Array.isArray(group.files));assert.equal(group.files.length,row.files,'AVB packed member count');
  for(const item of group.files){
   assert.ok(!seen.has(item.path),'Duplicate AVB decoded member');seen.add(item.path);
   const expected=files.get(item.path);assert.ok(expected,'Undeclared AVB decoded member');
   assert.equal(expected.chunk,row.path,'AVB file assigned to a different chunk');
   assert.equal(item.bytes,expected.bytes);assert.equal(item.sha256,expected.sha256);
   assert.equal(typeof item.data,'string');
   const body=Buffer.from(item.data,'base64');
   assert.equal(body.toString('base64'),item.data,'Noncanonical AVB base64');
   assert.equal(body.length,expected.bytes,'AVB decoded length: '+item.path);
   assert.equal(sha256(body),expected.sha256,'AVB decoded checksum: '+item.path);
   const local=await readFile(await checkedPath(root,item.path,checked));
   assert.equal(local.length,expected.bytes,'AVB restored file length: '+item.path);
   assert.equal(sha256(local),expected.sha256,'AVB restored file differs: '+item.path);
   bytesChecked+=body.length;
  }
 }
 assert.equal(seen.size,files.size,'Incomplete AVB publication pack');
 assert.deepEqual((await walk(path.join(release,'packed'))).map(p=>'packed/'+p).sort(),[...chunks.keys()].sort(),'Unregistered AVB packed chunk');
 return {files,chunks,bytesChecked};
}

/** This manifest test intentionally rejects a publication that closes 218. */
export function verifyAvbInventory(records,sources,manuscripts,manifest){
 assert.deepEqual(manifest.counts,COUNTS,'AVB approved baseline inventory changed');
 assert.equal(manifest.baselineSnapshot,BASELINE,'AVB baseline identity changed');
 assert.deepEqual(manifest.originalTarget,{id:'AVB-000218',status:'open'});
 assert.equal(records.length,COUNTS.canonicalObjects);assert.equal(sources.length,COUNTS.canonicalSources);assert.equal(manuscripts.length,COUNTS.laterSourceReviewedManuscripts);
 const ids=new Set(records.map(r=>r.id));assert.equal(ids.size,records.length,'Duplicate permanent AVB ID');
 for(const id of ids)assert.match(id,/^AVB-\d{6}$/);
 const original=records.find(r=>r.id==='AVB-000218');
 assert.equal(original.kind,'conjecture','AVB-000218 must remain a conjecture');
 assert.equal(original.lifecycle,'active');assert.equal(original.label,'drr:adelic-refinement');
 assert.equal(original.source.path,'content/determinant_rr_structure.tex');
 assert.equal(original.source_sha256,'34c727fd0c63d3d9e44259026054b5d08b03436ea4e667fceb86c0fd4797f595');
 assert.equal(original.statement_revision,'7c72fb1e7ad931e59dfb0c82c87b452621d1f5322bae3b4d793afc7a627b0bae');
 assert.equal(sha256(original.statement),'96e26eba21e624f560a12c9463a202786e0d033da6bde0a515a25d74b75b92a1');
 assert.deepEqual(original.proofs,[],'No new proof may be assigned to AVB-000218 by publication');
 assert.equal(records.reduce((n,r)=>n+r.proofs.length,0),COUNTS.recordedProofs);
 assert.equal(records.reduce((n,r)=>n+r.reviews.length,0),COUNTS.recordedReviews);
 const sourceMap=new Map(),objectSources=new Map();
 for(const s of sources){
  assert.ok(safeRelative(s.path)&&s.path.startsWith('content/')&&s.path.endsWith('.tex'));
  assert.match(s.sha256,HASH);assert.equal(s.slug,path.basename(s.path,'.tex'));
  assert.ok(!sourceMap.has(s.path),'Duplicate AVB source');sourceMap.set(s.path,s);
  for(const id of s.objects){assert.ok(ids.has(id),'Unknown source object');assert.ok(!objectSources.has(id),'AVB object assigned twice');objectSources.set(id,s.path);}
 }
 assert.equal(objectSources.size,ids.size,'Not every AVB object has a source');
 for(const r of records){
  const s=sourceMap.get(r.source.path);assert.ok(s,'Record source absent: '+r.id);
  assert.equal(objectSources.get(r.id),r.source.path);assert.equal(r.source_sha256,s.sha256,'Record source checksum: '+r.id);
  for(const id of [...r.support_dependencies,...r.statement_references])assert.ok(ids.has(id),'Missing AVB dependency: '+r.id+' -> '+id);
  for(const proof of r.proofs)assert.ok(sourceMap.has(proof.source.path),'Missing AVB proof source: '+proof.id);
 }
 const codes=new Set();
 for(const m of manuscripts){
  assert.match(m.code,/^[A-Z]{2}$/);assert.equal(m.slug,m.code.toLowerCase());assert.ok(!codes.has(m.code));codes.add(m.code);
  assert.equal(m.canonical_working02_admitted,false,'Later manuscript cannot be promoted by publication');
  assert.ok(['raw_indexed_pending_full_admission','source_reviewed_no_permanent_id_verified'].includes(m.admission_status),'Unexpected later manuscript admission state');assert.match(m.sha256,HASH);
  assert.ok(safeRelative(m.source_file)&&!m.source_file.includes('/'));
 }
 return {sourceMap,original};
}

export async function verifyAvbRelease(root=path.resolve(HERE,'..'),{output='dist',allowDraft=false,verifyBuild=true,verifyLinks=true}={}){
 const pointer=await readJSON(path.join(root,`content/${PROJECT}/current.json`));
 assert.equal(pointer.project,PROJECT);assert.equal(pointer.revision,'v1.0.0','A new AVB edition needs an explicit reviewed baseline policy');
 const edition=pointer.revision,F=P+'/editions/'+edition;
 const release=path.join(root,`content/${PROJECT}/releases/${edition}`),frozen=path.join(root,'public',F.slice(1)),built=path.resolve(root,output);
 const manifestBytes=await readFile(path.join(frozen,'manifest.json')),manifest=JSON.parse(manifestBytes),manifestHash=sha256(manifestBytes);
 assert.equal(manifest.schema,'avb-public-edition/v1');assert.equal(manifest.project,PROJECT);assert.equal(manifest.edition,edition);
 if(!allowDraft)assert.equal(manifest.draft,false,'AVB public edition is still a draft');
 assert.equal(manifest.publication.fixedPath,F);assert.equal(manifest.publication.origin,'https://openmath-atlas.org');assert.equal(manifest.publication.basePath,'');
 const sourceManifest=await readJSON(path.join(release,'manifest.json'));
 assert.equal(sourceManifest.schema,'avb-source-edition/v1');assert.equal(sourceManifest.project,PROJECT);assert.equal(sourceManifest.edition,edition);
 assert.equal(sourceManifest.publicManifestSHA256,manifestHash,'AVB source/public manifest binding');
 assert.equal(sourceManifest.baselineSnapshot,BASELINE);assert.deepEqual(sourceManifest.counts,COUNTS);
 const records=await readJSON(path.join(release,'records.json')),sources=await readJSON(path.join(release,'sources.json')),manuscripts=await readJSON(path.join(release,'manuscripts.json'));
 const {sourceMap,original}=verifyAvbInventory(records,sources,manuscripts,manifest);
 const presentation=await loadAvbPresentation(root,manifest);
 const book=presentation.data.readerEdition?await loadAvbMonograph(root):null;
  const conceptRoutes=avbConceptRoutes(presentation.data);
 const theoryRoutes=new Set(Object.values(books).flatMap(volume=>volume.topics.map(topicRoute)));
 const currentBookRoutes=new Set();
 if(book){
  const localChapters=await readJSON(path.join(root,'public',localPath,'chapters.json'));
  for(const [reader,chapters] of [[localReadingPath,localChapters],[adelicReadingPath,book.chapters]]){
   currentBookRoutes.add(reader+'/');
   for(const chapter of chapters)currentBookRoutes.add(reader+'/chapters/'+chapter.slug+'/');
  }
  currentBookRoutes.add(adelicReadingPath+'/scope/');
 }
 let collaborationLinks;
 const sections=await loadSharedReading(root);
 const counters={edition,baselineSnapshot:BASELINE,draft:manifest.draft,mode:'frozen-source-only',frozenFiles:0,canonicalSources:0,laterManuscripts:0,proofAnchors:0,statementAnchors:0,localLinks:0,fragmentLinks:0,downloadLinks:0,transportRoutes:0,packedFiles:0,packedChunks:0,sourceBytes:0,mathematicalProofCertification:false};
 const declared=new Map(),routeMap=new Map();
 for(const f of manifest.files){
  checkFileRow(f,'frozen file');assert.notEqual(f.path,'manifest.json');assert.ok(!declared.has(f.path),'Duplicate frozen AVB file');declared.set(f.path,f);
  const bytes=await readFile(path.join(frozen,f.path));assert.equal(bytes.length,f.bytes,'Frozen AVB length: '+f.path);assert.equal(sha256(bytes),f.sha256,'Frozen AVB changed: '+f.path);
  counters.frozenFiles++;counters.sourceBytes+=bytes.length;
 }
 assert.deepEqual((await walk(frozen)).sort(),[...declared.keys(),'manifest.json'].sort(),'Unregistered frozen AVB file');
 for(const r of manifest.routes){
  assert.ok(typeof r.route==='string'&&r.route.startsWith('/')&&r.route.endsWith('/')&&!r.route.includes('..'));
  assert.ok(!routeMap.has(r.route),'Duplicate AVB route');routeMap.set(r.route,r);
  const f=declared.get(routeFile(r.route));assert.ok(f,'AVB route missing frozen HTML');assert.equal(f.sha256,r.sha256,'AVB route/frozen file digest');
 }
 const anchorCache=new Map();
 const pageAnchors=async file=>{if(!anchorCache.has(file))anchorCache.set(file,anchors(await readFile(path.join(frozen,file),'utf8')));return anchorCache.get(file);};
 for(const s of sources){
  const row=declared.get('sources/'+path.basename(s.path));assert.ok(row);assert.equal(row.sha256,s.sha256);assert.equal(row.bytes,s.bytes);counters.canonicalSources++;
  assert.ok(routeMap.has('/sources/'+s.slug+'/'),'Missing complete source route');
 }
 for(const r of records){
  assert.ok(routeMap.has('/results/'+r.id+'/'),'Missing permanent result route');
  const s=sourceMap.get(r.source.path),ids=await pageAnchors('sources/'+s.slug+'/index.html');
  assert.ok(ids.has(r.label),'Missing statement anchor: '+r.id+' / '+r.label);counters.statementAnchors++;
  for(const p of r.proofs){
   const ps=sourceMap.get(p.source.path),a=await pageAnchors('sources/'+ps.slug+'/index.html');
   assert.ok(a.has(p.id.replaceAll(':','-')),'Missing full proof anchor: '+p.id);counters.proofAnchors++;
  }
 }
 const originalSource=await readFile(path.join(frozen,'sources/determinant_rr_structure.tex'),'utf8');assert.ok(originalSource.includes(original.statement),'Original target/source statement mismatch');
 assert.match(await readFile(path.join(frozen,'results/AVB-000218/index.html'),'utf8'),/Open question/,'Original target must display its open status');
 for(const m of manuscripts){
  const row=declared.get('manuscripts/'+m.source_file);assert.ok(row);assert.equal(row.sha256,m.sha256);assert.equal(row.bytes,m.bytes);
  assert.ok(routeMap.has('/manuscripts/'+m.slug+'/'));const a=await pageAnchors('manuscripts/'+m.slug+'/index.html');
  for(const label of m.labels)assert.ok(a.has(label),'Missing later manuscript anchor: '+m.code+' / '+label);counters.laterManuscripts++;
 }
 for(const name of ['records','contexts','sources','volumes','manuscripts','monograph'])assert.equal(sha256(await readFile(path.join(release,name+'.json'))),declared.get('data/'+name+'.json')?.sha256,'Public/source index mismatch: '+name);

 let pack=null,web=null,config=null,receipt=null;
 if(await exists(path.join(release,'pack-index.json'))){
  const index=await readJSON(path.join(release,'pack-index.json'));
  pack=await verifyAvbPack(root,release,index,{manifestSHA256:manifestHash,allowDraft});
  assert.equal(index.draft,manifest.draft,'Pack and edition draft states differ');
  const packedWeb=await readFile(path.join(release,'web-index.json.gz'));
  web=JSON.parse(gunzipSync(packedWeb,{maxOutputLength:LIMIT}).toString('utf8'));
  assert.equal(web.schema,'avb-web-index/v1');assert.equal(web.edition,edition);assert.equal(web.publicManifestSHA256,manifestHash);
  assert.deepEqual(Object.keys(web.chunks).sort(),[...pack.chunks.keys()].sort());
  for(const [name,c] of pack.chunks)assert.deepEqual(web.chunks[name],c,'Web/chunk binding: '+name);
  const publicPrefix='public'+F+'/';const expected=new Map([...pack.files.values()].filter(f=>f.path.startsWith(publicPrefix)).map(f=>[f.path.slice(publicPrefix.length),f]));
  assert.deepEqual(Object.keys(web.files).sort(),[...expected.keys()].sort(),'Web index must expose every exact public file');
  for(const [name,f] of expected)assert.deepEqual(web.files[name],f,'Web/file binding: '+name);
  assert.deepEqual([...expected.keys()].sort(),[...declared.keys(),'manifest.json'].sort(),'Packed public inventory differs');
  const downloads=new Map();
  for(const f of manifest.files.filter(f=>/\.(?:pdf|zip)$/.test(f.path))){
   const name=path.basename(f.path);assert.ok(!downloads.has(name),'Ambiguous standalone binary download');downloads.set(name,f);
   const b=await readFile(path.join(release,'downloads',name));assert.equal(b.length,f.bytes);assert.equal(sha256(b),f.sha256,'Standalone binary download changed');
  }
  assert.deepEqual((await walk(path.join(release,'downloads'))).sort(),[...downloads.keys()].sort());
  counters.packedFiles=pack.files.size;counters.packedChunks=pack.chunks.size;
 }
 if(!verifyBuild)return counters;
 if(await exists(path.join(built,'assets/avb-delivery.json'))){
  assert.ok(pack,'Progressive delivery requires verified packed originals');
  receipt=await readJSON(path.join(built,'assets/avb-delivery.json'));config=await readJSON(path.join(built,F.slice(1),'reader-config.json'));
  assert.equal(receipt.schema,'avb-pages-transport/v1');assert.equal(config.schema,'avb-reader-config/v1');assert.equal(receipt.edition,edition);assert.equal(config.edition,edition);
  assert.equal(receipt.publicManifestSHA256,manifestHash);assert.equal(config.publicManifestSHA256,manifestHash);assert.equal(config.projectPath,P);assert.equal(config.fixedPath,F);
  assert.deepEqual(config.presentation,presentation.metadata,'Current presentation configuration differs from reviewed content');
  assert.deepEqual(receipt.presentation,presentation.metadata,'Current presentation receipt differs');
  if(book){
   const expectedReader={edition:book.manifest.edition,manifestSHA256:book.pointer.manifestSHA256,routes:avbR9Routes};
   assert.deepEqual(config.readerEdition,expectedReader,'Current R9 reader configuration differs');
   assert.deepEqual(receipt.readerEdition,expectedReader,'Current R9 reader receipt differs');
  }
  assert.deepEqual(decodeAvbPresentationAsset(await readFile(path.join(built,'assets',presentation.metadata.path)),presentation.metadata),presentation.bytes,'Current presentation content changed');
  assert.equal(await readFile(path.join(built,'avb.js'),'utf8'),avbReaderBootstrap(),'AVB bootstrap no longer imports its exact requested edition');
  assert.deepEqual(receipt.collaboration,config.collaboration,'Collaboration navigation receipt differs');
  assert.match(config.collaboration?.path||'',/^avb-collaboration-links-[a-f0-9]{16}\.json$/);
  const collaborationBytes=await readFile(path.join(built,'assets',config.collaboration.path));
  assert.equal(collaborationBytes.length,config.collaboration.bytes,'Collaboration navigation length differs');
  assert.equal(sha256(collaborationBytes),config.collaboration.sha256,'Collaboration navigation hash differs');
  collaborationLinks=JSON.parse(collaborationBytes);
  const collaborationInventory=await loadAdelicRiemannRochCollaboration({root,base:config.base,origin:config.origin});
  assert.deepEqual(collaborationLinks,{...createAdelicRiemannRochCollaborationLinks(collaborationInventory),sourceManifestSHA256:manifestHash},'Collaboration links differ from the inspected current source inventory');
  assert.deepEqual(receipt.currentStaticRoutes,[...receipt.staticRoutes,'/results/','/conjectures/']);
  assert.deepEqual(receipt.featuredRoutes||[],avbFeaturedRoutes(presentation.data),'Current-only result route inventory differs');
  assert.deepEqual(receipt.guideRoutes||[],avbGuideRoutes(presentation.data),'Current-only guide route inventory differs');
  assert.deepEqual(receipt.conceptRoutes||[],conceptRoutes,'Current-only concept route inventory differs');
  assert.ok((config.base===''&&config.origin==='https://openmath-atlas.org')||(config.base==='/math-research-atlas'&&config.origin==='https://dongkaicheng.github.io/math-research-atlas'),'Unapproved AVB origin/base pairing');
  assert.equal(config.index.path,'web-index.json.gz','Unexpected AVB web-index path');
  const webBytes=await readFile(path.join(release,config.index.path));assert.equal(webBytes.length,config.index.bytes);assert.equal(sha256(webBytes),config.index.sha256);assert.equal(receipt.webIndexSHA256,config.index.sha256);assert.equal(receipt.payloadLocation,config.rawBase);
  assert.match(config.rawBase,new RegExp('^https://raw\\.githubusercontent\\.com/DongKaicheng/math-research-atlas/(?:main|[a-f0-9]{40})/content/'+PROJECT+'/releases/'+edition.replaceAll('.','\\.')+'/$'));
  const inventory=await readJSON(path.join(root,'.avb-delivery-inventory.json'));
  const seen=new Set();let total=0;
  for(const row of inventory){
   assert.ok(!seen.has(row.path),'Duplicate transport route');seen.add(row.path);
   const current=!row.path.startsWith(F+'/'),prefix=current?P:F,suffix=row.path.slice(prefix.length),r=routeMap.get(suffix);
   const body=await readFile(path.join(built,routeFile(row.path)));assert.equal(body.length,row.bytes);assert.equal(sha256(body),row.transportSHA256,'AVB transport changed: '+row.path);
   if(current&&book&&avbR9Routes.includes(suffix)){
    assert.equal(row.mode,'r9-reading-page');assert.equal(row.monographManifestSHA256,book.pointer.manifestSHA256);
    const sourceRoute=routeMap.has(suffix)?suffix:'/',source=routeMap.get(sourceRoute);
    assert.equal(row.sourceSHA256,source.sha256,'R9 shell source changed');
    const original=await readFile(path.join(frozen,routeFile(sourceRoute)),'utf8');
    const legacy=projectAvbHTML(original,{...config,current:true,presentation:presentation.data,sourceSHA256:source.sha256,logicRenderer:renderAvbLogic,collaborationLinks});
    const options={route:suffix,base:config.base,origin:config.origin,sections,feedbackVersion:guideEdition,links:book.links,monographEdition:book.manifest.edition,...(suffix==='/'?{legacyOverviewHTML:legacy}:suffix==='/results/'?{legacyResultsHTML:legacy}:{})};
    assert.equal(body.toString('utf8'),compactAvbStaticHTML(renderAvbR9Page(legacy,options),config.origin+row.path),'R9 page differs from its exact reading sources');
    total+=body.length;counters.transportRoutes++;continue;
   }
   const featured=current&&(presentation.data.featuredResults||[]).find(result=>suffix==='/theorems/'+result.slug+'/');
   if(featured){
    assert.equal(row.mode,'presentation-page');assert.equal(row.presentationSHA256,presentation.metadata.sha256);
    const template=await readFile(path.join(frozen,'results/index.html'),'utf8'),sourceSHA256=routeMap.get('/results/').sha256;
    assert.equal(row.sourceSHA256,sourceSHA256);
    assert.equal(body.toString('utf8'),compactAvbStaticHTML(renderAvbFeaturedPage(template,{...config,result:featured,presentation:presentation.data,sourceSHA256,collaborationLinks}),config.origin+row.path),'Current result no longer matches its reviewed presentation');
    total+=body.length;counters.transportRoutes++;continue;
   }
   const guide=current&&presentation.data.researchMap?.guides.find(item=>suffix==='/map/'+item.slug+'/');
   if(guide){
    assert.equal(row.mode,'presentation-guide');assert.equal(row.presentationSHA256,presentation.metadata.sha256);
    const template=await readFile(path.join(frozen,'map/index.html'),'utf8'),sourceSHA256=routeMap.get('/map/').sha256;
    assert.equal(row.sourceSHA256,sourceSHA256);
    assert.equal(body.toString('utf8'),compactAvbStaticHTML(renderAvbGuidePage(template,{...config,guide,presentation:presentation.data,sourceSHA256,collaborationLinks}),config.origin+row.path),'Current guide no longer matches its reviewed presentation');
    total+=body.length;counters.transportRoutes++;continue;
   }
   if(current&&conceptRoutes.includes(suffix)){
    assert.equal(row.mode,'presentation-concept');assert.equal(row.presentationSHA256,presentation.metadata.sha256);
    const template=await readFile(path.join(frozen,'map/index.html'),'utf8'),sourceSHA256=routeMap.get('/map/').sha256;
    assert.equal(row.sourceSHA256,sourceSHA256);
    assert.equal(body.toString('utf8'),compactAvbStaticHTML(renderAvbConceptPage(template,{...config,route:suffix,presentation:presentation.data,sourceSHA256,collaborationLinks}),config.origin+row.path),'Current concept no longer matches its reviewed presentation');
    total+=body.length;counters.transportRoutes++;continue;
   }
   assert.ok(r,'Unknown transport route: '+row.path);assert.equal(row.sourceSHA256,r.sha256);
   assert.equal(row.mode,(current?receipt.currentStaticRoutes:receipt.staticRoutes).includes(suffix)?'static-tex':'verified-reader');
   if(row.mode==='static-tex'){
    const raw=await readFile(path.join(frozen,routeFile(suffix)),'utf8');assert.equal(body.toString('utf8'),compactAvbStaticHTML(projectAvbHTML(raw,{...config,logicRenderer:renderAvbLogic,current,presentation:current?presentation.data:undefined,sourceSHA256:r.sha256,collaborationLinks:current?collaborationLinks:undefined}),config.origin+row.path),'Static transport no longer projects its exact source, reviewed presentation and collaboration links');
   }else{
    verifyAvbReaderWrapper(body.toString('utf8'),{base:config.base,edition,pageURL:config.origin+row.path,canonicalURL:(current?config.origin:manifest.publication.origin)+row.path,noindex:r.noindex});assert.ok(body.length<2048,'An AVB reader wrapper contains unexpected expanded content');
    assert.equal(body.toString('utf8'),avbReaderWrapper({item:r,route:row.path,prefix,base:config.base,origin:config.origin,edition,canonicalOrigin:current?config.origin:manifest.publication.origin}),'Reader title, fallback or document metadata changed');
   }
   total+=body.length;counters.transportRoutes++;
  }
  const expected=[...manifest.routes.flatMap(r=>[P+r.route,F+r.route]),...[...avbFeaturedRoutes(presentation.data),...avbGuideRoutes(presentation.data),...conceptRoutes,...(book?avbR9Routes.filter(route=>!routeMap.has(route)):[])].map(r=>P+r)];assert.deepEqual([...seen].sort(),expected.sort(),'Missing current or fixed AVB route');
  assert.equal(receipt.routeCount,inventory.length);assert.equal(receipt.bytes,total);
  for(const prefix of [P,F])verifyAvbReaderWrapper(await readFile(path.join(built,routeFile(prefix+'/download/')),'utf8'),{base:config.base,edition});
  for(const f of manifest.files.filter(f=>f.path.startsWith('figures/')&&f.path.endsWith('.svg')))assert.equal(sha256(await readFile(path.join(built,F.slice(1),f.path))),f.sha256,'Local AVB figure changed');
  for(const asset of ['avb-reader.mjs','avb-delivery-utils.mjs','avb-presentation.mjs','avb-presentation.css','avb-equations.css','avb-source-corrections.mjs','adelic-riemann-roch-collaboration-links.mjs','collaboration-links.css',...(presentation.data.formulaReader?['avb-formula-reader.mjs']:[]),...(presentation.data.logic?['avb-logic.mjs']:[]),...(presentation.data.researchMap?['avb-guides.mjs','avb-logic-layouts.mjs']:[]),...(conceptRoutes.length?['avb-concepts.mjs']:[])])assert.equal(sha256(await readFile(path.join(built,'assets',asset))),sha256(await readFile(path.join(root,'assets',asset))),'Reader asset/source mismatch');
  counters.mode='progressive-delivery';
 }else{
  for(const f of [...manifest.files,{path:'manifest.json',bytes:manifestBytes.length,sha256:manifestHash}]){
   const b=await readFile(path.join(built,F.slice(1),f.path));assert.equal(b.length,f.bytes);assert.equal(sha256(b),f.sha256,'Full built AVB frozen bytes changed: '+f.path);
  }
  for(const r of manifest.routes)assert.ok(await exists(path.join(built,routeFile(P+r.route))),'Missing current AVB page');
  counters.mode='full-tree';
 }
 if(book){
  for(const item of book.manifest.files){
   const delivered=await readFile(path.join(built,book.manifest.fixedPath.slice(1),item.publicPath));
   assert.equal(delivered.length,item.bytes,'R9 delivered length differs: '+item.publicPath);
   assert.equal(sha256(delivered),item.sha256,'R9 delivered bytes differ: '+item.publicPath);
  }
  assert.deepEqual(await readFile(path.join(built,book.manifest.fixedPath.slice(1),'manifest.json')),book.manifestBytes,'R9 public manifest differs');
  for(const asset of ['avb-r9-navigation.mjs','avb-r9.css'])assert.equal(sha256(await readFile(path.join(built,'assets',asset))),sha256(await readFile(path.join(root,'assets',asset))),'R9 navigation asset differs');
  counters.monographEdition=book.manifest.edition;counters.monographPages=book.manifest.routes.length;
 }
 if(verifyLinks){
  const cachedGlobal=new Map(),deliveredTargets=new Set(),currentAnchorCache=new Map();
  async function currentPageAnchors(file){
   if(!currentAnchorCache.has(file)){
    const raw=await readFile(path.join(frozen,file),'utf8');
    const html=projectAvbHTML(raw,{...config,logicRenderer:renderAvbLogic,current:true,presentation:presentation.data,sourceSHA256:declared.get(file).sha256,collaborationLinks});
    currentAnchorCache.set(file,anchors(html));
   }
   return currentAnchorCache.get(file);
  }
  async function assertDelivered(filename,message){if(!deliveredTargets.has(filename)){assert.ok(await exists(filename),message);deliveredTargets.add(filename);}}
  async function checkLink(href,from,delivered=false){
   if(!href||/^(?:mailto|tel|data|blob|javascript):/i.test(href))return;
   let u;try{u=new URL(href,'https://openmath-atlas.org'+from);}catch{assert.fail('Invalid AVB URL: '+href);}
   if(config&&href.startsWith(config.rawBase)){
    const key=decodeURIComponent(u.pathname.slice(new URL(config.rawBase).pathname.length));
    assert.match(key,/^downloads\/[^/]+\.(?:pdf|zip)$/,'Unexpected external AVB payload link');
    const name=path.basename(key),source=manifest.files.find(f=>path.basename(f.path)===name&&/\.(?:pdf|zip)$/.test(f.path));
    assert.ok(source,'External AVB download is not in the frozen manifest');
    await assertDelivered(path.join(release,key),'Missing versioned AVB binary download');counters.downloadLinks++;return;
   }
   if(u.origin!== 'https://openmath-atlas.org'&&u.origin!=='https://dongkaicheng.github.io')return;
   let pathname=decodeURIComponent(u.pathname);if(pathname.startsWith('/math-research-atlas/'))pathname=pathname.slice('/math-research-atlas'.length);
   const fragment=decodeURIComponent(u.hash.slice(1));
   if(pathname.startsWith(P+'/')){
    const fixed=pathname.startsWith(F+'/'),relative=pathname.slice((fixed?F:P).length);
    if(book&&(/^\/(?:guide|local-theory)\/editions\//.test(relative)||['/theory/applications/','/theory/search/'].includes(relative)||pathname.startsWith(book.manifest.fixedPath+'/')||!fixed&&(avbR9Routes.includes(relative)||theoryRoutes.has(pathname)||currentBookRoutes.has(pathname)))){
     const target=path.join(built,routeFile(pathname));await assertDelivered(target,'Missing R9 reading target: '+href);
     if(fragment)assert.ok(anchors(await readFile(target,'utf8')).has(fragment),'Broken R9 reading fragment: '+from+' -> '+href);
     counters.localLinks++;return;
    }
    if(relative==='/download/'){
     const all=u.searchParams.getAll('file');assert.equal(all.length,1,'Ambiguous AVB download query');const key=all[0];assert.ok(safeRelative(key),'Unsafe AVB download query');assert.ok(web?.files[key],'Download not in verified AVB web index: '+key);counters.downloadLinks++;return;
    }
    const file=routeFile(relative);
    if(delivered)await assertDelivered(path.join(built,pathname.slice(1)+(pathname.endsWith('/')?'index.html':'')),'AVB link is archived but not delivered: '+from+' -> '+href);
    if(!fixed&&(relative==='/acknowledgements/'||/^\/versions\/\d+\/$/.test(relative)||avbFeaturedRoutes(presentation.data).includes(relative)||avbGuideRoutes(presentation.data).includes(relative)||conceptRoutes.includes(relative))){
     const target=path.join(built,routeFile(P+relative));assert.ok(await exists(target),'Missing generated AVB historical or acknowledgement page');
     if(fragment)assert.ok(anchors(await readFile(target,'utf8')).has(fragment),'Broken AVB historical or acknowledgement fragment');counters.localLinks++;return;
    }
    if(!fixed&&relative.startsWith('/collaboration/')){
     const allowed=new Set(['collaboration/index.html','collaboration/tasks.json','collaboration/programme.json','collaboration/research-state.json',...(collaborationLinks?.tasks||[]).map(task=>'collaboration/briefs/'+task.id.toLowerCase()+'.json')]);
     assert.ok(allowed.has(file),'Unknown current AVB collaboration route: '+href);
     const target=path.join(built,routeFile(P+relative));assert.ok(await exists(target),'Missing generated AVB collaboration target');
     if(fragment)assert.ok(anchors(await readFile(target,'utf8')).has(fragment),'Broken AVB collaboration fragment: '+href);
     counters.localLinks++;return;
    }
    assert.ok(declared.has(file)||file==='manifest.json','Broken AVB local link: '+from+' -> '+href);counters.localLinks++;
    if(fragment&&file.endsWith('.html')){assert.ok((await (config&&!fixed?currentPageAnchors(file):pageAnchors(file))).has(fragment),'Broken AVB fragment: '+from+' -> '+href);counters.fragmentLinks++;}
    return;
   }
   // Project pages also depend on shared navigation and local CSS/JS. Check
   // those file targets without pretending to validate external websites.
   if(pathname.startsWith('/')){
    const file=routeFile(pathname);let a=cachedGlobal.get(file);
    if(!a){const p=path.join(built,file);assert.ok(await exists(p),'Broken shared local AVB link: '+from+' -> '+href);a={path:p};cachedGlobal.set(file,a);}
    if(fragment&&file.endsWith('.html')){if(!a.ids)a.ids=anchors(await readFile(a.path,'utf8'));assert.ok(a.ids.has(fragment),'Broken shared AVB fragment: '+href);}
    counters.localLinks++;
   }
  }
  for(const r of manifest.routes){
   const file=routeFile(r.route),raw=await readFile(path.join(frozen,file),'utf8');
   for(const href of new Set(links(raw)))await checkLink(href,F+r.route,!config);
   if(config)for(const current of [false,true])for(const href of new Set(links(projectAvbHTML(raw,{...config,logicRenderer:renderAvbLogic,current,presentation:current?presentation.data:undefined,sourceSHA256:r.sha256,collaborationLinks:current?collaborationLinks:undefined}))))await checkLink(href,(current?P:F)+r.route,true);
   else for(const href of new Set(links(await readFile(path.join(built,routeFile(P+r.route)),'utf8'))))await checkLink(href,P+r.route,true);
  }
  for(const route of [...avbFeaturedRoutes(presentation.data),...avbGuideRoutes(presentation.data),...conceptRoutes,...(book?avbR9Routes:[])]){
   const html=await readFile(path.join(built,routeFile(P+route)),'utf8');
   for(const href of new Set(links(html)))await checkLink(href,P+route,true);
  }
  if(book)for(const route of [...theoryRoutes,...currentBookRoutes]){
   const html=await readFile(path.join(built,routeFile(route)),'utf8');
   for(const href of new Set(links(html)))await checkLink(href,route,true);
  }
  if(book)for(const item of book.manifest.routes){
   const html=await readFile(path.join(built,routeFile(item.route)),'utf8');
   for(const href of new Set(links(html)))await checkLink(href,item.route,true);
  }
 }
 // The existing atlas is close to the Pages capacity boundary. Report the
 // actual complete artifact size, rather than estimating from compressed data.
 counters.siteBytes=0;
 for(const file of await walk(built))counters.siteBytes+=(await lstat(path.join(built,file))).size;
 if(config?.base==='')assert.ok(counters.siteBytes<=1024**3,'The complete Pages artifact exceeds the verified 1 GiB publication boundary');
 return counters;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=await verifyAvbRelease(path.resolve(HERE,'..'),{output:process.env.AVB_CHECK_OUTPUT||'dist',allowDraft:process.env.AVB_PREVIEW_EDITION==='1',verifyBuild:!process.argv.includes('--source-only'),verifyLinks:!process.argv.includes('--skip-links')});
 console.log('AVB source and delivery integrity: '+JSON.stringify(result));
}
