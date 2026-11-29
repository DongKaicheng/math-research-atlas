import {projectAvbHTML} from './avb-delivery-utils.mjs';
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
const text=new TextDecoder('utf-8',{fatal:true});
async function get(url){const r=await fetch(url,{credentials:'omit',cache:'force-cache'});if(!r.ok)throw Error('The mathematical source could not be loaded ('+r.status+').');return new Uint8Array(await r.arrayBuffer());}
async function unpack(bytes){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
function decode64(s){const t=atob(s);return Uint8Array.from(t,c=>c.charCodeAt(0));}
let config;
try{
 const edition=new URL(import.meta.url).searchParams.get('v');
 if(!/^v\d+\.\d+\.\d+$/.test(edition||''))throw Error('Missing fixed-edition identity.');
 const configURL=new URL('../projects/adelic-riemann-roch/editions/'+edition+'/reader-config.json',import.meta.url);
 config=await (await fetch(configURL,{cache:'no-cache'})).json();
 if(config.edition!==edition)throw Error('Incorrect fixed-edition configuration.');
 if(config.schema!=='avb-reader-config/v1')throw Error('Unknown reading edition.');
 const zip=await get(config.rawBase+config.index.path+'?sha256='+config.index.sha256);
 if(zip.length!==config.index.bytes||await hash(zip)!==config.index.sha256)throw Error('The edition index failed its integrity check.');
 const index=JSON.parse(text.decode(await unpack(zip)));
 if(index.schema!=='avb-web-index/v1'||index.publicManifestSHA256!==config.publicManifestSHA256)throw Error('The edition identity does not match.');
 const requestPath=location.pathname.slice(config.base.length),fixed=requestPath.startsWith(config.fixedPath+'/');
 const suffix=requestPath.slice((fixed?config.fixedPath:config.projectPath).length);
 const download=suffix==='/download/';
 let file=download?new URLSearchParams(location.search).get('file'):suffix.slice(1)+(suffix.endsWith('/')?'index.html':'');
 if(!file||file.split('/').some(s=>!s||s==='.'||s==='..')||file.includes('\\'))throw Error('Invalid source path.');
 const item=index.files[file];if(!item)throw Error('The file is not part of this edition.');
 const chunk=index.chunks[item.chunk];if(!chunk)throw Error('Missing publication payload.');
 const compressed=await get(config.rawBase+chunk.path+'?sha256='+chunk.sha256);
 if(compressed.length!==chunk.bytes||await hash(compressed)!==chunk.sha256)throw Error('The source payload failed its integrity check.');
 const decoded=await unpack(compressed);if(decoded.length!==chunk.unpackedBytes)throw Error('Unexpected publication payload length.');
 const group=JSON.parse(text.decode(decoded));
 const source=group.files.find(f=>f.path===item.path);if(!source)throw Error('Incomplete publication payload.');
 const bytes=decode64(source.data);
 if(bytes.length!==item.bytes||source.sha256!==item.sha256||await hash(bytes)!==item.sha256)throw Error('The exact source failed its integrity check.');
 if(download){
  const name=file.split('/').pop(),type=file.endsWith('.json')?'application/json':file.endsWith('.tex')?'application/x-tex':'application/octet-stream';
  const url=URL.createObjectURL(new Blob([bytes],{type}));
  document.title=name+' — AVB source';document.body.replaceChildren();
  const main=document.createElement('main');main.style.cssText='max-width:900px;margin:4rem auto;padding:0 1.5rem;font:17px/1.6 system-ui';
  const title=document.createElement('h1');title.textContent=name;main.append(title);
  const info=document.createElement('p');info.textContent='Exact edition source · SHA-256 '+item.sha256;info.style.overflowWrap='anywhere';main.append(info);
  const link=document.createElement('a');link.href=url;link.download=name;link.textContent='Download '+name;main.append(link);
  if(bytes.length<4*1024*1024){const pre=document.createElement('pre');pre.textContent=text.decode(bytes);pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.6 monospace';main.append(pre);}
  document.body.append(main);link.click();
 }else{
  let presentation;
  if(!fixed&&config.presentation){
   const meta=config.presentation;
   if(!/^avb-presentation-\d{4}-\d{2}-\d{2}\.\d+\.json(?:\.gz)?$/.test(meta.path))throw Error('Invalid reading presentation path.');
   let content=await get(new URL('./'+meta.path,import.meta.url));
   if(meta.encoding==='gzip'){
    if(content.length!==meta.transportBytes||await hash(content)!==meta.transportSHA256)throw Error('The reading presentation transport failed its integrity check.');
    content=await unpack(content);
   }else if(meta.encoding!==undefined)throw Error('Unknown reading presentation encoding.');
   if(content.length!==meta.bytes||await hash(content)!==meta.sha256)throw Error('The reading presentation failed its integrity check.');
   presentation=JSON.parse(text.decode(content));
   if(presentation.sourceManifestSHA256!==config.publicManifestSHA256)throw Error('The reading presentation belongs to a different source edition.');
  }
  let collaborationLinks;
  if(!fixed&&config.collaboration){
   const meta=config.collaboration;
   if(!/^avb-collaboration-links-[a-f0-9]{16}\.json$/.test(meta.path))throw Error('Invalid collaboration navigation path.');
   const content=await get(new URL('./'+meta.path,import.meta.url));
   if(content.length!==meta.bytes||await hash(content)!==meta.sha256)throw Error('The collaboration navigation failed its integrity check.');
   collaborationLinks=JSON.parse(text.decode(content));
   if(collaborationLinks.schema!=='avb-collaboration-links/v1'||collaborationLinks.project!=='adelic-riemann-roch'||collaborationLinks.edition!==edition||collaborationLinks.presentationRevision!==config.presentation?.revision||collaborationLinks.sourceManifestSHA256!==config.publicManifestSHA256||collaborationLinks.currentBase!==config.base+config.projectPath)throw Error('The collaboration navigation belongs to a different source edition or reading revision.');
  }
  const logicRenderer=presentation?.logic?(await import('./avb-logic.mjs')).renderAvbLogic:undefined;
  const html=projectAvbHTML(text.decode(bytes),{...config,presentation,sourceSHA256:item.sha256,current:!fixed,logicRenderer,collaborationLinks});
  document.open();document.write(html);document.close();
 }
}catch(error){
 document.body.replaceChildren();const main=document.createElement('main');main.style.cssText='max-width:720px;margin:4rem auto;padding:0 1.5rem;font:17px/1.7 system-ui';
 const h=document.createElement('h1');h.textContent='The reading page could not be opened';main.append(h);
 const p=document.createElement('p');p.textContent=error.message+' Please retry, or use the complete PDF and source archives.';main.append(p);
 const a=document.createElement('a');a.href=(config?.base||'')+'/projects/adelic-riemann-roch/papers/';a.textContent='Open the PDF and source archives';main.append(a);document.body.append(main);
 console.error('AVB verified reader:',error);
}
