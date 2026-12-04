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
  if (c.route === '/monograph/') return {toc:[['common-guide','Common guide'],['local-reader','Local monograph'],...previous.toc],body:title('Monographs and common guide','The two source monographs develop distinct theories. The common guide supplies the comparison arguments and worked examples.')+
    section('common-guide','Local Analytic Arakelov Geometry and Adelic Riemann–Roch','<p>Foundations, Interfaces and Applications. Read the shared definitions, representative-level comparisons and worked calculations.</p><p>'+a(guidePath+'/','Read online')+' · '+a(guidePath+'/guide.pdf','PDF')+' · '+a(guidePath+'/guide.tex','LaTeX')+' · '+a(guidePath+'/manifest.json','Edition manifest')+'</p>')+
    section('local-reader','Foundations of Non-Archimedean Analytic Arakelov Geometry','<p>The local monograph develops actual forms and geometric currents, intrinsic Green objects, arithmetic products, proper transport and positivity. Core Revision02 is a conditional mathematical draft. Its labelled results have the hypotheses and status given in the book.</p><p>'+a(localPath+'/','Contents and full chapters')+' · '+a(localPath+'/'+pdfName,'PDF')+' · '+a(localPath+'/'+zipName,'LaTeX sources')+' · '+a(localPath+'/manifest.json','Edition manifest')+'</p>')+previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')};
  return previous;
}
