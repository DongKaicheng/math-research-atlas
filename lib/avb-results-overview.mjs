import {renderReaderFormula as formula} from './avb-reader-formula.mjs';
import {guidePath, localPath, sharedTitle} from './avb-reader-paths.mjs';

const T = String.raw;
const guide = (c, id) => c.base + guidePath + '/#' + id;
const local = (c, slug, id) => c.base + localPath + '/chapters/' + slug + '/#' + id;
const properChapter = 'proper_projection_and_actual_return';
const escapeHref = href => href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

function node(position, href, title, detail) {
  return `<a class="avb-proof-node avb-node-${position}" href="${escapeHref(href)}">
    <strong>${title}</strong><span>${detail}</span></a>`;
}

export function renderDependencyMap(c) {
  // Each lane remains in reading order when the grid turns into a vertical diagram.
  return `<section id="arithmetic-dependencies" class="avb-proof-map" aria-labelledby="avb-map-title">
    <div class="avb-map-heading"><h2 id="avb-map-title">How the results fit together</h2>
      <ul class="avb-map-key" aria-label="Arrow types"><li>Uses the inputs above</li><li>Open extension</li></ul>
    </div>
    <div class="avb-proof-grid">
      ${node('local-in',local(c,'core_categories_and_foundations','rev:found:admissible-system'),
        'Local core hypotheses','Actual tests, geometric primitives, native currents')}
      <span class="avb-map-edge avb-edge-local" aria-hidden="true"></span>
      ${node('local-out',local(c,properChapter,'proof-r10pmp:proper-projection'),
        'Proper projection formula',`For proper ${formula(T`f:Y\to X`)}, the recipient is ${formula(T`M_{\mathcal E}(X)`)}.`)}
      <span class="avb-map-edge avb-edge-return" aria-hidden="true"></span>
      ${node('return',local(c,properChapter,'proof-r10pmp:return-projection'),
        'Return to the arithmetic ring',`Criterion: ${formula(T`f_*I\omega(y)\in I(B_{\rm act})`)}.`)}
      ${node('model-in',guide(c,'model-line-comparison'),
        'A common model line',`A regular flat projective ${formula(T`\mathcal O_k`)}-model with a marked line.`)}
      <span class="avb-map-edge avb-edge-model" aria-hidden="true"></span>
      ${node('model-out',guide(c,'model-line-comparison'),
        'The Green equation',`On common full tests, in positive dimension:<br>${formula(T`D[g_s]+\delta_{\mathrm{div}(s)}=I c_1(\mathcal L)`)}.`)}
      ${node('adelic-in',guide(c,'metric-rr'),'Integral two-tower data',
        `${formula(T`\mathcal X\xrightarrow{f}\mathcal Y\xrightarrow{b}\mathcal S`)}<br>Both maps have tower witnesses.`)}
      <span class="avb-map-edge avb-edge-adelic" aria-hidden="true"></span>
      ${node('adelic-out',c.href('cal:main'),'All-place isometry',
        'Full homogeneous torsion corrects the source norm for the marked output and tangent data.')}
      <span class="avb-map-edge avb-edge-open" aria-hidden="true"></span>
      ${node('open',c.href('canonicalConjecture'),'Open · The general adelic refinement',
        'AVB-000218 · A common controlled category with full secondary data and coherent isometries.')}
    </div>
  </section>`;
}

export function renderMathOverview(c) {
  const projection = local(c,properChapter,'proof-r10pmp:proper-projection');
  return `<header class="avb-math-front">
    <h1>${sharedTitle}</h1>
    <p>How does a metric enter arithmetic intersection, and when is the Riemann–Roch map an isometry?</p>
  </header>
  <section id="shared-results" class="avb-identity-pair" aria-label="Two principal results">
    <section class="avb-identity avb-identity-local">
      <h2>Local arithmetic intersection</h2>
      <div class="avb-identity-formula">${formula(T`f_*(f^\natural x\cdot m)=x\cdot f_*m`)}</div>
      <p>For a proper map of core objects, the formula holds in the cycle–current module ${formula(T`M_{\mathcal E}(X)`)}.</p>
      <a href="${escapeHref(projection)}">Projection formula and proof&nbsp;→</a>
    </section>
    <section class="avb-identity avb-identity-global">
      <h2>Metric Riemann–Roch</h2>
      <div class="avb-identity-formula">${formula(T`\lVert\rho_f(E)\rVert_v=1\quad(\text{all }v)`)}</div>
      <p>For ${formula(T`b=\mathrm{id},\ P=1`)} on the two-tower domain, the marked determinant map is isometric with the full homogeneous torsion correction.</p>
      ${c.a('cal:proof-subsection','Isometry theorem and proof&nbsp;→')}
    </section>
  </section>
  <nav id="shared-reading-paths" class="avb-math-links" aria-label="Mathematical reading routes">
    ${c.a('results','Explore the results')}<a href="#arithmetic-dependencies">See the proof map</a>
    ${c.a('monograph','Read the monographs')}${c.a('collaborate','Collaborate')}
  </nav>
  ${renderDependencyMap(c)}
  <section class="avb-point-study" aria-labelledby="avb-point-heading">
    <div class="avb-point-intro"><h2 id="avb-point-heading">What does a local quotient forget?</h2>
      <p>Take the lattice ${formula(T`p^{-1}\mathbf Zs`)} with ${formula(T`\lVert s\rVert_\infty=1`)}. Its finite weight at ${formula('p')} is ${formula(T`\log p`)}.</p></div>
    <div class="avb-point-values">
      <div><h3>In the local quotient</h3><div class="avb-point-formula">${formula(T`[\log p]=0`)}</div>
        <p>Reduce modulo ${formula(T`(\log p)\mathbf Q`)}.</p></div>
      <div><h3>With one global regulator</h3><div class="avb-point-formula">${formula(T`\widehat{\deg}(L)=\log p`)}</div>
        <p>One rational change of section couples every place.</p></div>
    </div>
    <a href="${escapeHref(guide(c,'point-quotient'))}">Derive the split exact sequence&nbsp;→</a>
  </section>`;
}
