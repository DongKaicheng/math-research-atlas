import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

/** The gzip transport preserves the exact independently hashed UTF-8 source. */
export function decodeAvbPresentationAsset(asset,metadata){
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 assert.equal(metadata.encoding,'gzip','Unknown AVB presentation encoding');
 assert.equal(asset.length,metadata.transportBytes,'AVB presentation transport length changed');
 assert.equal(hash(asset),metadata.transportSHA256,'AVB presentation asset changed');
 const bytes=gunzipSync(asset,{maxOutputLength:metadata.bytes});
 assert.equal(bytes.length,metadata.bytes,'AVB presentation source length changed');
 assert.equal(hash(bytes),metadata.sha256,'AVB presentation source identity changed');
 return bytes;
}

/** Check reading identities and complete argument boundaries before publication. */
export function validateAvbReadingData(data,manifest){
 const files=new Map(manifest.files.map(f=>[f.path,f.sha256]));
 for(const [file,sha] of Object.entries(data.sourceBindings))assert.equal(files.get(file),sha,'Presentation source binding: '+file);
 if(!data.logic&&!data.featuredResults)return;
 assert.equal(data.logic?.schema,'math-logic-map/v1');
 const unique=(rows,label)=>{const ids=new Set();for(const row of rows){assert.equal(typeof row.id,'string',label+' ID');assert.ok(!ids.has(row.id),'Duplicate '+label+' ID');ids.add(row.id);}return ids;};
 const graph=data.logic,sources=unique(graph.sources,'logical source'),nodes=unique(graph.nodes,'logical node'),relations=unique(graph.relations,'logical relation');
 const prefix='public'+manifest.publication.fixedPath+'/';
 for(const source of graph.sources){
  assert.ok(source.path?.startsWith(prefix),'Logical source must identify an exact frozen file');
  const file=source.path.slice(prefix.length);
  assert.ok(files.has(file),'Logical source is absent from the frozen manifest: '+source.id);
  assert.match(source.sha256||'',/^[a-f0-9]{64}$/,'Logical source needs an exact SHA-256');
  assert.equal(files.get(file),source.sha256,'Logical source hash differs: '+source.id);
  assert.equal(data.sourceBindings[file],source.sha256,'Logical source omitted from presentation bindings: '+source.id);
 }
 const kinds=new Set(['implication','conditional-implication','proof-dependency','open-step','obstruction']);
 for(const record of [...graph.nodes,...graph.relations]){
  assert.ok(record.sourceIds?.length,'A logical record needs its exact source: '+record.id);
  for(const source of record.sourceIds)assert.ok(sources.has(source),'Unknown logical source '+source);
 }
 for(const relation of graph.relations){
  assert.ok(kinds.has(relation.kind),'Unknown logical relation kind');
  assert.ok(Array.isArray(relation.from)&&relation.from.length,'Missing logical inputs');
  assert.equal(new Set(relation.from).size,relation.from.length,'Repeated logical input');
  assert.ok(Array.isArray(relation.conditions),'Missing explicit condition list');
  for(const id of [...relation.from,relation.to])assert.ok(nodes.has(id),'Unknown logical endpoint');
 }
 const targets=graph.nodes.filter(n=>n.recordId==='AVB-000218'||/\/results\/AVB-000218\/$/.test(n.href||''));
 assert.ok(targets.length,'The original open target must be present in the map');
 for(const node of targets)assert.equal(node.status,'open','The reading map cannot close AVB-000218');
 const views=unique(graph.views,'logical view');
 for(const id of ['results','target','programme','supplement'])assert.ok(views.has(id),'Missing focused logical view: '+id);
 for(const view of graph.views){
  const selected=new Set(view.nodeIds);assert.equal(selected.size,view.nodeIds.length,'Duplicate node in logical view');
  for(const id of selected)assert.ok(nodes.has(id),'Unknown view node');
  for(const id of view.relationIds){
   assert.ok(relations.has(id),'Unknown view relation');
   const relation=graph.relations.find(r=>r.id===id);
   for(const endpoint of [...relation.from,relation.to])assert.ok(selected.has(endpoint),'A view omits a joint premise: '+id);
  }
 }
 unique(graph.alternatives||[],'alternative route');
 for(const alternative of graph.alternatives||[]){
  assert.ok(alternative.relations?.length>1,'An alternative needs independent routes');
  for(const id of alternative.relations){
   const relation=graph.relations.find(r=>r.id===id);
   assert.ok(relation,'Unknown alternative argument');assert.equal(relation.to,alternative.to,'Alternative routes must have the same conclusion');
   assert.ok(['implication','conditional-implication'].includes(relation.kind),'A proof input is not an independently sufficient alternative');
  }
 }
 const slugs=new Set();
 for(const result of data.featuredResults){
  assert.match(result.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);assert.ok(!slugs.has(result.slug),'Duplicate result page');slugs.add(result.slug);
  assert.ok(result.statementHtml&&result.sourceHref&&result.proofLinks?.length,'A result page requires its statement and argument source');
  for(const id of result.graphNodeIds||[])assert.ok(nodes.has(id),'Result page has an unknown logical node');
 }
 for(const main of data.mainResults)assert.ok(slugs.has(main.resultHref?.split('/').filter(Boolean).at(-1))&&main.statementHtml,'A principal theorem requires an explicit statement and its own page');
 for(const groups of Object.values(data.interactions||{})){
  const sections=new Set();
  for(const group of groups){assert.ok(group.sectionIds?.length,'Empty inline reading group');for(const id of group.sectionIds){assert.ok(!sections.has(id),'Repeated inline section');sections.add(id);}}
 }
}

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
 validateAvbReadingData(data,manifest);
 const assetBytes=gzipSync(bytes,{level:9});
 return {data,bytes,assetBytes,metadata:{revision:pointer.revision,path:'avb-presentation-'+pointer.revision+'.json.gz',encoding:'gzip',transportSHA256:hash(assetBytes),transportBytes:assetBytes.length,sha256:hash(bytes),bytes:bytes.length,sourceManifestSHA256:data.sourceManifestSHA256}};
}
