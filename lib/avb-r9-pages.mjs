import katex from 'katex';
import {joinReading,sharedTitle,guideEdition} from './avb-integration.mjs';
import {normalizeAvbMath, avbMathMacros} from './avb-math.mjs';
import {renderAvbR9Navigation} from '../assets/avb-r9-navigation.mjs';
export {renderAvbR9Navigation, applyAvbR9Navigation} from '../assets/avb-r9-navigation.mjs';

const P = '/projects/adelic-riemann-roch';
const DEFAULT_MONOGRAPH = 'r9-2026-12-03';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const math = (tex, display = false) => {
  const html = katex.renderToString(normalizeAvbMath(tex), {
    displayMode: display, throwOnError: true, trust: false, strict: 'ignore', macros: avbMathMacros,
  });
  // This foreground is already typeset. Preserve it through the transport,
  // rather than turning it back into TeX requiring a second rendering pass.
  const staticHTML=html.replace(/^<span class="([^"]+)"/,'<span class="$1" data-avb-static-math="true"');
  return display ? staticHTML.replace('class="katex-display"','class="katex-display" tabindex="0" role="region" aria-label="Mathematical formula; scroll horizontally if needed"') : staticHTML;
};
const M = String.raw;

/** Reading routes, not new mathematical identities or a replacement canonical edition. */
export const avbR9Routes = Object.freeze(['/', '/theory/', '/results/', '/conjecture/', '/monograph/']);

const metadata = Object.freeze({
  '/': {title:sharedTitle, description:'Local analytic intersections, complete secondary classes and the restricted all-place Riemann–Roch isometry, with two source monographs and worked applications.'},
  '/theory/': {title:'The theory', description:'The complete local, adelic and shared theory, with a proof diagram and edition-bound results for each topic.'},
  '/results/': {title:'Results and earlier bookmarks', description:'Find the current theory and the original proof diagrams for historical result bookmarks.'},
  '/conjecture/': {title:'The open adelic refinement', description:'AVB-000218 remains open. The controlled line-distribution target, its full secondary data and the interfaces beyond the restricted model theory.'},
  '/monograph/': {title:'Monographs and common guide', description:'The local analytic Arakelov monograph (Core Revision02), Adelic Riemann–Roch (R9) and their common guide, with chapters, PDFs and LaTeX sources.'},
});

export const avbR9Metadata = route => metadata[route] ?? null;

function context(options = {}) {
  const {route='/',base='',origin='https://openmath-atlas.org',links={},monographEdition=DEFAULT_MONOGRAPH,feedbackVersion=monographEdition} = options;
  if (!metadata[route]) throw new Error('Unknown AVB R9 reading route: ' + route);
  const F = P + '/monograph/editions/' + monographEdition;
  const chapter = (name,label='') => F + '/chapters/' + name + '/' + (label ? '#' + label : '');
  const defaults = {
    overview:P+'/', theory:P+'/theory/', results:P+'/results/', conjecture:P+'/conjecture/', monograph:P+'/monograph/',
    collaborate:P+'/collaboration/', registry:P+'/results/catalogue/', canonicalConjecture:P+'/results/AVB-000218/',
    legacyMap:P+'/map/', legacyQuestions:P+'/conjectures/', legacyPlan:P+'/plan/', legacySources:P+'/sources/',
    legacyMonograph:P+'/papers/monograph/', legacyEdition:P+'/editions/v1.0.0/', editions:P+'/versions/', manuscripts:P+'/manuscripts/',
    monographHTML:chapter('00_introduction'), monographTOC:F+'/', monographPDF:F+'/AVB_Restricted_Theory.pdf',
    monographSource:F+'/AVB_Restricted_Theory_Source.zip', monographManifest:F+'/manifest.json', reviewScope:P+'/edition/',
    'cal:main':chapter('06_calibration','cal:main'), 'cal:proof-subsection':chapter('06_calibration','cal:proof-subsection'),
    'det:calibration':chapter('09_determinants','det:calibration'), 'det:newton':chapter('09_determinants','det:newton'), 'det:coefficients-subsection':chapter('09_determinants','det:coefficients-subsection'),
    'poly:completion':chapter('15_polynomial_completion','poly:completion'), 'poly:proof-subsection':chapter('15_polynomial_completion','poly:proof-subsection'),
    'lim:control':chapter('12_controlled_line_limits','lim:control'),
  };
  const href = key => {
    const raw = links[key] ?? defaults[key] ?? (key.startsWith('chapter:') ? chapter(key.slice(8)) : null);
    if (typeof raw !== 'string' || !raw || !/^(?:\/[^/]|https:\/\/|#)/.test(raw)) throw new Error('Missing or unsafe AVB reading link: ' + key);
    return raw.startsWith('/') && base && !raw.startsWith(base+'/') ? base+raw : raw;
  };
  const a = (key,label,attrs='') => `<a href="${esc(href(key))}"${attrs ? ' '+attrs : ''}>${label}</a>`;
  const chapterLink = (name,label) => a('chapter:'+name,label);
  return {route,base,origin,feedbackVersion,monographEdition,href,a,chapterLink};
}

function actions(c,items) {
  return '<div class="avb-r9-actions">'+items.map(([key,label,primary])=>c.a(key,label,primary?'class="avb-r9-primary"':'')).join('')+'</div>';
}

function section(id,title,body) {
  return `<section class="avb-r9-section" id="${id}"><h2>${title}</h2>${body}</section>`;
}

function readingLink(c,key,label='Read the statement and proof') {
  return `<p class="avb-r9-source-link">${c.a(key,label+' <span aria-hidden="true">→</span>')}</p>`;
}

function overview(c) {
  const hero = `<header class="avb-r9-hero">
    <p class="avb-r9-kicker">A restricted theory on arithmetic models</p>
    <h1>The Riemann–Roch map as an isometry</h1>
    <p class="avb-r9-lead">The algebraic Riemann–Roch map identifies the determinant of cohomology with a characteristic intersection line. On the two-tower model domain, this same map preserves the independently constructed metrics <strong>at every place</strong> with the homogeneous correction.</p>
    <div class="avb-r9-hero-formula">${math(M`\lambda_f^{h}(E)\xrightarrow{\;\rho_f(E)\;}I_f\!\left([\operatorname{ch}(E)\operatorname{Td}(B_f)]_{d+1}\right)`,true)}</div>
    <p class="avb-r9-formula-key">The left side carries the homogeneous torsion metric; the right side carries the independently corrected intersection metric. Here ${math('d')} is the relative dimension and ${math('B_f')} is the marked Hermitian tangent complex.</p>
    <p class="avb-r9-hero-scope">The monograph proves this comparison on a specified model domain and extends it to controlled adelic limits. The original general adelic refinement remains <strong>OPEN</strong>.</p>
    ${actions(c,[['theory','Read the theory',true],['monographHTML','Start the monograph'],['collaborate','Collaborate']])}
  </header>`;
  const scope = section('current-scope','Model isometries and controlled limits',`<dl class="avb-r9-scope-list">
    <div><dt>Arithmetic models</dt><dd>The model theorem treats regular arithmetic models and morphisms admitting two actual projective-bundle towers from a common source. Ordinary and symplectic flags are examples; projective subbundle immersions have a separate theorem.</dd></div>
    <div><dt>Controlled adelic limits</dt><dd>Positive pairing estimates extend fixed line expressions to specified integrable adelic limits. A finite grid of determinant norms controls every integer twist, with an explicit polynomial growth bound.</dd></div>
    <div><dt>The open refinement</dt><dd>${c.a('canonicalConjecture','AVB-000218')} asks for a coherent adelic line-distribution theory with normalized full secondary data. The restricted results retain their stated domains.</dd></div>
  </dl><p class="avb-r9-links">${c.a('results','Read the exact hypotheses')} · ${c.a('conjecture','Understand the open target')}</p>`);
  const why = section('metric-question','The norm of a specified isomorphism',`<p>An equality of arithmetic characteristic classes does not determine the norm of a chosen isomorphism. A global unit can preserve every finite model norm while changing an individual Archimedean norm. Complete derived images can also contain vertical torsion that disappears on the generic fibre.</p><p>The theory therefore retains the original map, its integral determinant lattice and the full secondary correction.</p>`);
  const results = section('main-results','Three principal results',`<ol class="avb-r9-result-rows">
    <li><h3>${c.a('results','Metric Riemann–Roch on arithmetic models')}</h3><p>The original transformation is an all-place isometry on the two-tower domain, with full characteristic coefficients, marked complete outputs and the prescribed source correction.</p>${readingLink(c,'cal:main')}</li>
    <li><h3>${c.a('results','Determinant polynomials and coefficient lines')}</h3><p>The independently metrized determinant admits its original finite Newton decomposition for every integer multi-twist in either calibrated determinant domain.</p>${readingLink(c,'det:newton')}</li>
    <li><h3>${c.a('results','Controlled adelic completion')}</h3><p>Uniform integrable limits on a finite grid determine the limits for every integer twist, with an explicit polynomial weight in the error estimate.</p>${readingLink(c,'poly:completion')}</li>
  </ol>`);
  const reading = section('read-and-contribute','Monograph, permanent records and discussion',`<p>The monograph develops the definitions and complete arguments. The historical permanent records remain separately available with their original identities and status. Questions, corrections, references and proposed contributions use the existing collaboration channels.</p><p class="avb-r9-links">${c.a('monograph','Monograph &amp; Archive')} · ${c.a('registry','Legacy permanent records')} · ${c.a('collaborate','Collaborate')}</p>`);
  return {body:hero+scope+why+results+reading,toc:[]};
}

function theory(c) {
  const lead = heading('The theory','Two independent metrics, one specified comparison','The determinant line comes from the complete derived direct image of a Hermitian model complex. The characteristic line comes from arithmetic intersection theory. The model theorem compares their independently constructed metrics through the original algebraic Riemann–Roch map.');
  const topics = [
    ['foundations','Arithmetic foundations',`<p>An arithmetic model is regular, integral, projective and flat over the ring of integers of a number field, with smooth geometrically integral generic fibre. Model norms at finite places and smooth Hermitian metrics at infinity are retained together. Bounded complexes keep their actual terms, differentials and derived markings.</p><p>The two-tower class consists of model morphisms ${math('f')} admitting ${math(M`\mathcal Z\xrightarrow{u}\mathcal X\xrightarrow{f}\mathcal Y`)} for which both ${math('u')} and ${math('fu')} are actual projective-bundle towers. Ordinary and symplectic flags give examples; fibre and Brauer-class obstructions delimit this domain.</p>${readingLink(c,'chapter:01_models_and_towers','Models, arithmetic objects and direct images · Chapters 2–4')}`],
    ['intersection-lines','Arithmetic intersection lines',`<p>Finite characteristic expressions use actual Hermitian bundle occurrences and their actual ranks. Their inverse-Segre expansion gives a finite tensor product of Deligne pairings. An explicit closed Euler correction produces the intersection metric.</p><p>The arithmetic characteristic-class identity and the norm of a prescribed line map require separate arguments. Appendix A records the weight-dependent translation to Gillet–Soulé coordinates.</p>${readingLink(c,'chapter:04_intersection_lines','Characteristic intersection lines · Chapter 5')}`],
    ['metric-comparison','Metric Riemann–Roch',`<p>The proof determines the norms of the structural maps and detects the full closed projective defect on integral universal examples. Line twisting, flag/Rees deformation and cancellation of complete anomalies reduce arbitrary inputs to projective generators. The original composition square descends the result through a two-tower witness.</p><p>In the evaluated theorem, <strong>both the inner and outer family</strong> belong to the two-tower class. Arbitrary finite characteristic coefficients, the complete marked output and the marked Hermitian tangent presentation are retained. The source norm is multiplied by the specified evaluation of the full homogeneous torsion class.</p>${readingLink(c,'cal:main','Structural norms and the main isometry · Chapters 6–7')}`],
    ['functoriality','Functoriality, transfer and controlled immersions',`<p>The comparisons respect exact triangles, tensor projection, coefficient changes and composition with their secondary correction frames. Base change retains its precise flatness and regularity conditions. Normalizing the arithmetic direct image by its value on the unit gives a module retraction of pullback and a corresponding descent calculation.</p><p>Strict Hermitian descent and descent of arithmetic classes have separate hypotheses. The immersion branch treats actual projective subbundles with locally free quotient, zero sections and finite nested subbundle flags.</p>${readingLink(c,'chapter:06_transfer_algebra','Transfer, descent and immersions · Chapters 8–10')}`],
    ['determinants-and-limits','Determinants and controlled limits',`<p>Finite differences give independently metrized coefficient lines. The original Newton comparisons reconstruct every integer twist, including negative twists. There are two calibrated determinant domains: the two-tower class over any number field, and a separate larger projective flat domain over ${math(M`\mathbb Q`)} or an imaginary quadratic field.</p><p>For each fixed finite pairing expression, globally arithmetically nef positive and negative factors give a quantitative continuity estimate. The approximation data include fixed generic identifications, one finite set of varying finite places and supplied common comparison models. Independence requires matching limiting slot metrics and common comparisons for the union of the systems. The finite-grid theorem then controls the whole determinant polynomial.</p>${readingLink(c,'chapter:09_determinants','Determinants, calculations and limits · Chapters 11–15')}`],
    ['secondary-theory','Non-Archimedean secondary theory',`<p>The secondary branch specifies its actual forms, current recipient and boundary relations. It constructs a full-test current calculus and realizes model line metrics in weight one by actual potentials and first curvatures. Complete determinant comparisons give global functions with cocycle and tensor-rank identities. The model-line exact sequence retains one global scalar relation across the finite and infinite places.</p><p>Higher finite comparisons retain additional realization hypotheses: higher characteristic forms on parameter families, full anomaly calibration, an independent relative correction, a global arithmetic seed and preservation of the original boundary relations. Cycle-valued conclusions require their own recipient and proper image.</p>${readingLink(c,'chapter:11_closed_secondary_algebra','Secondary classes and finite comparisons · Chapters 16–22')}`],
    ['examples','Calculations and obstructions',`<p>Projective-space calculations retain the genuine quotient tangent metric and compute the Euler secondary and rank corrections separately. The maximum-metric example on the projective line calculates the limiting determinant degree and its exact weighted error. The known nonnegative-twist scalar is identified after the Quillen-to-homogeneous genus conversion.</p><p>Unit, transfer and ramified-pushforward examples explain why broader assertions require additional hypotheses.</p>${readingLink(c,'chapter:18_projective_maximum_metric','A completed determinant at the maximum metric · Chapter 15')}`],
  ];
  return {body:lead+topics.map(([id,title,body])=>section(id,title,body)).join(''),toc:topics.map(([id,title])=>[id,title])};
}

function heading(kicker,title,lead) {
  return `<header class="avb-r9-heading"><p class="avb-r9-kicker">${esc(kicker)}</p><h1>${esc(title)}</h1><p class="avb-r9-lead">${lead}</p></header>`;
}

function results(c) {
  const lead = heading('Main results','Statements, domains and proof routes','These three monograph results connect the model comparison to its determinant and adelic consequences. The links lead to their complete R9 statements and proofs. The earlier permanent-record catalogue remains separate.');
  const metric = section('metric-riemann-roch','Metric Riemann–Roch on the two-tower domain',`<p>Let ${math(M`\mathcal X\xrightarrow{f}\mathcal Y\xrightarrow{h}\mathcal B`)} be morphisms in the two-tower class, of relative dimensions ${math('d')} and ${math('n')}. Choose a bounded Hermitian model complex ${math('E')}, a marked complete output ${math(M`H\simeq Rf_*E`)}, a marked Hermitian tangent presentation ${math('B_f')}, and a finite characteristic expression ${math('P')} on ${math(M`\mathcal Y`)}.</p><p>The original algebraic map</p>
    ${math(M`I_h\!([\operatorname{ch}(H)P]_{n+1})\longrightarrow I_{hf}\!([\operatorname{ch}(E)\operatorname{Td}(B_f)f^*P]_{n+d+1})`,true)}
    <p>is an isometry at every place when the independently constructed source norm is multiplied by</p>
    ${math(M`\exp\!\left(\frac12\{h_*(\mathcal T_f^h(E,H)\,\omega(P))\}_{(0,0)}\right).`,true)}
    <p>The full statement retains the complete comparison frames and exact base-change conditions. Taking ${math(M`h=\mathrm{id}`)} and ${math('P=1')} gives the determinant specialization used on the overview page.</p>
    <p class="avb-r9-links">${c.a('cal:main','Complete statement')} · ${c.a('cal:proof-subsection','Proof: two towers and the original composition square')}</p>`);
  const det = section('determinant-polynomials','Determinant calibration and polynomial coefficients',`<p>For a morphism ${math('f')} of relative dimension ${math('d')}, determinant calibration holds in either of two domains:</p><ol class="avb-r9-conditions"><li>${math('f')} lies in the two-tower class over any number field.</li><li>The field is ${math(M`\mathbb Q`)} or imaginary quadratic, and ${math('f')} is a supplied projective faithfully flat morphism of pure relative dimension between regular arithmetic models, with smooth generic map.</li></ol><p>Complete Hermitian input, output and tangent data are retained. Put ${math('D=d+1')}. The coefficient lines use the actual ordered two-term line-difference complexes:</p>
    ${math(M`M_\beta=\lambda_f^h\!\left(E\otimes\prod_{i=1}^s(L_i-\mathcal O)^{\beta_i}\right),\qquad |\beta|\leq D.`,true)}
    <p>The original Newton comparisons are isometries for every integer multi-twist:</p>
    ${math(M`\lambda_f^h(E\otimes\boldsymbol L^{\boldsymbol m})\simeq\bigotimes_{|\beta|\leq D}M_\beta^{\prod_i\binom{m_i}{\beta_i}}\qquad(\boldsymbol m\in\mathbb Z^s).`,true)}
    <p>The monomial coefficients, top and penultimate pairings have their specified isometric comparisons. Serre reflection uses the matching isometric duality datum stated in the source.</p><p class="avb-r9-links">${c.a('det:calibration','Calibration statement')} · ${c.a('det:newton','Complete polynomial statement')} · ${c.a('det:coefficients-subsection','Coefficient construction and proof')}</p>`);
  const completion = section('finite-grid-completion','Finite-grid adelic completion',`<p>Fix the generic data and original Newton maps, and take a sequence of calibrated model data. Use the finite grid</p>
    ${math(M`\Gamma_D=\{\gamma\in\mathbb N^s:|\gamma|\leq D\}.`,true)}
    <p>Assume its norms are fixed outside one common finite set of finite places and converge uniformly at every place to integrable adelic norms. Then the independently defined determinant norms converge for every integer twist, and the original Newton maps remain isometries.</p><p>Writing ${math(M`\varepsilon_v(k,l)`)} for the maximum grid error, the estimate is</p>
    ${math(M`\sup_{\boldsymbol m\in\mathbb Z^s}\frac{d_v(A_{\boldsymbol m,k},A_{\boldsymbol m,l})}{(1+\|\boldsymbol m\|_1)^D}\leq\left(\sum_{q=0}^{D}\frac{(2sD)^q}{q!}\right)\varepsilon_v(k,l).`,true)}
    <p>The same bound holds against the limits. Independence requires matching grid limits and fixed generic comparison maps. Positive pairing estimates supply these limits under their common-model and nef-control hypotheses.</p><p class="avb-r9-links">${c.a('poly:completion','Complete statement')} · ${c.a('poly:proof-subsection','Proof and quantitative bound')} · ${c.a('lim:control','Positive approximation hypotheses')}</p>`);
  const further = section('more-r9-results','Further results and permanent records',`<p>The monograph also develops projective subbundle immersions, normalized transfer, strict and arithmetic descent, global model lines, weight-one determinant comparisons, full-test currents and explicit projective calculations. Its higher finite-comparison results retain their additional realization hypotheses.</p><p>The historical catalogue preserves the existing AVB identities, exact sources and recorded statuses. The R9 chapter labels above are source locators in a later reading edition; they are not newly assigned permanent AVB identities.</p><p class="avb-r9-links">${c.a('monograph','Browse the monograph')} · ${c.a('registry','Legacy permanent-record catalogue')} · ${c.a('conjecture','The original open conjecture')}</p>`);
  return {body:lead+metric+det+completion+further,toc:[['metric-riemann-roch','Metric Riemann–Roch'],['determinant-polynomials','Determinant coefficients'],['finite-grid-completion','Adelic completion'],['more-r9-results','Further results and records']]};
}

function conjecture(c) {
  const lead = heading('The general adelic refinement','The original conjecture remains open','The restricted model theorem compares specified maps between independently metrized lines. The general target is a coherent adelic refinement of the algebraic line-distribution Riemann–Roch transformation.');
  const target = section('original-target','AVB-000218 · normalized secondary data',`<p class="avb-r9-open-status"><span>OPEN</span> An adelic refinement with normalized secondary data</p><p>The conjecture seeks a controlled category containing the specified fixed-presentation systems. Its determinant metrics are to come independently from limiting homogeneous model direct images. At non-Archimedean places it retains full actual-test secondary coefficients and determinant norms of complexes with vertical homology.</p><p>Exact triangles, tangent comparisons, eligible base change and the controlled topology must be compatible with a coherent normalization of unit discrepancies. The exact canonical statement remains at its permanent address.</p>${readingLink(c,'canonicalConjecture','Read the unchanged canonical statement')}`);
  const problems = section('remaining-interfaces','Open geometric and analytic constructions',`<div class="avb-r9-topic"><h3>Geometric comparisons</h3><p>The model theorem uses actual two-tower witnesses; the immersion theorem uses actual projective subbundles and their complete deformations. Broader geometry needs its own full calibration and compatible comparison maps.</p></div><div class="avb-r9-topic"><h3>Higher non-Archimedean realization</h3><p>Model potentials, first curvatures and determinant comparison functions give a concrete weight-one theory. Higher finite comparisons still require characteristic forms on parameter families, calibrated complete anomalies and preservation of the original boundary relations.</p></div><div class="avb-r9-topic"><h3>Global arithmetic and relative transport</h3><p>The secondary current calculus and global arithmetic quotient are separate constructions. Higher transport requires the stated global arithmetic seed and regulator, an independent relative correction and, for cycle-valued conclusions, a geometric recipient with its proper image.</p></div><div class="avb-r9-topic"><h3>Adelic completion and coherence</h3><p>The line completion controls fixed finite expressions with supplied common models and fixed nef decompositions. A broader completion must construct the required comparisons and prove independence, convergence and coherence on its larger category.</p></div>`);
  const relation = section('relation-to-the-results','Relation to the restricted theory',`<p>On the calibrated model domains the original Newton maps identify each independently metrized determinant twist isometrically with a tensor product of coefficient lines. Positive pairing estimates give convergence on a finite grid under common-model and nef-control hypotheses. The finite-grid theorem then extends the determinant norms to every integral twist. These deductions are independent of the higher finite-place realization and of Strong Green.</p><p class="avb-r9-links">${c.a('results','Read the restricted results')} · ${c.a('legacyPlan','Historical research programme')} · ${c.a('legacyQuestions','Original questions and obstructions')}</p>`);
  const collaboration = section('contribute','Research tasks and discussion',`<p>The existing collaboration workspace provides source-bound research questions and contribution prompts. A correction, example, literature comparison or proof proposal should name the statement and retain its precise hypotheses.</p>${actions(c,[['collaborate','Open Collaborate',true],['canonicalConjecture','Read AVB-000218']])}`);
  return {body:lead+target+problems+relation+collaboration,toc:[['original-target','The original target'],['remaining-interfaces','Open constructions'],['relation-to-the-results','The restricted theory'],['contribute','Collaborate']]};
}

function monograph(c) {
  const lead = heading('Monograph & Archive','Adelic Riemann–Roch','<em>Metrics, Determinants, and Controlled Completions</em><br>A restricted theory on arithmetic models.');
  const book = `<div class="avb-r9-book-intro"><p>The monograph starts from independently constructed metrics, proves their compatibility through the original Riemann–Roch maps, then develops determinant coefficients, controlled adelic limits and concrete secondary realizations. The higher comparison part states its additional realization assumptions explicitly.</p>${actions(c,[['monographHTML','Read online',true],['monographPDF','Download PDF'],['monographSource','LaTeX source']])}<p class="avb-r9-edition-note">R9 source-reviewed reading edition · 3 December 2026. The existing canonical AVB registry is unchanged. ${c.a('reviewScope','Source and review scope')} · ${c.a('monographManifest','Exact edition manifest')}</p></div>`;
  const paths = section('reading-routes','Three reading routes',`<dl class="avb-r9-scope-list"><div><dt>The main isometry</dt><dd>The norms of the structural maps enter the proof of the model isometry in Chapter 7. Appendix A gives the normalization conventions. ${c.chapterLink('06_calibration','Read Chapter 7 →')}</dd></div><div><dt>Determinants and limits</dt><dd>The Newton coefficient lines determine the norms at every integral twist. For the maximum metric on the projective line the limiting norm and its weighted error can be computed explicitly. ${c.chapterLink('09_determinants','Start Chapter 11 →')}</dd></div><div><dt>Secondary comparisons</dt><dd>The global model-line sequence records the principal relation in weight one. Higher transport requires a realization in families and a relative correction. ${c.chapterLink('11_closed_secondary_algebra','Start Chapter 16 →')}</dd></div></dl>`);
  const contents = section('contents','Contents',`<ol class="avb-r9-book-parts"><li>${c.chapterLink('00_introduction','Introduction')}<span>Chapter 1</span></li><li>${c.chapterLink('01_models_and_towers','Models, metrics and arithmetic direct images')}<span>Chapters 2–5</span></li><li>${c.chapterLink('05_structural_norms','The metric Riemann–Roch theorem')}<span>Chapters 6–10</span></li><li>${c.chapterLink('09_determinants','Determinants and controlled adelic limits')}<span>Chapters 11–15</span></li><li>${c.chapterLink('11_closed_secondary_algebra','Secondary classes and analytic realizations')}<span>Chapters 16–20</span></li><li>${c.chapterLink('autonomy_kernel_lemmas','Finite comparisons and quotient descent')}<span>Chapters 21–22</span></li><li>${c.chapterLink('14_normalization_dictionary','Normalization dictionary and mathematical foundations')}<span>Appendices A–B</span></li></ol>${readingLink(c,'monographTOC','Complete table of contents')}`);
  const archive = section('archive','Earlier editions and mathematical records',`<p>The earlier unified monograph, canonical sources and permanent records retain their original addresses. Their statements and review status belong to their own editions. The R9 reading edition adds a continuous presentation without replacing those identities.</p><ul class="avb-r9-archive-list"><li>${c.a('legacyMonograph','Earlier unified monograph')}<span>The previous current reading route remains available.</span></li><li>${c.a('legacyEdition','Fixed canonical edition v1.0.0')}<span>Exact historical pages, sources and status records.</span></li><li>${c.a('registry','Legacy permanent-record catalogue')}<span>All existing AVB identities, with their source and proof records.</span></li><li>${c.a('manuscripts','Earlier source-reviewed manuscripts')}<span>Separate manuscript records and their retained admission scope.</span></li></ul><p class="avb-r9-links">${c.a('editions','Publication history')} · ${c.a('legacySources','Canonical source directory')} · ${c.a('collaborate','Discuss a statement or proof')}</p>`);
  return {body:lead+book+paths+contents+archive,toc:[['reading-routes','Reading routes'],['contents','Contents'],['archive','Historical editions']]};
}

const renderers = {'/':overview, '/theory/':theory, '/results/':results, '/conjecture/':conjecture, '/monograph/':monograph};

/** Retain source-bound prior fragments and graphs without putting them in the new overview. */
function legacyReading(html,kind) {
  if (!html) return '';
  const article = html.match(/<article\b[^>]*class="[^"]*\bavb-article\b[^"]*"[^>]*>([\s\S]*?)<\/article>/)?.[1];
  if (!article && /<(?:html|body)\b/.test(html)) throw new Error('The legacy AVB page has no complete reading article');
  const body = (article ?? html)
    .replace(/<footer\b[^>]*class="[^"]*\bavb-reading-footer\b[^"]*"[^>]*>[\s\S]*?<\/footer>/g,'')
    .replace(/<h1\b([^>]*)>/g,'<h2$1>').replace(/<\/h1>/g,'</h2>');
  const isResults = kind === 'results';
  return `<details class="avb-r9-legacy" id="legacy-${kind}"><summary>${isResults?'Previous result families and proof diagrams · v1.0.0':'Previous overview, definitions and reading routes · v1.0.0'}</summary><p class="avb-r9-legacy-note">This earlier source-bound reading view retains its original statements, mathematical scope and fragment links. It is separate from the R9 monograph results above.</p><div class="avb-current avb-r9-legacy-content">${body}</div></details>`;
}

/** A self-contained current main element for the atlas's existing loadPage shell. */
export function renderAvbR9Main(options = {}) {
  const c = context(options);
  const previous = renderers[c.route](c);
  let {body,toc} = options.sections ? joinReading(c,options.sections,previous) : previous;
  if(c.route==='/results/' && options.legacyResultsHTML){
    body += legacyReading(options.legacyResultsHTML,'results');
    if (!options.sections) toc = [...toc,['legacy-results','Previous results and diagrams']];
  }
  if(c.route==='/' && options.legacyOverviewHTML) body += legacyReading(options.legacyOverviewHTML,'overview');
  const pageURL = c.origin+P+c.route;
  const feedback = c.base+'/feedback/?'+new URLSearchParams({project:'adelic-riemann-roch',...(c.feedbackVersion?{version:c.feedbackVersion}:{}),page:pageURL});
  const tocHTML = toc.map(([id,label])=>`<li><a href="#${esc(id)}">${esc(label)}</a></li>`).join('');
  const sidebar = toc.length ? `<aside class="avb-r9-sidebar" aria-label="Reading navigation"><h2>On this page</h2><ul>${tocHTML}</ul><h2>Continue reading</h2><ul><li>${c.a('monographHTML','Read the monograph')}</li><li>${c.a('registry','Legacy permanent records')}</li><li>${c.a('collaborate','Collaborate')}</li></ul></aside>` : '';
  const breadcrumb = `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${esc(c.base)}/">OpenMath</a><span aria-hidden="true">/</span><a href="${esc(c.base)}/research/">Research</a><span aria-hidden="true">/</span>${c.route==='/'?'<span aria-current="page">AVB</span>':c.a('overview','AVB')}</nav>`;
  const utility = `<span class="avb-r9-project-utility">${c.a('registry','Permanent records')}<a href="${esc(c.base+P)}${options.sections?'/theory/search/':'/search/'}">Search</a></span>`;
  const compactHeader = options.sections && ['/', '/theory/', '/results/'].includes(c.route);
  const projectHeader = compactHeader
    ? `<div class="avb-r9-project-bar">${breadcrumb}${utility}</div>`
    : `${breadcrumb}<div class="avb-r9-project-bar">${c.a('overview',options.sections ? sharedTitle : 'Adelic Arithmetic Riemann–Roch','class="avb-r9-project-name"')}${utility}</div>`;
  return `<main id="main-content" class="wrap avb-page avb-r9-page${c.route==='/'?' avb-r9-home':''}" data-avb-reading-edition="${esc(c.monographEdition)}">
    ${projectHeader}
    ${renderAvbR9Navigation(c)}
    ${toc.length?'<details class="avb-r9-mobile-toc"><summary>On this page</summary><ul>'+tocHTML+'</ul></details>':''}
    <div class="avb-r9-layout${toc.length?'':' avb-r9-layout-wide'}"><article class="avb-article avb-r9-article">${body}
      <footer class="avb-r9-reading-footer"><p><a href="${esc(feedback)}">Discuss or report an issue on this page</a> · ${c.a('reviewScope','Sources and review scope')}</p><p>${options.sections?'Common guide · '+guideEdition+' · Source editions retain their own hypotheses, labels and scope.':'R9 is a source-reviewed reading edition. It does not change the canonical registry or the OPEN status of AVB-000218.'}</p></footer>
    </article>${sidebar}</div>
  </main>`;
}

/** Reuse an already rendered atlas shell; do not pass an asynchronous delivery stub. */
export function renderAvbR9Page(template, options = {}) {
  const c = context(options), meta = metadata[c.route];
  if (!/<main\b[\s\S]*?<\/main>/.test(template)) throw new Error('AVB R9 requires a complete atlas page shell');
  if (/src="[^"]*\/avb-reader\.mjs/.test(template)) throw new Error('Use the complete atlas shell, not the AVB progressive delivery stub');
  const canonical = c.origin+P+c.route;
  let html = template.replace(/<main\b[\s\S]*?<\/main>/, () => renderAvbR9Main(options));
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>'+esc(meta.title)+' — AVB | OpenMath</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g, '$1'+esc(meta.description)+'$2')
    .replace(/(<meta property="og:title" content=")[^"]*(")/, '$1'+esc(meta.title)+' — AVB | OpenMath$2')
    .replace(/(<link rel="canonical" href=")[^"]*(")/, '$1'+esc(canonical)+'$2')
    .replace(/(<meta property="og:url" content=")[^"]*(")/, '$1'+esc(canonical)+'$2')
    .replace(/<meta name="robots" content="noindex,follow">/g,'');
  if (!html.includes('/assets/avb-r9.css')) html = html.replace('</head>', `<link rel="stylesheet" href="${esc(c.base)}/assets/avb-r9.css"></head>`);
  if (options.sections) {
    if (['/','/theory/','/results/'].includes(c.route)) {
      const prefix=esc(c.base)+'/assets/';
      html=html.replace('</head>', '<link rel="stylesheet" href="'+prefix+'avb-results-overview.css"><link rel="stylesheet" href="'+prefix+'avb-theory-atlas.css"><script defer src="'+prefix+'avb-theory-atlas.js"></script></head>');
    }
  }
  return html;
}
