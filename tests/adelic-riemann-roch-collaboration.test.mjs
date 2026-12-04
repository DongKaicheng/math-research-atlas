import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {loadAvbPresentation} from '../lib/avb-presentation.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {createAdelicRiemannRochCollaborationLinks,addAdelicRiemannRochCollaborationLinks} from '../assets/adelic-riemann-roch-collaboration-links.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const P='/projects/adelic-riemann-roch';
const hash=value=>createHash('sha256').update(value).digest('hex');
let inventory,links,manifest,presentation,frozen,records;
before(async()=>{
  inventory=await loadAdelicRiemannRochCollaboration({root,base:'',origin:'https://openmath-atlas.org'});
  links=createAdelicRiemannRochCollaborationLinks(inventory);
  frozen=path.join(root,'public',P.slice(1),'editions',inventory.edition);
  manifest=JSON.parse(await readFile(path.join(frozen,'manifest.json'),'utf8'));
  presentation=await loadAvbPresentation(root,manifest);
  records=JSON.parse(await readFile(path.join(frozen,'data/records.json'),'utf8'));
});

test('AVB inventory reconciles source questions, current programme, later scopes and resolved historical routes',()=>{
  assert.deepEqual(inventory.counts,{canonical:12,programme:9,topic:5,interface:3,route:6,total:35});
  assert.equal(inventory.presentationRevision,presentation.metadata.revision);
  assert.equal(inventory.coverage.canonicalSourcesScanned,724);
  assert.equal(inventory.coverage.laterManuscriptsScanned,31);
  const expected=['AVB-000002','AVB-000067','AVB-000070','AVB-000071','AVB-000075','AVB-000078','AVB-000082','AVB-000083','AVB-000085','AVB-000088','AVB-000089','AVB-000218'];
  const canonical=inventory.tasks.filter(task=>task.category==='canonical');
  assert.deepEqual(canonical.map(task=>task.id),expected);
  for(const task of canonical){
    const record=records.find(record=>record.id===task.id);
    assert.equal(task.permanentId,record.id);
    assert.equal(task.statementTex,record.statement);
    assert.equal(task.statementHash,record.statement_revision);
    assert.ok(task.sourceStatus.includes('canonical kind '+record.kind));
    assert.ok(task.sourceStatus.includes(record.canonical_support_status));
    assert.match(task.exactSource.text,/^\\begin\{(?:question|problem|conjecture)\}/);
    assert.ok(task.scope.includes('No multiplication or pullback of arbitrary currents'));
  }
  assert.equal(inventory.coverage.sourceKindRegisterDifferences.length,9);
  assert.equal(inventory.tasks.find(task=>task.id==='AVB-000218').status,'Open target');
  assert.ok(inventory.tasks.filter(task=>task.category!=='canonical').every(task=>task.permanentId===null));
  assert.deepEqual(new Set(inventory.coverage.logicOpenNodeMap.map(node=>node.id)),new Set(presentation.data.logic.nodes.filter(node=>node.status==='open').map(node=>node.id)));
  assert.equal(inventory.coverage.logicOpenNodeMap.length,10);
  assert.match(inventory.tasks.find(task=>task.id==='P7').knownCases.join(' '),/AVB-000521/);
  assert.match(inventory.tasks.find(task=>task.id==='P7').knownCases.join(' '),/inverse-limit/);
  assert.match(inventory.tasks.find(task=>task.id==='P8').knownCases.join(' '),/LF\/LC/);
  assert.equal(inventory.tasks.find(task=>task.id==='P9').status,'Programme task');
  assert.ok(!inventory.tasks.some(task=>task.sourceId==='fs:missing-relative-energy'));
  assert.equal(inventory.coverage.excludedResolved[0].resolvedBy,'AVB-000241');
  assert.match(inventory.coverageNote,/not 35 independent unresolved conjectures/);
});

test('AVB exact file bindings identify usable verified downloads and actual gzip bytes',async()=>{
  const index=JSON.parse(gunzipSync(await readFile(path.join(root,'content/adelic-riemann-roch/releases',inventory.edition,'web-index.json.gz'))));
  const byURL=new Map(inventory.sourceBindings.files.map(file=>[file.url,file]));
  const asset=inventory.sourceBindings.files.find(file=>file.path==='assets/'+presentation.metadata.path);
  assert.equal(asset.sha256,hash(presentation.assetBytes));
  assert.equal(asset.bytes,presentation.assetBytes.length);
  assert.equal(asset.decodedSHA256,hash(presentation.bytes));
  assert.equal(asset.decodedBytes,presentation.bytes.length);
  assert.equal(inventory.sourceBindings.presentationContent.sha256,hash(presentation.bytes));
  for(const task of inventory.tasks){
    assert.ok(task.statement&&task.exactSource.text&&task.sourceFiles.length);
    const sourcePrefix=task.sourceEdition?P+(task.sourceProject==='NA_ANALYTIC_ARAK'?'/local-theory/editions/':'/guide/editions/')+task.sourceEdition:manifest.publication.fixedPath;
    assert.ok(task.sourceUrl.startsWith('https://openmath-atlas.org'+sourcePrefix+'/'));
    assert.equal(task.feedback.version,task.sourceEdition||inventory.edition);
    assert.equal(task.feedback.entry,task.permanentId);
    for(const file of task.sourceFiles){
      const bound=byURL.get(file.url);assert.ok(bound,'Unbound task source '+file.url);assert.equal(file.sha256,bound.sha256);
      if(file.url===asset.url)continue;
      if(task.sourceEdition){const sourcePath=new URL(file.url).pathname;assert.ok(sourcePath.startsWith(sourcePrefix+'/'));assert.equal(hash(await readFile(path.join(root,'public',sourcePath.slice(1)))),file.sha256);continue;}
      const url=new URL(file.url);assert.equal(url.pathname,manifest.publication.fixedPath+'/download/');
      const source=index.files[url.searchParams.get('file')];assert.ok(source,'Undeliverable exact source '+file.url);
      assert.equal(source.sha256,file.sha256);
    }
  }
});

function configFor(route){
  const item=manifest.routes.find(item=>item.route===route);assert.ok(item,'Unknown frozen route '+route);
  return {projectPath:P,fixedPath:manifest.publication.fixedPath,base:'',origin:'https://openmath-atlas.org',current:true,
    rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+inventory.edition+'/',
    presentation:presentation.data,sourceSHA256:item.sha256,logicRenderer:renderAvbLogic};
}
const matches=(html,pattern)=>[...html.matchAll(pattern)].map(match=>match[0]);

test('AVB current source, programme and graph CTAs survive projection without changing mathematics or SVGs',async()=>{
  const routes=[...new Set(links.tasks.flatMap(task=>task.placements.map(placement=>placement.route)).concat(['/results/catalogue/','/search/','/results/volumes/v09/','/map/','/results/','/supplement/']))];
  for(const route of routes){
    const raw=await readFile(path.join(frozen,route.slice(1),'index.html'),'utf8');
    const current=projectAvbHTML(raw,configFor(route));
    const withLinks=addAdelicRiemannRochCollaborationLinks(current,{route,links});
    assert.equal(addAdelicRiemannRochCollaborationLinks(withLinks,{route,links}),withLinks,'Non-idempotent CTA placement: '+route);
    assert.deepEqual(matches(withLinks,/<svg\b[\s\S]*?<\/svg>/g),matches(current,/<svg\b[\s\S]*?<\/svg>/g),'Changed logical SVG: '+route);
    assert.deepEqual(matches(withLinks,/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g),matches(current,/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g),'Changed source formula: '+route);
    assert.deepEqual(matches(withLinks,/<span class="avb-math(?: display)?"[^>]*>[\s\S]*?<\/span>/g),matches(current,/<span class="avb-math(?: display)?"[^>]*>[\s\S]*?<\/span>/g),'Changed actual source TeX: '+route);
    for(const task of links.tasks.filter(task=>task.placements.some(placement=>placement.route===route)))assert.ok(withLinks.includes('data-avb-collaboration-problem="'+task.id+'"'),'Missing exact-source CTA: '+route+' '+task.id);
    if(route==='/map/')for(const node of inventory.coverage.logicOpenNodeMap)assert.ok(withLinks.includes('data-avb-collaboration-problem="'+node.taskId+'"'),'Missing open logical node CTA: '+node.id);
    const frozenConfig={...configFor(route),current:false};
    assert.equal(projectAvbHTML(raw,{...frozenConfig,collaborationLinks:links}),projectAvbHTML(raw,frozenConfig),'Collaboration changed fixed projection: '+route);
  }
});

test('AVB compact reader map contains navigation only and respects a deployment prefix',async()=>{
  const prefixed=await loadAdelicRiemannRochCollaboration({root,base:'/preview',origin:'https://example.test/preview'});
  const compact=createAdelicRiemannRochCollaborationLinks(prefixed);
  assert.equal(compact.currentBase,'/preview'+P);
  assert.equal(compact.presentationRevision,presentation.metadata.revision);
  for(const task of compact.tasks){
    assert.ok(task.href.startsWith('/preview'+P+'/collaboration/?problem='));
    for(const field of ['statement','statementTex','exactSource','sourceBindings','scope'])assert.ok(!(field in task));
  }
  const raw=await readFile(path.join(frozen,'sources/programme/index.html'),'utf8');
  const config={...configFor('/sources/programme/'),base:'/preview',origin:'https://example.test/preview',collaborationLinks:compact};
  const html=projectAvbHTML(raw,config);
  assert.ok(html.includes('href="/preview'+P+'/collaboration/?problem=AVB-000075#task-avb-000075"'));
  assert.ok(!html.includes('/preview/preview/'));
  assert.ok(!html.includes('<a class="atlas-collaboration-link"')||html.includes('data-avb-collaboration-problem="AVB-000075"'));
});
