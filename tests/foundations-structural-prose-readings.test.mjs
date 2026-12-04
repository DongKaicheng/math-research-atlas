import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {bindActiveProseEdits} from '../scripts/foundations-prose-edits.mjs';

const foundations=new URL('../content/foundations/',import.meta.url);
const readNative=key=>JSON.parse(gunzipSync(readFileSync(new URL('native/'+key+'.json.gz',foundations))));
const {schema,nativeSourcePdfSha256,structuralReadings}=JSON.parse(readFileSync(
  new URL('active-prose-edits.json',foundations)));
const manifest={schema,nativeSourcePdfSha256,items:[],structuralReadings};
const native={sourcePdfSha256:readNative('index').sourcePdfSha256,
  byKey:new Map([['028',readNative('028')],['030',readNative('030')]])};
const reading={replacements:new Map(),superseded:new Set()};

test('all registered structural prose readings bind to their frozen source tables',()=>{
  assert.deepEqual(structuralReadings.map(({chapter,block})=>chapter+':'+block),
    ['028:5','028:21','028:26','028:36','030:308']);
  const actual=bindActiveProseEdits(manifest,native,reading);
  for (const {chapter,block,originalHtml,revisedHtml} of structuralReadings) {
    assert.equal(native.byKey.get(chapter).blocks[block],originalHtml);
    assert.equal(actual.get(chapter).blocks[block],revisedHtml);
  }
});

test('registered structural prose readings reject missing and stale native source tables',()=>{
  for (const [chapter,block,error] of [
    ['028',5,/Unbound Chapter18 structural prose reading 028:5/],
    ['030',308,/Unbound Chapter19 structural prose reading 030:308/],
  ]) {
    const missing={...native,byKey:new Map(native.byKey)};
    missing.byKey.delete(chapter);
    assert.throws(()=>bindActiveProseEdits(manifest,missing,reading),error);

    const stale={...native,byKey:new Map(native.byKey)};
    const source=stale.byKey.get(chapter);
    const blocks=[...source.blocks];
    blocks[block]=blocks[block].replace('<table>','<table> ');
    stale.byKey.set(chapter,{...source,blocks});
    assert.throws(()=>bindActiveProseEdits(manifest,stale,reading),error);
  }
});
