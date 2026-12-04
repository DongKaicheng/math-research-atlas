import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import katex from 'katex';
import {avbMathMacros, normalizeAvbMath} from '../lib/avb-math.mjs';

test('unsuccessful browser rendering restores the original TeX after KaTeX clears its host', async () => {
  const reader=await readFile(new URL('../assets/adelic-riemann-roch.js',import.meta.url),'utf8');
  const source=String.raw`A\Subsetneq B+\UnknownReadingCommand`;
  assert.notEqual(normalizeAvbMath(source),source);
  const writes=[];
  const node={
    dataset:{display:'false'}, classList:new Set(), querySelector:()=>null,
    get textContent(){return writes.at(-1)??source;},
    set textContent(value){writes.push(value);},
  };
  const document={
    body:{classList:{contains:()=>false}},
    querySelectorAll:()=>[node], getElementById:()=>null,
  };
  // The deployment copies lib/avb-math.mjs alongside this browser entry.
  const script=reader.replace(/^import .* from '\.\/avb-math\.mjs';\n/,'');
  runInNewContext(script,{document,window:{katex},avbMathMacros,normalizeAvbMath,location:{hash:''},addEventListener(){}});
  assert.deepEqual(writes,['',source]);
  assert.ok(node.classList.has('avb-retained-tex'));
  assert.match(node.title,/TeX download/);
});
