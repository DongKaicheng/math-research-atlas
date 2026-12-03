import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {bindActiveProseEdits} from '../scripts/foundations-prose-edits.mjs';

const root=new URL('..',import.meta.url);
const chapter=JSON.parse(gunzipSync(readFileSync(new URL('content/foundations/native/039.json.gz',root))));
const manifest=JSON.parse(readFileSync(new URL('content/foundations/active-prose-edits.json',root)));
const blocks=new Set([226,231,234]);
const fixture={schema:manifest.schema,nativeSourcePdfSha256:manifest.nativeSourcePdfSha256,
  items:manifest.items.filter(item=>item.chapter==='039' && blocks.has(item.block)),
  fragmentCorrections:[],formulaCorrections:[],referenceCorrections:[]};
const native={sourcePdfSha256:manifest.nativeSourcePdfSha256,byKey:new Map([['039',chapter]])};
const reading={replacements:new Map(),superseded:new Set()};

test('the normalization coefficient edits preserve both proofs and expose the length arguments',()=>{
  const active=bindActiveProseEdits(fixture,native,reading).get('039');
  assert.match(active.blocks[226],/>Ordinary height-one rings and normalization coefficients<\/h3>/);
  assert.match(active.blocks[231],/first arrow is injective and its cokernel is the last term/);
  assert.match(active.blocks[234],/finite over the Noetherian local ring/);
  assert.match(active.blocks[234],/zero-dimensional Noetherian local and hence Artinian/);
  assert.match(active.blocks[234],/multiplicity of each residue field is the length after localization/);
  assert.match(active.blocks[234],/both sides of the corresponding equality are zero/);
  assert.match(active.blocks[229],/https:\/\/stacks\.math\.columbia\.edu\/tag\/00PD/);
  assert.match(active.blocks[230],/https:\/\/stacks\.math\.columbia\.edu\/tag\/00PD/);
  assert.match(active.blocks[234],/https:\/\/stacks\.math\.columbia\.edu\/tag\/00PD/);
  const changed=chapter.blocks.map((block,index)=>block===active.blocks[index] ? null : index).filter(Number.isInteger);
  assert.deepEqual(changed,[226,231,234]);
});

test('the exact normalization coefficient bindings reject stale source bytes',()=>{
  const altered=structuredClone(fixture); altered.items[2].sourceSha256='0'.repeat(64);
  assert.throws(()=>bindActiveProseEdits(altered,native,reading),/Unbound active Foundations prose block/);
});
