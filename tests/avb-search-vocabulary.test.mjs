import test from 'node:test';
import assert from 'node:assert/strict';
import {compactSearchText} from '../lib/avb-search-vocabulary.mjs';

test('Joint reader matches the same query terms after removing redundant search words',()=>{
  const row={
    source:'Adelic theory',edition:'R9',identity:'Edition label',
    label:'r9:green:form',title:'A Green form',
    text:'form forms Green green GREEN current semicurrent I I İ ı Σ ΟΣ ΟΣΑ ά Ä x₁ ≤0 0 +1',
  };
  const metadata=[row.label,row.title,row.source,row.edition,row.identity].join(' ');
  const compact=compactSearchText(row);
  assert.ok(compact.length<row.text.length);
  for(const locale of ['en','tr','lt','el']){
    const original=(metadata+' '+row.text).toLocaleLowerCase(locale);
    const indexed=(metadata+' '+compact).toLocaleLowerCase(locale);
    // The UI splits the query at whitespace and tests each term independently.
    // Containment of all original and all retained words proves both directions
    // for every substring and every conjunction of terms.
    for(const word of original.split(/\s+/u))assert.ok(indexed.includes(word),word);
    for(const word of indexed.split(/\s+/u))assert.ok(original.includes(word),word);
  }
});
