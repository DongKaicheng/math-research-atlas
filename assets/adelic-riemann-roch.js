import {normalizeAvbMath,avbMathMacros} from './avb-math.mjs';
(() => {
  'use strict';
  if (window.katex) for (const node of document.querySelectorAll('.avb-math')) {
    const tex=normalizeAvbMath(node.textContent);
    try {window.katex.render(tex,node,{displayMode:node.dataset.display==='true',throwOnError:true,strict:'ignore',trust:false,maxExpand:1500,macros:avbMathMacros});}
    catch {node.classList.add('avb-retained-tex');node.title='Exact source notation; see the TeX download.';}
  }
  const input=document.getElementById('avb-filter');
  if(input){
    const rows=[...document.querySelectorAll('[data-search]')],count=document.getElementById('avb-filter-count');
    const update=()=>{
      const terms=input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;
      for(const row of rows){row.hidden=!terms.every(t=>row.dataset.search.includes(t));if(!row.hidden)n++;}
      count.textContent=n+' of '+rows.length+' mathematical objects';
    };
    input.value=new URLSearchParams(location.search).get('q')||'';input.addEventListener('input',update);update();
  }
  function revealHash(){
    if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=document.getElementById(id);if(!target)return;
    for(let n=target.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
    target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
  }
  addEventListener('hashchange',revealHash);if(location.hash)setTimeout(revealHash,0);
})();
