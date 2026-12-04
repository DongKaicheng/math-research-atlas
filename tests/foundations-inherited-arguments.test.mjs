import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {registerFoundationsTags} from '../scripts/foundations-tag-register.mjs';
import {restoreChapterEightBoundaryArgument} from '../scripts/foundations-reading-locations.mjs';

// These fixture-only identities never enter a persistent mathematical register.
const root=new URL('..',import.meta.url),read=key=>JSON.parse(gunzipSync(readFileSync(new URL('content/foundations/native/'+key+'.json.gz',root))));
const raw=read('016'),alphabet=read('index'),digest=s=>createHash('sha256').update(s).digest('hex');
const textBinding={id:'NAG-900054',chapter:'016',start:58,end:91,kind:'argument',reader:{destination:'theorem.8.4.2',page:1137},sourceSha256:digest(raw.blocks.slice(58,92).join(''))};
const nativeIds=['NAG-002472','NAG-002473','NAG-002476','NAG-002970','NAG-003086','NAG-003090'];
const makeNative=()=>{const chapter=structuredClone(raw);return {sourcePdfSha256:alphabet.sourcePdfSha256,byKey:new Map([['016',chapter]]),chapters:new Map([[chapter.route,chapter]]),tags:Object.fromEntries(nativeIds.map(id=>[id,structuredClone(alphabet.tags[id])]))};};
function fixture({complete=true}={}) {
  const original=makeNative();
  const native=restoreChapterEightBoundaryArgument(original,complete ? {textArguments:[structuredClone(textBinding)]}:undefined);
  const anchor='coverage-statement-57';
  const statement={kind:'theorem',title:'Theorem 8.4.2',href:raw.route+'#'+anchor,generatedAnchor:anchor,tags:[]};
  const coverage={missingByBlock:new Map([['016:57',{}]]),proofFindings:new Map(),statements:new Map([['016:57',statement]]),
    chapters:new Map([['8',{title:raw.title,tags:[]}]]),tagBindings:new Map(),gaps:new Map()};
  const dependencies={resultByBlock:new Map()};
  const release={current:{editionManifestSha256:'fixture-edition'},
    tagRegistry:{schema:'foundations-manuscript-tag-register/v1',sourcePdfSha256:native.sourcePdfSha256,entries:{'NAG-900054':{block:'016:57',sha256:digest(raw.blocks[57])}}},
    manuscriptGapTypes:{sourcePdfSha256:native.sourcePdfSha256,types:{},findings:{}},historicalGapTypes:{editionManifestSha256:'fixture-edition',types:{},findings:{}},
    rows:nativeIds.map(id=>({id,title:id,link:'/r/'+id+'/',coverage:id==='NAG-002472'?'Standing definition':'Accepted whole source statement',keywords:[],body:''})),
    bodyTagRegistrations:{schema:'foundations-body-tag-register/v1',nativeSourcePdfSha256:native.sourcePdfSha256,items:[],existingReadingEntries:[],reuses:[]},
    update:{data:{reader:{pages:2200},records:{}},sealedReadingBindings:{}}};
  return {original,native,coverage,dependencies,release};
}
const apply=f=>registerFoundationsTags(f.release,f.coverage,f.dependencies,f.native);
function nativeReading(id='NAG-002970') {
  const location=alphabet.tags[id];return {id,chapter:'016',block:location.index,sourceSha256:digest(raw.blocks[location.index]),
    contextSourceBindings:[{chapter:'016',block:location.index,sha256:digest(raw.blocks[location.index])}],
    proofReadingBinding:{chapter:'016',start:location.proof,end:location.proofEnd,sourceSha256:digest(raw.blocks.slice(location.proof,location.proofEnd+1).join(''))},
    readingEntry:{statement:['An exact-source editorial fixture statement.'],argument:['An editorial fixture argument; the full native source remains separate.']}};
}
function proofChild(block=91) {
  const paragraph=raw.blocks[block].match(/<p(?: [^>]*)?>[\s\S]*?<\/p>/g)[0];
  return {id:'NAG-999991',chapter:'016',kind:'lemma',title:'Fixture proof-internal source object',anchor:'body-fixture-proof-object',statement:[block,block],statementSha256:digest(raw.blocks[block]),
    inlineArgument:true,proofPassage:{parent:'NAG-900054',paragraphs:[0,0],sha256:digest(paragraph)},
    readingEntry:{statement:['A fixture statement.'],argument:['A fixture argument.']}};
}
function fragmentChild(number,range) {
  return {id:'NAG-99999'+number,chapter:'016',kind:'lemma',title:'Fixture precise source fragment '+number,anchor:'body-fixture-source-fragment-'+number,statement:[71,71],statementSha256:digest(raw.blocks[71]),inlineArgument:true,
    sourcePassage:{parentTag:'NAG-900054',scope:'parent-proof',coordinate:'utf16',range,sha256:digest(raw.blocks[71].slice(...range))},readingEntry:{statement:['A precise fixture statement.'],argument:['A source-bound fixture argument.']}};
}
const fragmentRanges=()=>[[3,raw.blocks[71].indexOf(' Tests supported')],[raw.blocks[71].indexOf('In particular (S2)'),raw.blocks[71].indexOf('</p>')]];

test('complete plain-text recovery preserves immutable source and the historical unbound default',()=>{
  const n=makeNative(),before=structuredClone(n),restored=restoreChapterEightBoundaryArgument(n,{textArguments:[textBinding]});
  assert.deepEqual(n,before);assert.deepEqual(restored.byKey.get('016').blocks,raw.blocks);
  assert.ok(restored.byKey.get('016').proofs.some(p=>p.index===58&&p.end===91));
  assert.ok(restoreChapterEightBoundaryArgument(n).byKey.get('016').proofs.some(p=>p.index===58&&p.end===76));
});
test('wrong complete source binding, duplicate, kind, reader and ranges are rejected',()=>{
  for(const mutate of [b=>b.end=90,b=>b.start=59,b=>b.kind='example',b=>b.sourceSha256='0'.repeat(64),b=>b.reader.page=1138,b=>b.reader.extra=true,b=>b.extra=true]) {
    const b=structuredClone(textBinding);mutate(b);assert.throws(()=>restoreChapterEightBoundaryArgument(makeNative(),{textArguments:[b]}),/Unbound complete argument/);
  }
  assert.throws(()=>restoreChapterEightBoundaryArgument(makeNative(),{textArguments:[textBinding,textBinding]}),/Unbound complete argument/);
});
test('proof-internal objects beyond the historical range require restoration before registration',()=>{
  const f=fixture();f.release.bodyTagRegistrations.items=[proofChild()];const result=apply(f);
  assert.equal(result.tagLocations['NAG-900054'].proofEnd,91);assert.equal(result.tags.get('NAG-999991').status,'pending');
  assert.equal(result.embeddedByBlock.get('016:91')[0].id,'NAG-999991');assert.ok(result.tagLocations['NAG-999991'].manuscriptExcerpt);
  const old=fixture({complete:false});old.release.bodyTagRegistrations.items=[proofChild()];assert.throws(()=>apply(old),/Unbound body Tag proof passage/);
});
test('all five inherited native complete proofs accept only source-bound editorial arguments with unchanged identity and status',()=>{
  const f=fixture(),before=structuredClone(f.native);f.release.bodyTagRegistrations.existingReadingEntries=nativeIds.filter(id=>id!=='NAG-002472').map(id=>nativeReading(id));
  const result=apply(f);assert.deepEqual(f.native,before);
  for(const entry of f.release.bodyTagRegistrations.existingReadingEntries){const location=result.tagLocations[entry.id];assert.equal(result.tags.get(entry.id).status,'closed');assert.equal(location.href,alphabet.tags[entry.id].href);assert.equal(location.proof,alphabet.tags[entry.id].proof);assert.deepEqual(location.proofReadingBinding,entry.proofReadingBinding);assert.deepEqual(location.readingEntry.argument,entry.readingEntry.argument);}
});
test('native arguments reject absent or stale bindings, wrong proof range, definitions and active sealed replacement',()=>{
  for(const mutate of [
    (f,e)=>delete e.proofReadingBinding,(f,e)=>e.proofReadingBinding.sourceSha256='0'.repeat(64),(f,e)=>e.proofReadingBinding.end=99,
    (f,e)=>e.proofReadingBinding.extra=true,(f,e)=>{f.release.update.data.records[e.id]={id:e.id,status:'closed'};},
    (f,e)=>{f.native.byKey.get('016').proofs=f.native.byKey.get('016').proofs.filter(p=>p.index!==100);},
    (f,e)=>{delete e.readingEntry.argument;},
  ]){const f=fixture(),e=nativeReading();mutate(f,e);f.release.bodyTagRegistrations.existingReadingEntries=[e];assert.throws(()=>apply(f),/Unbound existing Tag reading/);}
  const f=fixture(),e=nativeReading();e.id='NAG-002472';e.block=201;e.sourceSha256=digest(raw.blocks[201]);f.release.bodyTagRegistrations.existingReadingEntries=[e];assert.throws(()=>apply(f),/Unbound existing Tag reading/);
});
test('disjoint clauses from the same parent proof paragraph retain distinct pending identities and reciprocal source metadata',()=>{
  const f=fixture(),ranges=fragmentRanges();f.release.bodyTagRegistrations.items=ranges.map((r,i)=>fragmentChild(i+1,r));const result=apply(f);
  assert.equal(result.sourcePassagesByBlock.get('016:71').length,2);
  for(const id of ['NAG-999991','NAG-999992']){assert.equal(result.tags.get(id).status,'pending');assert.equal(result.tagLocations[id].sourceParent,'NAG-900054');assert.ok(result.tagLocations[id].argumentHref.endsWith('-argument'));}
});
test('proof fragments reject foreign ownership, wrong scope, overlap, active replacement and mixed whole-paragraph ownership',()=>{
  for(const mutate of [
    (f,items)=>items[0].sourcePassage.parentTag='NAG-002970',(f,items)=>items[0].sourcePassage.scope='parent-statement',
    (f,items)=>items.push(fragmentChild(2,items[0].sourcePassage.range)),
    (f,items)=>{f.release.update.data.records['NAG-900054']={id:'NAG-900054'};},
    (f,items)=>{const p=proofChild(71);p.id='NAG-999993';items.push(p);},
    (f,items)=>{const p=proofChild(71);p.id='NAG-999993';items.unshift(p);},
  ]){const f=fixture(),items=[fragmentChild(1,fragmentRanges()[0])];mutate(f,items);f.release.bodyTagRegistrations.items=items;assert.throws(()=>apply(f),/Unbound ordinary body Tag source passage|Overlapping ordinary body Tag source passages|Unbound body Tag proof passage/);}
});
test('a genuine Question kind keeps the existing pending convention, source binding and no invented proof',()=>{
  const f=fixture(),block=110;f.release.bodyTagRegistrations.items=[{id:'NAG-999990',chapter:'016',kind:'question',title:'Extension of currents to the larger test space',anchor:'body-fixture-open-question',statement:[block,block],statementSha256:digest(raw.blocks[block]),inlineArgument:false,readingEntry:{statement:['Under which additional hypotheses does an ordinary current extend to the larger class of tests?']}}];
  const result=apply(f),location=result.tagLocations['NAG-999990'];assert.equal(location.kind,'question');assert.equal(result.tags.get('NAG-999990').status,'pending');assert.equal(location.proof,undefined);assert.equal(location.inlineProof,false);
  const bad=fixture();bad.release.bodyTagRegistrations.items=[structuredClone(f.release.bodyTagRegistrations.items[0])];bad.release.bodyTagRegistrations.items[0].statementSha256='0'.repeat(64);assert.throws(()=>apply(bad),/Unbound body Tag/);
});

test('proof reuse and extracted objects retain the full containing proof start',()=>{
  const f=fixture();f.release.bodyTagRegistrations.items=[proofChild(),fragmentChild(2,fragmentRanges()[0])];
  f.release.bodyTagRegistrations.reuses=[{chapter:'016',block:183,id:'NAG-900054',anchor:'body-repeat-fixture-proof-183',label:'A fixture source reuse',sourceSha256:digest(raw.blocks[183]),proofReadingBinding:{chapter:'016',start:183,end:183,sourceSha256:digest(raw.blocks[183])}}];
  const result=apply(f);
  const href=start=>raw.route+'#manuscript-proof-'+digest([f.native.sourcePdfSha256,raw.route,start].join('\n')).slice(0,12);
  assert.equal(result.tagLocations['NAG-999991'].containingProofHref,href(58));
  assert.equal(result.tagLocations['NAG-999992'].containingProofHref,href(58));
  assert.equal(result.reuses.byTag.get('NAG-900054')[0].proofHref,href(183));
  assert.equal(result.reuses.byTag.get('NAG-900054')[0].href,raw.route+'#body-repeat-fixture-proof-183');
  f.release.bodyTagRegistrations.reuses[0].proofReadingBinding.sourceSha256='0'.repeat(64);
  assert.throws(()=>apply(f),/Unbound repeated body containing proof/);
  delete f.release.bodyTagRegistrations.reuses[0].proofReadingBinding;
  assert.equal(apply(f).reuses.byTag.get('NAG-900054')[0].proofHref,undefined);
});
