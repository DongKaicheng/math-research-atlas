import assert from 'node:assert/strict';
import test from 'node:test';
import katex from 'katex';
import {gzipSync} from 'node:zlib';
import {prepareMathPresentation,presentationResource,restoreMathPresentation} from '../scripts/foundations-math-delivery.mjs';

const tex=['x','x+1','x+2','\\mathbb{R}','\\frac{1}{n}','\\sqrt{x}','\\sqrt{x}','\\sum_{i=1}^n i'];
const math=tex.map((formula,index)=>katex.renderToString(formula,{displayMode:index===4}));
const html='<html><head></head><body><main id="statement">'+math.join('\n')+
  '<a href="#statement">Statement</a></main></body></html>';
const formulaTree=page=>[...page.matchAll(/<math\b[\s\S]*?<\/math>/g)].map(match=>match[0]);
for(const prefix of ['', '/math-research-atlas']) {
  test('Static math and executable-free round-trip for '+(prefix || 'the custom domain'),()=>{
    const output=prepareMathPresentation(html,route=>prefix+route);
    assert.equal(presentationResource(output.page),output.resource);
    assert.ok(output.page.includes('data-presentation="'+prefix+'/'+output.resource+'"'));
    assert.ok(output.page.includes('id="statement"'));
    assert.ok(output.page.includes('href="#statement"'));
    assert.deepEqual(formulaTree(output.page),formulaTree(html));
    assert.ok(output.page.includes('class="katex-html" aria-hidden="true"'));
    assert.ok(output.page.includes('class="katex-mathml" data-visual'));
    assert.equal(restoreMathPresentation(output.page,output.bytes),html);
    assert.throws(()=>restoreMathPresentation(output.page,gzipSync(Buffer.from('[]'))),/Incorrect mathematical presentation/);
  });
}
test('Short native pages remain byte-identical',()=>{
  const page='<html><head></head><body>'+math[0]+'</body></html>';
  assert.deepEqual(prepareMathPresentation(page,route=>route),{page});
  assert.equal(presentationResource(page),null);
});
