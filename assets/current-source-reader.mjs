// A transport for selected unindexed current source views. Mathematical HTML is
// restored verbatim; fixed editions and other reading routes do not use it.
export const CURRENT_SOURCE_SCHEMA='current-source-reading-transport/v1';
export const CURRENT_SOURCE_ROUTE='/projects/bedford-taylor/sources/view/854252899cbb/';
export const CURRENT_SOURCE_ROUTES=Object.freeze([
 CURRENT_SOURCE_ROUTE,
 '/projects/bedford-taylor/sources/view/e5cfb0148dc0/',
]);
export const CURRENT_SOURCE_CONFIG_ID='current-source-reading-config';
export const MAX_CURRENT_SOURCE_BYTES=32*1024*1024;
export const MAX_CURRENT_SOURCE_TRANSPORT_BYTES=8*1024*1024;
const digestPattern=/^[a-f0-9]{64}$/;
const requireValue=(condition,message)=>{if(!condition)throw Error(message);};
const validSize=(value,limit)=>Number.isSafeInteger(value)&&value>0&&value<=limit;

export function validateCurrentSourceReceipt(receipt){
 requireValue(receipt?.schema===CURRENT_SOURCE_SCHEMA,'Unknown current source transport.');
 requireValue(receipt.project==='bedford-taylor'&&CURRENT_SOURCE_ROUTES.includes(receipt.route),'Unexpected current source route.');
 requireValue(/^v\d+\.\d+\.\d+$/.test(receipt.edition||''),'Invalid fixed source edition.');
 const origin=new URL(receipt.origin);
 requireValue(origin.protocol==='https:'&&origin.origin===receipt.origin,'Invalid current source origin.');
 const {content,transport,fixedSource}=receipt;
 requireValue(digestPattern.test(content?.sha256||'')&&validSize(content?.bytes,MAX_CURRENT_SOURCE_BYTES),'Invalid decoded source identity or size.');
 requireValue(transport?.encoding==='gzip'&&digestPattern.test(transport.sha256||'')&&validSize(transport.bytes,MAX_CURRENT_SOURCE_TRANSPORT_BYTES),'Invalid source transport identity or size.');
 requireValue(transport.path==='/assets/current-source-'+content.sha256+'.html.gz','Invalid content-addressed source transport path.');
 const sourceRoute=receipt.route.slice('/projects/bedford-taylor'.length);
 requireValue(fixedSource?.file===sourceRoute.slice(1)+'index.html'&&fixedSource.route==='/projects/bedford-taylor/editions/'+receipt.edition+sourceRoute,'Invalid fixed source fallback.');
 requireValue(digestPattern.test(fixedSource.sha256||'')&&validSize(fixedSource.bytes,MAX_CURRENT_SOURCE_BYTES),'Invalid fixed source identity.');
 requireValue(digestPattern.test(fixedSource.manifestSHA256||'')&&digestPattern.test(fixedSource.pointerSHA256||''),'Invalid frozen source binding.');
 return receipt;
}

const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');

async function boundedBytes(stream,limit){
 requireValue(stream&&typeof stream.getReader==='function','Missing source response body.');
 const reader=stream.getReader(),chunks=[];let size=0;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   size+=value.byteLength;
   if(size>limit){await reader.cancel();throw Error('The source response exceeds its declared size.');}
   chunks.push(value);
  }
 }finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return bytes;
}

export async function decodeCurrentSourceTransport(bytes,receipt){
 validateCurrentSourceReceipt(receipt);
 requireValue(bytes.byteLength===receipt.transport.bytes&&await hash(bytes)===receipt.transport.sha256,'The source transport failed its integrity check.');
 requireValue(typeof DecompressionStream==='function','This browser cannot open the compressed source.');
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const decoded=await boundedBytes(stream,receipt.content.bytes);
 requireValue(decoded.byteLength===receipt.content.bytes&&await hash(decoded)===receipt.content.sha256,'The decoded source failed its integrity check.');
 return new TextDecoder('utf-8',{fatal:true}).decode(decoded);
}

function revealFragment(){
 let id;
 try{id=decodeURIComponent(location.hash.slice(1).split(':~:text=')[0]);}catch{return;}
 if(id)document.getElementById(id)?.scrollIntoView();
}

async function restoreCurrentSourceReading(){
 const element=document.getElementById(CURRENT_SOURCE_CONFIG_ID);
 if(!element)return;
 const fallback=document.getElementById('current-source-fixed-fallback');
 const updateFallback=()=>{if(fallback){const url=new URL(fallback.href,location.href);url.hash=location.hash;fallback.href=url.href;}};
 // Keep deep links usable even if fetch, Web Crypto or gzip is unavailable.
 updateFallback();addEventListener('hashchange',updateFallback);
 try{
  const receipt=validateCurrentSourceReceipt(JSON.parse(element.textContent));
  requireValue(location.pathname===receipt.route||location.pathname===receipt.route+'index.html','This source transport belongs to another reading route.');
  const url=new URL(receipt.transport.path,location.href);
  requireValue(url.origin===location.origin,'The source transport must remain on this origin.');
  const response=await fetch(url,{credentials:'omit',cache:'force-cache',redirect:'error'});
  requireValue(response.ok,'The complete source could not be downloaded.');
  const bytes=await boundedBytes(response.body,receipt.transport.bytes);
  const html=await decodeCurrentSourceTransport(bytes,receipt);
  // Opening the existing document preserves its pathname, query and fragment.
  // Listeners are attached after open(), which clears the loading document's
  // listeners. The exact original deferred feedback/navigation scripts then
  // execute once as part of the restored document.
  document.open();
  document.addEventListener('DOMContentLoaded',revealFragment,{once:true});
  addEventListener('load',revealFragment,{once:true});
  document.write(html);document.close();
 }catch(error){
  const status=document.getElementById('current-source-reading-status');
  if(status){status.dataset.state='error';status.textContent='The complete source could not be loaded. Please use the fixed edition link below.';}
  console.error('Current source reader:',error);
 }
}

if(typeof document!=='undefined')void restoreCurrentSourceReading();
