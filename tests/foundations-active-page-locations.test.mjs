import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {bindActivePageLocations,prependActivePageAnchors} from '../scripts/foundations-reading-locations.mjs';

const readJson=name=>JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'));
const readNative=name=>JSON.parse(gunzipSync(readFileSync(new URL('../content/foundations/native/'+name+'.json.gz',import.meta.url))));
const chapter=readNative('013'),index=readNative('index');
const allBindings=readJson('content/foundations/active-reading-locators-1174.json');
// Each fixture declares the source chapters it loads; later reviewed groups
// must not silently expand the historical Chapter 6 fixture.
const bindings={...allBindings,pageLocations:allBindings.pageLocations.filter(group=>group.chapter==='013')};
const hash=value=>createHash('sha256').update(value).digest('hex');
const originalProofs=[
  ['NAG-900026',89,90,'manuscript-proof-6c6d01c46f4d'],
  ['NAG-900029',121,122,'manuscript-proof-ac9edf78fd6b'],
  ['NAG-900033',140,141,'manuscript-proof-99b17475c05d'],
];
function fixture() {
  const source=structuredClone(chapter);
  return {
    native:{sourcePdfSha256:index.sourcePdfSha256,pages:structuredClone(index.pages),
      destinations:structuredClone(index.destinations),byKey:new Map([['013',source]])},
    reader:{pages:2279,sha256:bindings.readerPdfSha256},bindings:structuredClone(bindings),
    state:{tagLocations:Object.fromEntries(originalProofs.map(([id,statement,proof])=>
      [id,{key:'013',index:statement,proof,proofEnd:proof,status:'pending'}])),
      proofLocations:new Map(originalProofs.map(([id,,,anchor])=>[id,chapter.route+'#'+anchor])),
      replacements:new Map(),superseded:new Map()},
  };
}
const bind=x=>bindActivePageLocations(x.native,x.reader,x.bindings,x.state);
const page=(x,number)=>x.bindings.pageLocations[0].locations[number-1089];

test('the 23 current Chapter 6 pages preserve every other page and every named destination',()=>{
  const x=fixture(),before=structuredClone(x);
  const result=bind(x);
  assert.equal(Object.keys(result.pageLocationInfo).length,23);
  assert.equal(result.pageAnchorsByBlock.size,11);
  assert.equal(result.readerPages['1089'],chapter.route+'#label-63683a33');
  assert.notEqual(index.pages['1089'],result.readerPages['1089']);
  for(const [page,href] of Object.entries(index.pages)) {
    if(Number(page)<1089 || Number(page)>1111) assert.equal(result.readerPages[page],href,page);
  }
  assert.deepEqual(Object.keys(result.readerPages).sort(),[...new Set([
    ...Object.keys(index.pages),...Array.from({length:23},(_,i)=>String(1089+i)),
  ])].sort());
  assert.deepEqual(Object.keys(result.readerPages).filter(key=>!Object.hasOwn(index.pages,key)),['1096','1109']);
  assert.deepEqual(x,before);
  for(const [number,owner,proof] of [[1102,'NAG-900026',90],[1107,'NAG-900029',122],[1110,'NAG-900033',141]]) {
    assert.equal(result.readerPages[number],x.state.proofLocations.get(owner));
    assert.equal(result.pageLocationInfo[number].owner,owner);
    assert.equal(result.pageLocationInfo[number].block,proof);
    assert.equal(result.pageLocationInfo[number].precision,'start-of-proof-containing-page-top');
  }
  assert.equal(result.pageLocationInfo[1107].startsWithinBlock,true);
  assert.equal(result.pageLocationInfo[1110].startsWithinBlock,true);
  assert.equal(result.pageLocationInfo[1102].startsWithinBlock,false);
});

test('a release without a reviewed page group retains the frozen page projection',()=>{
  const x=fixture();delete x.bindings.pageLocations;
  const result=bind(x);
  assert.deepEqual(result.readerPages,index.pages);
  assert.notEqual(result.readerPages,x.native.pages);
  assert.deepEqual(result.pageLocationInfo,{});
  assert.equal(result.pageAnchorsByBlock.size,0);
});

test('edition, ordered chapter, and complete source-block hashes are mandatory',()=>{
  for(const mutate of [
    x=>x.reader.sha256='0'.repeat(64),
    x=>x.bindings.nativePdfSha256='0'.repeat(64),
    x=>x.bindings.pageLocations[0].chapterSourceSha256='0'.repeat(64),
    x=>page(x,1090).sourceSha256='0'.repeat(64),
    x=>x.native.byKey.get('013').blocks.reverse(),
  ]) {
    const x=fixture();mutate(x);assert.throws(()=>bind(x),/sealed sources|Unbound Foundations active page/);
  }
});

test('page coverage rejects gaps, duplicates, overflow, and conflicting chapter groups',()=>{
  for(const mutate of [
    x=>x.bindings.pageLocations[0].locations.pop(),
    x=>page(x,1090).page=1089,
    x=>page(x,1111).page=1112,
    x=>x.bindings.pageLocations[0].pageRange=[0,22],
    x=>x.bindings.pageLocations.push(structuredClone(x.bindings.pageLocations[0])),
  ]) {
    const x=fixture();mutate(x);assert.throws(()=>bind(x),/active page-location/);
  }
});

test('source anchors must exist uniquely, and generated aliases cannot collide with source or Tag anchors',()=>{
  const absent=fixture();page(absent,1089).target.anchor='missing-chapter-anchor';
  assert.throws(()=>bind(absent),/source anchor/);
  const occupied=fixture();occupied.state.tagLocations['NAG-999999']={key:'013',href:chapter.route+'#reader-1174-page-1090'};
  assert.throws(()=>bind(occupied),/source-block alias/);
  const sourceCollision=fixture();const source=sourceCollision.native.byKey.get('013');
  source.blocks[2]+='<span id="reader-1174-page-1090"></span>';
  sourceCollision.bindings.pageLocations[0].chapterSourceSha256=hash(source.blocks.join(''));
  assert.throws(()=>bind(sourceCollision),/source-block alias/);
  const duplicate=fixture();const dupSource=duplicate.native.byKey.get('013');
  dupSource.blocks[2]+='<span id="label-63683a33"></span>';
  duplicate.bindings.pageLocations[0].chapterSourceSha256=hash(dupSource.blocks.join(''));
  assert.throws(()=>bind(duplicate),/source anchor/);
  const unknown=fixture();page(unknown,1090).target={kind:'arbitrary-url',href:'/r/NAG-900026/'};
  assert.throws(()=>bind(unknown),/Unknown Foundations active page target/);
});

test('proof destinations require the same original owner and whole active argument',()=>{
  for(const mutate of [
    x=>page(x,1102).target.owner='NAG-900029',
    x=>x.state.tagLocations['NAG-900026'].key='012',
    x=>x.state.tagLocations['NAG-900026'].proofEnd=91,
    x=>x.state.tagLocations['NAG-900026'].bodyRegistration=true,
    x=>x.state.proofLocations.delete('NAG-900026'),
    x=>x.state.proofLocations.set('NAG-900026','/r/NAG-900026/#foundations-exact-proof'),
    x=>page(x,1102).target={kind:'source-block'},
    x=>x.state.superseded.set('013:90',{id:'NAG-900026'}),
    x=>x.state.replacements.set('013:7',{id:'NAG-999999'}),
  ]) {
    const x=fixture();mutate(x);assert.throws(()=>bind(x),/page proof|page source|source-block alias/);
  }
});

test('page aliases prefix the final edited source group, including its new Tag reading and MathML',()=>{
  const result=bind(fixture()),anchors=result.pageAnchorsByBlock.get('013:7');
  const raw=chapter.blocks[7];
  const edited=raw.replace('also gives the exact identity','gives the identity');
  assert.notEqual(edited,raw);
  const projected='<p class="book-result-link" id="body-test-reading"><a href="/r/NAG-999999/">NAG-999999</a></p>'+
    '<div class="reading-statement"><p>Independent reading.</p></div>'+edited;
  const prefix='<span class="reader-page-anchor" id="reader-1174-page-1090"></span>';
  const actual=prependActivePageAnchors(projected,anchors);
  assert.equal(actual,prefix+projected);
  assert.equal(actual.slice(prefix.length),projected);
  assert.equal(prependActivePageAnchors(raw,undefined),raw);
  assert.equal((actual.match(/<math\b/g)||[]).length,(raw.match(/<math\b/g)||[]).length);
});

test('alias insertion refuses missing/suppressed rendered blocks and duplicate IDs',()=>{
  const anchors=[{page:1090,anchor:'reader-1174-page-1090'}];
  for(const empty of ['',null,undefined,'   ']) assert.throws(()=>prependActivePageAnchors(empty,anchors),/Missing rendered/);
  assert.throws(()=>prependActivePageAnchors('<p id="reader-1174-page-1090">Repeated</p>',anchors),/Duplicate/);
  assert.throws(()=>prependActivePageAnchors('<p>Source</p>',[...anchors,...anchors]),/Duplicate/);
});

const chapterSeven=readNative('015');
const chapterSevenProofAnchor='manuscript-proof-'+hash(index.sourcePdfSha256+'\n'+chapterSeven.route+'\n25').slice(0,12);
function chapterSevenFixture() {
  const x=fixture();
  x.native.byKey.set('015',structuredClone(chapterSeven));
  x.bindings.pageLocations=structuredClone(allBindings.pageLocations.filter(group=>['013','015'].includes(group.chapter)));
  x.state.tagLocations['NAG-900040']={key:'015',index:24,proof:25,proofEnd:25,status:'pending'};
  x.state.proofLocations.set('NAG-900040',chapterSeven.route+'#'+chapterSevenProofAnchor);
  return x;
}
const chapterSevenPage=(x,number)=>x.bindings.pageLocations.find(group=>group.chapter==='015').locations[number-1113];

test('the 16 current Chapter 7 pages preserve all prior Chapter 6 and other pages and every named destination',()=>{
  const prior=bind(fixture()),x=chapterSevenFixture(),before=structuredClone(x);
  const result=bind(x);
  const rows=Object.entries(result.pageLocationInfo).filter(([,row])=>row.chapter==='015');
  assert.deepEqual(rows.map(([page])=>Number(page)),Array.from({length:16},(_,i)=>1113+i));
  assert.equal(Object.keys(result.pageLocationInfo).length,39);
  assert.equal(result.readerPages['1113'],chapterSeven.route+'#label-63683a34');
  for(const [page,href] of Object.entries(prior.readerPages)) {
    if(Number(page)<1113 || Number(page)>1128) assert.equal(result.readerPages[page],href,page);
  }
  assert.deepEqual(Object.keys(result.readerPages).sort(),[...new Set([
    ...Object.keys(prior.readerPages),...Array.from({length:16},(_,i)=>String(1113+i)),
  ])].sort());
  for(const [page,row] of Object.entries(prior.pageLocationInfo)) assert.deepEqual(result.pageLocationInfo[page],row);
  assert.deepEqual(x.native.destinations,index.destinations);
  assert.deepEqual(x,before);
});

test('the proof continued on page 1118 returns to the complete argument beginning on page 1117',()=>{
  const x=chapterSevenFixture(),result=bind(x);
  assert.equal(chapterSevenPage(x,1117).block,22);
  assert.equal(chapterSevenPage(x,1118).block,25);
  assert.equal(chapterSevenPage(x,1118).startsWithinBlock,true);
  assert.equal(chapterSevenPage(x,1119).block,33);
  const proof=chapterSeven.proofs.find(proof=>proof.index===25);
  assert.deepEqual([proof.index,proof.end],[25,25]);
  assert.equal(result.readerPages['1118'],chapterSeven.route+'#'+chapterSevenProofAnchor);
  assert.deepEqual({...result.pageLocationInfo['1118']}, {
    chapter:'015',block:25,sourceSha256:hash(chapterSeven.blocks[25]),readerPdfSha256:bindings.readerPdfSha256,
    targetKind:'native-proof',precision:'start-of-proof-containing-page-top',startsWithinBlock:true,owner:'NAG-900040',
  });
  assert.equal((chapterSeven.blocks[25].match(/<p>/g)||[]).length,3);
  assert.match(chapterSeven.blocks[25],/^<div class="proof">\r?\n<p><em>Proof\.<\/em>/);
  assert.match(chapterSeven.blocks[25],/identifies the double dual with the cone itself/);
  for(const mutate of [
    f=>chapterSevenPage(f,1118).target.owner='NAG-900051',
    f=>f.state.tagLocations['NAG-900040'].proofEnd=26,
    f=>f.state.superseded.set('015:25',{id:'NAG-900040'}),
  ]) {
    const changed=chapterSevenFixture();mutate(changed);assert.throws(()=>bind(changed),/page proof|page source/);
  }
});

test('the definition continued on page 1126 retains its entire source paragraph starting on page 1125',()=>{
  const x=chapterSevenFixture(),result=bind(x);
  assert.equal(chapterSevenPage(x,1125).block,67);
  assert.equal(chapterSevenPage(x,1126).block,74);
  assert.equal(chapterSevenPage(x,1126).startsWithinBlock,true);
  const source=chapterSeven.blocks[74],anchors=result.pageAnchorsByBlock.get('015:74');
  assert.match(source,/^<p>For an ordinary /);
  assert.deepEqual(anchors,[{page:1126,anchor:'reader-1174-page-1126'}]);
  assert.equal(result.readerPages['1126'],chapterSeven.route+'#reader-1174-page-1126');
  assert.equal(result.pageLocationInfo['1126'].precision,'start-of-source-block-containing-page-top');
  const prefix='<span class="reader-page-anchor" id="reader-1174-page-1126"></span>';
  const actual=prependActivePageAnchors(source,anchors);
  assert.equal(actual,prefix+source);
  assert.equal((actual.match(/<math\b/g)||[]).length,(source.match(/<math\b/g)||[]).length);
  const stale=chapterSevenFixture();chapterSevenPage(stale,1126).sourceSha256='0'.repeat(64);
  assert.throws(()=>bind(stale),/active page source/);
  const occupied=chapterSevenFixture();occupied.state.tagLocations['NAG-999999']={key:'015',href:chapterSeven.route+'#reader-1174-page-1126'};
  assert.throws(()=>bind(occupied),/source-block alias/);
});
