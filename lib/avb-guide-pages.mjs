import {projectAvbHTML,projectAvbLinks,addAvbCollaborationNavigation} from '../assets/avb-delivery-utils.mjs';
import {renderAvbGuide,avbGuideMetadata,avbGuideNavigation} from '../assets/avb-guides.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {avbConceptBacklinks} from '../assets/avb-concepts.mjs';

const P='/projects/adelic-riemann-roch';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/** These are current reading routes, never additional frozen-edition pages. */
export const avbGuideRoutes=data=>(data.researchMap?.guides||[]).map(guide=>'/map/'+guide.slug+'/');

export function renderAvbGuidePage(template,{guide,presentation,...config}){
 const route='/map/'+guide.slug+'/',metadata=avbGuideMetadata(route,presentation);
 if(!metadata?.title||!metadata.description)throw Error('A guide requires its own title and description');
 if(!config.sourceSHA256||presentation.sourceBindings['map/index.html']!==config.sourceSHA256)throw Error('Guide shell differs from its bound frozen map source');
 let html=projectAvbHTML(template,{...config,current:true,presentation,logicRenderer:renderAvbLogic});
 let body=renderAvbGuide(guide,presentation,{logicRenderer:renderAvbLogic});
 if(presentation.concepts)body=body.replace('</header>','</header>'+avbConceptBacklinks(presentation,{guideId:guide.id}));
 const openTarget=guide.id==='common-category';
 const sections=[['conclusion',openTarget?'Target and starting points':'The conclusion'],['starting-point','Starting inputs'],['proof-route',openTarget?'Proposed route':'Follow the proof'],['remaining-interface','What remains'],['guide-sources','Exact sources']];
 for(const [id] of sections)if(!body.includes('id="'+id+'"'))throw Error('Missing guide reading section: '+id);
 const toc=sections.map(([id,label])=>'<li><a href="#'+esc(id)+'">'+esc(label)+'</a></li>').join('');
 const source=guide.sourceLinks[0];
 body+='<footer class="avb-reading-footer"><p><a href="/feedback/?'+esc(new URLSearchParams({project:'adelic-riemann-roch',version:presentation.sourceEdition,page:config.origin+P+route}).toString())+'">Discuss this reading guide</a> · <a data-avb-edition href="'+esc(source.href)+'">Exact source in fixed edition '+esc(presentation.sourceEdition)+'</a> · <a href="'+P+'/edition/">Sources and review scope</a></p><p>This guide organizes the existing mathematical records and preserves their hypotheses and status.</p></footer>';
 html=html.replace(/<article class="avb-article">[\s\S]*?<\/article>/,'<article class="avb-article">'+projectAvbLinks(body,{...config,current:true})+'</article>');
 const sidebar='<aside class="avb-sidebar" aria-label="Reading navigation"><h2>On this page</h2><ul>'+toc+'</ul>'+avbGuideNavigation(presentation,guide.id)+'</aside>';
 html=html.replace(/<aside class="avb-sidebar"[\s\S]*?<\/aside>/,projectAvbLinks(sidebar,{...config,current:true}));
 html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(metadata.title)+' — AVB | OpenMath</title>');
 html=html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,'$1'+esc(metadata.description)+'$2');
 html=html.replace(/(<meta property="og:title" content=")[^"]*(")/,'$1'+esc(metadata.title)+' — AVB | OpenMath$2');
 html=html.replace(/(<link rel="canonical" href=")[^"]*(")/,'$1'+config.origin+P+route+'$2');
 html=html.replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+config.origin+P+route+'$2');
 return addAvbCollaborationNavigation(html.replace(' avb-map-page','').replace(' avb-overview"',' avb-guide-page"'),{...config,current:true,sourceRoute:route});
}
