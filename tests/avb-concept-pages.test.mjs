import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {loadAvbPresentation,validateAvbReadingData} from '../lib/avb-presentation.mjs';
import {avbConceptRoutes,renderAvbConceptPage} from '../lib/avb-concept-pages.mjs';
import {avbConceptMetadata} from '../assets/avb-concepts.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {createAdelicRiemannRochCollaborationLinks} from '../assets/adelic-riemann-roch-collaboration-links.mjs';

const root=path.resolve(import.meta.dirname,'..'),P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const frozen=path.join(root,'public',F.slice(1));
const manifest=JSON.parse(await readFile(path.join(frozen,'manifest.json')));
const {data}=await loadAvbPresentation(root,manifest);
const previous=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/presentation/2026-11-30.1.json')));
const template=await readFile(path.join(frozen,'map/index.html'),'utf8');
const collaborationLinks=createAdelicRiemannRochCollaborationLinks(await loadAdelicRiemannRochCollaboration({root,base:'',origin:'https://openmath-atlas.org'}));
const options={projectPath:P,fixedPath:F,origin:'https://openmath-atlas.org',base:'',rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/',presentation:data,sourceSHA256:data.sourceBindings['map/index.html'],current:true,collaborationLinks};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>s.replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&(amp|lt|gt|quot|apos);/g,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[n]));
const ids=html=>[...html.matchAll(/\bid=(?:"([^"]*)"|'([^']*)')/g)].map(m=>decode(m[1]??m[2]));
const anchors=html=>[...html.matchAll(/\b(?:id|name)=(?:"([^"]*)"|'([^']*)')/g)].map(m=>decode(m[1]??m[2]));
const visible=html=>html.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]*>/g,' ');

test('Concept reading pages preserve the exact mathematical graph, formal statements and frozen bindings',()=>{
 for(const field of ['sourceEdition','sourceManifestSHA256','sourceBindings','logic','featuredResults','target'])assert.deepEqual(data[field],previous[field],'Changed preceding mathematical field: '+field);
 assert.equal(data.logic.nodes.length,51);assert.equal(data.logic.relations.length,30);assert.equal(data.logic.sources.length,59);assert.equal(data.logic.alternatives.length,1);
 assert.ok(data.concepts.items.length,'The reviewed concept inventory must be present');
 assert.deepEqual(avbConceptRoutes(data),['/concepts/',...data.concepts.items.map(item=>'/concepts/'+item.slug+'/')]);
 assert.equal(new Set(avbConceptRoutes(data)).size,data.concepts.items.length+1);
 const original=data.logic.nodes.find(item=>item.recordId==='AVB-000218'||item.id==='AVB-000218');assert.equal(original.status,'open');
 assert.doesNotThrow(()=>validateAvbReadingData(data,manifest));
});

test('Concept validation rejects corrupt identities, dangling references, changed sources and concealed OPEN status',()=>{
 const boundaryCitation=structuredClone(data),background=boundaryCitation.concepts.items.find(item=>item.role==='background');
 if(!background.recordIds.includes('AVB-000218'))background.recordIds.push('AVB-000218');
 assert.doesNotThrow(()=>validateAvbReadingData(boundaryCitation,manifest),'A background definition may cite the original target without becoming that target');
 const cases=[
  [d=>{d.concepts=null;},/Invalid concept reading data/],
  [d=>{d.concepts.items[1].id=d.concepts.items[0].id;},/Duplicate concept ID/],
  [d=>{d.concepts.items[1].slug=d.concepts.items[0].slug;},/Duplicate concept route/],
  [d=>{d.concepts.items[0].slug='../new-route';},/Unsafe concept route/],
  [d=>{d.concepts.items[0].role='proved';},/Unknown concept role/],
  [d=>{d.concepts.items[0].definitionHtml='';},/Missing concept definitionHtml/],
  [d=>{d.concepts.groups[0].conceptIds.pop();},/one primary navigation group|Empty concept group/],
  [d=>{d.concepts.groups[0].conceptIds.push(d.concepts.groups[0].conceptIds[0]);},/Repeated concept group member/],
  [d=>{d.concepts.groups[0].conceptIds.push('missing-concept');},/Unknown concept group member/],
  [d=>{d.concepts.items[0].relatedIds.push('missing-concept');},/Unknown concept related identity/],
  [d=>{d.concepts.items[0].resultSlugs.push('invented-result');},/Unknown concept result/],
  [d=>{d.concepts.items[0].guideIds.push('invented-guide');},/Unknown concept guide/],
  [d=>{d.concepts.items[0].recordIds.push('AVB-999999');},/Unknown concept permanent record/],
  [d=>{d.concepts.items[0].sourceLinks[0].href=P+'/map/';},/Concept source must identify the fixed edition/],
  [d=>{d.concepts.items[0].sourceLinks[0].href=F+'/missing-source/';},/absent from the frozen manifest/],
  [d=>{d.concepts.items[0].sourceLinks[0].href='https://unrelated.example'+F+'/map/';},/Concept source must stay in the fixed edition/],
  [d=>{d.concepts.items[0].sourceLinks=[];},/needs exact source links/],
  [d=>{d.concepts.relations[0].from='missing-concept';},/Unknown concept relation input/],
  [d=>{d.concepts.relations[0].from=[d.concepts.relations[0].from];},/Unknown concept relation input/],
  [d=>{d.concepts.relations[0].to='missing-concept';},/Unknown concept relation output/],
  [d=>{d.concepts.relations[0].kind='proof-implication';},/Unknown concept relation kind/],
  [d=>{d.concepts.relations.push(structuredClone(d.concepts.relations[0]));},/Duplicate concept relation ID/],
  [d=>{d.concepts.relations[0].sourceLinks[0].href=F+'/missing-relation-source/';},/absent from the frozen manifest/],
  [d=>{delete d.sourceBindings['map/index.html'];},/Concept shell needs an exact source binding/],
  [d=>{d.sourceBindings['map/index.html']='0'.repeat(64);},/Presentation source binding/],
  [d=>{const item=d.concepts.items.find(item=>item.role==='open-target');item.summary='A proposed common category';item.definitionHtml='<p data-status="OPEN">A category is sought.</p><!-- OPEN -->';},/must explicitly state OPEN/],
  [d=>{const item=d.concepts.items.find(item=>item.role==='open-target');item.recordIds=['AVB-000218'];item.role='constructed-sector';},/original target cannot become a constructed concept/]
 ];
 for(const [mutate,error] of cases){const changed=structuredClone(data);mutate(changed);assert.throws(()=>validateAvbReadingData(changed,manifest),error);}
});

test('Concept diagrams reject missing endpoints while allowing a selected subset of reading relations',()=>{
 const selected=structuredClone(data),relation=selected.concepts.relations[0];
 selected.concepts.diagramPanels=[{id:'bounded-test-panel',title:'A selected relation',intro:'This is a reading relation, not an additional proof edge.',conceptIds:[...new Set([relation.from,relation.to])],relationIds:[relation.id]}];
 assert.doesNotThrow(()=>validateAvbReadingData(selected,manifest));
 const missingEndpoint=structuredClone(selected);missingEndpoint.concepts.diagramPanels[0].conceptIds=missingEndpoint.concepts.diagramPanels[0].conceptIds.filter(id=>id!==relation.to);
 assert.throws(()=>validateAvbReadingData(missingEndpoint,manifest),/omits a relation endpoint|Empty concept diagram/);
 const dangling=structuredClone(selected);dangling.concepts.diagramPanels[0].relationIds=['missing-relation'];
 assert.throws(()=>validateAvbReadingData(dangling,manifest),/Unknown concept diagram relation/);
 const repeated=structuredClone(selected);repeated.concepts.diagramPanels.push(structuredClone(repeated.concepts.diagramPanels[0]));
 assert.throws(()=>validateAvbReadingData(repeated,manifest),/Duplicate concept diagram panel ID/);
 const duplicateNode=structuredClone(selected);duplicateNode.concepts.diagramPanels[0].conceptIds.push(relation.from);
 assert.throws(()=>validateAvbReadingData(duplicateNode,manifest),/Repeated concept diagram node/);
});

test('Every concept source file and fragment exists in the exact frozen bytes',async()=>{
 const files=new Map(manifest.files.map(file=>[file.path,file])),checked=new Map();
 for(const record of [...data.concepts.items,...data.concepts.relations])for(const source of record.sourceLinks){
  const url=new URL(source.href,manifest.publication.origin),file=url.pathname.slice(F.length+1)+(url.pathname.endsWith('/')?'index.html':'');
  const declared=files.get(file);assert.ok(declared,'Missing concept source: '+file);
  if(!checked.has(file)){
   const bytes=await readFile(path.join(frozen,file));assert.equal(bytes.length,declared.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),declared.sha256);
   checked.set(file,new Set(anchors(bytes.toString('utf8'))));
  }
  if(url.hash)assert.ok(checked.get(file).has(decodeURIComponent(url.hash.slice(1))),'Missing concept source fragment: '+source.href);
 }
});

test('Concept pages are static, canonical current routes with complete definitions and exact source links',async()=>{
 for(const base of ['', '/math-research-atlas']){
  const origin=base?'https://dongkaicheng.github.io'+base:'https://openmath-atlas.org';
  const scopedLinks=createAdelicRiemannRochCollaborationLinks(await loadAdelicRiemannRochCollaboration({root,base,origin}));
  for(const route of avbConceptRoutes(data)){
   const url=origin+P+route,html=renderAvbConceptPage(template,{...options,route,base,origin,collaborationLinks:scopedLinks}),pageIds=ids(html),metadata=avbConceptMetadata(route,data);
   assert.ok(html.includes('<link rel="canonical" href="'+url+'">'));assert.ok(html.includes('<meta property="og:url" content="'+url+'">'));
   assert.ok(html.includes('<title>'+esc(metadata.title)+' — AVB | OpenMath</title>'));assert.ok(metadata.description);
   assert.equal(pageIds.length,new Set(pageIds).size,'Duplicate concept page anchor: '+route);
   assert.doesNotMatch(html,/\/editions\/v1\.0\.0\/concepts\//);assert.doesNotMatch(html,/\/math-research-atlas\/math-research-atlas\//);
   assert.ok(html.includes(base+P+'/collaboration/'),'Concept page lost current collaboration navigation');
   for(const match of html.matchAll(/\b(?:href|src)="(\/[^\"]*)"/g))assert.ok(match[1].startsWith(base+'/'),'Unprojected concept base path: '+match[1]);
   for(const match of html.matchAll(/\bhref="([^\"]+)"/g)){
    const target=new URL(decode(match[1]),url);
    if(target.href.split('#')[0]===url&&target.hash)assert.ok(pageIds.includes(decodeURIComponent(target.hash.slice(1))),'Missing local concept anchor: '+target.href);
   }
   const item=data.concepts.items.find(item=>route==='/concepts/'+item.slug+'/');
   if(!item)continue;
   for(const section of ['definition','purpose','structure','operations','examples','results','concept-sources'])assert.equal(pageIds.filter(id=>id===section).length,1,item.id+': '+section);
   assert.ok(visible(html).includes(visible(item.definitionHtml).trim()),'Definition is missing from initial HTML: '+item.id);
   const tags=[...html.matchAll(/<a\b[^>]*>/g)].map(match=>match[0]);
   for(const source of item.sourceLinks){const href=source.href.startsWith('/')?base+source.href:source.href;assert.ok(tags.some(tag=>tag.includes('data-avb-edition')&&tag.includes('href="'+esc(href)+'"')),'Unpinned concept source: '+source.href);}
   if(item.role==='open-target')assert.match(visible(html),/\bOPEN\b/);
  }
 }
 assert.throws(()=>renderAvbConceptPage(template,{...options,route:'/concepts/absent-concept/'}),/concept|route/i);
 assert.throws(()=>renderAvbConceptPage(template,{...options,route:'/concepts/',sourceSHA256:'0'.repeat(64)}),/source|shell|bound/i);
});

test('Fixed-edition presentation does not acquire current concept pages or their navigation',()=>{
 const fixed=projectAvbHTML(template,{...options,current:false,logicRenderer:renderAvbLogic});
 assert.doesNotMatch(fixed,/href="[^"]*\/concepts\//);
 assert.doesNotMatch(fixed,/class="[^"]*avb-concept/);
});
