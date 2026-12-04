import katex from 'katex';
import {researchQuestions} from './avb-research-questions.mjs';
import {avbMathMacros,normalizeAvbMath} from './avb-math.mjs';
import {atlasPath, books, source, topicRoute, theoryCatalogue, owningTopic} from './avb-theory-sources.mjs';
import {projectPath, sharedTitle, guidePath} from './avb-reader-paths.mjs';

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mathCache=new Map();
function math(tex){
  if(!mathCache.has(tex))mathCache.set(tex,katex.renderToString(normalizeAvbMath(tex),{output:'mathml',throwOnError:true,strict:'ignore',macros:avbMathMacros}).replace(/^<span class="katex"/, '<span class="katex" data-avb-static-math="true"'));
  return mathCache.get(tex);
}
function prose(s){
  return s.split(/(\$[^$\n]+\$|\\\([\s\S]*?\\\))/).map(t=>t.startsWith('$')?math(t.slice(1,-1)):t.startsWith('\\(')?math(t.slice(2,-2)):esc(t)).join('');
}
const eq=t=>'<div class="avb-atlas-equation" tabindex="0" role="region" aria-label="Mathematical formula">'+math(t)+'</div>';
const link=(base,href,title)=>'<a href="'+esc(base+href)+'">'+esc(title)+'</a>';
const shortCode={NA:'Local',R9:'R9',guide:'Guide'};
const primaryKinds=['principal','theorem','proposition','corollary'];
const idKey=k=>'statement-'+k;
const topicLink=(c,t)=>link(c.base,topicRoute(t),t.title);

function sourceLink(c,code,key,caption){
  const m=source(code,key);
  return link(c.base,m.href,caption??(shortCode[m.code]+' · '+(m.number?m.kind+' '+m.number:m.title??key)));
}

const forms=String.raw;
const subjects=new Map(Object.entries(books).flatMap(([code,book])=>book.topics.map(unit=>[unit.slug,{unit,code}])));
const questionsByTopic=new Map();
for(const question of researchQuestions){
  if(!question.topics.includes(question.featured))throw Error('Missing featured result for '+question.id);
  for(const slug of question.topics){
    if(!subjects.has(slug)||questionsByTopic.has(slug))throw Error('Invalid reading assignment for '+slug);
    questionsByTopic.set(slug,question);
  }
}
if(questionsByTopic.size!==subjects.size)throw Error('The mathematical reading order is incomplete');

function readingQuestions(c,overview){
  return researchQuestions.map(question=>{
    const items=question.topics.map(slug=>{
      const {unit,code}=subjects.get(slug);
      return '<li><span class="avb-topic-source">'+esc(books[code].short)+'</span>'+topicLink(c,unit)+(overview?'<p>'+prose(unit.overview)+'</p>':'')+'</li>';
    }).join('');
    const featured=subjects.get(question.featured).unit;
    const list='<ul class="avb-atlas-topics">'+items+'</ul>';
    return '<section class="avb-reading-question" id="question-'+question.id+'"><h2>'+esc(question.title)+'</h2><p>'+prose(question.overview)+'</p>'+
      '<div class="avb-overview-formula">'+eq(question.formula)+link(c.base,topicRoute(featured),question.caption)+'</div>'+
      (overview?'<details class="avb-atlas-contents"><summary>Read the '+question.topics.length+' topic summaries</summary>'+list+'</details>':list)+'</section>';
  }).join('');
}
const questionNav=()=>'<nav class="avb-question-nav" aria-label="Mathematical topics">'+researchQuestions.map(q=>'<a href="#question-'+q.id+'">'+esc(q.short)+'</a>').join('')+'</nav>';
function sourceIndex(c,overview){
  return '<section class="avb-source-index"><h2>Index by source edition</h2>'+Object.entries(books).map(([code,book])=>{
    const list=book.topics.map(t=>'<li>'+topicLink(c,t)+'</li>').join('');
    return '<section class="avb-source-group" id="book-'+code+'"><h3>'+esc(book.name)+'</h3>'+
      '<p>'+link(c.base,book.path,'Read '+book.edition)+'</p><details class="avb-atlas-contents"><summary>'+book.topics.length+' topics in source order</summary><ul class="avb-atlas-topics">'+list+'</ul></details>'+
      (overview?overviewResultIndex(c,code):'')+'</section>';
  }).join('')+'</section>';
}
const openRecord=projectPath+'/results/AVB-000218/';

function projectiveExample(c){
  return `<section id="running-example" class="avb-math-story"><h2>The hyperplane line bundle on the arithmetic projective line</h2>
  <p>The section ${math('s=X_0')} of ${math(String.raw`\mathcal O(1)`)} on the projective line over the integers vanishes along [0:1], a point of degree one on each fibre. A metric on the line assigns a weight to this same section away from its zero.</p>
  <section><h3>The model norm gives the local Green function</h3>
  <p>On the chart ${math('X_0\\ne 0')}, write ${math('z=X_1/X_0')}. The standard integral model gives the weight in the first formula. Its Green current satisfies the second identity on the whole analytic curve, including the point at infinity.</p>
  ${eq(String.raw`g_p=-\log\lVert s\rVert_p=\log\max(1,|z|_p)`)}
  ${eq(String.raw`D[g_p]+\delta_{[0:1]}=I\,c_1(\overline{\mathcal O(1)}_p)`)}
  <p>Both monographs take a generator of the model lattice to have norm one. They therefore give the same weight, and integration against the same compactly supported test forms identifies their divisor currents. Multiplying the norm by a positive constant adds a constant to the weight and preserves its curvature.</p>
  <nav class="avb-atlas-cites">${sourceLink(c,'R9','wone:generated-norm','The model norm')}${sourceLink(c,'guide','model-line-comparison','The common Green identity')}</nav></section>
  <section><h3>A single rational scalar acts at every place</h3>
  <p>The obstruction to assembling local quotients is already visible over ${math(String.raw`\operatorname{Spec}\mathbf Z`)}. Give a rational line the lattice ${math(String.raw`p^{-1}\mathbf Zs`)} and take ${math(String.raw`\lVert s\rVert_\infty=1`)}. Its weight ${math(String.raw`\log p`)} vanishes in the native arithmetic quotient at ${math('p')}. Its global degree is still ${math(String.raw`\log p`)}. Changing the section to ${math('qs')} uses one rational scalar ${math('q')} everywhere. Each finite weight changes by ${math(String.raw`-\log|q|_p`)} and the infinite squared-norm weight by ${math(String.raw`-2\log|q|_\infty`)}. The product formula makes the global degree independent of that choice.</p>
  <nav class="avb-atlas-cites">${sourceLink(c,'guide','point-quotient','Compute the global relation and its kernel')}</nav></section>
  <section><h3>The Euler correction contributes to the determinant degree</h3>
  <p>For the projection to ${math(String.raw`\operatorname{Spec}\mathbf Z`)}, take ${math(String.raw`\mathcal O(m)`)} with the standard finite lattices, the Fubini–Study metric at infinity and the quotient tangent metric. For every integer twist the specified comparison gives</p>
  ${eq(String.raw`\widehat{\deg}\,\lambda^h(\mathcal O(m))=\tfrac14m^2+\tfrac12m+\tfrac16.`)}
  <p>At twist zero the Deligne pairing contributes ${math('5/24')} and the Euler–Todd correction contributes ${math('-1/24')}. Their sum gives the constant term ${math('1/6')}. It depends on the metric on the comparison line. Adding a constant to a Green weight leaves its differential unchanged.</p>
  <nav class="avb-atlas-cites">${sourceLink(c,'R9','pn:small-dimensions','The projective-space calculation')}${sourceLink(c,'guide','projective-line','Compare the local and global calculations')}</nav></section></section>`;
}

export function renderAtlasOverview(c){
  return `<header class="avb-atlas-front"><h1>${esc(sharedTitle)}</h1>
  <p class="avb-atlas-deck">Riemann–Roch relates cohomology to intersections. Our goal is to lift its algebraic comparison to a coherent isometry for controlled adelic families, place by place.</p>
  ${eq(String.raw`\lVert\rho_f(E)\rVert_v=\frac{\lVert\rho_f(E)t\rVert_{\mathrm{int},v}}{\lVert t\rVert_{\lambda^h,v}}`)}
  <nav class="avb-question-nav" aria-label="Introduction"><a href="#shared-results">Motivation</a><a href="#running-example">The projective line</a><a href="#long-term-goal">Long-term goal</a><a href="#shared-reading-paths">Theory by subject</a></nav></header>
  <section id="shared-results" class="avb-atlas-intro"><h2>The norm of the Riemann–Roch isomorphism</h2>
  <p>In determinant form, algebraic Riemann–Roch gives a specified map ${math(String.raw`\rho_f(E)`)} from the determinant of cohomology to a characteristic intersection line. Integral lattices at finite places and Hermitian data at infinity enter the independent metrics on these lines. The displayed ratio measures that map on any nonzero vector ${math('t')} in a fibre of the determinant line.</p>
  <p>Even on a line over ${math(String.raw`\mathbf Q(\sqrt 2)`)}, the degree loses information about a specified map. Multiplication by the unit ${math(String.raw`1+\sqrt 2`)} preserves every finite lattice. At the two real embeddings its absolute values are ${math(String.raw`1+\sqrt 2`)} and ${math(String.raw`\sqrt 2-1`)}. Their product is one, although the map changes the norm at each embedding. The equality of total degrees thus leaves the two local norms undetermined.</p>
  <details class="avb-atlas-contents"><summary>Mathematical background and sources</summary><p>Gillet–Soulé arithmetic intersection theory couples algebraic cycles with Green data at infinity. The δ-form calculus of Gubler–Künnemann and Mihatsch supplies analytic tests at finite places. The algebraic Deligne–Riemann–Roch transformation of Eriksson and Freixas i Montplet supplies the map whose metric is studied here. Homogeneous analytic torsion enters the independent metric on the direct image.</p>
  <nav class="avb-atlas-cites">${sourceLink(c,'NA','rev:introduction','Local analytic foundations')}${sourceLink(c,'R9','intro:literature','The algebraic and arithmetic background')}</nav></details></section>
  ${projectiveExample(c)}
  <section class="avb-research-goal" id="long-term-goal"><h2>The model theorem and the adelic conjecture</h2>
  <p>In the local arithmetic ring, secondary representatives are taken modulo the original boundaries and native principal relations. On a positive-dimensional variety in the common finite-place domain, a line on the same regular flat projective model gives the same norm in both constructions. The resulting Green equation for its divisor holds on every compact actual test of complementary degree. The adelic isometry theorem applies when both maps in the evaluated Riemann–Roch comparison admit actual two-tower witnesses. With the marked direct image, marked tangent complex and full homogeneous torsion correction, the specified map has norm one at every place.</p>
  <p>In higher weight the finite-place comparison requires characteristic forms on parameter families, compatible anomaly and transport formulas, and an independent relative correction. <a href="${esc(c.base+source('R9','cmp:ring').href)}">Hypotheses of the higher comparison</a></p>
  <p>The conjecture extends the target to the whole algebraic line-distribution transformation for controlled adelic perfect complexes and oriented smooth projective maps. The isometries must respect composition, exact triangles, eligible base change and controlled limits. To extend the finite-place comparison to this setting, one must realize a single global regulator in the local complexes and evaluate the relative secondary class, including its constant.</p>
  <nav class="avb-atlas-cites">${sourceLink(c,'R9','intro:main','The model theorem and its hypotheses')}${sourceLink(c,'guide','comparisons','The missing comparisons')}${link(c.base,openRecord,'AVB-000218 · Open conjecture')}</nav></section>
  <div id="shared-reading-paths"><h2>Theory by subject</h2>${questionNav()}</div>
  ${readingQuestions(c,true)}${sourceIndex(c,true)}
  <section class="avb-atlas-end" id="arithmetic-dependencies"><h2 id="avb-map-title">Read the proofs</h2>
  <nav class="avb-atlas-cites">${link(c.base,atlasPath,'All theories and proof diagrams')}${c.a('monograph','The two monographs')}${c.a('collaborate','Collaborate')}</nav>
  <p id="avb-point-heading">${link(c.base,guidePath+'/','The common guide, with complete comparison arguments')}</p></section>`;
}

// The old reading fragments have ordinary targets even without JavaScript.
const guideUnit={conventions:'common-actual-tests',notation:'common-actual-tests','actual-tests':'common-actual-tests','common-tests':'common-actual-tests',secondary:'original-secondary-boundaries','secondary-kernel':'original-secondary-boundaries','model-lines':'model-line-green-equation','model-line-comparison':'model-line-green-equation',applications:'point-and-regulator','point-quotient':'point-and-regulator','projective-line':'projective-line-calculations'};
function destinations(route){
  const joint=slug=>atlasPath+slug+'/';
  const bound=(code,key)=>topicRoute(owningTopic(code,key));
  const local=bound('NA','r10pmp:proper-projection'),metric=bound('R9','cal:main'),kernel=joint('original-secondary-boundaries'),examples=joint('point-and-regulator');
  if(route==='/results/')return {
    'local-results':local,'avb-local-result-title':local,'result-metric-rr':metric,'avb-metric-result-title':metric,'comparison-results':kernel,'avb-comparison-title':kernel,
    'result-calculations':examples,'avb-calculation-title':examples,'metric-riemann-roch':metric,'determinant-polynomials':bound('R9','det:newton'),'finite-grid-completion':bound('R9','poly:completion'),'more-r9-results':atlasPath+'#book-R9',
  };
  return {...Object.fromEntries(Object.entries(guideUnit).map(([id,slug])=>[id,joint(slug)])),'local-intersection':local,projective:bound('NA','r10ipb:arithmetic-decomposition'),'metric-rr':metric,'structural-obstructions':guidePath+'/#structural-obstructions',comparisons:guidePath+'/#comparisons',foundations:bound('R9','geo:two-tower'),'intersection-lines':bound('R9','met:full-structural'),'metric-comparison':metric,functoriality:local,'determinants-and-limits':bound('R9','poly:completion'),'secondary-theory':kernel,examples};
}
function bookmarks(c,route){
  return '<nav class="avb-atlas-aliases" aria-label="Earlier reading links">'+Object.entries(destinations(route)).map(([id,url])=>`<a id="${id}" data-avb-bookmark href="${esc(c.base+url)}">${esc(id.replaceAll('-',' '))}</a>`).join('')+'</nav>';
}
export function renderAtlasDirectory(c){
  return `<header class="avb-atlas-front"><h1>Theory</h1><p class="avb-atlas-deck">The two monographs start from the same norm on a model line. They use it to construct local arithmetic intersections and to measure the adelic Riemann–Roch isomorphism.</p></header>
  <section id="arithmetic-dependencies"><h2 id="avb-map-title">Local weights and the adelic degree</h2>
  <p>For a rational section ${math('s')}, the local weight is defined off its divisor. Its differential enters the Green equation. The local intersection theory also keeps the secondary class modulo boundaries with primitives in the original complex. On the arithmetic point, two rational sections of a line differ by a single scalar. The product formula cancels its contribution to the adelic degree.</p>
  ${eq(forms`g_{s,v}=-\log\lVert s\rVert_v`)}
  <p>${link(c.base,projectPath+'/#running-example','Follow the projective line as a worked example')} · ${link(c.base,projectPath+'/#long-term-goal','Read the long-term goal')}</p></section>
  ${questionNav()}<div id="guide-sections">${readingQuestions(c,false)}</div>${sourceIndex(c,false)}
  <details class="avb-atlas-old"><summary>Earlier Theory bookmarks</summary>${bookmarks(c,'/theory/')}</details>`;
}
export function renderResultsBookmarks(c){
  return `<header class="avb-atlas-front"><h1>Results and proofs</h1><p>The results of both monographs are collected in ${link(c.base,atlasPath,'Theory')}. Earlier bookmarks below lead to their corresponding statements.</p></header>
  <p><a data-avb-root-target href="${esc(c.base+atlasPath)}">Open Theory →</a></p>${bookmarks(c,'/results/')}`;
}

function wrap(text,limit){
  const lines=[''];for(const word of text.split(/\s+/)){
    if(lines.at(-1)&&lines.at(-1).length+word.length+1>limit)lines.push('');
    lines[lines.length-1]+=(lines.at(-1)?' ':'')+word;
  }return lines;
}
function graphPositions(nodes,edges,small){
  const layer=new Map(),remaining=new Set(nodes.map(n=>n[0]));
  while(remaining.size){
    let progress=false;
    for(const id of [...remaining]){
      const deps=edges.filter(e=>e[1]===id).map(e=>e[0]);
      if(deps.some(d=>!layer.has(d)))continue;
      layer.set(id,deps.length?1+Math.max(...deps.map(d=>layer.get(d))):0);remaining.delete(id);progress=true;
    }
    if(!progress)throw Error('A proof diagram contains a cycle: '+[...remaining].join(', '));
  }
  const ranks=[];for(const node of nodes)(ranks[layer.get(node[0])]??=[]).push(node);
  const W=small?344:850;let y=16;const spots=new Map();
  for(const rank of ranks.filter(Boolean)){
    const perRow=small?2:3;
    for(let at=0;at<rank.length;at+=perRow){
      const row=rank.slice(at,at+perRow),width=Math.min(small?306:400,(W-24-(row.length-1)*18)/row.length);
      const labels=row.map(n=>wrap(n[1],Math.floor((width-24)/(small?6.5:7.8))));
      const height=Math.max(...labels.map(l=>l.length))*(small?16:19)+26;
      const left=(W-row.length*width-(row.length-1)*18)/2;
      row.forEach((n,i)=>spots.set(n[0],{x:left+i*(width+18),y,w:width,h:height,lines:labels[i]}));y+=height+(small?37:42);
    }
  }
  return {spots,w:W,h:y-(small?22:25)};
}
function diagramSVG(c,code,t,small){
  const {nodes,edges}=t.diagram,{spots,w,h}=graphPositions(nodes,edges,small),mark='arrow-'+(small?'small':'large');
  const arrows=edges.map(([a,b,why],i)=>{
    const u=spots.get(a),v=spots.get(b);const outgoing=edges.filter(e=>e[0]===a),incoming=edges.filter(e=>e[1]===b);
    const x=u.x+u.w*(outgoing.findIndex(e=>e[1]===b)+1)/(outgoing.length+1);
    const xx=v.x+v.w*(incoming.findIndex(e=>e[0]===a)+1)/(incoming.length+1);
    const y=u.y+u.h,yy=v.y,mid=(y+yy)/2;
    const side=xx>=x?w-5:5;
    const d=yy-y>65?`M ${x},${y} V ${y+10} H ${side} V ${yy-12} H ${xx} V ${yy-2}`:`M ${x},${y} C ${x},${mid} ${xx},${mid} ${xx},${yy-2}`;
    return `<path d="${d}" marker-end="url(#${mark})"><title>${i+1}. ${esc(why)}</title></path>`;
  }).join('');
  const boxes=nodes.map(([id,name,key])=>{
    const p=spots.get(id),href=c.base+source(code,key).href;
    return `<a href="${esc(href)}" aria-label="${esc(name)}"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="4"/><text x="${p.x+p.w/2}" y="${p.y+(p.h-(p.lines.length-1)*(small?16:19))/2+4}">${p.lines.map((l,i)=>`<tspan x="${p.x+p.w/2}" dy="${i?(small?16:19):0}">${esc(l)}</tspan>`).join('')}</text></a>`;
  }).join('');
  return `<svg class="avb-proof-svg ${small?'narrow':'wide'}" viewBox="0 0 ${w} ${h}" aria-label="${esc(t.title)} — proof diagram" role="group"><defs><marker id="${mark}" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="#527268"/></marker></defs><g class="edges">${arrows}</g>${boxes}</svg>`;
}
function resultRows(c,code,t){
  const rows=theoryCatalogue().byUnit.get(t.slug);if(!rows.length)return '';
  const seen=new Map();
  for(const row of rows){
    const id=row.body||row.key;
    if(!seen.has(id))seen.set(id,[]);
    seen.get(id).push(row);
  }
  return '<section class="avb-unit-records" id="source-results"><h2>Results in the fixed edition</h2>'+[...seen.values()].map(group=>{
    const r=group[0];
    return `<details class="avb-source-result" id="${esc(idKey(r.key))}"><summary><span>${esc(r.kind)} ${esc(r.number)}</span> ${esc(r.title)}</summary>
    ${group.slice(1).map(alias=>`<span id="${esc(idKey(alias.key))}"></span>`).join('')}
    <div data-avb-statement></div><p>${link(c.base,r.href,'Read in chapter context')}${r.proofHref?' · '+link(c.base,r.proofHref,'Proof'):''}</p></details>`;
  }).join('')+'</section>';
}
const companionReadings={
  'model-line-green-equation':['model-line-potentials','In a model frame the local generating sections determine the norm.'],
  'model-line-potentials':['model-line-green-equation','The negative logarithm of this norm gives the Green term in the local first Chern pair.'],
  'actual-metrized-picard-group':['model-line-green-equation','A marked identification measures the change of the first Chern pair.'],
  'original-secondary-boundaries':['intrinsic-comparison-kernel','Imposing native principal relations gives a further quotient of this kernel.'],
  'intrinsic-comparison-kernel':['original-secondary-boundaries','Before principal relations the kernel records forms that acquire primitives in the full current complex.'],
  'point-and-regulator':['arithmetic-point-lattices','A determinant lattice provides a second calculation of the global relation.'],
  'arithmetic-point-lattices':['point-and-regulator','The weight of a finite lattice can vanish in its local arithmetic quotient.'],
  'proper-projection-and-return':['proper-secondary-membership','On the adelic coefficient side, the secondary correction has its own membership test.'],
  'proper-secondary-membership':['proper-projection-and-return','For a local geometric image, arithmetic return is determined by its pushed curvature.'],
  'projective-line-calculations':['projective-space-determinants','The determinant calculation fixes the closed Euler constant in a prescribed frame.'],
  'projective-space-determinants':['projective-line-calculations','On the local projective line a test form detects the relative curvature term.'],
  'evaluated-metric-riemann-roch':['determinant-calibration','Specializing the outer map and the coefficient gives the determinant case.'],
  'determinant-calibration':['projective-line-calculations','On the standard arithmetic projective line the comparison gives an explicit degree polynomial.'],
  'finite-grid-completion':['controlled-pairing-limits','Common positive controls are one way to supply convergent grid metrics.'],
};
function relatedReading(c,slug){
  const related=companionReadings[slug];
  if(!related)return '';
  const [target,explanation]=related;
  return '<p class="avb-companion">'+esc(explanation)+' '+topicLink(c,subjects.get(target).unit)+'</p>';
}
export function renderTheoryUnit(c,code,t){
  const diagram=t.diagram,book=books[code],primary=source(code,t.sources[0]);
  const sourceResults=resultRows(c,code,t);
  const question=questionsByTopic.get(t.slug);
  const edges=diagram.edges.map(([from,to,why])=>{
    const a=diagram.nodes.find(n=>n[0]===from),b=diagram.nodes.find(n=>n[0]===to);
    return `<li><span>${esc(a[1])} → ${esc(b[1])}</span> ${prose(why)}</li>`;
  }).join('');
  return `<header class="avb-atlas-front"><p class="avb-atlas-source">${esc(book.short)} · ${esc(book.edition)}</p><h1>${esc(t.title)}</h1><p class="avb-atlas-deck">${prose(t.overview)}</p></header>
  ${eq(t.formula)}<nav class="avb-atlas-cites avb-unit-jumps" aria-label="In this theory"><a href="#statement">Statement and hypotheses</a><a href="#proof-diagram">Proof diagram ↓</a>${sourceResults?'<a href="#source-results">Original results</a>':link(c.base,primary.href,'Fixed source')}</nav>
  <section class="avb-unit-statement" id="statement"><h2>Statement and hypotheses</h2><p>${prose(t.statement)}</p>
  <nav class="avb-atlas-cites">${link(c.base,primary.href,'Read the source statement')}${primary.proofHref?link(c.base,primary.proofHref,'Read the proof'):''}</nav></section>
  <section class="avb-unit-diagram" id="proof-diagram"><h2>Proof diagram</h2>
  ${diagramSVG(c,code,t,false)}${diagramSVG(c,code,t,true)}
  <details><summary>Read the individual inferences</summary><ol>${edges}</ol></details></section>
  ${relatedReading(c,t.slug)}${sourceResults}
  <section class="avb-unit-references"><h2>Sources and further reading</h2><nav class="avb-atlas-cites">${[...new Set(t.sources)].map(k=>sourceLink(c,code,k)).join('')}</nav>
  <p class="avb-related-question">${link(c.base,atlasPath+'#question-'+question.id,question.title)}</p>
  <p>${link(c.base,atlasPath+'#book-'+code,'All '+book.short.toLowerCase()+' topics')} · ${link(c.base,book.path,'Complete reading edition')} · ${link(c.base,projectPath+'/collaboration/','Collaborate')}</p></section>`;
}
export function overviewResultIndex(c,code){
  if(code==='guide')return '';
  const chunks=[];
  for(const t of books[code].topics){
    const rows=theoryCatalogue().byUnit.get(t.slug).filter(r=>primaryKinds.includes(r.kind));
    if(rows.length)chunks.push('<li><strong>'+esc(t.title)+'</strong><ul>'+rows.map(r=>'<li>'+link(c.base,topicRoute(t)+'#'+idKey(r.key),r.kind+' '+r.number+' · '+r.title)+'</li>').join('')+'</ul></li>');
  }
  return '<details class="avb-individual-list"><summary>Individual theorems, propositions and corollaries</summary><ul>'+chunks.join('')+'</ul></details>';
}
