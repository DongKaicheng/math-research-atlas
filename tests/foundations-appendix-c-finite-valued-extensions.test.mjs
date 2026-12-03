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
const blocks=new Set([219,223]);
const fixture={
  schema:manifest.schema,
  nativeSourcePdfSha256:manifest.nativeSourcePdfSha256,
  items:manifest.items.filter(item=>item.chapter==='039' && blocks.has(item.block)),
  fragmentCorrections:[],
  formulaCorrections:[],
  referenceCorrections:[],
};
const native={sourcePdfSha256:manifest.nativeSourcePdfSha256,byKey:new Map([['039',chapter]])};
const reading={replacements:new Map(),superseded:new Set()};

test('the finite valued extension edits preserve the complete proof and clarify its exact arguments',()=>{
  const active=bindActiveProseEdits(fixture,native,reading).get('039');
  assert.match(active.blocks[219],/>Finite extensions of complete discretely valued fields<\/h3>/);
  assert.match(active.blocks[223],/the term of smallest value is unique and cannot cancel/);
  assert.match(active.blocks[223],/quotient by the original value group has order/);
  assert.match(active.blocks[223],/For every nonzero ideal of/);
  assert.match(active.blocks[223],/its set of values is a nonempty subset[\s\S]*hence has a least element/);
  assert.match(active.blocks[223],/comparison of dimensions gives/);
  assert.match(active.blocks[223],/No separability is used/);
  const changed=chapter.blocks.map((block,index)=>block===active.blocks[index] ? null : index).filter(Number.isInteger);
  assert.deepEqual(changed,[219,223]);
});

test('the exact finite valued extension bindings reject source drift',()=>{
  const altered=structuredClone(fixture);
  altered.items[1].sourceSha256='0'.repeat(64);
  assert.throws(()=>bindActiveProseEdits(altered,native,reading),/Unbound active Foundations prose block/);
});
