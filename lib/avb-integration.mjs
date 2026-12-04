import {readFile} from 'node:fs/promises';
import path from 'node:path';
import katex from 'katex';
import {renderMathOverview, renderDependencyMap} from './avb-results-overview.mjs';
import {renderReaderFormula} from './avb-reader-formula.mjs';
import {renderMathResults} from './avb-results-gallery.mjs';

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

const theoryEntries = {
  conventions: ['The finite-place norm of a marked section', String.raw`g_s=-\log\lVert s\rVert`],
  'actual-tests': ['Actual forms and test currents', String.raw`I(\alpha)(\eta)=\int_U\alpha\wedge\eta`],
  secondary: ['Green objects and secondary boundaries', String.raw`D[g]+\delta_Z=I\omega`],
  'local-intersection': ['Proper projection in the cycle–current module', String.raw`f_*(f^\natural x\cdot m)=x\cdot f_*m`],
  'model-lines': ['Changing the metric on a model line', String.raw`u_j=-\log\lVert j\rVert`],
  projective: ['The local projective bundle theorem', String.raw`A^q(P)\simeq\Bigl(\bigoplus_{j=0}^d A^{q-j}(X)\Bigr)\oplus V_h^q`],
  'metric-rr': ['Two-tower isometry with the corrected source norm', String.raw`\lVert A_{f,b,P}\rVert_{v,\mathrm{corr}}=1`],
  applications: ['The arithmetic point and the projective line', String.raw`\ell(u,g)=\sum_p u_p+g/2`],
  comparisons: ['Open comparison problems', ''],
};

function renderTheoryIndex(c, sections) {
  return sections.map(section => {
    const [label, tex] = theoryEntries[section.id];
    const formula = tex ? katex.renderToString(tex, {output: 'mathml', throwOnError: true}) : '';
    const html = section.html.replace(/(href|src)="(\/[^/])/g, '$1="' + c.base + '$2');
    return `<details class="avb-theory-entry"><summary><span class="avb-theory-label">${esc(label)}</span><span class="avb-theory-symbol">${formula}</span></summary><div class="avb-theory-reading">${html}</div></details>`;
  }).join('');
}

export function joinReading(c, sections, previous) {
  const a = (route,title) => '<a href="'+esc(c.base + route)+'">'+title+'</a>';
  const archive = (label) => '<details class="avb-previous-reader"><summary>'+label+'</summary>'+previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')+'</details>';
  const section = (id,title,body) => '<section class="avb-r9-section" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
  const title = (heading,lead) => '<header class="avb-r9-heading"><h1>'+heading+'</h1><p class="avb-r9-lead">'+lead+'</p></header>';
  if (c.route === '/') return {
    toc: [],
    body: renderMathOverview(c) + archive('Earlier adelic overview and proof routes'),
  };
  if (c.route === '/theory/') return {
    toc: [['arithmetic-dependencies', 'Dependency map'], ['guide-sections', 'Definitions and proofs']],
    body: title('Local analytic foundations and adelic comparison', `An actual form defines a current on compactly supported tests of complementary degree. <span class="avb-theory-realization">${renderReaderFormula(String.raw`I(\alpha)(\eta)=\int_U\alpha\wedge\eta`)} </span>`) +
      renderDependencyMap(c) +
      `<section id="guide-sections" class="avb-theory-index"><header><h2>Definitions and proofs</h2>${a(guidePath + '/', 'Read the continuous guide →')}</header>${renderTheoryIndex(c, sections)}</section>` +
      archive('Earlier R9 theory guide'),
  };
  if (c.route === '/results/') return {
    toc: [['local-results', 'Local intersection'], ['result-metric-rr', 'Metric Riemann–Roch'], ['comparison-results', 'Secondary comparison'], ['result-calculations', 'Worked calculations']],
    body: renderMathResults(c) + archive('Adelic statements, hypotheses and proofs in R9'),
  };
  if (c.route === '/monograph/') return {toc:[['common-guide','Common guide'],['local-reader','Local monograph'],...previous.toc],body:title('Monographs and common guide','The two source monographs develop distinct theories. The common guide supplies the comparison arguments and worked examples.')+
    section('common-guide','Local Analytic Arakelov Geometry and Adelic Riemann–Roch','<p>Foundations, Interfaces and Applications. Read the shared definitions, representative-level comparisons and worked calculations.</p><p>'+a(guidePath+'/','Read online')+' · '+a(guidePath+'/guide.pdf','PDF')+' · '+a(guidePath+'/guide.tex','LaTeX')+' · '+a(guidePath+'/manifest.json','Edition manifest')+'</p>')+
    section('local-reader','Foundations of Non-Archimedean Analytic Arakelov Geometry','<p>The local monograph develops actual forms and geometric currents, intrinsic Green objects, arithmetic products, proper transport and positivity. Core Revision02 is a conditional mathematical draft. Its labelled results have the hypotheses and status given in the book.</p><p>'+a(localPath+'/','Contents and full chapters')+' · '+a(localPath+'/'+pdfName,'PDF')+' · '+a(localPath+'/'+zipName,'LaTeX sources')+' · '+a(localPath+'/manifest.json','Edition manifest')+'</p>')+previous.body.replace(/<h1\b/g,'<h2').replaceAll('</h1>','</h2>')};
  return previous;
}
