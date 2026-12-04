import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {renderAtlasOverview,renderAtlasDirectory,renderResultsBookmarks} from './avb-theory-reader.mjs';

import {guidePath, localPath, projectPath, pdfName, zipName} from './avb-reader-paths.mjs';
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
    const local=section('local-input-to-the-conjecture','What the finite-place theory supplies',
      '<p>The general conjecture asks for metrics on the original algebraic line-distribution transformation. A finite-place input can already be checked on a marked model line. Its local weight and divisor current agree on the full common test space. In higher degree one must still compare the original boundaries, realize a single global regulator and evaluate the relative secondary correction on the marked output. The existing two-tower proof establishes its metric theorem on its own model domain.</p><p>'+
      a(guidePath+'/#model-line-comparison','The weight-one comparison')+' · '+a(guidePath+'/#comparisons','The three missing steps')+' · '+a(projectPath+'/#running-example','A projective-line example')+'</p>');
    const where=previous.body.indexOf('<section class="avb-r9-section" id="remaining-interfaces">');
    if(where<0)throw Error('Missing conjecture research section');
    return {body:previous.body.slice(0,where)+local+previous.body.slice(where),toc:[previous.toc[0],['local-input-to-the-conjecture','Finite-place input'],...previous.toc.slice(1)]};
  }
  if (c.route === '/monograph/') return {toc:[['common-guide','Common guide'],['local-reader','Local monograph'],...previous.toc],body:title('Monographs and common guide','Start with one model line. Its divisor and local Green weight lead into the local volume. Its metrics at all places lead into the adelic volume, where the same question is asked of the determinant of cohomology.')+
    section('common-guide','Local Analytic Arakelov Geometry and Adelic Riemann–Roch','<p>Read the same model line in both constructions, follow a rational change of section through the arithmetic point, then compare the two projective-line calculations. The closing section identifies the comparisons still required by the general conjecture.</p><p>'+a(guidePath+'/#model-line-comparison','Start with the model line')+' · '+a(guidePath+'/','Complete guide')+' · '+a(guidePath+'/guide.pdf','PDF')+' · '+a(guidePath+'/guide.tex','LaTeX')+' · '+a(guidePath+'/manifest.json','Edition manifest')+'</p>')+
    section('local-reader','Foundations of Non-Archimedean Analytic Arakelov Geometry','<p>The local monograph develops actual forms and geometric currents, intrinsic Green objects, arithmetic products, proper transport and positivity. Core Revision02 is a conditional mathematical draft. Its labelled results have the hypotheses and status given in the book.</p><p>'+a(localPath+'/','Contents and full chapters')+' · '+a(localPath+'/'+pdfName,'PDF')+' · '+a(localPath+'/'+zipName,'LaTeX sources')+' · '+a(localPath+'/manifest.json','Edition manifest')+'</p>')+previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')};
  return previous;
}
