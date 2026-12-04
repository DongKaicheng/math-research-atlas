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
const blocks=new Set([246,249,252,253,254,255,257,258,263]);
const fixture={
  schema:manifest.schema,
  nativeSourcePdfSha256:manifest.nativeSourcePdfSha256,
  items:manifest.items.filter(item=>item.chapter==='039' && blocks.has(item.block)),
  fragmentCorrections:manifest.fragmentCorrections.filter(item=>
    item.chapter==='039' && item.block===263),
  formulaCorrections:[],
  referenceCorrections:[],
};
const native={sourcePdfSha256:manifest.nativeSourcePdfSha256,byKey:new Map([['039',chapter]])};
const reading={replacements:new Map(),superseded:new Set()};

test('the strict zero-purity edits restore headings and expose both chain comparisons',()=>{
  const active=bindActiveProseEdits(fixture,native,reading).get('039');
  assert.match(active.blocks[246],/>Strict zero-space purity<\/h3>/);
  assert.match(active.blocks[249],/>The strict ring in NAG-002944 is catenary<\/h3>/);
  assert.match(active.blocks[255],/>The prescribed maximal dimensions in the same proof<\/h3>/);
  assert.match(active.blocks[252],/NAG-001452<\/code> gives the bounded quotient map/);
  assert.match(active.blocks[253],/kernel of truncation in total degree/);
  assert.match(active.blocks[254],/combination of/);
  assert.match(active.blocks[254],/universally catenary/);
  assert.match(active.blocks[257],/lifts every chain in T ending at/);
  assert.match(active.blocks[257],/contracts every strict chain in S ending at/);
  assert.match(active.blocks[258],/lifts every base chain ending at its contraction/);
  assert.match(active.blocks[263],/if f were a nonunit/);
  assert.match(active.blocks[263],/lies in no maximal ideal/);
  assert.match(active.blocks[263],/appendix-c\/#label-6c656d3a61766f6964/);
  assert.match(active.blocks[263],/C\.1\.13 \(NAG-002943\)/);
  assert.doesNotMatch(active.blocks[263],/chapters\/appendix-f/);
  const changed=chapter.blocks.map((block,index)=>
    block===active.blocks[index] ? null : index).filter(Number.isInteger);
  assert.deepEqual(changed,[246,249,252,253,254,255,257,258,263]);
});

test('the strict dimension and principal purity proofs have explicit dependency bindings',()=>{
  const strictDimension=dependencyReview.proofs.find(item=>item.proof==='039:261');
  const principalPurity=dependencyReview.proofs.find(item=>item.proof==='039:263');
  assert.equal(strictDimension?.sha256,
    'f89c7ed3eba1a55de4fb9015f4310688609cfe4ec1b26ba1e50f84051dca49b8');
  assert.deepEqual(principalPurity?.inputs.map(input=>input.target),[
    'https://stacks.math.columbia.edu/tag/00KV',
    '/r/NAG-002944/',
    '/r/NAG-002943/',
  ]);
  assert.match(principalPurity.inputs[1].step,/dim\(A\/q\)=n-1/);
});

test('the exact strict zero-purity bindings reject stale source bytes',()=>{
  const altered=structuredClone(fixture);
  altered.items[0].sourceSha256='0'.repeat(64);
  assert.throws(()=>bindActiveProseEdits(altered,native,reading),
    /Unbound active Foundations prose block/);
});
