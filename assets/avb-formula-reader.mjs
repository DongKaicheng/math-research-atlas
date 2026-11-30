/** Formula-led current reading pages. All precise statements come from the
 * source-bound presentation; a preview never changes a mathematical status. */
import {avbConceptURL,renderAvbConceptMaps} from './avb-concepts.mjs';
import {renderAvbEmbeddedResearchMap,renderAvbResearchMap} from './avb-guides.mjs';

const P='/projects/adelic-riemann-roch';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(href,label)=>`<a href="${esc(href)}">${esc(label)}</a>`;
const math=tex=>`<span class="avb-math display" data-display="true">${esc(tex)}</span>`;
const inline=html=>String(html||'').replace(/<\/?p\b[^>]*>/g,' ').trim();
const sources=rows=>(rows||[]).map(row=>`<a${row.href.includes('/editions/')?' data-avb-edition':''} href="${esc(row.href)}">${esc(row.label)}</a>`).join(' · ');
const heading=(title,deck='')=>`<header class="avb-heading avb-formula-heading"><h1>${esc(title)}</h1>${deck?`<p class="avb-deck">${esc(deck)}</p>`:''}</header>`;
const section=(id,title,body,kicker='')=>`<section class="avb-section avb-formula-section" id="${esc(id)}">${kicker?`<p class="avb-section-label">${esc(kicker)}</p>`:''}<h2>${esc(title)}</h2>${body}</section>`;
const navigation=rows=>`<nav class="avb-formula-route-nav" aria-label="Reading destinations">${rows.map(([href,label])=>link(href,label)).join('')}</nav>`;

function entry(rows,key,value){
 const matches=(rows||[]).filter(row=>row[key]===value);
 if(matches.length!==1)throw Error(`Missing or ambiguous formula preview: ${key}=${value}`);
 if(typeof matches[0].formulaLatex!=='string'||!matches[0].formulaLatex.trim())throw Error('Empty formula preview: '+value);
 return matches[0];
}

function formulaSummary({title,label,formulaLatex,qualificationHtml}){
 return `<summary><span class="avb-formula-title">${label?`<span class="avb-result-reference">${esc(label)}</span>`:''}<strong>${esc(title)}</strong></span><span class="avb-formula-preview">${math(formulaLatex)}</span>${qualificationHtml?`<span class="avb-formula-qualification">${inline(qualificationHtml)}</span>`:''}<span class="avb-formula-toggle" aria-hidden="true">+</span></summary>`;
}
function disclosure({id,title,label,formulaLatex,qualificationHtml,bodyHtml,className=''}){
 return `<details class="avb-formula-disclosure${className?' '+className:''}" id="${esc(id)}">${formulaSummary({title,label,formulaLatex,qualificationHtml})}<div class="avb-formula-details">${bodyHtml}</div></details>`;
}

function conceptBody(item,data,formula={}){
 const results=(item.resultSlugs||[]).map(slug=>data.featuredResults.find(row=>row.slug===slug)).filter(Boolean);
 const parts=[['Retained structure',item.structureHtml],['Maps and operations',item.operationsHtml],['Examples',item.exampleHtml],['What this construction supplies',item.purposeHtml]].filter(([,html])=>html);
 return `${formula.definitionHtml||item.definitionHtml}${parts.map(([title,html])=>`<details class="avb-definition-extra"><summary>${title}</summary><div>${html}</div></details>`).join('')}${results.length?`<p class="avb-formula-links">${results.map(result=>link(P+'/results/#result-'+result.slug,result.title)).join(' · ')}</p>`:''}<p class="avb-formula-links">${sources(item.sourceLinks)}${formula.comparisonHref?' · '+link(formula.comparisonHref,'Compare this structure'):''} · ${link(avbConceptURL(item),'Definition, examples and source records')}</p>`;
}

function conceptRows(data,rows){
 return `<div class="avb-formula-list">${rows.map(row=>{
  const item=data.concepts.items.find(item=>item.id===row.conceptId);
  if(!item)throw Error('Unknown formula concept '+row.conceptId);
  const formula=entry(rows,'conceptId',item.id);
  return disclosure({id:'concept-'+item.id,title:formula.title||item.title,formulaLatex:formula.formulaLatex,qualificationHtml:formula.qualificationHtml,bodyHtml:conceptBody(item,data,formula)});
 }).join('')}</div>`;
}

function conjecture(data,{diagramRenderer}={}){
 const original=data.readerOverview.conjecture,c={...original,...data.formulaReader.conjecture};
 const symbols=`<dl class="avb-symbol-guide">${original.symbols.map((symbol,index)=>`<div id="conjecture-symbol-${index+1}"><dt><span class="avb-math">${esc(symbol.symbolLatex)}</span><span>${esc(symbol.label)}</span></dt><dd>${symbol.meaningHtml}</dd></div>`).join('')}</dl>`;
 const requirements=`<details class="avb-definition-extra" id="conjecture-requirements"><summary>${esc(original.requirementsDisclosure.title)}</summary><div>${original.requirementsDisclosure.items.map(item=>`<section><h3>${esc(item.title)}</h3><p>${item.html}</p></section>`).join('')}<p>${link(P+'/conjectures/#target-conditions','All conditions in the formal target')}</p></div></details>`;
 const terms=(c.conceptIds||['line-distributions','common-adelic-category']).map(id=>{
  const item=data.concepts.items.find(item=>item.id===id);
  if(!item)throw Error('Unknown conjecture concept '+id);
  return `<details class="avb-definition-extra" id="concept-${esc(id)}"><summary>${esc(item.title)}</summary><div>${conceptBody(item,data)}</div></details>`;
 }).join('');
 const diagram=diagramRenderer&&data.readerOverview.diagram?`<details class="avb-formula-map" id="conceptual-map"><summary>The two constructions in the conjecture</summary><div>${diagramRenderer(data.readerOverview.diagram)}</div></details>`:'';
 return `<section class="avb-section avb-formula-section avb-formula-conjecture" id="general-conjecture"><p class="avb-section-label">Main conjecture · ${link(P+'/results/AVB-000218/','AVB-000218')} <span class="avb-status open avb-formula-status">OPEN</span></p><h2>${esc(c.title)}</h2>${disclosure({id:'conjecture-formula',title:c.formulaTitle||'Conjectural isometry of metrized line distributions',formulaLatex:c.formulaLatex,qualificationHtml:c.qualificationHtml||c.ambientHtml,bodyHtml:`${c.meaningHtml}<h3>Terms of the formula</h3>${symbols}${requirements}${terms}${diagram}<p class="avb-formula-links">${sources(original.sourceLinks)} · ${link(P+'/conjectures/','Complete conjecture and open interfaces')}</p>`,className:'avb-formula-identity'})}</section>`;
}

function legacyConceptAnchors(data){
 return (data.concepts.groups||[]).map(group=>`<span class="avb-fragment-anchor" id="concept-group-${esc(group.id)}"></span>`).join('');
}

function home(data,options){
 const f=data.formulaReader,o=data.readerOverview;
 const main=data.mainResults.map(result=>{
  const slug=result.resultHref.split('/').filter(Boolean).at(-1),formula=entry(f.results,'slug',slug),detail=data.featuredResults.find(row=>row.slug===slug);
  return disclosure({id:'overview-theorem-'+result.key.toLowerCase(),title:formula.title||result.title,label:result.label,formulaLatex:formula.formulaLatex,qualificationHtml:formula.qualificationHtml,bodyHtml:`${detail.statementHtml}<p class="avb-formula-links">${link(result.resultHref,'Full hypotheses and proof')} · ${link(formula.comparisonHref||P+'/comparison/#compare-riemann-roch-targets','Comparison with existing theories')}</p>`});
 }).join('');
 const openQuestions=data.openQuestions.map((question,index)=>`<section id="${esc(question.id)}"><h3>${esc(question.title)}</h3><p>${esc(question.question)}</p><p>${link(question.href,'Problem, approach and acceptance criterion')}</p></section>`).join('');
 const backgroundLinks=(o.basicObjects||[]).map(item=>`<p id="${esc(item.id)}">${link(item.href,item.title)}</p>`).join('');
 return heading(data.homepage.title)+conjecture(data,options)+
  section('core-concepts','Definitions',legacyConceptAnchors(data)+conceptRows(data,f.definitions),'Objects used by the conjecture')+
  section('developed-constructions','Constructions toward general adelic Riemann–Roch',conceptRows(data,f.constructions),'From the defined objects to comparison theorems')+
  section('main-theorems','Principal results',`<div class="avb-formula-list">${main}</div><p class="avb-formula-links">${link(P+'/results/','All results and proofs')} · ${link(P+'/results/#theorem-routes','Logical diagrams')}</p>`)+
  section('open-questions','The remaining programme',`<p>${link(P+'/plan/','Priority problems P1–P9 and milestones M1–M8')} · ${link(P+'/conjectures/','The five common-category interfaces')}</p><details class="avb-definition-extra" id="principal-open-questions"><summary>Precise open interfaces</summary><div>${openQuestions}</div></details>`)+
  `<details class="avb-formula-map" id="complete-concept-maps"><summary>Logical connections among the definitions</summary><div>${renderAvbConceptMaps(data,{prefix:'home-concept',compact:true})}</div></details>`+
  `<details class="avb-definition-extra" id="historical-background"><summary>Classical comparisons and source reading</summary><div><section id="history"><h2>Classical comparisons</h2><p>${o.historyHtml}</p>${backgroundLinks}</section><section id="significance"><h2>The question</h2><p>${esc(o.significance)}</p></section><section id="reading-paths"><h2>Reading destinations</h2>${navigation([[P+'/comparison/','Classical structures and formulas'],[P+'/papers/','Monograph and sources'],[P+'/edition/','Edition and review scope']])}</section></div></details><!-- avb-home-collaboration -->`;
}

function resultBody(result,formula,data){
 const hypothesis=Array.isArray(result.hypotheses)?`<ul>${result.hypotheses.map(row=>`<li>${esc(row)}</li>`).join('')}</ul>`:`<p>${esc(result.hypotheses)}</p>`;
 const definitions=result.definitionsHtml||(result.definitions?.length?`<dl class="avb-definitions">${result.definitions.map(row=>`<div><dt>${row.term}</dt><dd>${row.definitionHtml}${row.sourceHref?' '+link(row.sourceHref,'Source definition'):''}</dd></div>`).join('')}</dl>`:'');
 const main=data.mainResults.find(row=>row.resultHref===P+'/theorems/'+result.slug+'/');
 const records=main?.sourceRecords?.length?`<details class="avb-definition-extra"><summary>Proof ingredients and permanent source records</summary><div><ul>${main.sourceRecords.map(row=>`<li>${link(row.href,row.title)} <span class="avb-record-reference">${esc(row.id)}</span><p class="avb-formula-links">${link(row.statementHref,'Statement')} · ${link(row.proofHref,'Complete proof')} · ${link(row.sourceHref,'Exact TeX')}</p></li>`).join('')}</ul></div></details>`:'';
 return `<h3>Precise statement</h3>${result.statementHtml}<h3>Hypotheses</h3>${hypothesis}${definitions?`<details class="avb-definition-extra"><summary>Notation and definitions for this statement</summary><div>${definitions}</div></details>`:''}${result.scopeNote?`<p class="avb-result-scope">${esc(result.scopeNote)}</p>`:''}${records}<p class="avb-formula-links">${link(P+'/theorems/'+result.slug+'/','Result, proof and logical context')} · ${link(formula.comparisonHref||P+'/comparison/#compare-riemann-roch-targets','Comparison with existing theories')} · ${sources(result.proofLinks)}${result.sourceHref?' · '+link(result.sourceHref,'Exact source'):''}</p>`;
}

function resultRows(data,rows){
 return `<div class="avb-formula-list">${rows.map(result=>{
  const formula=entry(data.formulaReader.results,'slug',result.slug),main=data.mainResults.find(row=>row.resultHref===P+'/theorems/'+result.slug+'/');
  return `${main?`<span class="avb-fragment-anchor" id="theorem-${main.key.toLowerCase()}"></span>`:''}${disclosure({id:'result-'+result.slug,title:formula.title||result.title,label:result.label,formulaLatex:formula.formulaLatex,qualificationHtml:formula.qualificationHtml,bodyHtml:resultBody(result,formula,data)})}`;
 }).join('')}</div>`;
}

function results(data,{logicRenderer}){
 const mainSlugs=new Set(data.mainResults.map(row=>row.resultHref.split('/').filter(Boolean).at(-1))),main=data.featuredResults.filter(row=>mainSlugs.has(row.slug)),further=data.featuredResults.filter(row=>!mainSlugs.has(row.slug));
 return heading('Results and constructions','Open a formula for its precise statement, hypotheses and proof.')+
  section('main-theorems','Four principal theorem families',resultRows(data,main))+
  section('further-results','Further results',resultRows(data,further))+
  section('theorem-routes','Logical diagrams and proof routes',renderAvbEmbeddedResearchMap(data,{logicRenderer}))+
  section('adelic-sectors','Scopes of the adelic constructions',`<details class="avb-definition-extra"><summary>Given data, conclusions and exact theorem sources</summary><div>${data.adelicSectors.map(row=>`<section><h3>${esc(row.title)}</h3><p><strong>Given.</strong> ${esc(row.given)}</p><p><strong>Obtained.</strong> ${esc(row.obtained)}</p><p>${link(row.link.href,'Exact hypotheses and proof')}</p></section>`).join('')}</div></details>`)+
  section('next-problems','Toward the common adelic category',`<p>AVB-000218 remains <strong>OPEN</strong>.</p>${navigation([[P+'/#general-conjecture','Main conjecture'],[P+'/plan/','Research priorities'],[P+'/comparison/#compare-adelic-interfaces','Remaining comparison interfaces'],[P+'/results/catalogue/','Complete result catalogue']])}`);
}

function comparison(data,{old}){
 const c=data.comparison;
 return heading(c.title,'Compare the displayed formulas; open an entry for its objects, hypotheses and sources.')+
  `<div class="avb-formula-list">${c.sections.map(section=>{
   const formula=entry(data.formulaReader.comparisons,'id',section.id);
   return disclosure({id:section.id,title:formula.title||section.title,formulaLatex:formula.formulaLatex,qualificationHtml:formula.qualificationHtml,bodyHtml:(section.summaryHtml||'')+(section.bodyHtml||'')});
  }).join('')}</div>`+
  `<details class="avb-definition-extra" id="comparison-sources"><summary>Primary references and exact comparison scope</summary><div>${c.introductionHtml||''}${c.sourceNotesHtml||''}</div></details>`+
  `<details class="avb-archive-details" id="fixed-comparison-text"><summary>Complete comparison from the fixed edition</summary>${old.replace(/<h1>/,'<h2>').replace(/<\/h1>/,'</h2>')}</details>`;
}

function plan(data,{old,logicRenderer,moveSourceSections}){
 const groups=data.interactions.planGroups,header=old.match(/^<header class="avb-heading">[\s\S]*?<\/header>/)?.[0];
 if(!header)throw Error('Source programme header missing');
 const moved=moveSourceSections(old.slice(header.length),groups,{kind:'programme',renderGroup:(group,index,parts)=>{
  const formula=entry(data.formulaReader.plan,'id',group.id);
  return disclosure({id:group.id,title:formula.title||group.title,formulaLatex:formula.formulaLatex,qualificationHtml:formula.qualificationHtml,bodyHtml:parts+`<p class="avb-formula-links">${link(formula.comparisonHref||P+'/comparison/#compare-adelic-interfaces','Related comparison')} · ${link(P+'/#general-conjecture','Main conjecture')}</p>`,className:'avb-formula-problem'});
 }});
 let source=moved.remainder;
 const priority=source.match(/<h2 id="4-priority-problems-and-acceptance-criteria">[\s\S]*?<\/h2>/)?.[0]||'';
 source=source.replace(priority,'');
 return heading('Research plan','AVB-000218 is OPEN. Each formula opens the complete problem, method and acceptance criteria.')+
  `<p class="avb-formula-links">${link(P+'/#general-conjecture','Main conjecture')} · ${link(P+'/#core-concepts','Definitions')} · ${link(P+'/results/','Established results')}</p>`+
  `<section class="avb-section avb-formula-section" id="research-priorities">${priority||'<h2>Priority problems and acceptance criteria</h2>'}<div class="avb-formula-list">${moved.cards}</div></section>`+
  section('research-routes','Logical routes toward the conjecture',renderAvbEmbeddedResearchMap(data,{logicRenderer,programme:true}))+
  `<details class="avb-archive-details" id="programme-background"><summary>Programme context, scope and remaining source sections</summary>${source}</details>`;
}

function mapAlias(data,{oldContent,logicRenderer}){
 const destination=P+'/results/#theorem-routes',ids=['theorem-routes','total-logic','overview-principal','overview-complete','focused-guides','record-index','logical-records','logical-relations','logic-view-principal',...data.logic.views.map(view=>'logic-view-'+view.id),...data.researchMap.groups.map(group=>'route-group-'+group.id),...data.researchMap.guides.map(guide=>'guide-'+guide.id),...data.logic.nodes.map(node=>'logic-node-'+node.id),...data.logic.relations.map(row=>'logic-relation-'+row.id),...(data.logic.alternatives||[]).map(row=>'logic-alternative-'+row.id)];
 const hashes=Object.fromEntries(ids.map(id=>[id,'#'+id]));
 return heading('Research routes')+`<p><a data-avb-merged-route="${destination}" data-avb-merged-hashes="${esc(JSON.stringify(hashes))}" data-avb-merged-unknown="stay" href="${destination}">Logical diagrams and proof routes now accompany the results.</a></p><p>${link(P+'/plan/#research-routes','Open research routes accompany the plan.')}</p><details class="avb-archive-details" id="previous-map-index"><summary>Previous map index and preserved fragment destinations</summary>${renderAvbResearchMap(data,{logicRenderer}).replace(/<h1>/g,'<h2>').replace(/<\/h1>/g,'</h2>')}<details class="avb-archive-details" id="original-monograph-diagrams"><summary>Original monograph diagrams and explanations</summary>${oldContent}</details></details>`;
}

/** Undefined means that the exact source/legacy renderer remains responsible. */
export function renderAvbFormulaPage(route,data,options={}){
 if(!data.formulaReader)return undefined;
 if(route==='/')return home(data,options);
 if(route==='/results/')return results(data,options);
 if(route==='/comparison/')return comparison(data,options);
 if(route==='/plan/'||route==='/papers/programme/')return plan(data,options);
 if(route==='/map/')return mapAlias(data,options);
 return undefined;
}
