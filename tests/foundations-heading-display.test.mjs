import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {bindActiveProseEdits, activeProseSectionTitles} from '../scripts/foundations-prose-edits.mjs';

const digest=value=>createHash('sha256').update(value).digest('hex');
const nativeSource=await readFile(new URL('../scripts/build-foundations-native.mjs',import.meta.url),'utf8');
const actualSectionFunction=nativeSource.match(/function chapterSections\(chapter, reading\) \{[\s\S]*?\n\}/)?.[0];
assert(actualSectionFunction);
const sectionContext={additionalChapterSection:()=>null};
vm.runInNewContext(actualSectionFunction,sectionContext);
const chapterSections=sectionContext.chapterSections;

function fixture(title='A & B',number='5.1') {
  const section={index:0,level:2,id:'permanent-heading',title,number};
  const source={key:'012',route:'/projects/foundations/chapters/5/',sections:[section],
    blocks:['<h2 id="permanent-heading">5.1 A &amp; B</h2>','<p>Unchanged source.</p>']};
  return {source,native:{sourcePdfSha256:'frozen',byKey:new Map([['012',source]])}};
}

test('exact reviewed5.24 heading projects to all shared section lists without changing native identity',async()=>{
  const repo=new URL('../',import.meta.url);
  const source=JSON.parse(gunzipSync(await readFile(new URL('content/foundations/native/012.json.gz',repo))));
  const index=JSON.parse(gunzipSync(await readFile(new URL('content/foundations/native/index.json.gz',repo))));
  const full=JSON.parse(await readFile(new URL('content/foundations/active-prose-edits.json',repo),'utf8'));
  const manifest={schema:full.schema,nativeSourcePdfSha256:full.nativeSourcePdfSha256,
    items:full.items.filter(item=>item.chapter==='012'&&item.block===321)};
  assert.equal(manifest.items.length,1);
  const before=JSON.stringify(source),native={sourcePdfSha256:index.sourcePdfSha256,byKey:new Map([['012',source]])};
  const display=bindActiveProseEdits(manifest,native,{replacements:new Map(),superseded:new Set()});
  const titles=activeProseSectionTitles(native,display);
  assert.deepEqual([...titles],[['012:321','The faces of an étale semistable chart']]);
  const original=source.sections.find(section=>section.index===321);
  const reading={sectionDisplayTitles:titles,headingNumbers:new Map([[source.route+'#'+original.id,'5.24']])};
  for(const chapter of [source,display.get('012'),{key:source.key,route:source.route,sections:source.sections}]) {
    const actual=chapterSections(chapter,reading).find(section=>section.index===321);
    assert.equal(actual.title,'The faces of an étale semistable chart');
    assert.equal(actual.id,original.id);assert.equal(actual.index,original.index);assert.equal(actual.number,'5.24');
  }
  assert.equal(JSON.stringify(source),before);
});

test('numbered and escaped plain headings retain the original number and source',()=>{
  const {source,native}=fixture();const before=JSON.stringify(source);
  const manifest={schema:'foundations-active-prose-edits/v1',nativeSourcePdfSha256:'frozen',items:[{
    chapter:'012',block:0,sourceSha256:digest(source.blocks[0]),changes:[{before:'A &amp; B',after:'A and B'}]}]};
  const display=bindActiveProseEdits(manifest,native,{replacements:new Map(),superseded:new Set()});
  const titles=activeProseSectionTitles(native,display);
  assert.equal(titles.get('012:0'),'A and B');
  const result=chapterSections(source,{sectionDisplayTitles:titles,headingNumbers:new Map()})[0];
  assert.equal(result.number,'5.1');assert.equal(result.title,'A and B');assert.equal(result.id,'permanent-heading');
  assert.equal(JSON.stringify(source),before);
});

test('unchanged section display and all native metadata remain identical',()=>{
  const {source,native}=fixture();const copy={...source,blocks:[source.blocks[0],'<p>Edited ordinary prose.</p>']};
  const titles=activeProseSectionTitles(native,new Map([['012',copy]]));
  assert.equal(titles.size,0);
  const result=chapterSections(source,{sectionDisplayTitles:titles,headingNumbers:new Map()});
  assert.equal(result[0],source.sections[0]);
});

test('mismatched metadata and mathematical headings cannot produce a misleading plain label',()=>{
  const {source,native}=fixture('Unrelated metadata');const copy={...source,blocks:['<h2 id="permanent-heading">5.1 Edited title</h2>',source.blocks[1]]};
  assert.throws(()=>activeProseSectionTitles(native,new Map([['012',copy]])),/Unbound active section title/);
  const f=fixture();const mathCopy={...f.source,blocks:['<h2 id="permanent-heading">5.1 <math><mi>x</mi></math></h2>',f.source.blocks[1]]};
  assert.throws(()=>activeProseSectionTitles(f.native,new Map([['012',mathCopy]])),/Unsupported active section heading/);
});
