import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {bindActiveProseEdits,proseParts} from '../scripts/foundations-prose-edits.mjs';

const root=new URL('..',import.meta.url);
const read=key=>JSON.parse(gunzipSync(readFileSync(new URL('content/foundations/native/'+key+'.json.gz',root))));
const chapter=read('012'), conventions=read('005');
const manifest=JSON.parse(readFileSync(new URL('content/foundations/active-prose-edits.json',root)));
const fixture={schema:manifest.schema,nativeSourcePdfSha256:manifest.nativeSourcePdfSha256,
  items:manifest.items.filter(item=>item.chapter==='012' && item.block===4),
  formulaCorrections:manifest.formulaCorrections.filter(item=>item.chapter==='012' && item.block===4)};
const native={sourcePdfSha256:manifest.nativeSourcePdfSha256,byKey:new Map([['012',chapter],['005',conventions]])};
const reading={replacements:new Map(),superseded:new Set()};
const digest=text=>createHash('sha256').update(text).digest('hex');
const original=chapter.blocks[4];

test('the evidenced normalization correction changes only its active formula and explicit prose',()=>{
  const result=bindActiveProseEdits(fixture,native,reading);
  const after=result.get('012').blocks[4];
  assert.match(after,/In this section,/);
  assert.match(after,/dd\^c=/);
  assert.equal(chapter.blocks[4],original);
  assert.equal(digest(original),fixture.formulaCorrections[0].sourceSha256);
  assert.equal(result.get('005'),conventions);
  const beforeMath=proseParts(original).filter(part=>part.startsWith('<math'));
  const afterMath=proseParts(after).filter(part=>part.startsWith('<math'));
  assert.equal(beforeMath.length,afterMath.length);
  assert.equal(beforeMath.filter((value,index)=>value!==afterMath[index]).length,1);
});

test('formula corrections reject stale source, stale evidence and absent source formula',()=>{
  for (const mutate of [
    edit=>edit.sourceSha256='0'.repeat(64),
    edit=>edit.evidence[0].sourceSha256='0'.repeat(64),
    edit=>edit.evidence[0].texIncludes='a normalization not present',
    edit=>edit.beforeTex='a formula not present',
  ]) {
    const changed=structuredClone(fixture);
    mutate(changed.formulaCorrections[0]);
    assert.throws(()=>bindActiveProseEdits(changed,native,reading),/Unbound active|match one complete source formula/);
  }
});

test('formula corrections cannot silently override a replacement or repeat a correction',()=>{
  assert.throws(()=>bindActiveProseEdits(fixture,native,{replacements:new Map([['012:4','replacement']]),superseded:new Set()}),/Unbound active/);
  const twice=structuredClone(fixture);
  twice.formulaCorrections.push(structuredClone(twice.formulaCorrections[0]));
  assert.throws(()=>bindActiveProseEdits(twice,native,reading),/Unbound active Foundations formula correction/);
});
