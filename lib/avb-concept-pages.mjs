import {projectAvbHTML,projectAvbLinks,addAvbCollaborationNavigation} from '../assets/avb-delivery-utils.mjs';
import {avbConceptMetadata,avbConceptNavigation,renderAvbConceptIndex,renderAvbConcept} from '../assets/avb-concepts.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
const P='/projects/adelic-riemann-roch';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const avbConceptRoutes=data=>data.concepts?['/concepts/',...data.concepts.items.map(c=>'/concepts/'+c.slug+'/')]:[];

/** Current exposition over the exact map shell; the frozen edition gains no pages. */
export function renderAvbConceptPage(template,{route,presentation,...config}){
 const metadata=avbConceptMetadata(route,presentation);
 if(!metadata?.title||!metadata.description)throw Error('A concept page requires its own title and description');
 if(!config.sourceSHA256||presentation.sourceBindings['map/index.html']!==config.sourceSHA256)throw Error('Concept shell differs from its bound frozen map source');
 const item=route==='/concepts/'?undefined:presentation.concepts.items.find(c=>route==='/concepts/'+c.slug+'/');
 if(route!=='/concepts/'&&!item)throw Error('Unknown concept route '+route);
 let html=projectAvbHTML(template,{...config,current:true,presentation,logicRenderer:renderAvbLogic});
 let body=item?renderAvbConcept(item,presentation):renderAvbConceptIndex(presentation);
 if(presentation.formulaReader&&!item){
  const target=P+'/#core-concepts';
  const hashes={
   'concept-purpose':'core-concepts','concept-directory':'core-concepts','concept-connections':'complete-concept-maps',
   ...Object.fromEntries(presentation.concepts.items.map(concept=>['concept-'+concept.id,'concept-'+concept.id])),
   ...Object.fromEntries(presentation.concepts.groups.map(group=>['concept-group-'+group.id,'core-concepts']))
  };
  body='<header class="avb-heading"><p class="eyebrow">Definitions</p><h1>Definitions now follow the main conjecture</h1><p><a href="'+target+'" data-avb-merged-route="'+target+'" data-avb-merged-hashes="'+esc(JSON.stringify(hashes))+'" data-avb-merged-unknown="stay">Open the definitions in the overview →</a></p></header><details class="avb-inline-group"><summary>Earlier definition directory and its links</summary><div class="avb-inline-body">'+body+'</div></details>';
 }
 const sections=item?[['definition','Definition'],['purpose','Why it is needed'],['structure','What is retained'],['operations','Operations'],['examples','Examples and boundaries'],['results','Results'],['concept-sources','Exact sources']]:[['concept-purpose','The purpose'],['concept-directory','The definitions'],['concept-connections','Connections']];
 for(const [id] of sections)if(!body.includes('id="'+id+'"'))throw Error('Missing concept reading section '+id);
 const toc=sections.map(([id,label])=>'<li><a href="#'+esc(id)+'">'+esc(label)+'</a></li>').join('');
 const source=item?.sourceLinks[0]||presentation.concepts.items[0].sourceLinks[0];
 body+='<footer class="avb-reading-footer"><p><a href="/feedback/?'+esc(new URLSearchParams({project:'adelic-riemann-roch',version:presentation.sourceEdition,page:config.origin+P+route}).toString())+'">Discuss this definition or its exposition</a> · <a data-avb-edition href="'+esc(source.href)+'">Exact source in fixed edition '+esc(presentation.sourceEdition)+'</a> · <a href="'+P+'/edition/">Sources and review scope</a></p><p>This exposition reorganizes the existing definitions and constructions. Mathematical statuses and the source edition remain those of the cited records.</p></footer>';
 html=html.replace(/<article class="avb-article">[\s\S]*?<\/article>/,'<article class="avb-article">'+projectAvbLinks(body,{...config,current:true})+'</article>');
 const sidebar='<aside class="avb-sidebar" aria-label="Reading navigation"><h2>On this page</h2><ul>'+toc+'</ul>'+avbConceptNavigation(presentation,item?.id||'index')+'</aside>';
 html=html.replace(/<aside class="avb-sidebar"[\s\S]*?<\/aside>/,projectAvbLinks(sidebar,{...config,current:true}));
 html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(metadata.title)+' — AVB | OpenMath</title>');
 html=html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,'$1'+esc(metadata.description)+'$2');
 html=html.replace(/(<meta property="og:title" content=")[^"]*(")/,'$1'+esc(metadata.title)+' — AVB | OpenMath$2');
 html=html.replace(/(<link rel="canonical" href=")[^"]*(")/,'$1'+config.origin+P+route+'$2');
 html=html.replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+config.origin+P+route+'$2');
 html=html.replace(/(<nav class="avb-nav"[^>]*>)([\s\S]*?)(<\/nav>)/,(_m,start,nav,end)=>start+nav.replace(/ aria-current="page"/g,'').replace(/(<a href="[^"]*\/concepts\/)(">)/,'$1" aria-current="page">')+end);
 return addAvbCollaborationNavigation(html.replace(' avb-map-page','').replace(' avb-overview"',' avb-guide-page avb-concept-page"'),{...config,current:true,sourceRoute:route});
}
