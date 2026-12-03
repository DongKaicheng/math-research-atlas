import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {bindActiveProseEdits,proseParts} from '../scripts/foundations-prose-edits.mjs';

const root=new URL('..',import.meta.url);
const source=JSON.parse(gunzipSync(readFileSync(new URL('content/foundations/native/015.json.gz',root))));
const alphabet=JSON.parse(gunzipSync(readFileSync(new URL('content/foundations/native/index.json.gz',root))));
const digest=text=>createHash('sha256').update(text).digest('hex');
const beforeHtml='<a href="/projects/foundations/chapters/7/#label-6465663a666e642d7375706572666f726d73">Definition 7.1.1</a>';
const corrected='<a href="/projects/foundations/chapters/7/#body-factor-exchange-involution">Definition 7.1.2</a>';

function fixture() {
  return {
    native:{sourcePdfSha256:alphabet.sourcePdfSha256,byKey:new Map([['015',structuredClone(source)]])},
    reading:{replacements:new Map(),superseded:new Set(),statementNumbers:new Map([['015:6',['Definition','7.1.2']]])},
    registry:{tags:new Map([['NAG-900940',{id:'NAG-900940',status:'definition'}]]),
      tagLocations:{'NAG-900940':{key:'015',index:6,statementEnd:7,kind:'definition',
        href:source.route+'#body-factor-exchange-involution',bodyRegistration:true}}},
    manifest:{schema:'foundations-active-prose-edits/v1',nativeSourcePdfSha256:alphabet.sourcePdfSha256,items:[],
      referenceCorrections:[{chapter:'015',block:13,sourceSha256:digest(source.blocks[13]),beforeHtml,
        target:{id:'NAG-900940',chapter:'015',block:6,sourceSha256:digest(source.blocks[6]),number:'7.1.2'},
        reason:'Proposition 7.1.6 refers to the factor-exchange involution defined in Definition 7.1.2 on seal 1174 page 1114.'}]},
  };
}
const apply=f=>bindActiveProseEdits(f.manifest,f.native,f.reading,f.registry);

test('the source-bound J reference changes exactly its href and printed definition label',()=>{
  const f=fixture(),beforeNative=structuredClone([...f.native.byKey]),beforeRegistry=structuredClone(f.registry);
  const result=apply(f),after=result.get('015').blocks[13];
  assert.equal(after,source.blocks[13].replace(beforeHtml,corrected));
  assert.deepEqual(proseParts(after).filter(part=>part.startsWith('<math')),
    proseParts(source.blocks[13]).filter(part=>part.startsWith('<math')));
  assert.deepEqual(after.match(/\bid="[^"]+"/g),source.blocks[13].match(/\bid="[^"]+"/g));
  for (let block=0;block<source.blocks.length;block++) {
    if (block!==13) assert.equal(result.get('015').blocks[block],source.blocks[block]);
  }
  assert.deepEqual([...f.native.byKey],beforeNative);
  assert.deepEqual(f.registry,beforeRegistry);
});

test('ordinary text edits can coexist without absorbing the reference or changing mathematics',()=>{
  const f=fixture();f.manifest.items.push({chapter:'015',block:13,sourceSha256:digest(source.blocks[13]),
    changes:[{before:'be the involution in ',after:'be the involution defined in '}]});
  const after=apply(f).get('015').blocks[13];
  assert.equal(after,source.blocks[13].replace('be the involution in ','be the involution defined in ').replace(beforeHtml,corrected));
});

test('a missing optional corrections list preserves compatibility without a registry',()=>{
  const f=fixture();delete f.manifest.referenceCorrections;
  assert.equal(bindActiveProseEdits(f.manifest,f.native,f.reading).get('015'),f.native.byKey.get('015'));
  f.manifest.referenceCorrections=[];
  assert.equal(bindActiveProseEdits(f.manifest,f.native,f.reading).get('015'),f.native.byKey.get('015'));
});

test('stale source/target, absent or wrong target, and unsupported printed labels fail closed',()=>{
  const mutations=[
    f=>f.manifest.referenceCorrections[0].sourceSha256='0'.repeat(64),
    f=>f.manifest.referenceCorrections[0].target.sourceSha256='0'.repeat(64),
    f=>f.manifest.referenceCorrections[0].target.id='NAG-900941',
    f=>f.registry.tags.delete('NAG-900940'),
    f=>f.registry.tagLocations['NAG-900940'].index=8,
    f=>f.registry.tagLocations['NAG-900940'].key='016',
    f=>f.registry.tagLocations['NAG-900940'].href='https://example.invalid/#arbitrary',
    f=>f.manifest.referenceCorrections[0].target.number='7.1.3',
    f=>f.reading.statementNumbers.delete('015:6'),
    f=>f.reading.statementNumbers.set('015:6',['Theorem','7.1.2']),
    f=>f.manifest.referenceCorrections[0].reason='',
    f=>f.manifest.referenceCorrections[0].target.href='https://example.invalid/',
    f=>f.registry=undefined,
  ];
  for (const mutate of mutations) {
    const f=fixture();mutate(f);assert.throws(()=>apply(f),/Unbound active Foundations reference/);
  }
});

test('a complete unique source anchor is required and mathematical markup is not replaceable',()=>{
  for (const mutate of [
    f=>f.manifest.referenceCorrections[0].beforeHtml=beforeHtml.replace('Definition 7.1.1','an absent label'),
    f=>f.manifest.referenceCorrections[0].beforeHtml='<a href="/projects/foundations/chapters/7/">',
    f=>f.manifest.referenceCorrections[0].beforeHtml='<math><mi>J</mi></math>',
    f=>{
      const original=f.native.byKey.get('015');original.blocks[13]+=beforeHtml;
      f.manifest.referenceCorrections[0].sourceSha256=digest(original.blocks[13]);
    },
    f=>{
      const original=f.native.byKey.get('015');original.blocks[13]='<math>'+beforeHtml+'</math>';
      f.manifest.referenceCorrections[0].sourceSha256=digest(original.blocks[13]);
    },
  ]) {
    const f=fixture();mutate(f);assert.throws(()=>apply(f),/Unbound active Foundations reference correction/);
  }
});

test('duplicate, replacement, superseded and overlapping prose corrections cannot override silently',()=>{
  for (const mutate of [
    f=>f.manifest.referenceCorrections.push(structuredClone(f.manifest.referenceCorrections[0])),
    f=>f.reading.replacements.set('015:13','active replacement'),
    f=>f.reading.superseded.add('015:13'),
    f=>f.reading.replacements.set('015:6','active target replacement'),
    f=>f.reading.superseded.add('015:6'),
    f=>f.manifest.items.push({chapter:'015',block:13,sourceSha256:digest(source.blocks[13]),
      changes:[{before:'Definition 7.1.1',after:'Definition 7.1.2'}]}),
    f=>f.manifest.items.push({chapter:'015',block:6,sourceSha256:digest(source.blocks[6]),
      changes:[{before:'Definition.',after:'Altered definition.'}]}),
  ]) {
    const f=fixture();mutate(f);assert.throws(()=>apply(f),/Unbound active Foundations|conflicts with another active edit/);
  }
});
