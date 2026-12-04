import {presentAvbHTML} from './avb-presentation.mjs';
import {applyAvbSourceCorrections} from './avb-source-corrections.mjs';
import {addAdelicRiemannRochCollaborationLinks} from './adelic-riemann-roch-collaboration-links.mjs';
import {applyAvbR9Navigation} from './avb-r9-navigation.mjs';
/** Preserve fixed-edition links while projecting the reviewed current reading view. */
export function projectAvbHTML(raw,{projectPath:P,fixedPath:F,base='',origin,current=false,rawBase,presentation,sourceSHA256,logicRenderer,collaborationLinks}){
 const canonical=raw.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
 const sourcePath=canonical?new URL(canonical).pathname:'';
 const sourceRoute=sourcePath.startsWith(F+'/')?sourcePath.slice(F.length):null;
 if(current&&presentation){
  const suffix=raw.match(/<link rel="canonical" href="[^"]*\/editions\/v1\.0\.0([^"?#]*)"/)?.[1];
  const file=suffix?.slice(1)+(suffix?.endsWith('/')?'index.html':'');
  raw=applyAvbSourceCorrections(raw,{path:file,sha256:sourceSHA256,current});
  raw=presentAvbHTML(raw,{presentation,sourceSHA256,logicRenderer});
 }
 const html=addAvbCollaborationNavigation(projectAvbLinks(raw,{projectPath:P,fixedPath:F,base,origin,current,rawBase}),{projectPath:P,base,current,collaborationLinks,sourceRoute});
 return current&&presentation?.readerEdition?applyAvbR9Navigation(html,{route:sourceRoute||'/',base,current}):html;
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

/** Current navigation only; fixed reading projections retain their original scope. */
export function addAvbCollaborationNavigation(html,{projectPath:P,base='',current=false,collaborationLinks,sourceRoute}){
 if(current&&collaborationLinks){
  html=addAdelicRiemannRochCollaborationLinks(html,{route:sourceRoute,links:collaborationLinks,base});
  if (sourceRoute==='/search/' || sourceRoute==='/results/catalogue/') {
    html=html.replace(/(<label[^>]* for="avb-filter")/,'<p><a href="'+base+P+'/theory/search/">Search both monographs and the common guide by label or edition</a></p>$1');
  }
  html=html.replace(/(<nav aria-label="Main navigation">)([\s\S]*?)(<\/nav>)/,(_all,open,links,close)=>open+links.replace(/<a\b[^>]*>Collaborate<\/a>/g,'')+`<a href="${base}/collaborate/">Collaborate</a>`+close);
  if(!html.includes('/assets/collaboration-links.css'))html=html.replace('</head>',`<link rel="stylesheet" href="${base}/assets/collaboration-links.css"></head>`);
  if(sourceRoute==='/'&&!html.includes('atlas-collaboration-invitation')){
   const invitation=`<aside class="atlas-collaboration-invitation"><p>Choose a source question or a research interface and prepare a focused mathematical contribution.</p><a href="${base+P}/collaboration/">Collaborate on this project →</a></aside>`;
   html=html.includes('<!-- avb-home-collaboration -->')?html.replace('<!-- avb-home-collaboration -->',invitation):html.replace(/(<nav class="avb-nav"[^>]*>[\s\S]*?<\/nav>)/,'$1'+invitation);
  }
 }
 return current&&collaborationLinks?.readerEdition?applyAvbR9Navigation(html,{route:sourceRoute||'/',base,current}):html;
}
