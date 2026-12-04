import {renderCompactMath} from './avb-static-math.mjs';
import {overviewSynopsis} from './avb-overview-synopsis.mjs';
import {readerLayers, layerForTopic, earlierSubjects, definitionAnchor} from './avb-reader-layers.mjs';
import {normalizeAvbMath} from './avb-math.mjs';
import {atlasPath, books, source, topicRoute, theoryCatalogue, owningTopic} from './avb-theory-sources.mjs';
import {projectPath, sharedTitle, guidePath} from './avb-reader-paths.mjs';

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mathCache=new Map();
function math(tex, display = false){
  const key = (display ? 'display:' : 'inline:') + tex;
  if (!mathCache.has(key)) {
    const expression = normalizeAvbMath(tex);
    mathCache.set(key, renderCompactMath(expression, display, {retainAnnotation:true}));
  }
  return mathCache.get(key);
}
function prose(s){
  return s.split(/(\$[^$\n]+\$|\\\([\s\S]*?\\\))/).map(t=>t.startsWith('$')?math(t.slice(1,-1)):t.startsWith('\\(')?math(t.slice(2,-2)):esc(t)).join('');
}
const eq=t=>'<div class="avb-atlas-equation" tabindex="0" role="region" aria-label="Mathematical formula">'+math(t,true)+'</div>';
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
const layerNumbers=['I','II','III','IV','V','VI'];
const layerName=layer=>layerNumbers[readerLayers.indexOf(layer)]+' · '+layer.short;
const layerFragment=layer=>'layer-'+layer.id;
const subjectAliases=layer=>(earlierSubjects[layer.id]??[]).map(id=>'<span id="question-'+id+'" class="avb-reader-target"></span>').join('');
const featureSlugs=['common-actual-tests','prescribed-green-curvature','intrinsic-arithmetic-chow-ring','point-and-regulator','evaluated-metric-riemann-roch','finite-grid-completion'];

function layerMap(){
  const href=layer=>'#'+layerFragment(layer);
  const symbols=[forms`B_{\rm act}`, forms`(Z,g)`, forms`f_*`, forms`\overline E`, forms`A_{f,b,P}`, forms`M_\beta`];
  const column=(label,layers)=>'<section><h3>'+label+'</h3><ol>'+layers.map(layer=>{
    const i=readerLayers.indexOf(layer);
    return '<li><a href="'+esc(href(layer))+'"><span class="avb-layer-number">'+layerNumbers[i]+'</span><span>'+esc(layer.short)+'</span><span class="avb-map-symbol" aria-hidden="true">'+math(symbols[i])+'</span></a></li>';
  }).join('')+'</ol></section>';
  return '<nav class="avb-layer-map" aria-label="Six layers of the theory">'+column('At a non-Archimedean place',readerLayers.slice(0,3))+column('Over a number field',readerLayers.slice(3))+'</nav>';
}

function topicList(c,layer){
  return '<ul class="avb-atlas-topics">'+layer.topics.map(slug=>{
    const {unit,code}=subjects.get(slug);
    return '<li><span class="avb-topic-source">'+esc(books[code].short)+'</span>'+topicLink(c,unit)+'</li>';
  }).join('')+'</ul>';
}

function glossary(){
  const definitions=readerLayers.flatMap(layer=>layer.definitions).sort((a,b)=>a.term.localeCompare(b.term,'en'));
  return '<details class="avb-glossary" id="glossary"><summary>Index of definitions ('+definitions.length+')</summary><ul>'+
    definitions.map(def=>'<li><a href="#'+definitionAnchor(def)+'">'+esc(def.term)+'</a></li>').join('')+'</ul></details>';
}

function theoryLayer(c,layer,i){
  const feature=subjects.get(featureSlugs[i]).unit;
  const cite=item=>sourceLink(c,...item.source)+(item.recordId?' · '+link(c.base,projectPath+'/results/'+item.recordId+'/',item.recordId):'');
  const definitions=layer.definitions.map(def=>'<div id="'+definitionAnchor(def)+'" class="avb-definition"><dt>'+esc(def.term)+'</dt><dd><p>'+prose(def.body)+'</p>'+
    (def.formula?eq(def.formula):'')+'<p class="avb-source-note">'+cite(def)+'</p></dd></div>').join('');
  const namedResult=(item,tag)=>'<'+tag+'>'+esc(item.title)+'</'+tag+'><p>'+prose(item.body)+'</p>'+(item.formula?eq(item.formula):'');
  const notes=(layer.notes??[]).map(note=>'<section class="avb-layer-note">'+namedResult(note,'h4')+'<p class="avb-source-note">'+cite(note)+'</p></section>').join('');
  return '<section class="avb-theory-layer" id="'+layerFragment(layer)+'">'+subjectAliases(layer)+'<header><span class="avb-layer-number">'+layerNumbers[i]+'</span><h2>'+esc(layer.title)+'</h2></header>'+
    '<p class="avb-layer-summary">'+prose(layer.summary)+'</p><h3 id="definitions-'+layer.id+'">Definitions</h3><dl class="avb-definitions">'+definitions+'</dl>'+
    '<section class="avb-layer-result">'+namedResult(layer.result,'h3')+'<nav class="avb-atlas-cites">'+cite(layer.result)+link(c.base,topicRoute(feature)+'#proof-diagram','Proof diagram')+'</nav></section>'+notes+
    '<details class="avb-layer-topics"><summary>'+layer.topics.length+' topics and proof diagrams</summary>'+topicList(c,layer)+'</details>'+
    (readerLayers[i+1]?'<p class="avb-next-layer"><a href="#'+layerFragment(readerLayers[i+1])+'">Continue to '+esc(layerName(readerLayers[i+1]))+' →</a></p>':'')+'</section>';
}

function sourceIndex(c){
  return '<section class="avb-source-index" id="source-results-index"><h2>Index by source edition</h2>'+Object.entries(books).map(([code,book])=>{
    const list=book.topics.map(t=>'<li>'+topicLink(c,t)+'</li>').join('');
    return '<section class="avb-source-group" id="book-'+code+'"><h3>'+esc(book.name)+'</h3>'+
      '<p>'+link(c.base,book.path,'Read '+book.edition)+'</p><details class="avb-atlas-contents"><summary>'+book.topics.length+' topics in source order</summary><ul class="avb-atlas-topics">'+list+'</ul></details>'+
      editionResultIndex(c,code)+'</section>';
  }).join('')+'</section>';
}
const openRecord=projectPath+'/results/AVB-000218/';

// Links published by earlier Overviews follow their subject into the full reader.
// A fragment opens a normal link when scripts are disabled.
function overviewBookmarks(c){
  const targets=[
    ['shared-reading-paths',atlasPath+'#arithmetic-dependencies','The six layers of Theory'],
    ['arithmetic-dependencies',atlasPath+'#arithmetic-dependencies','The structure of the theory'],
    ['avb-map-title',atlasPath+'#avb-map-title','The theory and its proofs'],
    ['avb-point-heading',guidePath+'/','The common guide'],
    ['running-example',topicRoute(subjects.get('projective-line-calculations').unit),'The arithmetic projective line'],
  ];
  for(const layer of readerLayers){
    targets.push([layerFragment(layer),atlasPath+'#'+layerFragment(layer),layer.title]);
    for(const id of earlierSubjects[layer.id]??[])targets.push(['question-'+id,atlasPath+'#question-'+id,layer.title]);
  }
  for(const [code,book] of Object.entries(books))targets.push(['book-'+code,atlasPath+'#book-'+code,book.name]);
  return '<div class="avb-synopsis-bookmarks">'+targets.map(([id,href,label])=>
    '<a data-avb-bookmark id="'+esc(id)+'" href="'+esc(c.base+href)+'">'+esc(label)+' →</a>').join('')+'</div>';
}

export function renderAtlasOverview(c){
  const {lead,concepts,results,literature,goal}=overviewSynopsis;
  const conceptRows=concepts.map(item=>{
    const term=item.definition?link(c.base,atlasPath+'#def-'+item.definition,item.term):sourceLink(c,...item.source,item.term);
    const record=item.recordId?'<p class="avb-synopsis-references">'+link(c.base,projectPath+'/results/'+item.recordId+'/',item.recordId)+'</p>':'';
    return '<div class="avb-synopsis-term"><dt>'+term+'</dt><dd><p>'+prose(item.body)+'</p>'+
      (item.formula?eq(item.formula):'')+record+'</dd></div>';
  }).join('');
  const findings=results.map(item=>{
    const unit=subjects.get(item.topic).unit;
    const further=item.extraTopic?'<p class="avb-synopsis-references">'+topicLink(c,subjects.get(item.extraTopic).unit)+'</p>':'';
    return '<section><h3>'+link(c.base,topicRoute(unit),item.title)+'</h3><p>'+prose(item.body)+'</p>'+further+'</section>';
  }).join('');
  const comparisons=literature.map(item=>{
    const refs=item.references.map(ref=>link('',ref.href,ref.title)).join(' · ');
    return '<section><h3>'+esc(item.title)+'</h3><p>'+prose(item.body)+'</p><p class="avb-synopsis-references">'+refs+' · '+sourceLink(c,...item.source,'Monograph discussion')+'</p></section>';
  }).join('');
  return `<header class="avb-atlas-front avb-synopsis-front"><h1>${esc(sharedTitle)}</h1><p class="avb-atlas-deck">${prose(lead)}</p>
  <nav class="avb-synopsis-nav" aria-label="On this page"><a href="#project-concepts">Project definitions</a><a href="#shared-results">Main results</a><a href="#literature">Related work</a><a href="#long-term-goal">Research goal</a></nav></header>
  ${overviewBookmarks(c)}
  <section class="avb-synopsis-section" id="project-concepts"><h2>Objects defined in the project</h2>
  <dl class="avb-synopsis-definitions">${conceptRows}</dl></section>
  <section class="avb-synopsis-section" id="shared-results"><h2>Main results</h2>
  <div class="avb-synopsis-findings">${findings}</div>
  <p class="avb-synopsis-references">${link(c.base,atlasPath+'#source-results-index','Complete result index and proofs')} · ${link(c.base,projectPath+'/theory/applications/','Worked examples')}</p></section>
  <section class="avb-synopsis-section" id="literature"><h2>Relation to earlier work</h2><div class="avb-synopsis-literature">${comparisons}</div></section>
  <section class="avb-synopsis-section avb-synopsis-goal" id="long-term-goal"><h2>Long-term goal</h2><p>${prose(goal)}</p>
  <p class="avb-synopsis-references">${link(c.base,openRecord,'AVB-000218 · Open conjecture')} · ${sourceLink(c,'guide','comparisons','Comparison problems')} · ${link(c.base,projectPath+'/monograph/','The two monographs')}</p></section>`;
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
  return `<header class="avb-atlas-front"><h1>Theory</h1>
  <p class="avb-atlas-deck">A model norm on a line bundle gives a local Green function and a finite-place metric on an adelic line. These two uses of the same norm meet in the divisor equation.</p></header>
  <section id="arithmetic-dependencies"><h2 id="avb-map-title">From a model norm to the Riemann–Roch isometry</h2>
  <p>For a rational section ${math('s')}, its local weight away from the divisor is ${math(forms`g_{s,v}=-\log\lVert s\rVert_v`)}. The first three layers construct arithmetic intersections from local cycles, forms and Green currents. The last three introduce the global regulator, the determinant metric and the conditions for passing to limits.</p>
  ${layerMap()}
  <p class="avb-map-bridge">${link(c.base,topicRoute(subjects.get('projective-line-calculations').unit),'Worked example on the projective line')} · ${link(c.base,openRecord,'AVB-000218 · Open conjecture')}</p></section>
  ${glossary()}<div id="guide-sections">${readerLayers.map((layer,i)=>theoryLayer(c,layer,i)).join('')}</div>${sourceIndex(c)}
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
  const layer=layerForTopic.get(t.slug);
  const edges=diagram.edges.map(([from,to,why])=>{
    const a=diagram.nodes.find(n=>n[0]===from),b=diagram.nodes.find(n=>n[0]===to);
    return `<li><span>${esc(a[1])} → ${esc(b[1])}</span> ${prose(why)}</li>`;
  }).join('');
  return `<header class="avb-atlas-front"><p class="avb-atlas-source">${esc(book.short)} · ${esc(book.edition)}</p><h1>${esc(t.title)}</h1><p class="avb-atlas-deck">${prose(t.overview)}</p></header>
  <p class="avb-topic-definitions">${link(c.base,atlasPath+'#definitions-'+layer.id,layerName(layer)+' · Definitions')}</p>
  ${eq(t.formula)}<nav class="avb-atlas-cites avb-unit-jumps" aria-label="In this theory"><a href="#statement">Statement and hypotheses</a><a href="#proof-diagram">Proof diagram ↓</a>${sourceResults?'<a href="#source-results">Original results</a>':link(c.base,primary.href,'Fixed source')}</nav>
  <section class="avb-unit-statement" id="statement"><h2>Statement and hypotheses</h2><p>${prose(t.statement)}</p>
  <nav class="avb-atlas-cites">${link(c.base,primary.href,'Read the source statement')}${primary.proofHref?link(c.base,primary.proofHref,'Read the proof'):''}</nav></section>
  <section class="avb-unit-diagram" id="proof-diagram"><h2>Proof diagram</h2>
  ${diagramSVG(c,code,t,false)}${diagramSVG(c,code,t,true)}
  <details><summary>Read the individual inferences</summary><ol>${edges}</ol></details></section>
  ${relatedReading(c,t.slug)}${sourceResults}
  <section class="avb-unit-references"><h2>Sources and further reading</h2><nav class="avb-atlas-cites">${[...new Set(t.sources)].map(k=>sourceLink(c,code,k)).join('')}</nav>
  <p class="avb-related-question">${link(c.base,atlasPath+'#'+layerFragment(layer),layer.title)}</p>
  <p>${link(c.base,atlasPath+'#book-'+code,'All '+book.short.toLowerCase()+' topics')} · ${link(c.base,book.path,'Complete reading edition')} · ${link(c.base,projectPath+'/collaboration/','Collaborate')}</p></section>`;
}
function editionResultIndex(c,code){
  if(code==='guide')return '';
  const chunks=[];
  for(const t of books[code].topics){
    const rows=theoryCatalogue().byUnit.get(t.slug).filter(r=>primaryKinds.includes(r.kind));
    if(rows.length)chunks.push('<li><strong>'+esc(t.title)+'</strong><ul>'+rows.map(r=>'<li>'+link(c.base,topicRoute(t)+'#'+idKey(r.key),r.kind+' '+r.number+' · '+r.title)+'</li>').join('')+'</ul></li>');
  }
  return '<details class="avb-individual-list"><summary>Individual theorems, propositions and corollaries</summary><ul>'+chunks.join('')+'</ul></details>';
}
