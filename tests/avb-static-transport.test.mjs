import test from 'node:test';
import assert from 'node:assert/strict';
import {compactAvbStaticHTML} from '../scripts/deliver-avb-edition.mjs';

const P='/projects/adelic-riemann-roch';
const decode=s=>s.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
const anchorURLs=html=>[...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(m=>decode(m[1]));

test('Static AVB href compaction preserves complete destinations even when the reader arrives with a query',()=>{
 for(const base of ['', '/math-research-atlas']){
  const host=base?'https://dongkaicheng.github.io':'https://openmath-atlas.org';
  const route=base+P+'/map/common-category/',page=host+route;
  const html='<link rel="canonical" href="'+page+'"><script src="'+base+'/assets/avb-logic.mjs?ui=1"></script>'+
   '<a href="'+route+'#proof-route">Same-page argument</a>'+
   '<a href="'+route+'?edition=v1.0.0&amp;reading=full#proof-route">Specified query</a>'+
   '<a href="'+base+P+'/editions/v1.0.0/download/?file=sources%2Fchapter.tex&amp;part=1#source">Exact source</a>'+
   '<svg><a href="'+base+P+'/theorems/complete-output/#hypotheses">Joint premises</a></svg>'+
   '<a href="'+page+'file:name">Colon-bearing filename</a>'+
   '<a href="'+route+'?">Explicit empty query</a>'+
   '<a href="'+route+'#">Explicit empty fragment</a>'+
   '<a href="https://example.org'+P+'/map/">External source</a>'+
   '<a href="#already-local">Existing local fragment</a>'+
   '<a href="../coefficients/">Existing relative link</a>';
  const compact=compactAvbStaticHTML(html,page),before=anchorURLs(html),after=anchorURLs(compact);
  assert.equal(after.length,before.length);
  assert.ok(Buffer.byteLength(compact)<Buffer.byteLength(html));
  assert.ok(compact.includes('<link rel="canonical" href="'+page+'">'));
  assert.ok(compact.includes('<script src="'+base+'/assets/avb-logic.mjs?ui=1"></script>'));
  assert.ok(compact.includes('href="./#proof-route"'));
  assert.ok(compact.includes('href="./file:name"'));
  assert.ok(compact.includes('href="https://example.org'+P+'/map/"'));
  assert.ok(compact.includes('href="#already-local"'));
  assert.ok(compact.includes('href="../coefficients/"'));
  for(const current of [page,page+'?from=search#old'])for(let i=0;i<before.length;i++)assert.equal(new URL(after[i],current).href,new URL(before[i],current).href,before[i]);
 }
});

test('Static link compaction leaves comments, code and ambiguous HTML entities intact',()=>{
 const page='https://openmath-atlas.org'+P+'/map/coefficients/';
 const script='<script>const example=\'<a href="'+P+'/results/">example</a>\';</script>';
 const comment='<!-- <a href="'+P+'/results/">old example</a> -->';
 const style='<style>p:before{content:\'<a href="'+P+'/results/">\'}</style>';
 const unknown='<a href="'+P+'/map/?name=&copy;">Entity</a>';
 const unescaped='<a href="'+P+'/map/?a=1&copy=2">Unescaped query</a>';
 const html=script+comment+style+unknown+unescaped;
 assert.equal(compactAvbStaticHTML(html,page),html);
 assert.throws(()=>compactAvbStaticHTML('<base href="https://example.org/">',page),/document base/);
});
