import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadAvbPresentation,validateAvbReadingData} from '../lib/avb-presentation.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';

const root=path.resolve(import.meta.dirname,'..');
const P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const dir=path.join(root,'public',F.slice(1));
const manifest=JSON.parse(await readFile(path.join(dir,'manifest.json'),'utf8'));
const presentation=await loadAvbPresentation(root,manifest);
const previousReader=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/presentation/2026-11-30.3.json'),'utf8'));
const previousFormulaReader=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/presentation/2026-11-30.4.json'),'utf8'));
const hash=s=>createHash('sha256').update(s).digest('hex');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options={projectPath:P,fixedPath:F,origin:'https://openmath-atlas.org',base:'',rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/',presentation:presentation.data,logicRenderer:renderAvbLogic};
async function page(route,extra={}){
 const raw=await readFile(path.join(dir,route.slice(1)+'index.html'),'utf8');
 return {raw,html:projectAvbHTML(raw,{...options,current:true,sourceSHA256:hash(raw),...extra})};
}

// Source payloads contain nested disclosures. Balance their tags so a test
// checks the complete native disclosure rather than stopping at its first child.
function element(html,tag,id){
 const match=new RegExp('<'+tag+'\\b[^>]*\\bid="'+id+'"[^>]*>').exec(html);
 assert.ok(match,'Missing '+tag+' #'+id);
 let depth=0;
 for(const token of html.slice(match.index).matchAll(new RegExp('<\\/?'+tag+'\\b[^>]*>','g'))){
  depth+=token[0].startsWith('</')?-1:1;
  if(depth===0){const end=match.index+token.index+token[0].length;return {html:html.slice(match.index,end),start:match.index,end,opening:match[0]};}
 }
 assert.fail('Unclosed '+tag+' #'+id);
}

test('The preceding reader presentation remains reproducible from its unchanged data',async()=>{
 const {html}=await page('/',{presentation:previousReader});
 for(const anchor of ['significance','core-concepts','conceptual-map','main-theorems','history','open-questions','reading-paths'])assert.ok(html.includes('id="'+anchor+'"'),anchor);
 for(const item of previousReader.concepts.items){
  assert.ok(html.includes('id="concept-'+item.id+'"'),item.id);
  assert.ok(html.includes(P+'/concepts/'+item.slug+'/'),item.title);
 }
 assert.ok(html.indexOf('id="core-concepts"')<html.indexOf('id="main-theorems"'));
 assert.ok(html.indexOf('id="conceptual-map"')<html.indexOf('id="main-theorems"'));
 for(const row of previousReader.mainResults){assert.ok(html.includes(row.statementHref),row.key);assert.ok(html.includes(row.resultHref),row.key+' precise result remains available');}
 assert.doesNotMatch(html,/<h2>Four principal theorem families<\/h2>/);
 assert.match(html,/Original conjecture AVB-000218/);
 assert.match(html,/original-introduction/);
 for(const ref of previousReader.history.items)assert.ok(html.includes(ref.sourceURL),ref.title);
});

test('The formula overview begins with the open conjecture and immediately follows it with project definitions',async()=>{
 const {html}=await page('/'),data=presentation.data;
 assert.ok(data.formulaReader,'The current presentation must enable the formula reader');
 const target=element(html,'section','general-conjecture'),definitions=element(html,'section','core-concepts');
 assert.equal(html.slice(target.end,definitions.start).trim(),'','Definitions must immediately follow the main conjecture');
 assert.ok(target.start<html.indexOf('id="reading-paths"'));
 assert.match(target.html,/AVB-000218/);
 assert.match(target.html,/>OPEN<\/span>/);
 const formula=element(html,'details','conjecture-formula');
 assert.doesNotMatch(formula.opening,/\bopen(?:\s|>)/);
 assert.ok(formula.html.includes(esc(data.formulaReader.conjecture.formulaLatex)));
 const summary=formula.html.match(/<summary>[\s\S]*?<\/summary>/)?.[0];
 assert.ok(summary.indexOf(esc(data.formulaReader.conjecture.formulaLatex))<summary.indexOf('avb-formula-qualification'),'The main formula precedes its visible scope');
 assert.ok(summary.includes(data.formulaReader.conjecture.ambientHtml.replace(/<\/?p\b[^>]*>/g,' ').trim()),'The precise ambient hypotheses remain beside the formula');
 const core=new Set(data.formulaReader.definitions.map(row=>row.conceptId));
 const constructed=new Set(data.formulaReader.constructions.map(row=>row.conceptId));
 const background=new Set(data.formulaReader.conjecture.conceptIds);
 assert.equal(core.size+constructed.size+background.size,data.concepts.items.length);
 for(const item of data.concepts.items){
  assert.equal((html.match(new RegExp('id="concept-'+item.id+'"','g'))||[]).length,1,item.id);
  const detail=element(html,'details','concept-'+item.id);
  assert.ok(detail.html.includes(item.definitionHtml),item.id+' exact definition');
  assert.doesNotMatch(detail.opening,/\bopen(?:\s|>)/,item.id+' starts closed');
  assert.equal(formula.html.includes('id="concept-'+item.id+'"'),background.has(item.id),item.id+' placement');
  if(core.has(item.id))assert.ok(definitions.html.includes(detail.html),item.id+' follows conjecture');
  if(constructed.has(item.id))assert.ok(element(html,'section','developed-constructions').html.includes(detail.html),item.id+' construction');
 }
 assert.doesNotMatch(html,/class="avb-basic-objects"/);
 for(const item of data.readerOverview.basicObjects)assert.ok(!html.includes(item.html),'Elementary background definition should be left to the comparison: '+item.id);
 assert.ok(html.includes('id="original-introduction"'));
});

test('Formula editing preserves the preceding mathematical records, hypotheses and frozen source bindings',async()=>{
 const previous=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/presentation/2026-11-30.2.json')));
 const data=presentation.data;
 for(const field of ['sourceEdition','sourceManifestSHA256','sourceBindings','logic','featuredResults','mainResults','target','interactions'])assert.deepEqual(data[field],previous[field],field);
 const {html}=await page('/');
 const order=['general-conjecture','core-concepts','developed-constructions','main-theorems','open-questions'];
 for(let i=1;i<order.length;i++)assert.ok(html.indexOf('id="'+order[i-1]+'"')<html.indexOf('id="'+order[i]+'"'),order.join(' → '));
 for(const symbol of data.readerOverview.conjecture.symbols)assert.ok(html.includes(symbol.meaningHtml),symbol.label);
 assert.match(html,/Conjectural isometry/);
 const changed=structuredClone(data);changed.readerOverview.diagram.comparison.status='PROVED';
 assert.throws(()=>validateAvbReadingData(changed,manifest),/conjectural/);
 const unbound=structuredClone(data);unbound.readerOverview.sources[0].frozenHTMLSHA256='0'.repeat(64);
 assert.throws(()=>validateAvbReadingData(unbound,manifest),/Overview source differs/);
});

test('Every source cited by the new overview exists with its exact frozen identity and fragment',async()=>{
 const data=presentation.data.readerOverview;
 for(const source of data.sources){
  const raw=await readFile(path.join(dir,source.frozenHTMLPath),'utf8');
  assert.equal(hash(raw),source.frozenHTMLSHA256,source.id);
  assert.equal(Buffer.byteLength(raw),source.frozenHTMLBytes,source.id);
  const fragment=decodeURIComponent(new URL(source.href,'https://atlas.invalid').hash.slice(1));
  if(fragment)assert.ok(raw.includes('id="'+fragment+'"')||raw.includes("id='"+fragment+"'"),source.href);
 }
 for(const match of JSON.stringify(data).matchAll(/\/projects\/adelic-riemann-roch\/editions\/v1\.0\.0\/[^\s"<>\\]+/g)){
  const url=new URL(match[0],'https://atlas.invalid'),file=url.pathname.slice(F.length+1)+(url.pathname.endsWith('/')?'index.html':'');
  const raw=await readFile(path.join(dir,file),'utf8'),fragment=decodeURIComponent(url.hash.slice(1));
  if(fragment)assert.ok(raw.includes('id="'+fragment+'"')||raw.includes("id='"+fragment+"'"),match[0]);
 }
});

test('All thirteen result formulas open unchanged statements, hypotheses, proof sources and comparison links',async()=>{
 const {html}=await page('/results/');
 assert.equal((html.match(/class="avb-formula-disclosure" id="result-/g)||[]).length,13);
 for(const result of presentation.data.featuredResults){
  const detail=element(html,'details','result-'+result.slug),preview=presentation.data.formulaReader.results.find(row=>row.slug===result.slug);
  assert.doesNotMatch(detail.opening,/\bopen(?:\s|>)/,result.slug+' starts closed');
  const summary=detail.html.match(/<summary>[\s\S]*?<\/summary>/)?.[0];
  assert.ok(summary.includes(esc(preview.formulaLatex)),result.slug+' displayed formula');
  assert.ok(detail.html.indexOf(result.statementHtml)>detail.html.indexOf('</summary>'),result.slug+' exact statement is inside disclosure');
  for(const hypothesis of Array.isArray(result.hypotheses)?result.hypotheses:[result.hypotheses])assert.ok(detail.html.includes(esc(hypothesis)),result.slug+' hypothesis');
  assert.ok(detail.html.includes('href="'+preview.comparisonHref+'"'),result.slug+' comparison');
  for(const source of result.proofLinks)assert.ok(detail.html.includes(source.href),result.slug+' proof');
 }
 assert.equal((html.match(/>Comparison with existing theories<\/a>/g)||[]).length,13);
 for(const main of presentation.data.mainResults)assert.ok(html.includes('id="theorem-'+main.key.toLowerCase()+'"'),main.key+' bookmark');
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
 assert.equal((html.match(/class="avb-formula-disclosure avb-formula-problem" id="plan-/g)||[]).length,11);
 for(const group of presentation.data.interactions.planGroups){
  const detail=element(html,'details',group.id),preview=presentation.data.formulaReader.plan.find(row=>row.id===group.id);
  assert.doesNotMatch(detail.opening,/\bopen(?:\s|>)/);
  assert.ok(detail.html.includes(esc(preview.formulaLatex)),group.id+' formula');
  for(const id of group.sectionIds)assert.equal((detail.html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id+' source identity');
 }
 assert.match(html,/Acceptance/);
});

test('Comparison formulas retain the detailed mathematical tables, formulas and source anchors',async()=>{
 const {html}=await page('/comparison/');
 assert.equal((html.match(/class="avb-formula-disclosure"/g)||[]).length,6);
 for(const source of presentation.data.comparison.sections){
  const detail=element(html,'details',source.id),preview=presentation.data.formulaReader.comparisons.find(row=>row.id===source.id);
  const summary=detail.html.match(/<summary>[\s\S]*?<\/summary>/)?.[0];
  assert.doesNotMatch(detail.opening,/\bopen(?:\s|>)/);
  assert.ok(summary.includes(esc(preview.formulaLatex)),source.id+' preview');
  assert.equal((detail.html.match(/<table\b/g)||[]).length,(source.bodyHtml.match(/<table\b/g)||[]).length,source.id+' tables');
  for(const formula of source.bodyHtml.matchAll(/<span class="avb-math(?: display)?"[^>]*>[\s\S]*?<\/span>/g))assert.ok(detail.html.includes(formula[0]),source.id+' original formula');
  for(const fragment of source.bodyHtml.matchAll(/\bid="([^"]+)"/g))assert.equal((detail.html.match(new RegExp('id="'+fragment[1]+'"','g'))||[]).length,1,fragment[1]);
 }
 assert.ok(html.includes('id="comparison-primary-reading"'));
 assert.ok(html.includes('id="fixed-comparison-text"'));
});

test('Previous formula navigation and current R9 navigation retain their exact links and selected sections',async()=>{
 const previousLinks=[['/','Overview'],['/results/','Results'],['/conjectures/','Conjectures'],['/comparison/','Comparison'],['/plan/','Plan'],['/supplement/','Supplement'],['/papers/','Papers']];
 const currentLinks=[['/','Overview'],['/theory/','Theory'],['/results/','Results'],['/conjecture/','Conjecture'],['/monograph/','Monograph & Archive'],['/collaboration/','Collaborate']];
 const currentSections={'/':'/','/results/':'/results/','/comparison/':'/theory/','/plan/':'/conjecture/'};
 for(const [data,expected,isCurrent] of [[previousFormulaReader,previousLinks,false],[presentation.data,currentLinks,true]])for(const route of Object.keys(currentSections)){
  const {html}=await page(route,{presentation:data});
  const navigation=[...html.matchAll(/<nav\b[^>]*class="[^"]*\bavb-nav\b[^"]*"[^>]*>[\s\S]*?<\/nav>/g)];
  assert.equal(navigation.length,1,route+' has exactly one project navigation');
  const nav=navigation[0][0],links=[...nav.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/g)];
  assert.deepEqual(links.map(link=>[link[1].match(/\bhref="([^"]*)"/)?.[1],link[2]]),expected.map(([href,label])=>[P+href,esc(label)]));
  const selected=links.filter(link=>/\baria-current="page"/.test(link[1]));
  assert.equal(selected.length,1,route+' has exactly one current project section');
  assert.equal(selected[0][1].match(/\bhref="([^"]*)"/)?.[1],P+(isCurrent?currentSections[route]:route));
  if(isCurrent)assert.match(nav,/\bavb-r9-nav\b/);else assert.doesNotMatch(nav,/\bavb-r9-nav\b/);
  assert.doesNotMatch(nav,/\/(?:concepts|map)\//,route+' redundant index navigation');
  assert.match(html,/<body class="[^"]*\bavb-formula-reading\b/);
 }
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
