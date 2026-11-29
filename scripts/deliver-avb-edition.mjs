import {readFile,writeFile,mkdir,readdir,rm,cp} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {loadAvbPresentation} from '../lib/avb-presentation.mjs';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {createAdelicRiemannRochCollaborationLinks} from '../assets/adelic-riemann-roch-collaboration-links.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {renderAvbFeaturedPage,avbFeaturedRoutes} from '../lib/avb-featured-pages.mjs';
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
 let out='',at=0;const start=/<span class="katex(?:-display)?">/g;
 for(;;){start.lastIndex=at;const m=start.exec(html);if(!m)break;
  const tags=/<span\b[^>]*>|<\/span>/g;tags.lastIndex=m.index;let depth=0,end;
  while(true){const t=tags.exec(html);if(!t)throw Error('Unbalanced KaTeX span');depth+=t[0].startsWith('</')?-1:1;if(!depth){end=tags.lastIndex;break;}}
  const block=html.slice(m.index,end),a=block.match(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/);
  if(!a)throw Error('KaTeX annotation missing');const display=m[0].includes('-display');
  out+=html.slice(at,m.index)+'<span class="avb-math'+(display?' display':'')+'" data-display="'+display+'">'+esc(decode(a[1]))+'</span>';at=end;
 }
 return out+html.slice(at);
}

export async function deliverAvbEdition({root,output,base,origin,manifest}){
 const release=path.join(root,'content/adelic-riemann-roch/releases',manifest.edition);
 let index;try{index=JSON.parse(await readFile(path.join(release,'pack-index.json'),'utf8'));}catch(e){if(e.code==='ENOENT')return;throw e;}
 if(index.publicManifestSHA256!==hash(await readFile(path.join(root,'public',manifest.publication.fixedPath.slice(1),'manifest.json'))))throw Error('Repack the exact AVB edition before transport generation');
 const P='/projects/adelic-riemann-roch',F=manifest.publication.fixedPath;
 const rawBase='https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+manifest.edition+'/';
 const web=await readFile(path.join(release,'web-index.json.gz'));
 const presentation=await loadAvbPresentation(root,manifest);
 const collaborationInventory=await loadAdelicRiemannRochCollaboration({root,base,origin});
 const collaborationLinks={...createAdelicRiemannRochCollaborationLinks(collaborationInventory),sourceManifestSHA256:index.publicManifestSHA256};
 const collaborationBytes=Buffer.from(JSON.stringify(collaborationLinks));
 const collaborationHash=hash(collaborationBytes);
 const collaboration={path:'avb-collaboration-links-'+collaborationHash.slice(0,16)+'.json',sha256:collaborationHash,bytes:collaborationBytes.length};
 const config={schema:'avb-reader-config/v1',edition:manifest.edition,projectPath:P,fixedPath:F,base,origin,rawBase,index:{path:'web-index.json.gz',sha256:hash(web),bytes:web.length},publicManifestSHA256:index.publicManifestSHA256,presentation:presentation.metadata,collaboration};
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
 const historyPages=[];
 let historyFiles=[];try{historyFiles=await readdir(path.join(root,'content/history/adelic-riemann-roch'));}catch(e){if(e.code!=='ENOENT')throw e;}
 for(const name of historyFiles.filter(n=>/^v\d+\.json$/.test(n))){
  const target=path.join(output,P.slice(1),'versions',name.slice(1,-5),'index.html');
  historyPages.push([target,await readFile(target)]);
 }
 await rm(path.join(output,P.slice(1)),{recursive:true,force:true});
 if(acknowledgement){await mkdir(path.dirname(acknowledgementPath),{recursive:true});await writeFile(acknowledgementPath,acknowledgement);}
 for(const [target,bytes] of historyPages){await mkdir(path.dirname(target),{recursive:true});await writeFile(target,bytes);}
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
   if(isStatic)body=compactAvbMath(projectAvbHTML(original,{...config,current,presentation:current?presentation.data:undefined,sourceSHA256:item.sha256,logicRenderer:renderAvbLogic,collaborationLinks:current?collaborationLinks:undefined}));
   else body=avbReaderWrapper({item,route,prefix:current?P:F,base,origin,edition:manifest.edition,canonicalOrigin:current?origin:manifest.publication.origin});
   await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body);
   rows.push({path:route,mode:isStatic?'static-tex':'verified-reader',sourceSHA256:item.sha256,transportSHA256:hash(body),bytes:Buffer.byteLength(body)});
  }
 }
 const featuredRoutes=avbFeaturedRoutes(presentation.data);
 if(featuredRoutes.length){
  const source=manifest.routes.find(r=>r.route==='/results/'),template=await readFile(path.join(publicRoot,'results/index.html'),'utf8');
  for(const result of presentation.data.featuredResults){
   const route=P+'/theorems/'+result.slug+'/',target=path.join(output,file(route));
   const body=compactAvbMath(renderAvbFeaturedPage(template,{...config,result,presentation:presentation.data,sourceSHA256:source.sha256,collaborationLinks}));
   await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body);
   rows.push({path:route,mode:'presentation-page',sourceSHA256:source.sha256,presentationSHA256:presentation.metadata.sha256,transportSHA256:hash(body),bytes:Buffer.byteLength(body)});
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
 const receipt={schema:'avb-pages-transport/v1',edition:manifest.edition,publicManifestSHA256:index.publicManifestSHA256,webIndexSHA256:config.index.sha256,staticRoutes:[...staticRoutes],currentStaticRoutes:[...currentStaticRoutes],featuredRoutes,presentation:presentation.metadata,collaboration,routeCount:rows.length,bytes:rows.reduce((n,r)=>n+r.bytes,0),payloadLocation:rawBase,verification:'SHA-256 checked compressed chunk, decoded file, byte length and frozen HTML identity; current editorial presentation and collaboration links have separate content hashes'};
 await writeFile(path.join(output,'assets/avb-delivery.json'),JSON.stringify(receipt,null,2)+'\n');
 await writeFile(path.join(root,'.avb-delivery-inventory.json'),JSON.stringify(rows));
}
