import {projectAvbHTML,projectAvbLinks,addAvbCollaborationNavigation} from '../assets/avb-delivery-utils.mjs';
import {renderAvbFeaturedResult,avbPresentationMetadata} from '../assets/avb-presentation.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';

const P='/projects/adelic-riemann-roch';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const avbFeaturedRoutes=data=>(data.featuredResults||[]).map(r=>'/theorems/'+r.slug+'/');

/** Current-only reading pages use the verified source shell, never a new frozen identity. */
export function renderAvbFeaturedPage(template,{result,presentation,...config}){
 const route='/theorems/'+result.slug+'/',metadata=avbPresentationMetadata(route,presentation);
 let html=projectAvbHTML(template,{...config,current:true,presentation,logicRenderer:renderAvbLogic});
 let body=renderAvbFeaturedResult(result,presentation,{logicRenderer:renderAvbLogic});
 const sections=[['statement','Precise statement'],['hypotheses','Definitions and hypotheses'],['proof','Proof and source'],...(result.graphNodeIds?.length?[['logical-context','Logical context']]:[])];
 const toc=sections.map(([id,label])=>'<li><a href="#'+id+'">'+label+'</a></li>').join('');
 body=body.replace(/(<\/header>)/,'$1<details class="avb-mobile-toc"><summary>On this page</summary><ul>'+toc+'</ul></details>');
 body+='<footer class="avb-reading-footer"><p><a href="/feedback/?'+esc(new URLSearchParams({project:'adelic-riemann-roch',edition:presentation.sourceEdition,page:config.origin+P+route}).toString())+'">Discuss or report an issue on this page</a> · <a data-avb-edition href="'+esc(result.sourceHref)+'">Exact source in fixed edition '+esc(presentation.sourceEdition)+'</a> · <a href="'+P+'/edition/">Sources and review scope</a></p><p>This reading page preserves the hypotheses and status of its cited mathematical sources.</p></footer>';
 html=html.replace(/<article class="avb-article">[\s\S]*?<\/article>/,'<article class="avb-article">'+projectAvbLinks(body,{...config,current:true})+'</article>');
 const routeLink=presentation.formulaReader?P+'/results/#theorem-routes':P+'/map/';
 html=html.replace(/<aside class="avb-sidebar"[\s\S]*?<\/aside>/,projectAvbLinks('<aside class="avb-sidebar" aria-label="Reading navigation"><h2>On this page</h2><ul>'+toc+'</ul><h2>Continue reading</h2><ul><li><a href="'+P+'/results/">Main theorems and constructions</a></li><li><a href="'+routeLink+'">Proof routes and logical diagrams</a></li><li><a href="'+P+'/conjectures/">The open adelic target</a></li></ul></aside>',{...config,current:true}));
 html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(metadata.title)+' — AVB | OpenMath</title>');
 html=html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,'$1'+esc(metadata.description)+'$2');
 html=html.replace(/(<meta property="og:title" content=")[^"]*(")/,'$1'+esc(metadata.title)+' — AVB | OpenMath$2');
 html=html.replace(/(<link rel="canonical" href=")[^"]*(")/,'$1'+config.origin+P+route+'$2');
 html=html.replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+config.origin+P+route+'$2');
 return addAvbCollaborationNavigation(html.replace(' avb-overview"',' avb-result-page"'),{...config,current:true,sourceRoute:route});
}
