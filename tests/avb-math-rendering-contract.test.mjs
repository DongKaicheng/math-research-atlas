import test from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import {renderAvbMathElement} from '../lib/avb-math.mjs';
import {compactAvbMath} from '../scripts/deliver-avb-edition.mjs';

function nodeFor(source,{numbered=null,display=true,rendered=false}={}){
 const attributes=new Map(numbered===null?[]:[['data-numbered-tex',numbered]]),classes=new Set();
 return {textContent:source,dataset:{display:String(display)},querySelector:()=>rendered?{}:null,
   getAttribute:key=>attributes.get(key)??null,setAttribute:(key,value)=>attributes.set(key,value),
   classList:{add:(...items)=>items.forEach(i=>classes.add(i)),remove:(...items)=>items.forEach(i=>classes.delete(i))},attributes,classes};
}
const adapter=records=>({render(tex,node,options){records.push({tex,options});node.html=katex.renderToString(tex,options);}});
const equation=String.raw`\|\cdot\|_{\lambda^h}=\|\cdot\|_{\det H}\exp\!\left(\frac12(\mathcal T_f^h(E,H))^{(0,0)}\right).`;
test('R9 chapter equation 11.1 retains its numbered source in a cloned statement',()=>{
 const numbered=equation+String.raw`\tag{11.1}`,node=nodeFor(equation,{numbered}),records=[];
 assert.equal(renderAvbMathElement(node,adapter(records),{scope:'r9'}).state,'rendered');
 assert.equal(records[0].tex,numbered);assert.match(node.html,/class="tag"/);assert.match(node.html,/11\.1/);
 assert.equal(node.attributes.get('data-avb-math-state'),'rendered');
});
test('Existing HTML or native MathML is not rendered a second time',()=>{
 const node=nodeFor('visual text and source annotation',{rendered:true});
 assert.equal(renderAvbMathElement(node,{render(){assert.fail('double rendering');}},{scope:'r9'}).state,'retained');
});
test('Frozen book scopes preserve source and keep macros isolated',()=>{
 const records=[],a=adapter(records);for(const scope of ['r9','local']){
  const source=String.raw`x\Subsetneq Y`;const node=nodeFor(source);
  const spy={render(tex,node,options){records.push({tex,options});}};
  assert.equal(renderAvbMathElement(node,spy,{scope}).state,'rendered');assert.equal(records.at(-1).tex,source);
 }
 assert.ok(records[0].options.macros['\\CH']);assert.equal(records[1].options.macros['\\CH'],undefined);
 assert.ok(records[1].options.macros['\\longhookrightarrow']);
 const two=[];renderAvbMathElement(nodeFor('x'),adapter(two),{scope:'r9'});renderAvbMathElement(nodeFor('y'),adapter(two),{scope:'r9'});
 assert.notEqual(two[0].options.macros,two[1].options.macros);
});
test('Unsupported mathematics remains explicit failure, not a successful silent fallback',()=>{
 const source=String.raw`\avbUndefinedMacro{x}`,node=nodeFor(source);
 const result=renderAvbMathElement(node,adapter([]),{scope:'r9'});assert.equal(result.state,'error');
 assert.ok(node.classes.has('math-error'));assert.equal(node.textContent,source);
});
test('Transport retains already-typeset foreground and its accessible display wrapper',()=>{
 const html=katex.renderToString(equation,{displayMode:true,throwOnError:true})
  .replace('class="katex-display"','class="katex-display" tabindex="0" role="region" aria-label="Mathematical formula" data-avb-static-math="true"');
 assert.equal(compactAvbMath(html),html);
});
