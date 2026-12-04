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
const blocks=new Set([211,212,213,215,217]);
const fixture={
  schema:manifest.schema,
  nativeSourcePdfSha256:manifest.nativeSourcePdfSha256,
  items:manifest.items.filter(item=>item.chapter==='039' && blocks.has(item.block)),
  fragmentCorrections:manifest.fragmentCorrections.filter(item=>item.chapter==='039' && blocks.has(item.block)),
  formulaCorrections:[],
  referenceCorrections:[],
};
const native={sourcePdfSha256:manifest.nativeSourcePdfSha256,byKey:new Map([['039',chapter]])};
const reading={replacements:new Map(),superseded:new Set()};

test('the Serre comparison edits retain the proof and repair its exact source markup',()=>{
  const active=bindActiveProseEdits(fixture,native,reading).get('039');
  assert.match(active.blocks[211],/>Local algebra used in Serre comparison<\/h5>/);
  assert.doesNotMatch(active.blocks[212],/<span>\*<\/span>/);
  assert.match(active.blocks[212],/in that kernel, with annihilator maximal among those of nonzero kernel elements/);
  assert.match(active.blocks[213],/finite filtration with prime cyclic factors/);
  assert.match(active.blocks[215],/zero-dimensional Noetherian local, hence Artinian/);
  assert.match(active.blocks[217],/corresponding local fibre ring/);
  assert.match(active.blocks[217],/<a href="https:\/\/stacks\.math\.columbia\.edu\/tag\/00NP">Stacks 00NP<\/a>/);
  assert.match(active.blocks[217],/<a href="https:\/\/stacks\.math\.columbia\.edu\/tag\/00HS">Stacks 00HS<\/a>/);
  const changed=chapter.blocks.map((block,index)=>block===active.blocks[index] ? null : index).filter(Number.isInteger);
  assert.deepEqual(changed,[211,212,213,215,217]);
});

test('the exact Appendix C fragments reject altered or duplicate bindings',()=>{
  const altered=structuredClone(fixture);
  altered.fragmentCorrections[0].afterHtmlSha256='0'.repeat(64);
  assert.throws(()=>bindActiveProseEdits(altered,native,reading),/Unbound exact Foundations administrative prose fragment/);

  const duplicate=structuredClone(fixture);
  duplicate.fragmentCorrections.push(structuredClone(duplicate.fragmentCorrections[0]));
  assert.throws(()=>bindActiveProseEdits(duplicate,native,reading),/Unbound exact Foundations administrative prose fragment/);
});
