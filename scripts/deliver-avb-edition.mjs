import {renderCompactMath} from '../lib/avb-static-math.mjs';
import {normalizeAvbMath} from '../lib/avb-math.mjs';
import {loadSharedReading,guideEdition} from '../lib/avb-integration.mjs';
import {readFile,writeFile,mkdir,readdir,rm,cp} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {loadAvbPresentation} from '../lib/avb-presentation.mjs';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {createAdelicRiemannRochCollaborationLinks} from '../assets/adelic-riemann-roch-collaboration-links.mjs';
import {loadAvbMonograph} from '../lib/avb-monograph.mjs';
import {renderAvbR9Page,avbR9Routes} from '../lib/avb-r9-pages.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {renderAvbFeaturedPage,avbFeaturedRoutes} from '../lib/avb-featured-pages.mjs';
import {renderAvbGuidePage,avbGuideRoutes} from '../lib/avb-guide-pages.mjs';
import {renderAvbConceptPage,avbConceptRoutes} from '../lib/avb-concept-pages.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&#39;',"'").replaceAll('&amp;','&');
const file=r=>r.slice(1)+(r.endsWith('/')?'index.html':'');

export const avbReaderBootstrap=()=>"(()=>{const source=new URL(document.currentScript.src),edition=source.search.slice(1);if(!/^v\\d+\\.\\d+\\.\\d+$/.test(edition))throw Error('Invalid AVB edition');import(new URL('assets/avb-reader.mjs?v='+edition,source).href)})();\n";

/** Omitted optional tags and relative self links preserve the same document.
 * The complete, source-verified reader replaces this shell after loading. */
export function avbReaderWrapper({item,route,prefix,base,origin,edition,canonicalOrigin}){
 const canonical=base?canonicalOrigin+route:'.';
 const papers=path.posix.relative(route,prefix+'/papers/')+'/';
 return '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>'+esc(item.title)+' — AVB</title><link rel="canonical" href="'+esc(canonical)+'">'+(item.noindex?'<meta name=robots content="noindex,follow">':'')+'<script defer src='+base+'/avb.js?'+edition+'></script><a href="'+papers+'">PDF / sources</a>';
}

// Extract only the exact TeX annotation from complete KaTeX spans. The reviewed
// frozen HTML remains untouched; the main static reading pages render this TeX
// with the same browser renderer. Nested spans are scanned, never regex-truncated.
export function compactAvbMath(html){
 let out='',at=0;const start=/<span class="katex(?:-display)?"(?:\s+[^>]*)?>/g;
 for(;;){start.lastIndex=at;const m=start.exec(html);if(!m)break;
  const tags=/<span\b[^>]*>|<\/span>/g;tags.lastIndex=m.index;let depth=0,end;
  while(true){const t=tags.exec(html);if(!t)throw Error('Unbalanced KaTeX span');depth+=t[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
  const block=html.slice(m.index,end);
  if (m[0].includes(' data-avb-static-math="true"')) {
   out+=html.slice(at,m.index)+block;at=end;continue;
  }
  const a=block.match(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/);
  if(!a)throw Error('KaTeX annotation missing');const display=m[0].includes('-display');
  // Keep the keyboard/region metadata on an accessible display wrapper. Older
  // frozen spans without these attributes retain their exact transport form.
  const accessibility=[...m[0].matchAll(/\s(?:tabindex|role|aria-label)="[^"]*"/g)].map(attribute=>attribute[0]).join('');
  out+=html.slice(at,m.index)+'<span class="avb-math'+(display?' display':'')+'" data-display="'+display+'"'+accessibility+'>'+esc(decode(a[1]))+'</span>';at=end;
 }
 return out+html.slice(at);
}

// Current presentation templates use plain-text TeX spans. Typeset them at
// build time so opening a disclosure works before scripts or fonts finish loading.
function typesetCurrentMath(html){
 const placeholder=/<span class="avb-math(?: display)?"([^>]*)>([^<]+)<\/span>/g;
 return html.replace(placeholder,(span,attrs,encoded)=>{
  const display=attrs.includes('data-display="true"');
  const formula=renderCompactMath(normalizeAvbMath(decode(encoded)),display,{retainAnnotation:true});
  return span.slice(0,span.indexOf('>')+1)+formula+'</span>';
 });
}

/** Shorten only anchor destinations that resolve to the identical same-host URL.
 * An explicit relative path clears an inherited query, just like the original
 * root-relative link. Canonical metadata, scripts, other assets and frozen
 * source files are not rewritten. This operates on the final transport only. */
export function compactAvbStaticHTML(html,pageURL){
 const page=new URL(pageURL),probe=new URL(page);
 if(!['http:','https:'].includes(page.protocol))throw Error('AVB static compaction requires an HTTP page URL');
 if(/<base\b[^>]*\bhref\s*=/i.test(html))throw Error('AVB static compaction requires the page URL as its document base');
 probe.search='?avb_transport_query=preserved';probe.hash='#transport-probe';
 const directory=page.pathname.endsWith('/')?page.pathname:path.posix.dirname(page.pathname)+'/';
 const entities=/&(?:amp|quot|apos|lt|gt);|&#(?:x[0-9a-f]+|[0-9]+);/gi;
 const decodeAttribute=value=>value.replace(entities,entity=>{
  if(entity.startsWith('&#'))return String.fromCodePoint(Number.parseInt(entity.slice(entity[2].toLowerCase()==='x'?3:2,-1),entity[2].toLowerCase()==='x'?16:10));
  return {'&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>'}[entity.toLowerCase()];
 });
 const compact=compactAvbMath(html);
 const current=page.pathname.includes('/projects/adelic-riemann-roch/')&&!page.pathname.includes('/editions/');
 let typeset=current?typesetCurrentMath(compact):compact;
 if(current&&typeset.includes('<math')&&!typeset.includes('/avb-static-math.css')){
  const asset=path.posix.relative(directory,page.pathname.split('/projects/adelic-riemann-roch/')[0]+'/assets/avb-static-math.css');
  typeset=typeset.replace('</head>','<link rel="stylesheet" href="'+esc(asset)+'"></head>');
 }
 return typeset.replace(/<!--[\s\S]*?-->|<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)\s*>|<a\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi,tag=>{
  if(!/^<a\s/i.test(tag))return tag;
  return tag.replace(/(\s+href\s*=\s*)(["'])(.*?)\2/i,(attribute,prefix,quote,encoded)=>{
   // Unknown/semicolon-free entities are deliberately left untouched.
   if(/&(?:#|[a-z])/i.test(encoded.replace(entities,'')))return attribute;
   let original;try{original=decodeAttribute(encoded);}catch{return attribute;}
   if(!/^\/(?!\/)|^https?:\/\//i.test(original))return attribute;
   let target;try{target=new URL(original,page);}catch{return attribute;}
   if(target.origin!==page.origin)return attribute;
   let relative=path.posix.relative(directory,target.pathname);
   if(!relative)relative='./';
   else{
    if(target.pathname.endsWith('/'))relative+='/';
    if(!relative.startsWith('.')&&relative.split('/')[0].includes(':'))relative='./'+relative;
   }
   const candidate=relative+target.search+target.hash;
   for(const base of [page,probe])if(new URL(candidate,base).href!==new URL(original,base).href)return attribute;
   const compact=esc(candidate);
   return Buffer.byteLength(compact)<Buffer.byteLength(encoded)?prefix+quote+compact+quote:attribute;
  });
 });
}

export async function deliverAvbEdition({root,output,base,origin,manifest}){
 const release=path.join(root,'content/adelic-riemann-roch/releases',manifest.edition);
 let index;try{index=JSON.parse(await readFile(path.join(release,'pack-index.json'),'utf8'));}catch(e){if(e.code==='ENOENT')return;throw e;}
 if(index.publicManifestSHA256!==hash(await readFile(path.join(root,'public',manifest.publication.fixedPath.slice(1),'manifest.json'))))throw Error('Repack the exact AVB edition before transport generation');
 const P='/projects/adelic-riemann-roch',F=manifest.publication.fixedPath;
 const rawBase='https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+manifest.edition+'/';
 const web=await readFile(path.join(release,'web-index.json.gz'));
 const presentation=await loadAvbPresentation(root,manifest);
 const book=presentation.data.readerEdition?await loadAvbMonograph(root):null;
 const collaborationInventory=await loadAdelicRiemannRochCollaboration({root,base,origin});
 const collaborationLinks={...createAdelicRiemannRochCollaborationLinks(collaborationInventory),sourceManifestSHA256:index.publicManifestSHA256};
 const collaborationBytes=Buffer.from(JSON.stringify(collaborationLinks));
 const collaborationHash=hash(collaborationBytes);
 const collaboration={path:'avb-collaboration-links-'+collaborationHash.slice(0,16)+'.json',sha256:collaborationHash,bytes:collaborationBytes.length};
 const sections=await loadSharedReading(root);
 const readerEdition=book?{edition:book.manifest.edition,manifestSHA256:book.pointer.manifestSHA256,routes:avbR9Routes}:null;
 const config={schema:'avb-reader-config/v1',edition:manifest.edition,projectPath:P,fixedPath:F,base,origin,rawBase,index:{path:'web-index.json.gz',sha256:hash(web),bytes:web.length},publicManifestSHA256:index.publicManifestSHA256,presentation:presentation.metadata,collaboration,...(readerEdition?{readerEdition}:{})};
 await writeFile(path.join(output,'assets',presentation.metadata.path),presentation.assetBytes);
 await writeFile(path.join(output,'assets',collaboration.path),collaborationBytes);
 await writeFile(path.join(output,'avb.js'),avbReaderBootstrap());
 // A legacy build is hosted below its base; the production compatibility
 // tree has no AVB mathematical pages and needs no second bootstrap copy.
 
 const publicRoot=path.join(root,'public',F.slice(1));
 const priorVersions=(await readdir(path.dirname(publicRoot),{withFileTypes:true})).filter(e=>e.isDirectory()&&e.name!==manifest.edition);
 if(priorVersions.length)throw Error('Preserve and rebuild all earlier AVB reader editions before adding a new version');
 // Complete reviewed bytes stay in the frozen publication archive. Only AVB's
 // new Pages transport tree is replaced; no existing project path is touched.
 const acknowledgementPath=path.join(output,P.slice(1),'acknowledgements/index.html');
 let acknowledgement;try{acknowledgement=await readFile(acknowledgementPath);}catch(e){if(e.code!=='ENOENT')throw e;}
 const preservedPages=[];
 let historyFiles=[];try{historyFiles=await readdir(path.join(root,'content/history/adelic-riemann-roch'));}catch(e){if(e.code!=='ENOENT')throw e;}
 for(const name of historyFiles.filter(n=>/^v\d+\.json$/.test(n))){
  const target=path.join(output,P.slice(1),'versions',name.slice(1,-5),'index.html');
  preservedPages.push([target,await readFile(target)]);
 }
 // The normal full build creates collaboration pages after this transport.
 // A later exact AVB transport refresh must preserve that current workspace.
 const collaborationFiles=['index.html','tasks.json',...collaborationLinks.tasks.map(task=>'briefs/'+task.id.toLowerCase()+'.json')];
 for(const relative of collaborationFiles){
  const target=path.join(output,P.slice(1),'collaboration',relative);
  try{preservedPages.push([target,await readFile(target)]);}catch(error){if(error.code!=='ENOENT')throw error;}
 }
 await rm(path.join(output,P.slice(1)),{recursive:true,force:true});
 if(acknowledgement){await mkdir(path.dirname(acknowledgementPath),{recursive:true});await writeFile(acknowledgementPath,acknowledgement);}
 for(const [target,bytes] of preservedPages){await mkdir(path.dirname(target),{recursive:true});await writeFile(target,bytes);}
 await mkdir(path.join(output,F.slice(1)),{recursive:true});
 await writeFile(path.join(output,F.slice(1),'reader-config.json'),JSON.stringify(config));
 const staticRoutes=new Set(['/','/comparison/','/supplement/','/plan/','/papers/','/papers/programme/','/papers/monograph/','/map/','/edition/','/versions/']);
 const currentStaticRoutes=new Set([...staticRoutes,'/results/','/conjectures/']);
 const rows=[];
 for(const item of manifest.routes){
  const original=await readFile(path.join(publicRoot,file(item.route)),'utf8');
  if(hash(original)!==item.sha256)throw Error('Reviewed AVB HTML changed: '+item.route);
  for(const current of [false,true]){
   const route=(current?P:F)+item.route,target=path.join(output,file(route));
   let body;
   const isStatic=(current?currentStaticRoutes:staticRoutes).has(item.route);
   const newReader=current&&book&&avbR9Routes.includes(item.route);
   if(newReader){
    const legacy=projectAvbHTML(original,{...config,current:true,presentation:presentation.data,sourceSHA256:item.sha256,logicRenderer:renderAvbLogic,collaborationLinks});
    body=compactAvbStaticHTML(renderAvbR9Page(legacy,{route:item.route,base,origin,sections,feedbackVersion:guideEdition,links:book.links,monographEdition:book.manifest.edition,...(item.route==='/'?{legacyOverviewHTML:legacy}:{legacyResultsHTML:legacy})}),origin+route);
   }else if(isStatic)body=compactAvbStaticHTML(projectAvbHTML(original,{...config,current,presentation:current?presentation.data:undefined,sourceSHA256:item.sha256,logicRenderer:renderAvbLogic,collaborationLinks:current?collaborationLinks:undefined}),origin+route);
   else body=avbReaderWrapper({item,route,prefix:current?P:F,base,origin,edition:manifest.edition,canonicalOrigin:current?origin:manifest.publication.origin});
   await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body);
   rows.push({path:route,mode:newReader?'r9-reading-page':isStatic?'static-tex':'verified-reader',sourceSHA256:item.sha256,...(newReader?{monographManifestSHA256:book.pointer.manifestSHA256}:{}),transportSHA256:hash(body),bytes:Buffer.byteLength(body)});
  }
 }
 if(book){
  const source=manifest.routes.find(item=>item.route==='/'),original=await readFile(path.join(publicRoot,'index.html'),'utf8');
  const template=projectAvbHTML(original,{...config,current:true,presentation:presentation.data,sourceSHA256:source.sha256,logicRenderer:renderAvbLogic,collaborationLinks});
  for(const route of avbR9Routes.filter(route=>!manifest.routes.some(item=>item.route===route))){
   const fullRoute=P+route,target=path.join(output,file(fullRoute));
   const body=compactAvbStaticHTML(renderAvbR9Page(template,{route,base,origin,sections,feedbackVersion:guideEdition,links:book.links,monographEdition:book.manifest.edition}),origin+fullRoute);
   await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body);
   rows.push({path:fullRoute,mode:'r9-reading-page',sourceSHA256:source.sha256,monographManifestSHA256:book.pointer.manifestSHA256,transportSHA256:hash(body),bytes:Buffer.byteLength(body)});
  }
 }
 const featuredRoutes=avbFeaturedRoutes(presentation.data);
 if(featuredRoutes.length){
  const source=manifest.routes.find(r=>r.route==='/results/'),template=await readFile(path.join(publicRoot,'results/index.html'),'utf8');
  for(const result of presentation.data.featuredResults){
   const route=P+'/theorems/'+result.slug+'/',target=path.join(output,file(route));
   const body=compactAvbStaticHTML(renderAvbFeaturedPage(template,{...config,result,presentation:presentation.data,sourceSHA256:source.sha256,collaborationLinks}),origin+route);
   await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body);
   rows.push({path:route,mode:'presentation-page',sourceSHA256:source.sha256,presentationSHA256:presentation.metadata.sha256,transportSHA256:hash(body),bytes:Buffer.byteLength(body)});
  }
 }
 const guideRoutes=avbGuideRoutes(presentation.data);
 if(guideRoutes.length){
  const source=manifest.routes.find(r=>r.route==='/map/'),template=await readFile(path.join(publicRoot,'map/index.html'),'utf8');
  if(hash(template)!==source.sha256)throw Error('Reviewed AVB map shell changed');
  for(const guide of presentation.data.researchMap.guides){
   const route=P+'/map/'+guide.slug+'/',target=path.join(output,file(route));
   const body=compactAvbStaticHTML(renderAvbGuidePage(template,{...config,guide,presentation:presentation.data,sourceSHA256:source.sha256,collaborationLinks}),origin+route);
   await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body);
   rows.push({path:route,mode:'presentation-guide',sourceSHA256:source.sha256,presentationSHA256:presentation.metadata.sha256,transportSHA256:hash(body),bytes:Buffer.byteLength(body)});
  }
 }
 const conceptRoutes=avbConceptRoutes(presentation.data);
 if(conceptRoutes.length){
  const source=manifest.routes.find(r=>r.route==='/map/'),template=await readFile(path.join(publicRoot,'map/index.html'),'utf8');
  if(!source||hash(template)!==source.sha256)throw Error('Reviewed AVB concept shell changed');
  for(const route of conceptRoutes){
   const currentRoute=P+route,target=path.join(output,file(currentRoute));
   const body=compactAvbStaticHTML(renderAvbConceptPage(template,{...config,route,presentation:presentation.data,sourceSHA256:source.sha256,collaborationLinks}),origin+currentRoute);
   await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body);
   rows.push({path:currentRoute,mode:'presentation-concept',sourceSHA256:source.sha256,presentationSHA256:presentation.metadata.sha256,transportSHA256:hash(body),bytes:Buffer.byteLength(body)});
  }
 }
 for(const prefix of [P,F]){
  const target=path.join(output,file(prefix+'/download/'));await mkdir(path.dirname(target),{recursive:true});
  await writeFile(target,'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AVB source download</title><script type="module" src="'+base+'/assets/avb-reader.mjs?v='+manifest.edition+'"></script><p>Preparing the exact source file… <a href="'+base+P+'/papers/">Source archives</a></p>');
 }
 await mkdir(path.join(output,F.slice(1),'figures'),{recursive:true});
 for(const n of await readdir(path.join(publicRoot,'figures')))if(n.endsWith('.svg'))await cp(path.join(publicRoot,'figures',n),path.join(output,F.slice(1),'figures',n));
 // A compact public receipt describes the transport without replacing the
 // canonical manifest or claiming a new mathematical admission.
 const receipt={schema:'avb-pages-transport/v1',edition:manifest.edition,publicManifestSHA256:index.publicManifestSHA256,webIndexSHA256:config.index.sha256,staticRoutes:[...staticRoutes],currentStaticRoutes:[...currentStaticRoutes],featuredRoutes,guideRoutes,conceptRoutes,presentation:presentation.metadata,collaboration,...(readerEdition?{readerEdition}:{}),routeCount:rows.length,bytes:rows.reduce((n,r)=>n+r.bytes,0),payloadLocation:rawBase,verification:'SHA-256 checked compressed chunk, decoded file, byte length and frozen HTML identity; current editorial presentation, R9 reader edition and collaboration links have separate content hashes'};
 await writeFile(path.join(output,'assets/avb-delivery.json'),JSON.stringify(receipt,null,2)+'\n');
 await writeFile(path.join(root,'.avb-delivery-inventory.json'),JSON.stringify(rows));
}
