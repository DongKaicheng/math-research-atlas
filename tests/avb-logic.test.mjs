import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {loadAvbPresentation,validateAvbReadingData,decodeAvbPresentationAsset} from '../lib/avb-presentation.mjs';
import {renderAvbFeaturedPage} from '../lib/avb-featured-pages.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {avbReaderWrapper} from '../scripts/deliver-avb-edition.mjs';
import {verifyAvbReaderWrapper} from '../scripts/check-avb-release.mjs';

const root=path.resolve(import.meta.dirname,'..'),P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const frozen=path.join(root,'public',F.slice(1));
const manifest=JSON.parse(await readFile(path.join(frozen,'manifest.json')));
const {data}=await loadAvbPresentation(root,manifest);
const options={projectPath:P,fixedPath:F,origin:'https://openmath-atlas.org',base:'',rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/',presentation:data,logicRenderer:renderAvbLogic,current:true};
const ids=html=>[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);

test('A logical view cannot silently omit an AND premise or close the original conjecture',()=>{
 const missing=structuredClone(data),view=missing.logic.views.find(v=>v.id==='results');
 const relation=missing.logic.relations.find(r=>view.relationIds.includes(r.id)&&r.from.length>1);
 view.nodeIds=view.nodeIds.filter(id=>id!==relation.from[0]);
 assert.throws(()=>validateAvbReadingData(missing,manifest),/joint premise/);
 const changed=structuredClone(data),target=changed.logic.nodes.find(n=>/\/results\/AVB-000218\/$/.test(n.href||''));
 target.status='established';assert.throws(()=>validateAvbReadingData(changed,manifest),/cannot close AVB-000218/);
 const wrongSource=structuredClone(data);wrongSource.logic.sources[0].sha256='0'.repeat(64);
 assert.throws(()=>validateAvbReadingData(wrongSource,manifest),/Logical source hash differs/);
 const absentSource=structuredClone(data);absentSource.logic.sources[0].path='public'+F+'/sources/absent-from-approved-manifest.tex';delete absentSource.logic.sources[0].sha256;
 assert.throws(()=>validateAvbReadingData(absentSource,manifest),/absent from the frozen manifest/);
 const missingHash=structuredClone(data);delete missingHash.logic.sources[0].sha256;
 assert.throws(()=>validateAvbReadingData(missingHash,manifest),/exact SHA-256/);
});

test('Independent result pages have current canonical URLs, formal statements and real fixed source links',async()=>{
 const template=await readFile(path.join(frozen,'results/index.html'),'utf8');
 for(const result of data.featuredResults){
  const html=renderAvbFeaturedPage(template,{...options,result,sourceSHA256:data.sourceBindings['results/index.html']});
  assert.ok(html.includes('href="'+options.origin+P+'/theorems/'+result.slug+'/"'));
  for(const id of ['statement','hypotheses','proof','logical-context'])assert.equal(ids(html).filter(x=>x===id).length,1,result.slug+': '+id);
  assert.equal(ids(html).length,new Set(ids(html)).size,'Duplicate result-page identity: '+result.slug);
  assert.doesNotMatch(html,new RegExp('/editions/v1\\.0\\.0/theorems/'));
  assert.ok(html.includes('data-avb-edition href="'+result.sourceHref+'"'));
  assert.ok(html.includes('data-avb-logic-diagram'));
 }
});

test('Inline plan and supplement retain every original fragment exactly once',async()=>{
 for(const route of ['/plan/','/supplement/']){
  const raw=await readFile(path.join(frozen,route.slice(1),'index.html'),'utf8');
  const html=projectAvbHTML(raw,{...options,sourceSHA256:data.sourceBindings[route.slice(1)+'index.html']});
  const after=ids(html);
  for(const id of ids(raw))assert.equal(after.filter(x=>x===id).length,1,route+': '+id);
  const expected=route==='/plan/'?11:13;
  const groups=route==='/plan/'&&data.formulaReader?/class="avb-formula-disclosure avb-formula-problem"/g:/class="avb-inline-group"/g;
  assert.equal((html.match(groups)||[]).length,expected);
 }
});

test('Current result pages preserve deployment-base links without duplicating the base',async()=>{
 const template=await readFile(path.join(frozen,'results/index.html'),'utf8');
 const html=renderAvbFeaturedPage(template,{...options,result:data.featuredResults[0],sourceSHA256:data.sourceBindings['results/index.html'],base:'/math-research-atlas',origin:'https://dongkaicheng.github.io/math-research-atlas'});
 for(const m of html.matchAll(/(?:href|src)="(\/[^\"]*)"/g))assert.ok(m[1].startsWith('/math-research-atlas/'),m[1]);
 assert.doesNotMatch(html,/\/math-research-atlas\/math-research-atlas\//);
});

test('Compact reader shells keep exact canonical identity and same-edition paper fallbacks',()=>{
 for(const base of ['', '/math-research-atlas'])for(const prefix of [P,F]){
  const origin=base?'https://dongkaicheng.github.io'+base:'https://openmath-atlas.org';
  const route=prefix+'/sources/cp27_base_pullback_root_completion/';
  const canonicalOrigin=prefix===F?'https://openmath-atlas.org':origin;
  const html=avbReaderWrapper({item:{title:'Actual source & theorem',noindex:false},route,prefix,base,origin,edition:'v1.0.0',canonicalOrigin});
  verifyAvbReaderWrapper(html,{base,edition:'v1.0.0',pageURL:origin+route,canonicalURL:canonicalOrigin+route,noindex:false});
  const fallback=html.match(/<a href="([^"]+)"/)[1];
  assert.equal(new URL(fallback,origin+route).href,origin+prefix+'/papers/');
  assert.match(html,/<title>Actual source &amp; theorem — AVB<\/title>/);
  assert.match(html,/<html lang=en><meta charset=utf-8><meta name=viewport/);
  assert.throws(()=>verifyAvbReaderWrapper(html.replace('rel="canonical" href="','rel="canonical" href="/wrong/'),{base,edition:'v1.0.0',pageURL:origin+route,canonicalURL:canonicalOrigin+route}),/Incorrect AVB canonical target/);
 }
});

test('Compressed presentation transport preserves the exact reviewed JSON and rejects either changed identity',async()=>{
 const loaded=await loadAvbPresentation(root,manifest),{assetBytes,metadata,bytes}=loaded;
 assert.ok(assetBytes.length<bytes.length);
 assert.deepEqual(decodeAvbPresentationAsset(assetBytes,metadata),bytes);
 const corrupted=Buffer.from(assetBytes);corrupted[corrupted.length-1]^=1;
 assert.throws(()=>decodeAvbPresentationAsset(corrupted,metadata),/presentation asset changed/);
 assert.throws(()=>decodeAvbPresentationAsset(assetBytes,{...metadata,sha256:'0'.repeat(64)}),/source identity changed/);
 assert.throws(()=>decodeAvbPresentationAsset(assetBytes,{...metadata,transportBytes:assetBytes.length+1}),/transport length changed/);
});
