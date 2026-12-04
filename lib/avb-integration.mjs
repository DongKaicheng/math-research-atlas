import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {renderAtlasOverview,renderAtlasDirectory,renderResultsBookmarks} from './avb-theory-reader.mjs';

import {guidePath, localPath, localReadingPath, adelicReadingPath, projectPath, pdfName, zipName} from './avb-reader-paths.mjs';
export * from './avb-reader-paths.mjs';
const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export async function loadSharedReading(root) {
  const source = path.join(root, 'public', guidePath.slice(1), 'sections.json');
  const sections = JSON.parse(await readFile(source, 'utf8'));
  if (!sections.length || sections.some(s => !s.id || !s.title || !s.html.includes('id="'+s.id+'"'))) {
    throw Error('Incomplete common readership section or source anchor');
  }
  return sections;
}

export function joinReading(c, sections, previous) {
  const a = (route,title) => '<a href="'+esc(c.base + route)+'">'+title+'</a>';
  const archive = (label) => '<details class="avb-previous-reader"><summary>'+label+'</summary>'+previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')+'</details>';
  const section = (id,title,body) => '<section class="avb-r9-section" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
  const title = (heading,lead) => '<header class="avb-r9-heading"><h1>'+heading+'</h1><p class="avb-r9-lead">'+lead+'</p></header>';
  if (c.route === '/') return {toc:[],body:renderAtlasOverview(c)+archive('Earlier adelic overview and proof routes')};
  if (c.route === '/theory/') return {toc:[],body:renderAtlasDirectory(c)};
  if (c.route === '/results/') return {toc:[],body:renderResultsBookmarks(c)};
  if (c.route === '/conjecture/') {
    const local=section('local-input-to-the-conjecture','The finite-place comparison in weight one',
      '<p>On the common analytic domain, both monographs assign the same weight to a section of a marked model line. Its divisor equation holds on the full common test space. In higher degree, extending the comparison requires compatible original boundaries, local realizations of one global regulator, and an evaluation of the relative secondary correction on the marked output.</p><p>'+
      a(guidePath+'/#model-line-comparison','The weight-one comparison')+' · '+a(guidePath+'/#comparisons','The three missing steps')+' · '+a(projectPath+'/theory/projective-line-calculations/','A projective-line example')+'</p>');
    const where=previous.body.indexOf('<section class="avb-r9-section" id="remaining-interfaces">');
    if(where<0)throw Error('Missing conjecture research section');
    return {body:previous.body.slice(0,where)+local+previous.body.slice(where),toc:[previous.toc[0],['local-input-to-the-conjecture','Finite-place input'],...previous.toc.slice(1)]};
  }
  if (c.route === '/monograph/') return {toc:[['common-guide','Common guide'],['local-reader','Local monograph'],...previous.toc],body:title('Monographs and common guide','A line bundle on an integral model determines a norm at each finite place. The local monograph uses this norm to form the arithmetic first Chern class. The adelic monograph also retains the integral lattice on the determinant of cohomology and the Hermitian metric at infinity.')+
    section('common-guide','Local Analytic Arakelov Geometry and Adelic Riemann–Roch','<p>The common guide identifies the two Green equations for a model line. On the arithmetic point it computes the global degree before and after a change of section. On the projective line it distinguishes a relative curvature form from the constant in the determinant metric.</p><p>'+a(guidePath+'/#model-line-comparison','The model line')+' · '+a(guidePath+'/','Complete guide')+' · '+a(guidePath+'/guide.pdf','PDF')+' · '+a(guidePath+'/guide.tex','LaTeX')+' · '+a(guidePath+'/manifest.json','Edition manifest')+'</p>')+
    section('local-reader','Foundations of Non-Archimedean Analytic Arakelov Geometry','<p>The local monograph develops actual forms and geometric currents, intrinsic Green objects, arithmetic products, proper transport and positivity. The core construction in Revision02 assumes the analytic inputs specified in the monograph. Its closure remains in progress.</p><p>'+a(localReadingPath+'/','Contents and full chapters')+' · '+a(localPath+'/','Fixed edition')+' · '+a(localPath+'/'+pdfName,'PDF')+' · '+a(localPath+'/'+zipName,'LaTeX sources')+' · '+a(localPath+'/manifest.json','Edition manifest')+'</p>')+previous.body.replace(/href="([^"]*)"/g,(match,href)=>{
      const fixed=c.base+projectPath+'/monograph/editions/'+c.monographEdition+'/';
      if(href===fixed || href.startsWith(fixed+'chapters/'))return 'href="'+c.base+adelicReadingPath+'/'+href.slice(fixed.length)+'"';
      return match;
    }).replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')};
  return previous;
}
