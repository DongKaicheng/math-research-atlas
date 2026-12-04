import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {loadAvbMonograph} from '../lib/avb-monograph.mjs';
import {loadAvbPresentation} from '../lib/avb-presentation.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {renderAvbR9Page,avbR9Routes} from '../lib/avb-r9-pages.mjs';
import {feedbackContext} from '../lib/feedback.mjs';
import {createHash} from 'node:crypto';
import {books,theoryCatalogue,topicRoute} from '../lib/avb-theory-sources.mjs';
import {readerLayers, layerForTopic, earlierSubjects, definitionAnchor} from '../lib/avb-reader-layers.mjs';
import {overviewSynopsis} from '../lib/avb-overview-synopsis.mjs';
import {source} from '../lib/avb-theory-sources.mjs';
import {renderAtlasOverview,renderAtlasDirectory,renderTheoryUnit} from '../lib/avb-theory-reader.mjs';

const root=path.resolve(import.meta.dirname,'..'),P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const ids=html=>[...html.matchAll(/\bid="([^"]*)"/g)].map(match=>match[1]);
const decode=text=>text.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');

test('R9 publishes its full source and proof text without canonical admission',async()=>{
 const book=await loadAvbMonograph(root);
 assert.equal(book.manifest.canonicalAdmission,false);
 assert.deepEqual(book.manifest.originalTarget,{id:'AVB-000218',status:'OPEN'});
 let proofs=0,labels=0,expressions=0;
 for(const chapter of book.chapters){
  const source=await readFile(path.join(book.directory,'source',chapter.source),'utf8');
  const html=await readFile(path.join(book.directory,chapter.html),'utf8');
  const expectedProofs=[...source.matchAll(/\\begin\{proof\}/g)].length;
  const actualProofs=[...html.matchAll(/<div class="proof">/g)].length;
  assert.equal(actualProofs,expectedProofs,'Missing complete proof block in '+chapter.slug);proofs+=actualProofs;
  const anchors=new Set(ids(html));
  for(const label of chapter.labels){assert.ok(anchors.has(label),'Missing exact semantic anchor: '+label);labels++;}
  expressions+=[...html.matchAll(/class="avb-math(?: display)?"/g)].length;
 }
 assert.equal(proofs,148);assert.equal(labels,524);assert.equal(expressions,4276);
 assert.equal(book.manifest.counts.semanticLabels,529);
 const report=JSON.parse(await readFile(path.join(book.directory,'render-report.json'),'utf8'));
 assert.deepEqual(report.unresolvedReferences,[]);
 assert.ok(Object.values(report.retainedRawNotation).every(row=>Object.keys(row).length===0));
 const result=JSON.parse(execFileSync('python3',['-c',String.raw`import json,sys,zipfile,pathlib,hashlib
p=pathlib.Path(sys.argv[1]);z=zipfile.ZipFile(p/'AVB_Restricted_Theory_Source.zip');names=z.namelist();expected=sorted(str(f.relative_to(p/'source')) for f in (p/'source').rglob('*') if f.is_file());assert sorted(names)==expected;assert len(names)==30
for name in names: assert z.read(name)==(p/'source'/name).read_bytes()
assert not any(part in name.lower() for name in names for part in ('editorial','checkpoint','review_guide','binding','worker'))
print(json.dumps({'files':len(names)}))`,book.directory],{encoding:'utf8'}));
 assert.equal(result.files,30);
});

test('Display conversion retains leading class brackets and mathematical citation locators',async()=>{
 const book=await loadAvbMonograph(root);
 const cases=[['02_arithmetic_objects','arith:eq:secondary-multiplication'],['02_arithmetic_objects','arith:eq:k-relation'],['02_arithmetic_objects','arith:eq:marked-comparison'],['04_intersection_lines','met:class-identity'],['06_calibration','cal:window-coefficient'],['10_projective_computations','pn:class'],['11_closed_secondary_algebra','closed:eq:arithmetic-product'],['13_finite_comparison_sectors','cmp:eq:vandermonde']];
 for(const [slug,label] of cases){
  const html=await readFile(path.join(book.directory,'html',slug+'.html'),'utf8');
  const tail=html.slice(html.indexOf('id="'+label+'"'));
  const expression=tail.match(/<span class="avb-math display" data-display="true"[^>]*>([\s\S]*?)<\/span>/)?.[1];
  assert.ok(expression&&decode(expression).trim().startsWith('['),'Dropped leading class in '+label);
 }
 const weightOne=await readFile(path.join(book.directory,'html/22_weight_one_model_realization.html'),'utf8');
 assert.match(weightOne,/<span class="avb-math" data-display="false">\\Rightarrow<\/span>/,'Citation implication must remain mathematics');
});

test('Standalone reading fragments retain fixed canonical reference targets on both deployment bases',async()=>{
 const book=await loadAvbMonograph(root),origin='https://openmath-atlas.org';
 const targets=new Map();
 for(const route of book.manifest.routes){
  const page=await readFile(path.join(book.directory,route.path),'utf8');
  targets.set(route.route,new Set(ids(page)));
 }
 let checked=0;
 for(const chapter of book.chapters){
  const fragment=await readFile(path.join(book.directory,chapter.html),'utf8');
  for(const match of fragment.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)){
   const href=decode(match[1]);
   const target=new URL(href,origin+book.manifest.fixedPath+'/'+chapter.html);
   if(!target.pathname.startsWith(book.manifest.fixedPath+'/')||!target.hash||href.startsWith('#'))continue;
   for(const base of [origin,'https://dongkaicheng.github.io/math-research-atlas']){
    const resolved=new URL(href,base+book.manifest.fixedPath+'/'+chapter.html);
    assert.equal(resolved.origin,origin,'A fixed reader reference must keep its canonical origin');
    assert.ok(targets.get(resolved.pathname)?.has(decodeURIComponent(resolved.hash.slice(1))),'Missing exact reference target: '+href);
   }
   checked++;
  }
 }
 assert.ok(checked>700,'Reference coverage must include the complete book');
});

test('A labelled section keeps its own compiled number without relabelling an earlier heading',async()=>{
 const book=await loadAvbMonograph(root);
 const html=await readFile(path.join(book.directory,'html/06_calibration.html'),'utf8');
 assert.match(html,/<h2[^>]*>The secondary defect on projective generators<\/h2>/);
 assert.match(html,/<h2[^>]*>7\.3\. Two towers and the original composition square<\/h2>\s*<p><span id="cal:proof-subsection"><\/span><\/p>/);
 assert.doesNotMatch(html,/<h2[^>]*>7\.3\. The secondary defect/);
 let nativeSections=0;
 for(const chapter of book.chapters){
  const fragment=await readFile(path.join(book.directory,chapter.html),'utf8');
  for(const heading of fragment.matchAll(/<h([2-6])([^>]*)>(.*?)<\/h\1>/gs)){
   const label=heading[2].match(/\bid="([^"]+)"/)?.[1],entry=book.labels[label];
   if(entry&&['section','subsection','subsubsection'].includes(entry.kind)){
    assert.ok(heading[3].startsWith(entry.number+'. '),'Missing original section number at '+label);nativeSections++;
   }
  }
 }
 assert.equal(nativeSections,14,'All 14 native section-label headings are checked');
});

test('New reading pages preserve old overview and result fragments and exact feedback editions',async()=>{
 const book=await loadAvbMonograph(root),fixed=path.join(root,'public',F.slice(1));
 const manifest=JSON.parse(await readFile(path.join(fixed,'manifest.json'),'utf8'));
 const presentation=await loadAvbPresentation(root,manifest);
 for(const base of ['', '/math-research-atlas']){
  const origin=base?'https://dongkaicheng.github.io'+base:'https://openmath-atlas.org';
  for(const route of avbR9Routes){
   const sourceRoute=route==='/results/'?route:'/';
   const raw=await readFile(path.join(fixed,sourceRoute.slice(1),'index.html'),'utf8');
   const legacy=projectAvbHTML(raw,{projectPath:P,fixedPath:F,base,origin,current:true,presentation:presentation.data,sourceSHA256:hash(raw),logicRenderer:renderAvbLogic,rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/'});
   const html=renderAvbR9Page(legacy,{route,base,origin,links:book.links,monographEdition:book.manifest.edition,...(route==='/'?{legacyOverviewHTML:legacy}:route==='/results/'?{legacyResultsHTML:legacy}:{})});
   assert.equal((html.match(/<h1\b/g)||[]).length,1,'One main title: '+route);
   const allIds=ids(html);assert.equal(allIds.length,new Set(allIds).size,'Duplicate reading anchor: '+route);
   if(route==='/'||route==='/results/'){
    const article=legacy.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];assert.ok(article);
    for(const id of ids(article))assert.ok(allIds.includes(id),'Lost legacy fragment '+route+'#'+id);
   }
   const navigation=html.match(/<nav class="avb-nav avb-r9-nav"[\s\S]*?<\/nav>/)?.[0];
   assert.ok(navigation);assert.equal((navigation.match(/<a\b/g)||[]).length,5);
   assert.ok(navigation.includes(base+P+'/collaboration/'));
   assert.ok(html.includes('href="'+origin+P+route+'"'),'Correct canonical deployment base');
   const feedback=html.match(/<footer class="avb-r9-reading-footer">[\s\S]*?href="([^"]*)"/)?.[1];
   const context=feedbackContext(new URL(decode(feedback),origin).searchParams);
   assert.equal(context.version,book.manifest.edition);assert.equal(context.project,'adelic-riemann-roch');assert.equal(context.page,origin+P+route);
  }
 }
});

test('The two-book reader gives each fixed result a subject and each subject its own proof diagram',()=>{
 const {byUnit,records}=theoryCatalogue();
 const reading={base:'',a:()=>''};
 const directory=renderAtlasDirectory(reading);
 const primaryKinds=new Set(['principal','theorem','proposition','corollary']);
 for(const [code,edition] of Object.entries(books)){
  const expected=[...records.entries()].filter(([key,row])=>key.startsWith(code+'/')&&primaryKinds.has(row.kind)).map(([,row])=>row.key).sort();
  if(code!=='guide'){
   const assignments=edition.topics.flatMap(unit=>unit.claims).filter(k=>primaryKinds.has(records.get(code+'/'+k)?.kind)).sort();
   assert.deepEqual(assignments,expected,'Every principal statement must have one editorial home in '+code);
  }
  for(const unit of edition.topics){
   assert.ok(directory.includes('href="'+topicRoute(unit)+'"'),unit.slug);
   const body=renderTheoryUnit(reading,code,unit);
   assert.match(body,/<math[\s>]/);assert.ok(body.includes('id="proof-diagram"'));
   assert.equal((body.match(/<path d="[^"]+" marker-end=/g)||[]).length,2*unit.diagram.edges.length,unit.slug);
   assert.ok(unit.diagram.edges.length>=2);
   for(const row of byUnit.get(unit.slug)){
    assert.ok(row.body,'Empty source statement '+row.key);
    assert.ok(body.includes('id="statement-'+row.key+'"'),row.key);
   }
  }
 }
});

test('Six layers define their objects before the results and cover every proof topic once',()=>{
 const editions=Object.values(books).flatMap(book=>book.topics.map(unit=>unit.slug)).sort();
 assert.deepEqual(readerLayers.map(l=>l.id),['analytic-calculus','green-secondary','local-intersections','adelic-objects','metric-riemann-roch','controlled-limits']);
 assert.deepEqual(readerLayers.flatMap(l=>l.topics).sort(),editions);
 const definitions=readerLayers.flatMap(l=>l.definitions.map(definitionAnchor));
 assert.equal(definitions.length,new Set(definitions).size);
 for(const base of ['', '/math-research-atlas']){
  const context={base,a:()=>''};
  const overview=renderAtlasOverview(context),theory=renderAtlasDirectory(context);
  for(const page of [overview,theory]){
   const targets=ids(page);
   assert.equal(targets.length,new Set(targets).size);
   for(const layer of readerLayers)assert.ok(targets.includes('layer-'+layer.id));
   for(const old of Object.values(earlierSubjects).flat())assert.ok(targets.includes('question-'+old));
   for(const link of page.matchAll(/href="#([^"]+)"/g))assert.ok(targets.includes(link[1]),link[1]);
  }
  for(const layer of readerLayers){
   const start=theory.indexOf('id="layer-'+layer.id+'"');
   const result=theory.indexOf('<section class="avb-layer-result">',start);
   assert.ok(start>=0&&result>start);
   for(const def of layer.definitions){
    const id=definitionAnchor(def),entry=theory.indexOf('id="'+id+'"');
    assert.ok(entry>start&&entry<result,def.term);
    assert.ok(theory.includes('href="#'+id+'"'));
   }
   for(const item of [...layer.definitions,layer.result,...layer.notes??[]]){
    assert.ok(theory.includes('href="'+base+source(...item.source).href+'"'));
    assert.doesNotMatch(item.title??item.term,/[?？]/);
   }
   for(const slug of layer.topics)assert.equal(layerForTopic.get(slug),layer);
  }
  const headings=['Objects defined in the project','Main results','Relation to earlier work','Long-term goal'];
  const positions=headings.map(title=>overview.indexOf('<h2>'+title+'</h2>'));
  assert.ok(positions.every((p,i)=>p>=0&&(i===0||p>positions[i-1])));
  assert.ok(!overview.includes('class="avb-layer-map"')&&!overview.includes('class="avb-atlas-topics"'));
  assert.equal((overview.match(/class="avb-synopsis-term"/g)||[]).length,overviewSynopsis.concepts.length);
  for(const def of overviewSynopsis.concepts){
   assert.ok(theory.includes('id="def-'+def.definition+'"'));
   assert.ok(overview.includes('href="'+base+P+'/theory/#def-'+def.definition+'"'));
   assert.ok(source(...def.source));
  }
  for(const row of overviewSynopsis.literature){
   assert.ok(row.references.length);
   for(const ref of row.references)assert.ok(overview.includes('href="'+ref.href+'"'));
  }
  const primary=theoryCatalogue().records;
  for(const [key,row] of primary){
   if(!['principal','theorem','proposition','corollary'].includes(row.kind))continue;
   assert.ok(theory.includes('#statement-'+row.key+'"'),key);
  }
  assert.ok(overview.includes('href="#long-term-goal"')&&overview.includes('/results/AVB-000218/'));
 }
});
