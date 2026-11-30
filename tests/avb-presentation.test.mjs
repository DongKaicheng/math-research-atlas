import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadAvbPresentation} from '../lib/avb-presentation.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';

const root=path.resolve(import.meta.dirname,'..');
const P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const dir=path.join(root,'public',F.slice(1));
const manifest=JSON.parse(await readFile(path.join(dir,'manifest.json'),'utf8'));
const presentation=await loadAvbPresentation(root,manifest);
const hash=s=>createHash('sha256').update(s).digest('hex');
const options={projectPath:P,fixedPath:F,origin:'https://openmath-atlas.org',base:'',rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/',presentation:presentation.data,logicRenderer:renderAvbLogic};
async function page(route,extra={}){
 const raw=await readFile(path.join(dir,route.slice(1)+'index.html'),'utf8');
 return {raw,html:projectAvbHTML(raw,{...options,current:true,sourceSHA256:hash(raw),...extra})};
}

test('Current AVB overview begins with sourced definitions, then connects them to results and the open programme',async()=>{
 const {html}=await page('/');
 for(const anchor of ['significance','core-concepts','conceptual-map','main-theorems','history','open-questions','reading-paths'])assert.ok(html.includes('id="'+anchor+'"'),anchor);
 for(const item of presentation.data.concepts.items){
  assert.ok(html.includes('id="concept-'+item.id+'"'),item.id);
  assert.ok(html.includes(P+'/concepts/'+item.slug+'/'),item.title);
 }
 assert.ok(html.indexOf('id="core-concepts"')<html.indexOf('id="main-theorems"'));
 assert.ok(html.indexOf('id="conceptual-map"')<html.indexOf('id="main-theorems"'));
 for(const row of presentation.data.mainResults){assert.ok(html.includes(row.statementHref),row.key);assert.ok(html.includes(row.resultHref),row.key+' precise result remains available');}
 assert.doesNotMatch(html,/<h2>Four principal theorem families<\/h2>/);
 assert.match(html,/Original conjecture AVB-000218/);
 assert.match(html,/original-introduction/);
 for(const ref of presentation.data.history.items)assert.ok(html.includes(ref.sourceURL),ref.title);
});

test('Progress is a curated set of theorems with an accessible full catalogue, not a replacement of records',async()=>{
 const {html}=await page('/results/');
 assert.equal((html.match(/class="avb-main-result"/g)||[]).length,4);
 assert.ok(html.includes(P+'/results/catalogue/'));
 assert.ok(!html.includes('id="avb-filter"'));
 assert.match((await page('/results/catalogue/')).html,/id="avb-filter"/);
 const catalogue=(await page('/results/catalogue/')).html;
 assert.doesNotMatch(catalogue,/<strong><\/strong>/);
 assert.doesNotMatch(catalogue.replace(/<[^>]*>/g,''),/\\texorpdfstring/);
 assert.match(catalogue,/Equation · eq:koszul/);
 for(const r of presentation.data.mainResults)for(const s of r.sourceRecords){assert.ok(html.includes(s.statementHref));assert.ok(html.includes(s.proofHref));}
});

test('The full plan retains its problem anchors and unchanged mathematical body',async()=>{
 const {raw,html}=await page('/plan/');
 for(const m of raw.matchAll(/<h3 id="(p\d-[^"]+)"/g))assert.ok(html.includes(m[1]),m[1]);
 for(const m of raw.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g))assert.ok(html.includes(m[0]),'An existing programme formula changed');
 assert.match(html,/P2 · The mixed-twist cone/);
 assert.equal((html.match(/class="avb-inline-group" id="plan-/g)||[]).length,11);
 assert.match(html,/Acceptance/);
});

test('A fixed-edition request never receives the current editorial overlay',async()=>{
 const {raw}=await page('/');
 const fixed=projectAvbHTML(raw,{...options,current:false,sourceSHA256:hash(raw)});
 const withoutPresentation=projectAvbHTML(raw,{...options,presentation:undefined,current:false,sourceSHA256:hash(raw)});
 assert.equal(fixed,withoutPresentation);
 assert.doesNotMatch(fixed,/data-avb-presentation/);
 assert.equal(hash(raw),presentation.data.sourceBindings['index.html']);
 assert.throws(()=>projectAvbHTML(raw,{...options,current:true,sourceSHA256:'0'.repeat(64)}),/source binding changed/);
});

test('Current reading links and new assets remain aware of the legacy Pages base',async()=>{
 const {html}=await page('/papers/',{base:'/math-research-atlas',origin:'https://dongkaicheng.github.io/math-research-atlas'});
 for(const m of html.matchAll(/(?:href|src)="(\/[^\"]*)"/g))assert.ok(m[1].startsWith('/math-research-atlas/'),m[1]);
 assert.ok(!html.includes('/math-research-atlas/math-research-atlas/'));
 for(const name of ['AVB_Unified_Monograph.pdf','AVB_Monograph_Source.zip','AVB_Canonical_Mathematical_Source.zip'])assert.ok(html.includes(options.rawBase+'downloads/'+name));
});

test('All new reading sections preserve unique IDs in the curated and reorganized pages',async()=>{
 for(const route of ['/','/results/','/conjectures/','/papers/','/plan/','/comparison/','/supplement/']){
  const {html}=await page(route),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'Duplicate section identity in '+route);
 }
});

test('A source chapter without section headings exposes its existing theorem and proof anchors in the mobile contents',async()=>{
 const {html}=await page('/sources/cp27_base_pullback_root_completion/');
 const contents=html.match(/<details class="avb-mobile-toc">[\s\S]*?<\/details>/)?.[0];
 assert.ok(contents,'Missing source contents');
 for(const id of ['cp27bp:actual-model-system-and-root-norm','cp27bp:continuous-root-completion','cp27bp:full-finite-potential-family','cp27bp:finite-coherence-and-extension-boundary','AVB-002426-proof-1'])assert.ok(contents.includes('href="#'+id+'"'),id);
});
