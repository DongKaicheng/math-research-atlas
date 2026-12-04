import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {bindActiveProseEdits,proseParts} from '../scripts/foundations-prose-edits.mjs';
const root=new URL('..',import.meta.url),read=key=>JSON.parse(gunzipSync(readFileSync(new URL('content/foundations/native/'+key+'.json.gz',root))));
const source=read('016'),targetSource=read('012'),alphabet=read('index'),digest=text=>createHash('sha256').update(text).digest('hex');
const rows=[[199,'v037:forms:ordinarysmoothgerm','NAG-900023',602,'5.52.2','definition'],[199,'v037:forms:germsheaf','NAG-002424',603,'5.52.3','theorem'],[199,'v037:integration:conventions','NAG-002388',551,'5.46.1','definition'],[202,'v037:forms:compactpartition','NAG-002428',611,'5.53.2','theorem'],[204,'v037:forms:compactpartition','NAG-002428',611,'5.53.2','theorem'],[204,'v037:forms:germsheaf','NAG-002424',603,'5.52.3','theorem']];
function fixture(){
 const tags=new Map(),tagLocations={},records=new Map();
 const referenceCorrections=rows.map(([block,label,id,targetBlock,number,kind])=>{
  tags.set(id,{id,status:kind==='definition'?'definition':'closed'});tagLocations[id]=alphabet.tags[id]??{key:'012',index:targetBlock,kind,href:targetSource.route+'#label-'+Buffer.from(label).toString('hex')};
  if(!alphabet.tags[id])records.set(id,{key:'012:'+targetBlock,hash:digest(targetSource.blocks[targetBlock])});
  const nodes=[...source.blocks[block].matchAll(/(?:<a [^>]+>)?<span class="upright"><code>[^<]+<\/code><\/span>(?:<\/a>)?/g)].map(m=>m[0]);
  const beforeHtml=nodes.find(node=>node.includes('<code>'+label+'</code>'));assert.ok(beforeHtml);
  return {chapter:'016',block,sourceSha256:digest(source.blocks[block]),beforeHtml,target:{id,chapter:'012',block:targetBlock,sourceSha256:digest(targetSource.blocks[targetBlock]),number},reason:'Exact source-label repair only; preserve mathematical scope and status.'};
 });
 return {native:{sourcePdfSha256:alphabet.sourcePdfSha256,byKey:new Map([['016',structuredClone(source)],['012',structuredClone(targetSource)]])},registry:{tags,tagLocations:structuredClone(tagLocations),records},reading:{replacements:new Map(),superseded:new Set(),statementNumbers:new Map()},manifest:{schema:'foundations-active-prose-edits/v1',nativeSourcePdfSha256:alphabet.sourcePdfSha256,items:[],referenceCorrections}};
}
const apply=f=>bindActiveProseEdits(f.manifest,f.native,f.reading,f.registry);
test('six actual legacy source nodes become complete numbered captions with exact current Chapter5 targets',()=>{
 const f=fixture(),prior=structuredClone([...f.native.byKey]),registry=structuredClone(f.registry),result=apply(f);
 for(const block of [199,202,204]){
  let expected=source.blocks[block];
  for(const c of f.manifest.referenceCorrections.filter(c=>c.block===block)){const target=f.registry.tagLocations[c.target.id],kind=target.kind.charAt(0).toUpperCase()+target.kind.slice(1);expected=expected.replace(c.beforeHtml,'<a href="'+target.href+'">'+kind+' '+c.target.number+'</a>');}
  assert.equal(result.get('016').blocks[block],expected);assert.deepEqual(proseParts(expected).filter(x=>x.startsWith('<math')),proseParts(source.blocks[block]).filter(x=>x.startsWith('<math')));assert.ok(!expected.includes('<code>v037:'));
 }
 assert.deepEqual([...f.native.byKey],prior);assert.deepEqual(f.registry,registry);assert.equal(result.get('012'),f.native.byKey.get('012'));
});
test('a missing manuscript number is supported only by the exact inherited entry and printed caption',()=>{
 const f=fixture();assert.equal(f.registry.tagLocations['NAG-900023'].number,undefined);assert.ok(apply(f).get('016').blocks[199].includes('Definition 5.52.2</a>'));
 for(const mutate of [g=>g.registry.records.delete('NAG-900023'),g=>g.registry.records.get('NAG-900023').hash='0'.repeat(64),g=>g.registry.records.get('NAG-900023').key='012:603',g=>g.registry.tagLocations['NAG-900023'].number='5.52.3']){const g=fixture();mutate(g);assert.throws(()=>apply(g),/Unbound active Foundations reference target number/);}
});
test('a genuine but different target, stale target hash or active replacement cannot be substituted',()=>{
 for(const mutate of [f=>f.manifest.referenceCorrections[0].target=structuredClone(f.manifest.referenceCorrections[1].target),f=>f.manifest.referenceCorrections[3].target=structuredClone(f.manifest.referenceCorrections[1].target),f=>f.manifest.referenceCorrections[0].target.number='5.52.3',f=>f.manifest.referenceCorrections[0].target.sourceSha256='0'.repeat(64),f=>f.reading.replacements.set('012:611','current replacement')]){const f=fixture();mutate(f);assert.throws(()=>apply(f),/Unbound active Foundations reference/);}
});
test('inner-node substitution, unlisted labels, duplicate and mathematical nodes fail closed',()=>{
 for(const mutate of [f=>f.manifest.referenceCorrections[3].beforeHtml='<span class="upright"><code>v037:forms:compactpartition</code></span>',f=>f.manifest.referenceCorrections[0].beforeHtml='<code>v037:forms:ordinarysmoothgerm</code>',f=>f.manifest.referenceCorrections[0].beforeHtml=f.manifest.referenceCorrections[0].beforeHtml.replace('ordinarysmoothgerm','unknown'),f=>{const c=f.manifest.referenceCorrections[0],s=f.native.byKey.get('016');s.blocks[c.block]+=c.beforeHtml;c.sourceSha256=digest(s.blocks[c.block]);},f=>{const c=f.manifest.referenceCorrections[0],s=f.native.byKey.get('016');s.blocks[c.block]='<math>'+c.beforeHtml+'</math>';c.sourceSha256=digest(s.blocks[c.block]);}]){const f=fixture();mutate(f);assert.throws(()=>apply(f),/Unbound active Foundations reference correction/);}
});
