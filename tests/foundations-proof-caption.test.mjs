import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {editFoundationsReadingHtml,foundationsRemarkNumbers} from '../scripts/foundations-reading-editor.mjs';

const native=JSON.parse(gunzipSync(await readFile(new URL('../content/foundations/native/015.json.gz',import.meta.url))));
const index=JSON.parse(gunzipSync(await readFile(new URL('../content/foundations/native/index.json.gz',import.meta.url))));
const numbers=foundationsRemarkNumbers(index.destinations);
const bookmark='<span id="proof-paragraph-1"></span>';
const mark=source=>source.replace('<p>','<p>'+bookmark);
const hash=source=>createHash('sha256').update(source).digest('hex');

test('actual Chapter7 inline sign remark keeps its proof bookmark and restores the source-bound printed number',()=>{
  const source=native.blocks[12];
  assert.equal(hash(source),'915c71938769337e5fb096448a0472fefa67ef2d349c0fabfd554c7ca23efb7d');
  const anchor='label-72656d3a666e642d7369676e2d6572726f72';
  assert.equal(index.destinations['remark.7.1.5'],native.route+'#'+anchor);
  const input=mark(source),actual=editFoundationsReadingHtml(input,numbers);
  assert.equal(actual,input.replace('<em>Remark 1.1</em>','<em>Remark 7.1.5</em>'));
  assert.equal(actual.split(bookmark).length,2);
});

test('actual Chapter7 inline naturality remark retains every mathematical byte and source anchor',()=>{
  const source=native.blocks[82],anchor='label-6e65773a72616469616c5f6e61747572616c697479';
  assert.equal(index.destinations['remark.7.8.3'],native.route+'#'+anchor);
  const input=mark(source),actual=editFoundationsReadingHtml(input,numbers);
  assert.equal(actual,input.replace('<em>Remark 1.5</em>','<em>Remark 7.8.3</em>'));
  assert.ok(actual.includes('id="'+anchor+'"'));
});

test('proof bookmarks do not prevent the existing duplicated caption period cleanup',()=>{
  for (const block of [37,55,75,79]) {
    const input=mark(native.blocks[block]);
    assert.equal((input.match(/<\/strong>\./g)??[]).length,1);
    const actual=editFoundationsReadingHtml(input,numbers);
    assert.equal(actual,input.replace('</strong>.','</strong>'));
    assert.ok(actual.includes(bookmark));
  }
});

test('existing caption behavior without proof bookmarks remains unchanged',()=>{
  assert.equal(editFoundationsReadingHtml(native.blocks[12],numbers),native.blocks[12].replace('<em>Remark 1.1</em>','<em>Remark 7.1.5</em>'));
  assert.equal(editFoundationsReadingHtml(native.blocks[37],numbers),native.blocks[37].replace('</strong>.','</strong>'));
});

test('arbitrary or populated lookalike bookmarks do not widen the caption transform',()=>{
  for (const prefix of ['<span id="other"></span>','<span id="proof-paragraph-0"></span>',
      '<span id="proof-paragraph-1">visible</span>','<span id="proof-paragraph-1" class="x"></span>',
      '<span id="proof-paragraph-1"></span><span id="proof-paragraph-2"></span>']) {
    for (const block of [12,37]) {
      const input=native.blocks[block].replace('<p>','<p>'+prefix);
      assert.equal(editFoundationsReadingHtml(input,numbers),input);
    }
  }
});

test('a differently bound remark anchor cannot introduce an unrelated printed number',()=>{
  const input=mark(native.blocks[12]);
  const unrelated=new Map([['label-unrelated','99.1.1']]);
  assert.equal(editFoundationsReadingHtml(input,unrelated),input.replace('<em>Remark 1.1</em>','<em>Remark</em>'));
});
