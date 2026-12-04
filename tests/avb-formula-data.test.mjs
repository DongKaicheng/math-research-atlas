import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import katex from 'katex';
import {validateAvbReadingData} from '../lib/avb-presentation.mjs';
import {loadAvbMonograph} from '../lib/avb-monograph.mjs';

const root=path.resolve(import.meta.dirname,'..');
const directory=path.join(root,'content/adelic-riemann-roch/presentation');
const pointer=JSON.parse(await readFile(path.join(directory,'current.json')));
const data=JSON.parse(await readFile(path.join(directory,pointer.revision+'.json')));
const reader=data.formulaReader;
const previous=JSON.parse(await readFile(path.join(directory,reader.sourceRevision+'.json')));
const F='/projects/adelic-riemann-roch/editions/v1.0.0';
const frozen=path.join(root,'public',F.slice(1));
const manifest=JSON.parse(await readFile(path.join(frozen,'manifest.json')));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const records=[reader.conjecture,...reader.definitions,...reader.constructions,...reader.results,...reader.comparisons,...reader.plan];
const decode=value=>value.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&');

test('Formula reading adds exposition while retaining every existing mathematical record and source binding',()=>{
 // The formula layer and the separately tested R9 publication binding are
 // additions; every preceding mathematical field remains byte-value equal.
 const projection=value=>Object.fromEntries(Object.entries(value).filter(([key])=>!['revision','formulaReader','readerEdition'].includes(key)));
 assert.deepEqual(projection(data),projection(previous));
 validateAvbReadingData(data,manifest);
 assert.equal(reader.definitions.length,5);
 assert.equal(reader.constructions.length,6);
 assert.equal(reader.results.length,13);
 assert.equal(reader.comparisons.length,6);
 assert.equal(reader.plan.length,11);
});

test('The R9 reader binding preserves the preceding formula edition and identifies exact reviewed sources',async()=>{
 const preceding=JSON.parse(await readFile(path.join(directory,'2026-11-30.4.json'),'utf8'));
 const {revision,readerEdition,...retained}=data;
 const {revision:precedingRevision,...precedingMathematics}=preceding;
 assert.notEqual(revision,precedingRevision);
 assert.deepEqual(retained,precedingMathematics,'Adding the reading edition must preserve the complete preceding formula presentation');
 const book=await loadAvbMonograph(root);
 assert.equal(book.manifest.canonicalEdition,data.sourceEdition);
 const sources=['lib/avb-r9-pages.mjs','assets/avb-r9-navigation.mjs','assets/avb-r9.css','content/adelic-riemann-roch/reader-collection.json'];
 const bindings=Object.fromEntries(await Promise.all(sources.map(async file=>[file,hash(await readFile(path.join(root,file)))])));
 assert.deepEqual(readerEdition,{
  schema:'avb-r9-reader/v1',edition:book.manifest.edition,manifestSHA256:book.pointer.manifestSHA256,
  canonicalAdmission:false,presentationBindings:bindings,
 },'The new reading layer must bind the verified monograph and every presentation source');
});

test('Every displayed formula compiles without undefined commands or silent KaTeX errors',()=>{
 for(const row of records){
  const name=row.conceptId||row.slug||row.id||'main-conjecture';
  assert.doesNotThrow(()=>katex.renderToString(row.formulaLatex,{displayMode:true,strict:'error',throwOnError:true}),name);
  for(const html of Object.values(row).filter(value=>typeof value==='string'&&value.includes('avb-math'))){
   for(const match of html.matchAll(/<span class="avb-math[^\"]*"[^>]*>([\s\S]*?)<\/span>/g)){
    assert.doesNotThrow(()=>katex.renderToString(decode(match[1]),{strict:'error',throwOnError:true}),name+' inline definition');
   }
  }
 }
});

test('Formula sources and permanent fragments resolve to exact frozen bytes or the already cited primary literature',async()=>{
 const files=new Map(manifest.files.map(file=>[file.path,file]));
 const checked=new Map(),external=JSON.stringify(previous);
 for(const row of records)for(const source of row.sourceLinks){
  const url=new URL(source.href,manifest.publication.origin);
  if(url.origin!==manifest.publication.origin){assert.ok(external.includes(source.href),'New unreviewed external source: '+source.href);continue;}
  const relative=url.pathname.slice(F.length+1)+(url.pathname.endsWith('/')?'index.html':'');
  const declared=files.get(relative);assert.ok(declared,source.href);
  if(!checked.has(relative)){
   const bytes=await readFile(path.join(frozen,relative));
   assert.equal(bytes.length,declared.bytes);assert.equal(hash(bytes),declared.sha256,relative);
   checked.set(relative,new Set([...bytes.toString('utf8').matchAll(/\b(?:id|name)=(?:"([^"]*)"|'([^']*)')/g)].map(match=>decode(match[1]??match[2]))));
  }
  if(url.hash)assert.ok(checked.get(relative).has(decodeURIComponent(url.hash.slice(1))),'Missing formula source fragment: '+source.href);
 }
});

test('Missing concept coverage, unsupported comparison destinations and an upgraded conjecture are rejected',()=>{
 const mutations=[
  [copy=>copy.formulaReader.definitions.pop(),/concept coverage/],
  [copy=>copy.formulaReader.results[0].comparisonHref='/projects/adelic-riemann-roch/comparison/#missing',/exact comparison/],
  [copy=>copy.formulaReader.plan[0].sourceLinks[0].href='/projects/adelic-riemann-roch/plan/',/fixed edition/],
  [copy=>copy.formulaReader.conjecture.meaningHtml='<p>AVB-000218 is proved.</p>',/open conjecture/]
 ];
 for(const [mutate,message] of mutations){const copy=structuredClone(data);mutate(copy);assert.throws(()=>validateAvbReadingData(copy,manifest),message);}
});
