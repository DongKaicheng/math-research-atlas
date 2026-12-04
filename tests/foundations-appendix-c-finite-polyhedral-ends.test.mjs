import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {bindActiveProseEdits} from '../scripts/foundations-prose-edits.mjs';

const root=new URL('..',import.meta.url);
const chapter=JSON.parse(gunzipSync(readFileSync(new URL('content/foundations/native/039.json.gz',root))));
const prose=JSON.parse(readFileSync(new URL('content/foundations/active-prose-edits.json',root)));
const registrations=JSON.parse(readFileSync(new URL('content/foundations/body-tag-registrations.json',root)));
const dependencies=JSON.parse(readFileSync(new URL('content/foundations/dependency-review.json',root)));
const fixture={schema:prose.schema,nativeSourcePdfSha256:prose.nativeSourcePdfSha256,
  items:prose.items.filter(x=>x.chapter==='039'&&x.block===265),formulaCorrections:[],referenceCorrections:[],fragmentCorrections:[]};
const native={sourcePdfSha256:prose.nativeSourcePdfSha256,byKey:new Map([['039',chapter]])};
const reading={replacements:new Map(),superseded:new Set()};

test('finite polyhedral ends heading and mathematical claims remain bound',()=>{
  const active=bindActiveProseEdits(fixture,native,reading).get('039');
  assert.match(active.blocks[265],/>Finite polyhedral ends<\/h3>/);
  assert.match(active.blocks[270],/NAG-002561/);
  assert.match(active.blocks[270],/N_\{Q_\\sigma\}\\oplus\\mathbb Ze_t/);
  assert.match(active.blocks[272],/NAG-002562/);
  assert.match(active.blocks[273],/projection has rank/);
  assert.equal(active.blocks[276],chapter.blocks[276]);
});

test('the previously unregistered finite graph datum receives the next collision-free branch identity',()=>{
  const record=registrations.items.find(x=>x.id==='NAG-902008');
  assert.deepEqual(record?.statement,[269,269]);
  assert.equal(record?.kind,'definition');
  assert.equal(record?.reader?.destination,'definition.C.1.22');
  assert.equal(registrations.items.filter(x=>x.id==='NAG-902008').length,1);
});

test('top-degree excision binds its eventual-cylinder input',()=>{
  const proof=dependencies.proofs.find(x=>x.proof==='039:273');
  assert.deepEqual(proof?.inputs?.map(input=>input.target),[
    '/r/NAG-002561/',
    '/r/NAG-002389/',
  ]);
  assert.match(proof?.inputs?.[0]?.step,/projection rank n-1/);
  assert.match(proof?.inputs?.[1]?.step,/scalar cell integrals/);
});
