import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import test from 'node:test';
import katex from 'katex';
import {bindActiveReadingLocators} from '../scripts/foundations-reading-locations.mjs';
import {restoreEquationCaptions,typesetReadingMath,concealSourceEquationAutoNumbers} from '../scripts/build-foundations-native.mjs';

const load=async name=>JSON.parse(await readFile(new URL(name,import.meta.url)));
const source=JSON.parse(gunzipSync(await readFile(new URL('../content/foundations/native/015.json.gz',import.meta.url))));
const index=JSON.parse(gunzipSync(await readFile(new URL('../content/foundations/native/index.json.gz',import.meta.url))));
const original=await load('../content/foundations/active-reading-locators-1174.json');
const update=await load('../content/foundations/releases/sealed-1174/data.json');
const manifest={...original,sections:[],subsections:[],equations:original.equations.filter(row=>row.chapter==='015'),namedEquations:[],pageEquations:[]};
const native={sourcePdfSha256:index.sourcePdfSha256,byKey:new Map([['015',source]])};
const bind=bindings=>bindActiveReadingLocators(native,update.reader,bindings,{...index.destinations});
const captions=bind(manifest).equationCaptions.get(source.route);
const reader='/projects/foundations/editions/sealed-1174/reader-en.pdf';
const render=(raw,cache=new Map())=>typesetReadingMath('<html><head></head><body>'+raw+'</body></html>',cache,'/r/NAG-900040/');
const annotations=raw=>Array.from(raw.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g),m=>m[1]);
const htmlCounter=/<span class="eqn-num"><\/span>/g;
const mathmlCounter=/<mtd class ?="mml-eqn-num"><\/mtd>/g;
const digest=raw=>createHash('sha256').update(raw).digest('hex');

test('all six actual Chapter7 captions conceal only generated HTML and MathML counter carriers',()=>{
  for (const row of manifest.equations) {
    const raw=source.blocks[row.block];assert.equal(digest(raw),row.sourceSha256);
    const unbound=render(raw),marked=restoreEquationCaptions(raw,captions,reader),actual=render(marked);
    assert.equal(marked.includes('data-source-equation-caption'),true);
    assert.match(actual,new RegExp('#nameddest='+row.name.replaceAll('.','\\.')+'">\\('+row.name.slice(9).replaceAll('.','\\.')+'\\)</a>'));
    assert.deepEqual(annotations(actual),annotations(unbound));
    assert.equal((actual.match(htmlCounter)??[]).length,0);
    assert.equal((actual.match(mathmlCounter)??[]).length,0);
    const html=(unbound.match(htmlCounter)??[]).length,mml=(unbound.match(mathmlCounter)??[]).length;
    assert.equal((actual.match(/<span class="eqn-num" aria-hidden="true" style="visibility:hidden"><\/span>/g)??[]).length,html);
    assert.equal((actual.match(/<mtd class ?="mml-eqn-num" aria-hidden="true" style="visibility:hidden"><\/mtd>/g)??[]).length,mml);
    assert.ok(actual.includes('id="'+row.anchor+'"'));
    assert.ok(!actual.includes('display:none'));
  }
});

test('unbound equations retain their original counters and exact rendered bytes',()=>{
  const raw=source.blocks[25];
  assert.equal(restoreEquationCaptions(raw,new Map(),reader),raw);
  const actual=render(raw);assert.ok((actual.match(htmlCounter)??[]).length>0);assert.ok((actual.match(mathmlCounter)??[]).length>0);
  assert.ok(!actual.includes('aria-hidden="true" style="visibility:hidden"'));
});

test('same formula cache does not leak the bound-caption treatment to an unbound occurrence',()=>{
  const raw=source.blocks[25],cache=new Map();
  const bound=render(restoreEquationCaptions(raw,captions,reader),cache);
  const unbound=render(raw,cache);
  assert.ok(bound.includes('data-source-equation-caption'));
  assert.ok((unbound.match(htmlCounter)??[]).length>0);assert.ok((unbound.match(mathmlCounter)??[]).length>0);
  assert.deepEqual(annotations(bound),annotations(unbound));
});

test('stale source and wrong destination bindings reject before a caption marker is made',()=>{
  const stale=structuredClone(manifest);stale.equations[0].sourceSha256='0'.repeat(64);
  assert.throws(()=>bind(stale),/Invalid Foundations active locator/);
  const wrong=structuredClone(manifest);wrong.equations[0].anchor='label-unrelated';
  assert.throws(()=>bind(wrong),/Invalid Foundations active locator/);
});

test('explicit equation tag text and every annotation are retained',()=>{
  const tex='\\begin{equation}\\tag{S}x=1\\end{equation}';
  const original=katex.renderToString(tex,{output:'htmlAndMathml',displayMode:true});
  const actual=concealSourceEquationAutoNumbers(original);
  assert.deepEqual(annotations(actual),annotations(original));
  assert.equal(actual.replace(/ aria-hidden="true" style="visibility:hidden"/g,''),original);
  assert.equal((actual.match(/>S</g)??[]).length,(original.match(/>S</g)??[]).length);
  assert.ok(actual.includes('\\tag{S}'));
});

test('visible or differently attributed counter-like elements are not suppressed',()=>{
  for (const raw of ['<span class="eqn-num">explicit</span>','<mtd class="mml-eqn-num">explicit</mtd>',
      '<span class="eqn-num" data-source="explicit"></span>','<span class="other"></span>']) {
    assert.equal(concealSourceEquationAutoNumbers(raw),raw);
  }
});
