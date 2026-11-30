import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {loadAvbPresentation,validateAvbReadingData} from '../lib/avb-presentation.mjs';
import {avbGuideRoutes,renderAvbGuidePage} from '../lib/avb-guide-pages.mjs';
import {avbGuideView,avbGuidePanels,avbGuideMetadata} from '../assets/avb-guides.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {createAdelicRiemannRochCollaborationLinks} from '../assets/adelic-riemann-roch-collaboration-links.mjs';

const root=path.resolve(import.meta.dirname,'..'),P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const frozen=path.join(root,'public',F.slice(1));
const manifest=JSON.parse(await readFile(path.join(frozen,'manifest.json')));
const {data}=await loadAvbPresentation(root,manifest);
const template=await readFile(path.join(frozen,'map/index.html'),'utf8');
const options={projectPath:P,fixedPath:F,origin:'https://openmath-atlas.org',base:'',rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/',presentation:data,logicRenderer:renderAvbLogic,sourceSHA256:data.sourceBindings['map/index.html'],current:true};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unescape=s=>s.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
const ids=html=>[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const guides=data.researchMap.guides;

test('Question-led guides preserve the preceding formal mathematics and original source binding',async()=>{
 const previous=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/presentation/2026-11-29.2.json')));
 for(const key of ['sourceEdition','sourceManifestSHA256','mainResults','featuredResults','logic','target','adelicSectors','openQuestions','programme','interactions'])
  assert.deepEqual(data[key],previous[key],'Changed previous mathematical field: '+key);
 for(const [file,hash] of Object.entries(previous.sourceBindings))assert.equal(data.sourceBindings[file],hash,file);
 assert.equal(data.logic.nodes.length,51);assert.equal(data.logic.relations.length,30);
 assert.deepEqual(avbGuideRoutes(data),['coefficients','local-secondary','complete-outputs','adelic-realization','root-sector','common-category'].map(slug=>'/map/'+slug+'/'));
 assert.equal(data.sourceBindings['map/index.html'],manifest.files.find(f=>f.path==='map/index.html').sha256);
});

test('Guide validation rejects dangling mathematics, source URLs and incomplete or repeated panel coverage',()=>{
 const cases=[
  [d=>d.researchMap.guides[0].relationIds.push('invented-relation'),/Unknown guide .* relation/],
  [d=>d.researchMap.guides[0].resultSlugs.push('invented-theorem'),/Unknown guide result/],
  [d=>d.researchMap.guides[0].sourceLinks[0].href=P+'/map/',/Guide source must identify the fixed edition/],
  [d=>d.researchMap.guides[0].sourceLinks[0].href=F+'/missing-source/',/absent from the frozen manifest/],
  [d=>d.researchMap.guides[1].slug=d.researchMap.guides[0].slug,/Duplicate guide route/],
  [d=>d.researchMap.groups[0].guideIds.pop(),/one primary navigation group/],
  [d=>{const g=d.researchMap.guides.find(g=>g.panels.length>1);g.panels.pop();},/panels omit a declared relation/],
  [d=>{const g=d.researchMap.guides.find(g=>g.panels.length>1);g.panels[1].relationIds.push(g.panels[0].relationIds[0]);},/repeats a relation across panels/],
  [d=>d.researchMap.guides[0].nextGuideIds.push('missing-guide'),/Unknown or self-referencing next guide/]
 ];
 for(const [mutate,error] of cases){const changed=structuredClone(data);mutate(changed);assert.throws(()=>validateAvbReadingData(changed,manifest),error);}
});

test('Each guide has its own current canonical page, complete local navigation and fixed-edition sources',()=>{
 for(const base of ['', '/math-research-atlas']){
  const origin=base?'https://dongkaicheng.github.io'+base:'https://openmath-atlas.org';
  for(const guide of guides){
   const route='/map/'+guide.slug+'/',url=origin+P+route;
   const html=renderAvbGuidePage(template,{...options,guide,base,origin});
   const pageIDs=ids(html),metadata=avbGuideMetadata(route,data);
   assert.ok(html.includes('<link rel="canonical" href="'+url+'">'));
   assert.ok(html.includes('<meta property="og:url" content="'+url+'">'));
   assert.ok(html.includes('<title>'+esc(metadata.title)+' — AVB | OpenMath</title>'));
   assert.equal(pageIDs.length,new Set(pageIDs).size,'Duplicate guide ID: '+guide.id);
   for(const id of ['conclusion','starting-point','proof-route','remaining-interface','guide-sources'])assert.equal(pageIDs.filter(x=>x===id).length,1,guide.id+': '+id);
   assert.match(html,/class="wrap avb-page avb-current avb-guide-page"/);
   const sidebar=html.match(/<aside class="avb-sidebar"[\s\S]*?<\/aside>/)?.[0];
   assert.ok(sidebar,'Missing guide side navigation');
   assert.equal((sidebar.match(/aria-current="page"/g)||[]).length,1);
   for(const other of guides)assert.ok(sidebar.includes('href="'+base+P+'/map/'+other.slug+'/"'),guide.id+' to '+other.id);
   for(const source of guide.sourceLinks)assert.ok(html.includes('data-avb-edition href="'+base+source.href+'"'),guide.id+': '+source.href);
   assert.doesNotMatch(html,/\/math-research-atlas\/math-research-atlas\//);
   assert.doesNotMatch(html,/\/editions\/v1\.0\.0\/map\/(?:coefficients|local-secondary|complete-outputs|adelic-realization|root-sector|common-category)\//);
   for(const match of html.matchAll(/\b(?:href|src)="(\/[^\"]*)"/g))assert.ok(match[1].startsWith(base+'/'),match[1]);
   for(const match of html.matchAll(/\bhref="([^"]+)"/g)){
    const target=new URL(unescape(match[1]),url);
    if(target.href.split('#')[0]===url&&target.hash)assert.ok(pageIDs.includes(decodeURIComponent(target.hash.slice(1))),'Missing local guide destination: '+target.href);
   }
   const feedback=html.match(/<a href="([^"]+)">Discuss this reading guide<\/a>/);
   assert.ok(feedback,'Missing guide discussion link');
   const context=new URL(unescape(feedback[1]),url);
   assert.equal(context.pathname,base+'/feedback/');
   assert.equal(context.searchParams.get('project'),'adelic-riemann-roch');
   assert.equal(context.searchParams.get('version'),'v1.0.0');
   assert.equal(context.searchParams.get('page'),url);
   if(guide.id==='common-category'){assert.ok(sidebar.includes('Target and starting points'));assert.ok(sidebar.includes('Proposed route'));}
  }
 }
 assert.throws(()=>renderAvbGuidePage(template,{...options,guide:guides[0],sourceSHA256:'0'.repeat(64)}),/bound frozen map source/);
});

test('Every focused proof panel keeps all joint inputs, conditions and an adjacent argument destination',()=>{
 for(const guide of guides){
  const html=renderAvbGuidePage(template,{...options,guide});
  for(const panel of avbGuidePanels(guide)){
   const view=avbGuideView(data,{...panel,id:'guide-'+guide.id+'-'+panel.id});
   const selected=new Set(view.nodeIds);
   for(const relationID of panel.relationIds){
    const relation=data.logic.relations.find(r=>r.id===relationID);
    for(const node of [...relation.from,relation.to])assert.ok(selected.has(node),relationID+': missing joint premise '+node);
    assert.ok(html.includes('id="logic-relation-'+relation.id+'"'),guide.id+': no nearby argument '+relation.id);
    for(const condition of relation.conditions)assert.ok(html.includes('<li>'+esc(condition)+'</li>'),relation.id+': missing condition');
    assert.ok(html.includes(esc(relation.explanation)),relation.id+': missing explanation');
   }
  }
 }
});

test('The overall map preserves all canonical node, relation, alternative and previous-view anchors',()=>{
 const html=projectAvbHTML(template,options),pageIDs=ids(html);
 assert.equal(pageIDs.length,new Set(pageIDs).size,'Duplicate map fragment');
 const expected=[...ids(template),'logical-records','logical-relations',...data.logic.nodes.map(n=>'logic-node-'+n.id),...data.logic.relations.map(r=>'logic-relation-'+r.id),...data.logic.alternatives.map(a=>'logic-alternative-'+a.id),...data.logic.views.map(v=>'logic-view-'+v.id)];
 for(const id of expected)assert.equal(pageIDs.filter(x=>x===id).length,1,'Missing previous map destination: '+id);
 assert.ok(html.includes('id="record-index"'));
 assert.ok(html.includes('id="focused-guides"'));
 assert.ok(html.indexOf('id="total-logic"')<html.indexOf('id="focused-guides"'));
});

test('Guide collaboration links use the actual current source map without altering proof diagrams or mathematics',async()=>{
 const inventory=await loadAdelicRiemannRochCollaboration({root,base:'',origin:options.origin});
 const collaborationLinks=createAdelicRiemannRochCollaborationLinks(inventory);
 const matches=(html,pattern)=>[...html.matchAll(pattern)].map(m=>m[0]);
 for(const guide of guides){
  const raw=renderAvbGuidePage(template,{...options,guide});
  const html=renderAvbGuidePage(template,{...options,guide,collaborationLinks});
  assert.ok(html.includes('href="'+P+'/collaboration/"'),'Missing workspace navigation: '+guide.id);
  assert.ok(html.includes('/assets/collaboration-links.css'));
  assert.deepEqual(matches(html,/<svg\b[\s\S]*?<\/svg>/g),matches(raw,/<svg\b[\s\S]*?<\/svg>/g),'Collaboration changed a proof diagram: '+guide.id);
  assert.deepEqual(matches(html,/<span class="avb-math(?: display)?"[^>]*>[\s\S]*?<\/span>/g),matches(raw,/<span class="avb-math(?: display)?"[^>]*>[\s\S]*?<\/span>/g),'Collaboration changed mathematical text: '+guide.id);
  for(const svg of matches(html,/<svg\b[\s\S]*?<\/svg>/g))assert.ok(!svg.includes('data-avb-collaboration-problem='));
  const actions=matches(html,/<a\b[^>]*data-avb-collaboration-problem="[^"]+"[^>]*>/g);
  for(const action of actions){const id=action.match(/data-avb-collaboration-problem="([^"]+)"/)[1];assert.ok(collaborationLinks.tasks.some(task=>task.id===id),'Unknown collaboration task '+id);}
  if(guide.id==='common-category')assert.ok(actions.some(tag=>tag.includes('data-avb-collaboration-problem="AVB-000218"')),'The original open target needs its existing scoped workspace');
 }
});
