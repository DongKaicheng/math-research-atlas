import {normalizeAvbMath,avbMathMacros} from './avb-math.mjs';
(() => {
  'use strict';
  const formulaReading=document.body.classList.contains('avb-formula-reading');

  // A merged index keeps its old source fragments as a fallback. Only a known
  // fragment moves to the integrated reader; an unknown one remains revealable.
  function followMergedRoute(){
    const marker=document.querySelector('.avb-article[data-avb-merged-route], .avb-article [data-avb-merged-route]');
    if(!marker)return false;
    try{
      // href has already been projected to the deployment base by the reader.
      let target=new URL(marker.getAttribute('href')||marker.dataset.avbMergedRoute,location.href);
      if(location.hash){
        const id=decodeURIComponent(location.hash.slice(1));
        const aliases=JSON.parse(marker.dataset.avbMergedHashes||'{}');
        if(!Object.prototype.hasOwnProperty.call(aliases,id)||typeof aliases[id]!=='string')return false;
        const destination=aliases[id];
        if(destination.startsWith('#')||/^[\w-]+$/.test(destination))target.hash=destination;
        else target=new URL(destination,target);
      }
      if(target.origin!==location.origin||target.pathname===location.pathname)return false;
      target.search=location.search;
      location.replace(target.href);
      return true;
    }catch{return false;}
  }
  if(formulaReading&&followMergedRoute())return;

  const renderedMath=new WeakSet();
  function renderMath(root=document){
    if(!window.katex)return;
    const nodes=[...(root.matches?.('.avb-math')?[root]:[]),...root.querySelectorAll('.avb-math')];
    for(const node of nodes){
      if(renderedMath.has(node)||node.querySelector('math'))continue;
      renderedMath.add(node);
      const sourceTex=node.textContent;
      const tex=normalizeAvbMath(sourceTex);
      try {window.katex.render(tex,node,{displayMode:node.dataset.display==='true',throwOnError:true,strict:'ignore',trust:false,maxExpand:1500,macros:{...avbMathMacros}});}
      catch {
        node.textContent=sourceTex;
        node.classList.add('avb-retained-tex');
        node.title='Exact source notation; see the TeX download.';
      }
    }
  }
  renderMath();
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
  let revealSequence=0;
  function revealHash(){
    if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=document.getElementById(id);if(!target)return;
    for(let n=formulaReading?target:target.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
    const reveal=()=>{target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});};
    if(!formulaReading){reveal();return;}
    const sequence=++revealSequence;
    renderMath(target);
    // Opening a disclosure can request KaTeX fonts which were not used while
    // it was hidden. Resolve the fragment after that layout has settled.
    requestAnimationFrame(async()=>{
      target.getBoundingClientRect();
      if(document.fonts)await document.fonts.ready;
      if(sequence===revealSequence&&target.isConnected)reveal();
    });
  }
  addEventListener('hashchange',revealHash);if(location.hash)setTimeout(revealHash,0);

  if(!formulaReading)return;
  const article=document.querySelector('.avb-article');
  if(!article)return;
  const scrollAttributes=new WeakMap();
  function refreshFormulaScrolling(){
    for(const node of article.querySelectorAll('.avb-math.display')){
      const overflow=node.clientWidth>0&&node.scrollWidth>node.clientWidth+2;
      node.toggleAttribute('data-avb-scrollable',overflow);
      if(overflow&&!scrollAttributes.has(node)){
        const added=[];
        for(const [name,value] of [['tabindex','0'],['role','region'],['aria-label','Mathematical formula; scroll horizontally'],['title','Scroll horizontally to read the full formula.']]){
          if(!node.hasAttribute(name)){node.setAttribute(name,value);added.push([name,value]);}
        }
        scrollAttributes.set(node,added);
      }else if(!overflow&&scrollAttributes.has(node)){
        for(const [name,value] of scrollAttributes.get(node))if(node.getAttribute(name)===value)node.removeAttribute(name);
        scrollAttributes.delete(node);
      }
    }
  }
  let layoutFrame;
  function scheduleMathLayout(){
    cancelAnimationFrame(layoutFrame);
    layoutFrame=requestAnimationFrame(()=>{
      refreshFormulaScrolling();
      if(document.fonts)document.fonts.ready.then(()=>requestAnimationFrame(refreshFormulaScrolling));
    });
  }
  document.addEventListener('toggle',event=>{
    if(event.target.tagName!=='DETAILS'||!article.contains(event.target))return;
    if(event.target.open)renderMath(event.target);
    scheduleMathLayout();
  },true);
  article.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button>0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target.closest('a[href]');if(!link)return;
    const url=new URL(link.getAttribute('href'),location.href);
    if(url.origin===location.origin&&url.pathname===location.pathname&&url.hash&&url.hash===location.hash)revealHash();
  });
  // Formula-led pages currently render on the server, but additions made by a
  // reading component must receive the same notation and layout treatment.
  new MutationObserver(records=>{
    let addedMath=false;
    for(const record of records)for(const node of record.addedNodes){
      if(node.nodeType!==1||(!node.matches('.avb-math')&&!node.querySelector('.avb-math')))continue;
      renderMath(node);addedMath=true;
    }
    if(addedMath)scheduleMathLayout();
  }).observe(article,{childList:true,subtree:true});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(scheduleMathLayout).observe(article);
  if(document.fonts)document.fonts.addEventListener('loadingdone',scheduleMathLayout);
  addEventListener('resize',scheduleMathLayout,{passive:true});
  addEventListener('load',()=>{renderMath();scheduleMathLayout();},{once:true});
  scheduleMathLayout();
})();
