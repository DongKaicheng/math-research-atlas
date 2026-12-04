(async () => {
  const query=document.getElementById('joint-query'), source=document.getElementById('joint-source');
  const count=document.getElementById('joint-count'), results=document.getElementById('joint-results');
  try {
    const response=await fetch(document.getElementById('joint-index').href);
    if(!response.ok)throw Error('Index unavailable');
    const rows=await response.json();
    const prefix=location.pathname.split('/projects/adelic-riemann-roch/')[0];
    query.value=new URLSearchParams(location.search).get('q') || '';
    function update(){
      const terms=query.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
      const found=rows.filter(row=>{
        if(source.value&&source.value!==row.source+' · '+row.edition)return false;
        const text=[row.label,row.title,row.source,row.edition,row.identity,row.text||''].join(' ').toLocaleLowerCase();
        return terms.every(term=>text.includes(term));
      });
      const limit=100;
      count.textContent=found.length+' matches'+(found.length>limit?' · Showing the first '+limit+'. Refine the search to see more.':'');
      results.replaceChildren();
      for(const row of found.slice(0,limit)){
        const item=document.createElement('li'),link=document.createElement('a');
        link.href=prefix+row.href;link.textContent=row.label+' · '+row.title;item.append(link);
        if(row.proofHref){
          const proof=document.createElement('a');proof.href=prefix+row.proofHref;proof.textContent='Proof';item.append(' · ',proof);
        }
        item.append(document.createTextNode(' — '+row.source+' · '+row.edition+' · '+row.identity));results.append(item);
      }
    }
    query.addEventListener('input',update);source.addEventListener('change',update);update();
  } catch {count.textContent='The search index could not be loaded. Reload to try again.';}
})();
