import {presentAvbHTML} from './avb-presentation.mjs';
import {applyAvbSourceCorrections} from './avb-source-corrections.mjs';
/** Preserve fixed-edition links while projecting the reviewed current reading view. */
export function projectAvbHTML(raw,{projectPath:P,fixedPath:F,base='',origin,current=false,rawBase,presentation,sourceSHA256,logicRenderer}){
 if(current&&presentation){
  const suffix=raw.match(/<link rel="canonical" href="[^"]*\/editions\/v1\.0\.0([^"?#]*)"/)?.[1];
  const file=suffix?.slice(1)+(suffix?.endsWith('/')?'index.html':'');
  raw=applyAvbSourceCorrections(raw,{path:file,sha256:sourceSHA256,current});
  raw=presentAvbHTML(raw,{presentation,sourceSHA256,logicRenderer});
 }
 return projectAvbLinks(raw,{projectPath:P,fixedPath:F,base,origin,current,rawBase});
}

/** Apply the same edition, download and deployment-base links to current-only pages. */
export function projectAvbLinks(raw,{projectPath:P,fixedPath:F,base='',origin,current=false,rawBase}){
 let html=raw.replace(/<a\b[^>]*>/g,tag=>tag.replace(/href="([^"]*)"/,(_m,u)=>{
  if(u.startsWith(F+'/')){
   const pathname=u.split(/[?#]/)[0],suffix=pathname.slice(F.length+1);
   if(/\.(?:pdf|zip)$/i.test(pathname))u=rawBase+'downloads/'+suffix.split('/').pop();
   else if(/\.(?:tex|json|dot)$/i.test(pathname))u=F+'/download/?file='+encodeURIComponent(suffix);
   else if(current&&!tag.includes('data-avb-edition')&&pathname.endsWith('/'))u=P+u.slice(F.length);
  }
  return 'href="'+u+'"';
 }));
 if(current)html=html.replaceAll('https://openmath-atlas.org'+F,origin+P);
 html=html.replace(/\b(href|src)="(\/[^\"]*)"/g,(_m,a,u)=>a+'="'+base+u+'"');
 return html;
}
