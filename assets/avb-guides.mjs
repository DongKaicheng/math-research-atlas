/** Reading routes over the current presentation of the AVB statements and relations. */
const P='/projects/adelic-riemann-roch',M=P+'/map/';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(href,label,cls='')=>`<a${cls?` class="${cls}"`:''} href="${esc(href)}">${esc(label)}</a>`;
const number=i=>String(i+1).padStart(2,'0');
export const avbGuideURL=guide=>M+guide.slug+'/';

const guideDescriptions = {
 'coefficients':'Under the stated regularization hypotheses, metrics on universal quotients give characteristic classes with Whitney and tensor identities.',
 'local-secondary':'Metric transgression and the marked tangent comparison determine the local secondary Riemann–Roch class under the stated analytic hypotheses. Its composition law retains closed terms.',
 'complete-outputs':'Over a complete discrete valuation ring, the cone determinant records the lattice and torsion of a bounded system. In the projective model setting, finite cohomology tests recover the output with its attaching maps.',
 'adelic-realization':'The norm of the marked determinant map at each calibrated stage relates two distance estimates. Identifying the full secondary class in the limit requires additional control of the orientations and endpoints.',
 'root-sector':'For a fixed line bundle, the determinant projection isomorphism identifies the norm of a model twist. The adelic construction uses a common model reference and finite support for the varying finite places.',
 'common-category':'AVB-000218 remains open. Its proposed category requires agreement on common objects, closure under the prescribed operations, and compatible unit factors for the marked maps.',
};
const panelTitles = {
 'secondary-construction':'The full secondary class and its closed components',
 'output-over-dvr':'The perfect telescope over a complete discrete valuation ring',
 'output-finite-tests':'Reconstruction from finite cohomology tests',
 'output-intrinsic':'The intrinsic test category',
 'adelic-calibration':'The finite-stage norm comparison',
 'adelic-norm-limit':'Convergence of the determinant norms',
 'adelic-full-endpoint':'The limiting norm and secondary class',
 'root-local-construction':'Determinant metrics of model twists',
 'root-global-realization':'Adelic realization on finite support',
 'common-overlap-and-closure':'Agreement on overlaps and closure under operations',
 'common-units-and-target':'Coherent unit factors',
};

export function avbGuideSections(guide){
 const open=guide.id==='common-category';
 return {
  conclusion:open?'Target and starting points':'Result and scope',
  'starting-point':'Hypotheses and constructions',
  'proof-route':open?'Proposed route':'Proof',
  'remaining-interface':'Open conditions',
  'guide-sources':'Statements and sources',
 };
}

/** Every selected relation brings all of its joint inputs and its conclusion. */
export function avbGuideView(data,{id,title,summary,relationIds,nodeIds=[]}){
 const selected=new Set(nodeIds),relations=new Map(data.logic.relations.map(r=>[r.id,r]));
 for(const key of relationIds){const r=relations.get(key);if(!r)throw Error('Unknown guide relation '+key);for(const id of [...r.from,r.to])selected.add(id);}
 return {id,title,description:summary,nodeIds:data.logic.nodes.filter(n=>selected.has(n.id)).map(n=>n.id),relationIds:[...relationIds],complete:false};
}
export function avbGuidePanels(guide){return guide.panels?.length?guide.panels:[{id:guide.id,title:'The argument and its scope',summary:guide.summary,relationIds:guide.relationIds}];}
export function avbResearchViews(data){
 if(!data.researchMap)return [];
 const r=data.researchMap;
 return [avbGuideView(data,{id:'principal',title:'Principal proof routes',summary:'Joint hypotheses and deductions for model metrics, complete outputs and determinant norms.',relationIds:r.principalRelationIds}),...r.guides.flatMap(g=>avbGuidePanels(g).map(p=>avbGuideView(data,{...p,id:'guide-'+g.id+'-'+p.id})))];
}
export function avbGuideMetadata(route,data){
 if(route==='/map/')return {title:'Research map',description:'Dependencies among characteristic classes, perfect direct images and determinant norms, with the open conditions for a common adelic category.'};
 const guide=data.researchMap?.guides.find(g=>route==='/map/'+g.slug+'/');
 return guide?{title:guide.title+' · Research guide',description:guideDescriptions[guide.id]??guide.summary}:undefined;
}
function sources(links){return (links||[]).map(s=>`<a data-avb-edition href="${esc(s.href)}">${esc(s.label)}</a>`).join(' · ');}
function guideNav(data,active){return `<nav class="avb-guide-navigation" aria-label="Research guides"><a class="avb-guide-nav-home" href="${data.formulaReader?P+'/results/#theorem-routes':M}">${data.formulaReader?'Logical diagrams with results':'Overall research map'}</a>${data.researchMap.groups.map(group=>`<div><p>${esc(group.title)}</p>${group.guideIds.map(id=>{const g=data.researchMap.guides.find(g=>g.id===id);return `<a href="${avbGuideURL(g)}"${active===g.id?' aria-current="page"':''}>${esc(g.title)}</a>`;}).join('')}</div>`).join('')}<div><p>Related reading</p>${a(P+'/supplement/','Additional mathematical theories')}${a(P+'/comparison/','Classical comparisons')}${a(P+'/plan/','Long-term research plan')}</div></nav>`;}
export function avbGuideNavigation(data,active){return guideNav(data,active);}
function resultLinks(guide,data){return (guide.resultSlugs||[]).map(slug=>{const r=data.featuredResults.find(r=>r.slug===slug);if(!r)throw Error('Unknown guide result '+slug);return `<li><span>${esc(r.label)}</span>${a(P+'/theorems/'+slug+'/',r.title)}</li>`;}).join('');}
export function avbResultGuideLinks(result,data){
 const guides=data.researchMap?.guides.filter(g=>g.resultSlugs.includes(result.slug))||[];
 return guides.length?`<p class="avb-guide-backlinks"><strong>Proof guides</strong> ${guides.map(g=>a(avbGuideURL(g),g.title+' →')).join(' · ')}</p>`:'';
}
function preview(guide,data,index){
 const sections=avbGuideSections(guide);
 return `<details class="avb-guide-preview" id="guide-${esc(guide.id)}">
 <summary><span class="avb-guide-number">${number(index)}</span><span><h3>${esc(guide.title)}</h3><span class="avb-guide-description">${esc(guideDescriptions[guide.id]??guide.summary)}</span></span><span class="avb-guide-plus" aria-hidden="true">+</span></summary>
 <div class="avb-guide-preview-body"><h4>${sections.conclusion}</h4>${guide.resultHtml.match(/<p>[\s\S]*?<\/p>/)?.[0]||guide.resultHtml}
 <ul class="avb-guide-results">${resultLinks(guide,data)}</ul><h4>${sections['remaining-interface']}</h4>${guide.remainingHtml}
 <p class="avb-guide-action">${a(avbGuideURL(guide),guide.id==='common-category'?'Proposed constructions and sources':'Proof and sources','button button-dark')}</p></div></details>`;
}
function mapLegend(){return `<div class="avb-map-legend"><span><i class="deduction"></i>Deduction / conditional deduction</span><span><i class="proof-input"></i>Proof input</span><span><i class="open-step"></i>Open step</span><span><i class="obstruction"></i>Blocked shortcut</span><p><strong>AND</strong> requires every input and the connection’s additional hypotheses. <strong>OR</strong> marks separately sufficient routes.</p></div>`;}
function overview(view,data,logicRenderer,{title,number:idx,open=false,canonicalPath,legend=false}={}){return `<details class="avb-map-overview" id="overview-${view.id}"${open?' open':''}><summary><span class="avb-guide-number">${idx}</span><span><h3>${esc(title||view.title)}</h3><span>${view.nodeIds.length} assertions · ${view.relationIds.length} explained connections</span></span><span class="avb-guide-plus" aria-hidden="true">+</span></summary><div class="avb-map-overview-body">${legend?mapLegend():''}${logicRenderer(data.logic,{view,bare:true,textOpen:false,textLink:view.complete?'#logical-relations':undefined,initialFit:true,...(canonicalPath?{canonicalPath}:{})})}</div></details>`;}

/** The same source-bound maps are embedded beside their results and problems.
 * Focused guide URLs remain valid; the redundant directory has no new graph. */
export function renderAvbEmbeddedResearchMap(data,{logicRenderer,programme=false}={}){
 if(!data.researchMap||!logicRenderer)throw Error('Research-map data and renderer required');
 const r=data.researchMap,canonicalPath=P+'/results/';
 if(programme){
  const guide=r.guides.find(guide=>guide.id==='common-category');
  const panelHTML=avbGuidePanels(guide).map((panel,index)=>{
   const view=avbGuideView(data,{...panel,id:'programme-'+panel.id});
   return `<details class="avb-formula-map" id="research-route-${esc(panel.id)}"><summary>${esc(panelTitles[panel.id]??panel.title)}</summary><div>${mapLegend()}${logicRenderer(data.logic,{view,canonicalPath,bare:true,textOpen:false,initialFit:true})}<p>${a(avbGuideURL(guide)+'#step-'+panel.id,'Full conditions and exact source arguments')}</p></div></details>`;
  }).join('');
  return `<div class="avb-embedded-map">${panelHTML}<details class="avb-formula-map" id="programme-logic"><summary>The complete programme diagram</summary><div>${mapLegend()}${logicRenderer(data.logic,{viewId:'programme',canonicalPath,bare:true,textOpen:false,initialFit:true})}</div></details><p>${a(P+'/results/#theorem-routes','Established results and the full logical graph')} · ${a(avbGuideURL(guide),'Common-category research guide')}</p></div>`;
 }
 const principal=avbResearchViews(data)[0],complete=data.logic.views.find(view=>view.complete);
 const compatibility=[['results','The principal results','#main-theorems'],['target','The open common category',P+'/conjectures/'],['programme','The research programme',P+'/plan/'],['supplement','Independent theories',P+'/supplement/']];
 return `<div class="avb-research-map avb-embedded-map"><div id="total-logic">${overview(principal,data,logicRenderer,{number:'01',canonicalPath,legend:true})}${overview(complete,data,logicRenderer,{number:'02',title:'Complete logical graph',canonicalPath,legend:true})}</div><details class="avb-formula-map" id="focused-guides"><summary>Focused proof guides</summary><div>${r.groups.map(group=>`<section id="route-group-${esc(group.id)}"><h3>${esc(group.title)}</h3>${group.guideIds.map(id=>{const guide=r.guides.find(guide=>guide.id===id);return preview(guide,data,r.guides.indexOf(guide));}).join('')}</section>`).join('')}</div></details><details class="avb-map-record-index avb-formula-map" id="record-index"><summary>Statements, connections and exact sources</summary><div><p>${esc(data.logic.scope)}</p><nav class="avb-map-previous-views" aria-label="Established reading destinations">${compatibility.map(([id,label,href])=>`<p id="logic-view-${id}">${a(href,label)}</p>`).join('')}</nav>${logicRenderer(data.logic,{recordsOnly:true,bare:true,canonicalPath})}<p>${a(P+'/map/#original-monograph-diagrams','Original monograph diagrams and explanations')}</p></div></details></div>`;
}

export function renderAvbResearchMap(data,{logicRenderer}={}){
 const r=data.researchMap;if(!r||!logicRenderer)throw Error('Research-map data and renderer required');
 const principal=avbResearchViews(data)[0],complete=data.logic.views.find(v=>v.complete);
 const prior=[['results','The four theorem families','/results/'],['target','The common adelic target','/map/common-category/'],['programme','The long-term programme','/plan/'],['supplement','Independent mathematical theories','/supplement/']];
 return `<div class="avb-research-map"><header class="avb-heading avb-map-hero"><h1>Research map</h1><p class="avb-deck">The diagrams relate characteristic classes, local secondary terms and integral direct images to determinant norms. The proposed common adelic category requires further comparisons on overlaps and coherent unit factors.</p><nav class="avb-map-entry-links" aria-label="Choose a reading level">${a('#total-logic','Overall logical map ↓')}${a('#focused-guides','Six focused guides')}${a('#record-index','Complete source index')}</nav></header><section id="total-logic" class="avb-map-total"><header><h2>Dependencies among the constructions</h2></header><div class="avb-map-legend"><span><i class="deduction"></i>Deduction</span><span><i class="proof-input"></i>Proof input</span><span><i class="open-step"></i>Open step</span><span><i class="obstruction"></i>Blocked shortcut</span><p><strong>AND</strong> requires every input and the connection’s additional hypotheses. <strong>OR</strong> marks separately sufficient routes.</p></div>${overview(principal,data,logicRenderer,{number:'01',open:true})}${overview(complete,data,logicRenderer,{number:'02',title:'Complete logical graph'})}<p class="avb-map-next">${a('#focused-guides','Proof guides')}${a('#record-index','Statements and arguments')}</p></section><div class="avb-map-layout"><aside class="avb-map-sidebar">${guideNav(data)}${a('#record-index','Complete source index')}</aside><div><section id="focused-guides" class="avb-focused-guides"><header><h2>Proofs and open constructions</h2></header>${r.groups.map(group=>`<section class="avb-guide-group" id="route-group-${esc(group.id)}"><h2>${esc(group.title)}</h2>${group.guideIds.map(id=>{const g=r.guides.find(g=>g.id===id);return preview(g,data,r.guides.indexOf(g));}).join('')}</section>`).join('')}</section><section class="avb-map-related"><h2>Beyond the principal routes</h2><div><h3>${a(P+'/supplement/','Independent mathematical theories')}</h3><p>Integral operations, curve potentials, normal lift windows and determinant interpolation have their own statements and proof routes. The supplement contains thirteen such families.</p></div><div><h3>${a(P+'/comparison/','Classical and non-Archimedean comparisons')}</h3><p>Each comparison specifies the invariant and the domain on which it is realized.</p></div><div><h3>${a(P+'/plan/','Long-term research plan')}</h3><p>The programme records proposed methods, acceptance criteria and obstructions for the open problems.</p></div></section><details class="avb-map-record-index" id="record-index"><summary><h2>Complete source index</h2><span>${data.logic.nodes.length} assertions · ${data.logic.relations.length} arguments and open steps</span><span class="avb-guide-plus" aria-hidden="true">+</span></summary><div><p>${esc(data.logic.scope)}</p><nav class="avb-map-previous-views" aria-label="Established reading destinations">${prior.map(([id,label,url])=>`<p id="logic-view-${id}">${a(P+url,label+' →')}</p>`).join('')}</nav>${logicRenderer(data.logic,{recordsOnly:true,bare:true})}</div></details></div></div></div>`;
}

export function renderAvbGuide(guide,data,{logicRenderer}={}){
 if(!guide||!data.researchMap||!logicRenderer)throw Error('Research guide data and renderer required');
 const index=data.researchMap.guides.indexOf(guide),panels=avbGuidePanels(guide),url=avbGuideURL(guide);
 const sections=avbGuideSections(guide);
 const proofPanels=panels.map((panel,i)=>{
  const title=panelTitles[panel.id]??panel.title;
  const view=avbGuideView(data,{...panel,title,id:'guide-'+guide.id+'-'+panel.id});
  return `<details class="avb-guide-proof-panel" id="step-${esc(panel.id)}"${i===0?' open':''}><summary><span class="avb-guide-number">${number(i)}</span><span><h3>${esc(title)}</h3><span>${esc(panel.summary)}</span></span><span class="avb-guide-plus" aria-hidden="true">+</span></summary><div>${logicRenderer(data.logic,{view,canonicalPath:url,bare:true,textOpen:false,explanations:true,initialFit:true})}</div></details>`;
 }).join('');
 const related=(guide.nextGuideIds||[]).map(id=>{
  const next=data.researchMap.guides.find(g=>g.id===id);
  return a(avbGuideURL(next),next.title);
 }).join('');
 return `<div class="avb-research-guide" data-avb-guide="${esc(guide.id)}">
 <nav class="avb-guide-breadcrumb" aria-label="Guide breadcrumb">${a(data.formulaReader?P+'/results/#theorem-routes':M,data.formulaReader?'Results and proof routes':'Research map')}<span>/</span><span>Guide ${number(index)}</span></nav>
 <header class="avb-heading"><h1>${esc(guide.title)}</h1><p class="avb-deck">${esc(guideDescriptions[guide.id]??guide.summary)}</p></header>
 <nav class="avb-map-entry-links" aria-label="Guide sections">${Object.entries(sections).map(([id,title])=>a('#'+id,title)).join('')}</nav>
 <section class="avb-guide-conclusion" id="conclusion"><h2>${sections.conclusion}</h2>${guide.resultHtml}${guide.whyHtml}<ul class="avb-guide-results">${resultLinks(guide,data)}</ul></section>
 <section class="avb-guide-start" id="starting-point"><h2>${sections['starting-point']}</h2>${guide.startingPointHtml}</section>
 <section class="avb-guide-proof" id="proof-route"><header><h2>${sections['proof-route']}</h2></header>${proofPanels}</section>
 <section class="avb-guide-remaining" id="remaining-interface"><h2>${sections['remaining-interface']}</h2>${guide.remainingHtml}<p>${a(P+'/conjectures/','The common adelic conjecture')} · ${a(P+'/plan/','Problems, methods and acceptance criteria')}</p></section>
 <section id="guide-sources" class="avb-guide-sources"><h2>${sections['guide-sources']}</h2><p>${sources(guide.sourceLinks)}</p><p>${a(data.formulaReader?P+'/results/#record-index':M+'#record-index','Statement and proof index')} · ${a(P+'/papers/monograph/','The unified monograph')}</p></section>
 <nav class="avb-guide-continue" aria-label="Related guides"><h2>Related guides</h2>${related}${a(data.formulaReader?P+'/results/#theorem-routes':M,data.formulaReader?'Results and proof diagrams':'Research map')}</nav></div>`;
}
