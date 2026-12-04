import {renderReaderFormula as math} from './avb-reader-formula.mjs';
import {guidePath, localPath, projectPath} from './avb-reader-paths.mjs';

const tex = String.raw;

function equation(expression, description) {
  const markup = math(expression, true).replace('class="katex-display"',
    `class="katex-display" role="region" tabindex="0" aria-label="${description}"`);
  return `<div class="avb-result-equation">${markup}</div>`;
}

function witness(title, content) {
  return `<details class="avb-result-detail"><summary>${title}</summary><div>${content}</div></details>`;
}

export function renderMathResults(c) {
  const link = (path, text) => `<a href="${c.base}${path}">${text}</a>`;
  const guide = (label, text) => link(`${guidePath}/#${label}`, text);
  const local = (chapter, label, text) => link(`${localPath}/chapters/${chapter}/#${label}`, text);
  const tasks = (id, text) => link(`${projectPath}/collaboration/?problem=${id}#task-${id}`, text);
  const sources = (...links) => `<div class="avb-result-sources">${links.join('')}</div>`;
  const properChapter = 'proper_projection_and_actual_return';

  const proper = `
    <section class="avb-result-main" id="local-results" aria-labelledby="avb-local-result-title">
      <p class="avb-result-context">Local arithmetic intersection</p>
      <h2 id="avb-local-result-title">The proper projection formula</h2>
      <div class="avb-result-panel">
        ${equation(tex`f_*(f^\natural x\cdot m)=x\cdot f_*m`, 'Proper projection identity')}
        <div class="avb-result-recipient"><span>Recipient</span>${math(tex`M_{\mathcal E}^{a+b+c}(X)`)}<span>Degree shift</span>${math(tex`c=\dim X-\dim Y`)}</div>
      </div>
      <p>For a proper map of core varieties ${math(tex`f:Y\to X`)}, an arithmetic class ${math(tex`x\in A^a(X)`)} acts on a geometric cycle–current class ${math(tex`m\in M_{\mathcal E}^b(Y)`)}.</p>
      ${witness('When does the pushforward return to the arithmetic ring?', `
        <p>An arithmetic input ${math(tex`y\in A^b(Y)`)} returns precisely when its pushed curvature current is realized by a separately closed actual form:</p>
        ${equation(tex`y\in A_f^b(Y)\iff f_*I_Y\omega_Y(y)\in I_X Z_{\rm BC}^{b+c,b+c}(B(X)).`, 'Exact return condition on the curvature current')}
        ${sources(local(properChapter, 'proof-r10pmp:return-projection', 'Actual-return proof'), local('blowup_actual_return_application', 'proof-r11fun:point-blowup', 'Blowup counterexample'))}`)}
      ${sources(local(properChapter, 'proof-r10pmp:proper-projection', 'Read the projection proof'), tasks('local-proper-recipient', 'Review this result'))}
    </section>`;

  const adelic = `
    <section class="avb-result-main" id="result-metric-rr" aria-labelledby="avb-metric-result-title">
      <p class="avb-result-context">Adelic metric Riemann–Roch</p>
      <h2 id="avb-metric-result-title">The original arrow is an isometry</h2>
      <div class="avb-result-panel avb-result-evaluation" aria-label="Source and target of the evaluated Riemann–Roch isometry">
        <div><span class="avb-result-side">Source</span>${equation(tex`I_b\!\left([\operatorname{ch}(H)P]_{n+1}\right)`, 'Evaluated source line')}</div>
        <p class="avb-result-arrow">${math(tex`\downarrow\, A_{f,b,P}`)}</p>
        <div><span class="avb-result-side">Target</span>${equation(tex`I_{bf}\!\left([\operatorname{ch}(E)\operatorname{Td}(B_f)f^*P]_{n+d+1}\right)`, 'Evaluated target line')}</div>
      </div>
      <p>For two-tower model maps ${math(tex`\mathcal X\xrightarrow{f}\mathcal Y\xrightarrow{b}\mathcal S`)}, of relative dimensions ${math(tex`d,n`)}, the marked algebraic comparison preserves every place norm with the full source correction.</p>
      ${witness('Model data and the source norm', `
        <p>Use regular arithmetic models, a two-tower witness for each map, a complete bounded Hermitian model complex ${math('E')}, its marked complete output ${math(tex`H\simeq Rf_*E`)}, a marked Hermitian tangent presentation ${math('B_f')} and an admitted finite coefficient ${math('P')}.</p>
        <p>At infinity multiply the independently constructed source norm by</p>
        ${equation(tex`\exp\!\left(\tfrac12\{b_*(\mathcal T_f^h(E,H)\,\omega(P))\}_{(0,0)}\right).`, 'Full homogeneous torsion correction on the source norm')}`)}
      ${sources(c.a('cal:proof-subsection', 'Read the two-tower proof'), c.a('cal:main', 'Complete theorem'))}
    </section>`;

  const comparisons = `
    <section class="avb-result-main" id="comparison-results" aria-labelledby="avb-comparison-title">
      <p class="avb-result-context">Comparisons on a common domain</p>
      <h2 id="avb-comparison-title">What survives passage to currents?</h2>
      <div class="avb-result-panel">
        ${equation(tex`0\longrightarrow N\longrightarrow\widetilde B\xrightarrow{\,[I]\,} F_v^{\rm form}\longrightarrow0`, 'Exact sequence for the form image at one finite place')}
        <div class="avb-result-recipient"><span>Kernel</span>${math(tex`N=I^{-1}(J_C)/J_B`)}</div>
      </div>
      <p>At one finite place in the finite-support complex, realization sends an actual form to a full current. The original boundary spaces ${math(tex`J_B,J_C`)} determine its kernel before imposing principal relations.</p>
      ${witness('Boundary witnesses and arithmetic relations', `<p>For ${math(tex`V=B,C`)}, use ${math(tex`J_V=\operatorname{im}d'+\operatorname{im}d''`)} in the indicated bidegree, with primitives in ${math('V')}. For the local comparison on the same allowed arithmetic pairs, quotienting by the native regulator image ${math('R')} gives kernel ${math(tex`N/(N\cap R)`)}.</p>`)}
      ${sources(guide('secondary-kernel', 'Read the kernel proof'), tasks('secondary-boundary-comparison', 'Compare the boundaries'))}
      <div class="avb-result-related">
        ${guide('common-tests', 'Common test spaces')}${guide('model-line-comparison', 'Model-line weights')}
        ${local('projective_coefficients_and_euler', 'proof-r10ipb:arithmetic-decomposition', 'Projective decomposition')}
        ${local('weighted_energy_and_detection', 'proof-r10fen:detection', 'Weighted-energy detection')}
      </div>
    </section>`;

  const calculations = `
    <section class="avb-result-main" id="result-calculations" aria-labelledby="avb-calculation-title">
      <h2 id="avb-calculation-title">Two calculations</h2>
      <div class="avb-result-examples">
        <section><h3>The arithmetic point</h3>
          ${equation(tex`\ell(u,g)=\sum_p u_p+\tfrac12 g`, 'Adelic degree at the arithmetic point')}
          <p>One rational scalar changes every marked coordinate. For the lattice ${math(tex`p^{-1}\mathbf Zs`)} with ${math(tex`\lVert s\rVert_\infty=1`)}, the global degree is ${math(tex`\log p`)}. Its finite coordinate dies in ${math(tex`\mathbf R/(\mathbf Q\log p)`)}.</p>
          ${sources(guide('point-quotient', 'Derive the split exact sequence'))}
        </section>
        <section><h3>The projective line</h3>
          ${equation(tex`\widehat{\deg}\,\lambda^h(\mathcal O(m))=\tfrac{m^2}{4}+\tfrac m2+\tfrac16`, 'Homogeneous determinant degree on the projective line')}
          <p>On ${math(tex`\mathbf P^1_{\mathbf Z}`)} with the standard lattice, Fubini–Study metric and quotient tangent metric, the Euler–Todd comparison contributes the constant line ${math(tex`\mathbf 1(-1/24)`)} for every integer ${math('m')}.</p>
          ${sources(guide('projective-line', 'Follow the calculation'))}
        </section>
      </div>
    </section>`;

  return `<header class="avb-result-heading"><h1>Results and proofs</h1></header><div class="avb-result-gallery">${proper}${adelic}${comparisons}${calculations}</div>`;
}
