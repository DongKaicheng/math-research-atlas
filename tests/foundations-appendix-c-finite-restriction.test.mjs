import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {bindActiveProseEdits} from '../scripts/foundations-prose-edits.mjs';

const root=new URL('..',import.meta.url);
const chapter=JSON.parse(gunzipSync(readFileSync(
  new URL('content/foundations/native/039.json.gz',root))));
const manifest=JSON.parse(readFileSync(
  new URL('content/foundations/active-prose-edits.json',root)));
const dependencyReview=JSON.parse(readFileSync(
  new URL('content/foundations/dependency-review.json',root)));
const blocks=new Set([238,241,242,244]);
const fixture={
  schema:manifest.schema,
  nativeSourcePdfSha256:manifest.nativeSourcePdfSha256,
  items:manifest.items.filter(item=>item.chapter==='039' && blocks.has(item.block)),
  fragmentCorrections:manifest.fragmentCorrections.filter(item=>item.chapter==='039' && item.block===242),
  formulaCorrections:[],
  referenceCorrections:[],
};
const native={sourcePdfSha256:manifest.nativeSourcePdfSha256,byKey:new Map([['039',chapter]])};
const reading={replacements:new Map(),superseded:new Set()};

test('the finite restriction edits restore the headings and expose both norm comparisons',()=>{
  const active=bindActiveProseEdits(fixture,native,reading).get('039');
  assert.match(active.blocks[238],/>Finite restriction of scalars<\/h3>/);
  assert.match(active.blocks[241],/>Finite restriction of scalars \(NAG-001485\)<\/h5>/);
  assert.doesNotMatch(active.blocks[242],/<span>\*<\/span>/);
  assert.match(active.blocks[242],/finite tensor expressions each coordinate map/);
  assert.match(active.blocks[242],/inverse map is bounded/);
  assert.match(active.blocks[242],/finite product of copies of E and is therefore already complete/);
  assert.match(active.blocks[244],/quotient norm induced by/);
  assert.match(active.blocks[244],/equivalent to its given affinoid norm/);
  assert.match(active.blocks[244],/Since q_Bj=q_A, applying/);
  assert.match(active.blocks[244],/Conversely, boundedness of/);
  assert.match(active.blocks[243],/Proposition C\.1\.19/);
  const changed=chapter.blocks.map((block,index)=>block===active.blocks[index] ? null : index).filter(Number.isInteger);
  assert.deepEqual(changed,[238,241,242,244]);
});

test('the source-factor proof review binds the power-substitution dependency',()=>{
  const review=dependencyReview.proofs.find(item=>item.proof==='039:244');
  assert.equal(review?.sha256,'5cf59761fa8e3a6526db64559b525a868622e9336482d4980378a07fd9a3224d');
  assert.deepEqual(review?.inputs.map(input=>input.target),['/r/NAG-001398/']);
  assert.match(review.inputs[0].step,/bounded power substitution/);
});

test('the exact finite restriction bindings reject stale source bytes',()=>{
  const altered=structuredClone(fixture);
  altered.fragmentCorrections[0].sourceSha256='0'.repeat(64);
  assert.throws(()=>bindActiveProseEdits(altered,native,reading),/Unbound exact Foundations administrative prose fragment/);
});
