import {readFile} from 'node:fs/promises';
import path from 'node:path';

export const projectPath = '/projects/adelic-riemann-roch';
export const guideEdition = '2026-12-04';
export const localEdition = 'core-revision-02-2026-12-04';
export const guidePath = projectPath + '/guide/editions/' + guideEdition;
export const localPath = projectPath + '/local-theory/editions/' + localEdition;
export const sharedTitle = 'Analytic Arakelov Geometry and Adelic Riemann–Roch';
export const pdfName = 'NA_Analytic_Arakelov_Geometry_Core_Revision_02_Public.pdf';
export const zipName = 'NA_Analytic_Arakelov_Geometry_Core_Revision_02_Public_Source.zip';
export const applicationsRoute = projectPath + '/theory/applications/';
export const searchRoute = projectPath + '/theory/search/';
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
  const fixed = (label,title) => a(guidePath+'/#'+label,title);
  const local = (slug,label,title) => a(localPath+'/chapters/'+slug+'/#'+label,title);
  const cal = c.a('cal:proof-subsection','Proof of the two-tower isometry');
  const projection = local('proper_projection_and_actual_return','proof-r10pmp:proper-projection','Proof of the proper projection formula');
  const contribute = (id,text) => a(projectPath+'/collaboration/?problem='+id+'#task-'+id,text);
  const point = fixed('point-quotient','The arithmetic point');
  const projective = fixed('projective-line','The projective line');
  const archive = (label) => '<details class="avb-previous-reader"><summary>'+label+'</summary>'+previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')+'</details>';
  const section = (id,title,body) => '<section class="avb-r9-section" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
  const title = (heading,lead) => '<header class="avb-r9-heading"><h1>'+heading+'</h1><p class="avb-r9-lead">'+lead+'</p></header>';
  if (c.route === '/') return {toc:[], body:title(sharedTitle,'How does a metric on a line or vector bundle enter arithmetic intersection theory? At a finite place it determines local analytic data. Over a number field the metric also enters the norm on the determinant of cohomology. We study which data pass between these constructions and when the specified Riemann–Roch map preserves the norm at every place.')+
    '<p class="avb-r9-links">'+a(projectPath+'/theory/','Read the theory')+' · '+a(projectPath+'/monograph/','Read the two monographs')+' · '+c.a('collaborate','Collaborate')+'</p>'+
    section('shared-results','Three results and their proofs','<ol class="avb-r9-result-rows"><li><h3>Local arithmetic intersection</h3><p>Proper pushforward first lands in a module of currents. The projection formula holds in that recipient. Returning to the arithmetic ring requires the literal pushed curvature to be an actual form.</p>'+projection+'</li><li><h3>From a model line to its adelic degree</h3><p>A marked model frame determines the same finite-place weight on the common model-line domain. On an arithmetic point the product formula gives a single relation among all places.</p>'+fixed('model-line-comparison','Proof for a common model line')+' · '+point+'</li><li><h3>Metric Riemann–Roch</h3><p>On the two-tower domain the original algebraic comparison is an isometry for the independently constructed metrics after including the full homogeneous torsion correction.</p>'+cal+'</li></ol>')+
    section('shared-reading-paths','Where to begin','<ul><li>'+a(projectPath+'/theory/#actual-tests','Local geometry')+' develops test forms, currents and Green objects.</li><li>'+a(projectPath+'/theory/#metric-rr','Global metric comparisons')+' follows the determinant and intersection norms.</li><li>'+a(applicationsRoute,'Worked applications')+' computes the effect of a finite-place change and separates projective curvature and norm corrections.</li></ul><p>The general adelic comparison '+c.a('canonicalConjecture','AVB-000218')+' remains OPEN. The local book gives the closure status of its core theory and the hypotheses of each result.</p>')+archive('Earlier adelic overview and proof routes')};
  if (c.route === '/theory/') {
    const joined=sections.map(s => s.html.replace(/(href|src)="(\/[^/])/g, '$1="'+c.base+'$2')).join('\n');
    return {body:title('Local analytic foundations and adelic comparison','Follow the passage from actual tests and complete secondary classes to arithmetic intersections, metrized lines and the restricted Riemann–Roch theorem.')+joined+archive('Earlier R9 theory guide'),toc:sections.map(s=>[s.id,s.title])};
  }
  if (c.route === '/results/') return {body:title('Results and proofs','The links identify the exact theorem, its hypotheses and its proof in each fixed reader.')+
    section('local-results','Local arithmetic intersection','<p>For the proper maps and current recipients in the local theorem, multiplication by a pulled-back arithmetic class commutes with pushforward. The formula can be read back in the actual ring when the literal pushed curvature is an actual form in the original recipient.</p>'+projection+' · '+local('proper_projection_and_actual_return','r10pmp:return-projection','Return to actual curvature')+'<p>The weighted-energy detection theorem quantifies over its prescribed test metrics. The projective-bundle decomposition keeps the relative curvature component.</p>'+local('weighted_energy_and_detection','r10fen:detection','Weighted-energy detection')+' · '+local('projective_coefficients_and_euler','r10ipb:arithmetic-decomposition','Projective-bundle decomposition'))+
    section('comparison-results','Comparisons on a common domain','<p>The shared guide gives a common-test comparison, a comparison of model-line weights before quotients, and a calculation of what can survive passage to the original secondary boundaries.</p>'+fixed('common-tests','Common test space and proof')+' · '+fixed('model-line-comparison','Model-line weights and proof')+' · '+fixed('secondary-kernel','Secondary quotient and kernel')+'<p>'+point+' · '+projective+'</p><p>'+contribute('secondary-boundary-comparison','Contribute a boundary comparison')+' · '+contribute('local-proper-recipient','Review the local proof')+'</p>')+
    previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>'),toc:[['local-results','Local arithmetic intersection'],['comparison-results','Common-domain comparisons'],...previous.toc]};
  if (c.route === '/monograph/') return {toc:[['common-guide','Common guide'],['local-reader','Local monograph'],...previous.toc],body:title('Monographs and common guide','The two source monographs develop distinct theories. The common guide supplies the comparison arguments and worked examples.')+
    section('common-guide','Local Analytic Arakelov Geometry and Adelic Riemann–Roch','<p>Foundations, Interfaces and Applications. Read the shared definitions, representative-level comparisons and worked calculations.</p><p>'+a(guidePath+'/','Read online')+' · '+a(guidePath+'/guide.pdf','PDF')+' · '+a(guidePath+'/guide.tex','LaTeX')+' · '+a(guidePath+'/manifest.json','Edition manifest')+'</p>')+
    section('local-reader','Foundations of Non-Archimedean Analytic Arakelov Geometry','<p>The local monograph develops actual forms and geometric currents, intrinsic Green objects, arithmetic products, proper transport and positivity. Core Revision02 is a conditional mathematical draft. Its labelled results have the hypotheses and status given in the book.</p><p>'+a(localPath+'/','Contents and full chapters')+' · '+a(localPath+'/'+pdfName,'PDF')+' · '+a(localPath+'/'+zipName,'LaTeX sources')+' · '+a(localPath+'/manifest.json','Edition manifest')+'</p>')+previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')};
  return previous;
}
