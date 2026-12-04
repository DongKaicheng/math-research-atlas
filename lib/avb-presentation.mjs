import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {validateAvbLogicLayouts} from '../scripts/render-avb-logic.mjs';
import {loadAvbMonograph} from './avb-monograph.mjs';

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

/** Concept relations describe reading structure, not additional proof edges. */
function validateAvbConcepts(data,manifest,files){
 const concepts=data.concepts;
 assert.ok(concepts&&typeof concepts==='object'&&!Array.isArray(concepts),'Invalid concept reading data');
 const text=(value,label)=>assert.ok(typeof value==='string'&&value.trim(),'Missing concept '+label);
 const identifier=(value,label)=>{assert.equal(typeof value,'string','Missing '+label);assert.match(value,/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Unsafe '+label);};
 const unique=(rows,label)=>{
  assert.ok(Array.isArray(rows),label+' must be an array');const ids=new Set();
  for(const row of rows){assert.ok(row&&typeof row==='object',label+' requires records');identifier(row.id,label+' ID');assert.ok(!ids.has(row.id),'Duplicate '+label+' ID');ids.add(row.id);}
  return ids;
 };
 const references=(values,known,label)=>{
  assert.ok(Array.isArray(values),'Missing concept '+label+' list');
  assert.equal(new Set(values).size,values.length,'Repeated concept '+label);
  for(const id of values)assert.ok(known.has(id),'Unknown concept '+label+': '+id);
 };
 const sourceLinks=(links,label)=>{
  assert.ok(Array.isArray(links)&&links.length,'A concept '+label+' needs exact source links');
  for(const source of links){
   text(source?.label,'source label');text(source?.href,'source URL');
   const url=new URL(source.href,manifest.publication.origin);
   assert.equal(url.origin,manifest.publication.origin,'Concept source must stay in the fixed edition');
   assert.ok(!url.username&&!url.password&&url.pathname.startsWith(manifest.publication.fixedPath+'/'),'Concept source must identify the fixed edition');
   const file=url.pathname.slice(manifest.publication.fixedPath.length+1)+(url.pathname.endsWith('/')?'index.html':'');
   assert.ok(files.has(file),'Concept source is absent from the frozen manifest: '+file);
  }
 };
 for(const key of ['title','description','introductionHtml'])text(concepts[key],key);
 const items=unique(concepts.items,'concept'),groups=unique(concepts.groups,'concept group'),relations=unique(concepts.relations,'concept relation');
 assert.ok(items.size&&groups.size,'Concept reading data needs items and groups');
 assert.ok(files.has('map/index.html'),'Concept shell is absent from the frozen manifest');
 assert.match(data.sourceBindings['map/index.html']||'',/^[a-f0-9]{64}$/,'Concept shell needs an exact source binding');
 assert.equal(data.sourceBindings['map/index.html'],files.get('map/index.html'),'Concept shell must bind the exact frozen map');
 const slugs=new Set(),roles=new Set(['background','project-definition','constructed-sector','open-target']);
 const resultSlugs=new Set((data.featuredResults||[]).map(item=>item.slug)),guideIds=new Set((data.researchMap?.guides||[]).map(item=>item.id));
 for(const item of concepts.items){
  identifier(item.slug,'concept route');assert.ok(!slugs.has(item.slug),'Duplicate concept route');slugs.add(item.slug);
  assert.ok(roles.has(item.role),'Unknown concept role');
  for(const key of ['title','subtitle','summary','definitionHtml','purposeHtml','structureHtml','exampleHtml','operationsHtml'])text(item[key],key+': '+item.id);
  references(item.resultSlugs,resultSlugs,'result');references(item.guideIds,guideIds,'guide');references(item.relatedIds,items,'related identity');
  assert.ok(Array.isArray(item.recordIds),'Missing concept record ID list');
  assert.equal(new Set(item.recordIds).size,item.recordIds.length,'Repeated concept record ID');
  for(const id of item.recordIds){
   assert.match(id,/^AVB-\d{6}$/,'Invalid concept permanent record ID');
   assert.ok(files.has('results/'+id+'/index.html'),'Unknown concept permanent record: '+id);
  }
  // recordIds are source references: a background definition may cite the open
  // problem to explain its boundary. The target page has its own reading ID.
  if(item.id==='common-adelic-category'){
   assert.equal(item.role,'open-target','The original target cannot become a constructed concept');
   assert.ok(item.recordIds.includes('AVB-000218'),'The common category must retain the original target record');
  }
  if(item.role==='open-target'){
   const visible=(item.summary+' '+item.definitionHtml).replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]*>/g,' ');
   assert.match(visible,/\bOPEN\b/,'An open-target concept must explicitly state OPEN');
  }
  sourceLinks(item.sourceLinks,item.id);
 }
 assert.ok(items.has('common-adelic-category'),'The original common-category target page must be retained');
 const assigned=[];
 for(const group of concepts.groups){
  text(group.title,'group title');text(group.intro,'group introduction');
  references(group.conceptIds,items,'group member');assert.ok(group.conceptIds.length,'Empty concept group');assigned.push(...group.conceptIds);
 }
 assert.deepEqual(assigned.sort(),[...items].sort(),'Each concept must have one primary navigation group');
 const kinds=new Set(['uses-definition','construction','forgetful','open-extension']);
 for(const relation of concepts.relations){
  assert.ok(typeof relation.from==='string'&&items.has(relation.from),'Unknown concept relation input: '+relation.id);
  assert.ok(typeof relation.to==='string'&&items.has(relation.to),'Unknown concept relation output: '+relation.id);
  assert.ok(kinds.has(relation.kind),'Unknown concept relation kind');text(relation.label,'relation label');text(relation.explanation,'relation explanation');
  sourceLinks(relation.sourceLinks,'relation '+relation.id);
 }
 if(Object.hasOwn(concepts,'diagramPanels')){
  unique(concepts.diagramPanels,'concept diagram panel');
  for(const panel of concepts.diagramPanels){
   text(panel.title,'diagram title');text(panel.intro,'diagram introduction');
   references(panel.conceptIds,items,'diagram node');assert.ok(panel.conceptIds.length,'Empty concept diagram');
   references(panel.relationIds,relations,'diagram relation');
   for(const id of panel.relationIds){const relation=concepts.relations.find(item=>item.id===id);assert.ok(panel.conceptIds.includes(relation.from)&&panel.conceptIds.includes(relation.to),'Concept diagram omits a relation endpoint: '+id);}
  }
 }
}

/** Compact formulas retain their source scope and complete reading coverage. */
function validateAvbFormulaReader(data,manifest,files){
 const reader=data.formulaReader;
 assert.equal(reader.schema,'avb-formula-reader/v1','Unknown formula reader schema');
 assert.equal(reader.sourceEdition,data.sourceEdition,'Formula reader source edition differs');
 assert.match(reader.sourceRevision||'',/^\d{4}-\d{2}-\d{2}\.\d+$/,'Formula reader needs its preceding presentation identity');
 const P='/projects/adelic-riemann-roch';
 const text=(value,label)=>assert.ok(typeof value==='string'&&value.trim(),'Missing formula '+label);
 const checkSources=row=>{
  assert.ok(Array.isArray(row.sourceLinks)&&row.sourceLinks.length,'A formula needs exact source links');
  for(const source of row.sourceLinks){
   text(source.label,'source label');text(source.href,'source URL');
   const url=new URL(source.href,manifest.publication.origin);
   assert.ok(!url.username&&!url.password&&url.protocol==='https:','Unsafe formula source URL');
   if(url.origin===manifest.publication.origin){
    assert.ok(url.pathname.startsWith(manifest.publication.fixedPath+'/'),'Formula source must identify the fixed edition');
    const file=url.pathname.slice(manifest.publication.fixedPath.length+1)+(url.pathname.endsWith('/')?'index.html':'');
    assert.ok(files.has(file),'Formula source is absent from the frozen manifest: '+file);
   }
  }
 };
 const coverage=(rows,key,expected,label)=>{
  assert.ok(Array.isArray(rows),'Missing formula '+label);
  const actual=rows.map(row=>row?.[key]);
  assert.equal(new Set(actual).size,actual.length,'Repeated formula '+label);
  assert.deepEqual([...actual].sort(),[...expected].sort(),'Formula '+label+' coverage differs');
  for(const row of rows){text(row.formulaLatex,label+' expression');text(row.qualificationHtml,label+' visible scope');checkSources(row);}
 };
 const c=reader.conjecture;
 for(const key of ['title','ambientHtml','formulaLatex','meaningHtml'])text(c?.[key],'conjecture '+key);
 assert.match(c.meaningHtml.replace(/<[^>]*>/g,' '),/AVB-000218 remains OPEN/,'The formula reader must retain the open conjecture');
 checkSources(c);
 assert.deepEqual([...c.conceptIds].sort(),['common-adelic-category','line-distributions'],'Background and the open common category belong inside the conjecture');
 const visibleConcepts=[...(reader.definitions||[]),...(reader.constructions||[])];
 const developed=data.concepts.items.filter(item=>!c.conceptIds.includes(item.id));
 coverage(visibleConcepts,'conceptId',developed.map(item=>item.id),'concept');
 for(const item of developed)assert.notEqual(item.role,'background','Standard background must stay inside the conjecture details');
 assert.ok(reader.definitions.length&&reader.constructions.length,'Definitions and constructions need separate reading sections');
 coverage(reader.results,'slug',data.featuredResults.map(item=>item.slug),'result');
 coverage(reader.comparisons,'id',data.comparison.sections.map(item=>item.id),'comparison');
 coverage(reader.plan,'id',data.interactions.planGroups.map(item=>item.id),'plan');
 const comparisons=new Set(data.comparison.sections.map(section=>P+'/comparison/#'+section.id));
 for(const row of reader.results)assert.ok(comparisons.has(row.comparisonHref),'A formula result needs its exact comparison section');
 for(const row of [...visibleConcepts,...reader.plan])if(row.comparisonHref)assert.ok(comparisons.has(row.comparisonHref),'Unknown formula comparison destination');
}

/** Check reading identities and complete argument boundaries before publication. */
export function validateAvbReadingData(data,manifest){
 const files=new Map(manifest.files.map(f=>[f.path,f.sha256]));
 for(const [file,sha] of Object.entries(data.sourceBindings))assert.equal(files.get(file),sha,'Presentation source binding: '+file);
 if(data.readerOverview){
  const overview=data.readerOverview;
  assert.equal(overview.schema,'avb-reader-overview/v1','Unknown reader overview');
  const sources=new Set();
  for(const source of overview.sources){
   assert.ok(!sources.has(source.id),'Duplicate overview source');sources.add(source.id);
   assert.equal(files.get(source.frozenHTMLPath),source.frozenHTMLSHA256,'Overview source differs from the frozen edition: '+source.id);
   const url=new URL(source.href,'https://atlas.invalid');
   assert.equal(url.pathname,manifest.publication.fixedPath+'/'+source.frozenHTMLPath.replace(/index\.html$/,''),'Overview source URL differs from its bound file');
  }
  const checkSources=value=>{
   if(!value||typeof value!=='object')return;
   if(value.sourceIds)for(const id of value.sourceIds)assert.ok(sources.has(id),'Unknown overview source: '+id);
   for(const child of Object.values(value))checkSources(child);
  };
  checkSources(overview.conjecture);checkSources(overview.diagram);
  assert.match(overview.conjecture.meaningHtml,/AVB-000218 remains OPEN/,'The overview must retain the open conjecture');
  const diagram=overview.diagram,ids=new Set(diagram.nodes.map(node=>node.id));
  assert.equal(ids.size,diagram.nodes.length,'Duplicate conjecture diagram node');
  assert.equal(diagram.kind,'conjectural-construction-diagram');
  assert.equal(diagram.comparison.status,'OPEN','The comparison in the overview is conjectural');
  assert.equal(diagram.comparison.style,'dashed');
  for(const route of diagram.routes)for(const id of route.nodes)assert.ok(ids.has(id),'Unknown conjecture route endpoint');
  for(const arrow of [...diagram.arrows,diagram.comparison])for(const id of [arrow.from,arrow.to])assert.ok(ids.has(id),'Unknown conjecture diagram endpoint');
 }
 if(Object.hasOwn(data,'concepts'))validateAvbConcepts(data,manifest,files);
 if(Object.hasOwn(data,'formulaReader'))validateAvbFormulaReader(data,manifest,files);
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
 if(data.researchMap){
  const map=data.researchMap,guides=unique(map.guides,'research guide'),guideSlugs=new Set();
  for(const key of ['title','description','readingNote'])assert.ok(typeof map[key]==='string'&&map[key].trim(),'Missing research-map '+key);
  assert.equal(data.sourceBindings['map/index.html'],files.get('map/index.html'),'Guide shell must bind the exact frozen map');
  const requireRelations=(ids,label)=>{
   assert.ok(Array.isArray(ids)&&ids.length,label+' needs source relations');
   assert.equal(new Set(ids).size,ids.length,'Duplicate '+label+' relation');
   for(const id of ids)assert.ok(relations.has(id),'Unknown '+label+' relation: '+id);
  };
  requireRelations(map.principalRelationIds,'principal map');
  for(const guide of map.guides){
   assert.match(guide.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Unsafe guide ID');
   assert.match(guide.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Unsafe guide route');
   assert.ok(!guideSlugs.has(guide.slug),'Duplicate guide route');guideSlugs.add(guide.slug);
   for(const key of ['title','question','summary','whyHtml','startingPointHtml','resultHtml','remainingHtml'])assert.ok(typeof guide[key]==='string'&&guide[key].trim(),'Missing guide '+key+': '+guide.id);
   assert.ok(Array.isArray(guide.resultSlugs)&&guide.resultSlugs.length,'A guide needs its existing results');
   assert.equal(new Set(guide.resultSlugs).size,guide.resultSlugs.length,'Repeated guide result');
   for(const slug of guide.resultSlugs)assert.ok(slugs.has(slug),'Unknown guide result: '+slug);
   requireRelations(guide.relationIds,'guide '+guide.id);
   assert.ok(Array.isArray(guide.nextGuideIds),'Missing next-guide navigation');
   for(const id of guide.nextGuideIds)assert.ok(guides.has(id)&&id!==guide.id,'Unknown or self-referencing next guide: '+id);
   assert.equal(new Set(guide.nextGuideIds).size,guide.nextGuideIds.length,'Repeated next-guide link');
   assert.ok(guide.sourceLinks?.length,'A guide needs exact source links');
   for(const source of guide.sourceLinks){
    assert.ok(source.label&&typeof source.href==='string','Missing guide source label or URL');
    const url=new URL(source.href,manifest.publication.origin);
    assert.equal(url.origin,manifest.publication.origin,'Guide source must stay in the fixed edition');
    assert.ok(url.pathname.startsWith(manifest.publication.fixedPath+'/'),'Guide source must identify the fixed edition');
    const relative=url.pathname.slice(manifest.publication.fixedPath.length+1)+(url.pathname.endsWith('/')?'index.html':'');
    assert.ok(files.has(relative),'Guide source is absent from the frozen manifest: '+relative);
   }
   if(guide.panels?.length){
    unique(guide.panels,'guide panel');const covered=new Set();
    for(const panel of guide.panels){
     assert.match(panel.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Unsafe guide-panel ID');
     assert.ok(panel.title&&panel.summary,'A guide panel needs its question and scope');
     requireRelations(panel.relationIds,'guide panel '+panel.id);
     for(const id of panel.relationIds){assert.ok(guide.relationIds.includes(id),'Guide panel escapes its declared relations');assert.ok(!covered.has(id),'A guide repeats a relation across panels');covered.add(id);}
    }
    assert.deepEqual([...covered].sort(),[...guide.relationIds].sort(),'Guide panels omit a declared relation');
   }
  }
  unique(map.groups,'guide group');const assigned=[];
  for(const group of map.groups){
   assert.match(group.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Unsafe guide-group ID');
   assert.ok(group.title&&group.summary&&group.guideIds?.length,'Empty research-map group');
   for(const id of group.guideIds){assert.ok(guides.has(id),'Unknown grouped guide');assigned.push(id);}
  }
  assert.deepEqual([...assigned].sort(),[...guides].sort(),'Each guide must have one primary navigation group');
 }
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
 if(data.readerEdition){
  const book=await loadAvbMonograph(root);
  assert.equal(data.readerEdition.edition,book.manifest.edition,'Current reader edition differs');
  assert.equal(data.readerEdition.manifestSHA256,book.pointer.manifestSHA256,'Current reader source binding differs');
  assert.equal(data.readerEdition.canonicalAdmission,false,'A reading presentation cannot admit a canonical proof');
  for(const [file,expected] of Object.entries(data.readerEdition.presentationBindings)){
   assert.ok(['lib/avb-r9-pages.mjs','assets/avb-r9-navigation.mjs','assets/avb-r9.css','content/adelic-riemann-roch/reader-collection.json'].includes(file),'Unknown reader presentation source');
   assert.equal(createHash('sha256').update(await readFile(path.join(root,file))).digest('hex'),expected,'Stale reader presentation source: '+file);
  }
 }
 const frozen=path.join(root,'public',manifest.publication.fixedPath.slice(1));
 const hash=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(data.sourceManifestSHA256,hash(await readFile(path.join(frozen,'manifest.json'))));
 validateAvbReadingData(data,manifest);
 if(data.researchMap)await validateAvbLogicLayouts(root,data);
 const assetBytes=gzipSync(bytes,{level:9});
 return {data,bytes,assetBytes,metadata:{revision:pointer.revision,path:'avb-presentation-'+pointer.revision+'.json.gz',encoding:'gzip',transportSHA256:hash(assetBytes),transportBytes:assetBytes.length,sha256:hash(bytes),bytes:bytes.length,sourceManifestSHA256:data.sourceManifestSHA256}};
}
