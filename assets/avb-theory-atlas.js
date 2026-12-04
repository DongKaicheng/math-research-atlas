(() => {
  const mathModule=new URL('avb-math.mjs',document.currentScript.src);
  function followBookmark() {
    let fragment;
    try {fragment=decodeURIComponent(location.hash.slice(1));} catch {return;}
    const anchor=fragment?document.getElementById(fragment):document.querySelector('[data-avb-root-target]');
    if(anchor?.matches('a[data-avb-bookmark],a[data-avb-root-target]')){
      const to=new URL(anchor.href);
      to.search=location.search;
      if(to.href!==location.href)location.replace(to.href);
      return;
    }
    if(!anchor)return;
    let container=anchor.closest('details');
    while(container){container.open=true;container=container.parentElement?.closest('details');}
    if(anchor.closest('.avb-atlas-topic'))requestAnimationFrame(()=>anchor.scrollIntoView());
  }
  const chapters=new Map();
  async function showStatement(box){
    const host=box.querySelector('[data-avb-statement]');
    if(!box.open||!host||host.dataset.loaded)return;
    const u=new URL(box.querySelector('p > a[href]').href);
    if(u.origin!==location.origin)return;
    const key=decodeURIComponent(u.hash.slice(1));u.hash='';
    host.dataset.loaded='loading';
    try{
      if(!chapters.has(u.href)){
        chapters.set(u.href,fetch(u.href).then(r=>{if(!r.ok)throw Error('Missing source chapter');return r.text();})
          .then(s=>new DOMParser().parseFromString(s,'text/html')).catch(e=>{chapters.delete(u.href);throw e;}));
      }
      const target=(await chapters.get(u.href)).getElementById(key);
      const block=target?.closest('.theorem,.proposition,.corollary,.lemma,.example,.definition,.hypothesis,.principal');
      if(!block){host.removeAttribute('data-loaded');return;}
      const clone=block.cloneNode(true);
      for(const el of clone.querySelectorAll('[id]'))el.removeAttribute('id');
      clone.removeAttribute('id');
      for(const a of clone.querySelectorAll('a[href]'))a.href=new URL(a.getAttribute('href'),u).href;
      const formulas=clone.querySelectorAll('.avb-math');
      if(formulas.length){
        const {avbMathMacros}=await import(mathModule.href);
        const macros=u.pathname.includes('/local-theory/editions/')?{'\\longhookrightarrow':'\\hookrightarrow'}:avbMathMacros;
        for(const el of formulas){
          if(el.querySelector('math'))continue;
          window.katex.render(el.dataset.numberedTex||el.textContent,el,{
            displayMode:el.dataset.display==='true',throwOnError:true,strict:'ignore',
            trust:false,maxExpand:1500,macros:{...macros}
          });
        }
      }
      host.replaceChildren(clone);host.dataset.loaded='true';
    }catch{host.removeAttribute('data-loaded');}
  }
  for(const box of document.querySelectorAll('details.avb-source-result')){
    box.addEventListener('toggle',()=>showStatement(box));
    if(box.open)showStatement(box);
  }
  followBookmark();
  window.addEventListener('hashchange',followBookmark);
})();
