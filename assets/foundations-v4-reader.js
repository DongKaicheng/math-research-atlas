(async () => {
  const loader=document.currentScript;
  const source=loader?.dataset.foundationsSource;
  if(!source)return;
  const status=document.getElementById('v4-reader-status');
  try{
    if(!/^[0-9a-f]{64}$/.test(source))throw Error();
    const path=loader.dataset.assetRoot+source+'.html.gz';
    const response=await fetch(path,{credentials:'same-origin'});
    if(!response.ok)throw Error();
    const compressed=await response.arrayBuffer();
    const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const bytes=await new Response(stream).arrayBuffer();
    if(bytes.byteLength!==Number(loader.dataset.sourceBytes))throw Error();
    const checksum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
    if(checksum!==source)throw Error();
    const content=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
    const fragment=location.hash;
    document.open();
    document.write(content);
    document.close();
    if(fragment)requestAnimationFrame(()=>{try{document.getElementById(decodeURIComponent(fragment.slice(1).split(':~:text=')[0]))?.scrollIntoView();}catch{}});
  }catch{
    if(status)status.textContent='This browser could not display this passage. The English PDF and offline book are available below.';
  }
})();
