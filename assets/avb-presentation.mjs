/** Current reading presentation. Exact v1.0.0 documents remain the inputs. */
import {renderAvbResearchMap,avbGuideMetadata,avbResultGuideLinks} from './avb-guides.mjs';
import {avbConceptMetadata,avbConceptBacklinks,renderAvbConceptDirectory,renderAvbConceptMaps} from './avb-concepts.mjs';
import {renderAvbFormulaPage} from './avb-formula-reader.mjs';
const P='/projects/adelic-riemann-roch';
const F=P+'/editions/v1.0.0';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=s=>s.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'");
const a=(href,label,cls='')=>`<a${cls?` class="${cls}"`:''} href="${esc(href)}">${esc(label)}</a>`;
const links=rows=>rows.map(r=>a(r.href,r.label)).join('<span aria-hidden="true"> · </span>');
const math=tex=>`<span class="avb-math display" data-display="true">${esc(tex)}</span>`;
const section=(id,kicker,title,body)=>`<section class="avb-section" id="${id}"><p class="avb-section-label">${kicker}</p><h2>${title}</h2>${body}</section>`;
const heading=(eyebrow,title,deck)=>`<header class="avb-heading"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1><p class="avb-deck">${esc(deck)}</p></header>`;
const targetFormula=String.raw`[\widehat{\operatorname{ch}}(Rf_*^{\,h}\overline E)]_{Y/S}\simeq f_*[\widehat{\operatorname{ch}}(\overline E)\widehat{\operatorname{Td}}(\overline T_f)]_{X/S}.`;

export function avbPresentationMetadata(route,data){
 if(data.concepts&&route.startsWith('/concepts/'))return avbConceptMetadata(route,data);
 if(data.researchMap&&route.startsWith('/map/'))return avbGuideMetadata(route,data);
 if(route==='/comparison/'&&data.concepts)return {title:data.comparison.title,description:data.comparison.description};
 if(route==='/comparison/'&&data.comparison)return {title:'Classical and non-Archimedean comparisons',description:'Compare Grothendieck–Riemann–Roch, arithmetic Riemann–Roch, non-Archimedean direct images, higher characteristic classes and Werner’s Berkovich currents with the AVB constructions and remaining interfaces.'};
 const featured=(data.featuredResults||[]).find(r=>route==='/theorems/'+r.slug+'/');
 if(featured)return {title:featured.title,description:featured.meaning||featured.summary};
 const pages={
  '/':{title:data.homepage.title,description:data.homepage.lead},
  '/results/':{title:'Main theorems and constructions',description:data.concepts?'Results on normed bundles, secondary characteristic classes, perfect direct images and norms on determinant lines, with exact hypotheses and proofs.':'Four principal theorem families: actual coefficient norms, full local secondary Riemann–Roch, complete direct images and controlled adelic isometries, with exact hypotheses and proofs.'},
  '/conjectures/':{title:'Toward a common adelic Riemann–Roch theory',description:'The original open conjecture and five principal interfaces: mixed cones, orientations, overlap descent, coherent units and classical comparison maps.'},
  '/papers/':{title:'Papers and complete mathematical arguments',description:'Read the 103-page AVB monograph, the research programme, supplementary results and exact mathematical sources.'}
 };
 return pages[route];
}

function definitions(result){
 if(result.definitionsHtml)return result.definitionsHtml;
 return result.definitions?.length?`<dl class="avb-definitions">${result.definitions.map(d=>`<div><dt>${d.term}</dt><dd>${d.definitionHtml}${d.sourceHref?` <span class="avb-definition-source">${a(d.sourceHref,'Definition in source')}</span>`:''}</dd></div>`).join('')}</dl>`:'';
}
function theoremRows(data,compact=false){
 return data.mainResults.map(r=>`<section class="avb-main-result" id="theorem-${r.key.toLowerCase()}"><div class="avb-result-number" aria-hidden="true">${r.key}</div><div><p class="avb-result-reference">${esc(r.label)}</p><h${compact?'3':'2'}>${a(r.resultHref||r.statementHref,r.title)}</h${compact?'3':'2'}><p class="avb-result-claim">${esc(r.summary)}</p><p class="avb-result-scope"><strong>Scope.</strong> ${esc(Array.isArray(r.hypotheses)?r.hypotheses.join(' '):r.hypotheses)}</p>${r.statementHtml?`<div class="avb-home-statement">${definitions(r)}${r.statementHtml}${r.scopeNote?`<p class="avb-result-scope">${esc(r.scopeNote)}</p>`:''}</div>`:''}${compact?'':`<p><strong>Why it matters.</strong> ${esc(r.meaning)}</p>`}<p class="avb-proof-actions">${r.resultHref?a(r.resultHref,'Read the result and its proof →')+' · ':''}${a(r.statementHref,r.resultHref?'Exact source theorem':'Read the exact theorem →')}${compact?'':`<span> · </span>${a(r.proofLinks[0].href,'Read the proof')}`}</p>${compact?'':`<details class="avb-proof-details"><summary>Proof ingredients and permanent source records</summary><p>${links(r.proofLinks)}</p><ul>${r.sourceRecords.map(s=>`<li>${a(s.href,s.title)} <span class="avb-record-reference">${esc(s.id)}</span><p class="avb-source-actions">${a(s.statementHref,'Statement')} · ${a(s.proofHref,'Complete proof')} · ${a(s.sourceHref,'Exact TeX')}</p></li>`).join('')}</ul></details>`}</div></section>`).join('');
}
function furtherResults(data){
 const main=new Set(data.mainResults.map(r=>r.resultHref));
 const rows=(data.featuredResults||[]).filter(r=>!main.has(P+'/theorems/'+r.slug+'/'));
 if(!rows.length)return '';
 return section('further-results','Independent results','Further mathematical conclusions',rows.map(r=>`<section class="avb-featured-result"><p class="avb-result-reference">${esc(r.label)}</p><h3>${a(P+'/theorems/'+r.slug+'/',r.title)}</h3><p>${esc(r.summary||r.meaning)}</p><p class="avb-result-scope"><strong>Scope.</strong> ${esc(Array.isArray(r.hypotheses)?r.hypotheses.join(' '):r.hypotheses)}</p><p class="avb-proof-actions">${a(P+'/theorems/'+r.slug+'/','Statement, proof and logical context →')}</p></section>`).join(''));
}
function logic(data,logicRenderer,viewId){return data.logic?logicRenderer(data.logic,{viewId,initialFit:!!data.researchMap}):'';}

/** The source-bound statement remains HTML supplied by the reviewed data. */
export function renderAvbFeaturedResult(result,data,{logicRenderer}={}){
 if(!result?.slug||!result.title||typeof result.statementHtml!=='string'||!result.statementHtml.trim())throw Error('Incomplete source-bound result page');
 if(data.logic&&!logicRenderer)throw Error('A logical renderer is required for this presentation');
 const hypotheses=Array.isArray(result.hypotheses)?`<ul>${result.hypotheses.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>`:`<p>${esc(result.hypotheses)}</p>`;
 return heading(result.label,result.title,result.meaning||result.summary||'')+avbConceptBacklinks(data,{resultSlug:result.slug})+avbResultGuideLinks(result,data)+`<nav class="avb-reading-context" aria-label="Result reading sections">${a('#statement','Statement')}${a('#hypotheses','Hypotheses')}${a('#proof','Proof and source')}${data.logic&&result.graphNodeIds?.length?a('#logical-context','Logical context'):''}</nav><section id="hypotheses"><h2>Definitions and hypotheses</h2>${definitions(result)}${hypotheses}</section><section class="avb-formal-statement" id="statement"><h2>Precise statement</h2>${result.statementHtml}${result.scopeNote?`<p class="avb-result-scope">${esc(result.scopeNote)}</p>`:''}</section><section id="proof"><h2>Read the complete argument</h2><p class="avb-proof-actions">${links(result.proofLinks||[])}${result.sourceHref?(result.proofLinks?.length?' · ':'')+a(result.sourceHref,'Exact mathematical source'):''}</p>${result.proofContextHtml||''}</section>${data.logic&&result.graphNodeIds?.length?`<section id="logical-context">${logicRenderer(data.logic,{nodeIds:result.graphNodeIds,initialFit:!!data.researchMap})}</section>`:''}<p class="avb-source-actions">${a(P+'/results/','All principal and independent results')} · ${a(P+'/map/','Research map')} · ${a(P+'/conjectures/','The open target and remaining interfaces')}</p>`;
}

// Sections are moved, never regenerated or copied. Their original heading IDs,
// formula spans, proof text and links occur exactly once in the current page.
export function moveAvbSourceSections(source,groups,{kind='theory',renderGroup}={}){
 const headings=[...source.matchAll(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/g)].map(m=>({start:m.index,end:m.index+m[0].length,level:Number(m[1]),id:m[2].match(/\bid="([^"]+)"/)?.[1],html:m[0]}));
 const ranges=[],used=new Set(),groupIds=new Set(),sourceIds=new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 const cards=groups.map((group,index)=>{
  if(!group.id||!group.title||!group.sectionIds?.length)throw Error('Incomplete inline reading group');
  if(groupIds.has(group.id)||sourceIds.has(group.id))throw Error('Duplicate inline group identity '+group.id);groupIds.add(group.id);
  const parts=group.sectionIds.map(key=>{
   if(used.has(key))throw Error('Repeated inline source section '+key);used.add(key);
   const matches=headings.filter(h=>h.id===key);if(matches.length!==1)throw Error('Missing or ambiguous inline source section '+key);
   const start=matches[0],next=headings.find(h=>h.start>start.start&&h.level<=start.level),end=next?.start??source.length;
   ranges.push({start:start.start,end,id:key});
   return `<section class="${kind==='programme'?'avb-programme-problem':'avb-inline-theory'}">${source.slice(start.start,end)}</section>`;
  }).join('');
  return renderGroup?renderGroup(group,index,parts):`<details class="avb-inline-group" id="${esc(group.id)}"><summary><span class="avb-step">${String(index+1).padStart(2,'0')}</span><span class="avb-inline-summary"><strong>${esc(group.title)}</strong>${group.summary?`<span>${esc(group.summary)}</span>`:''}</span><span class="avb-inline-plus" aria-hidden="true">+</span></summary><div class="avb-inline-body">${parts}</div></details>`;
 }).join('');
 ranges.sort((a,b)=>a.start-b.start);for(let i=1;i<ranges.length;i++)if(ranges[i].start<ranges[i-1].end)throw Error('Overlapping inline source sections');
 let remainder='',at=0;for(const range of ranges){remainder+=source.slice(at,range.start);at=range.end;}remainder+=source.slice(at);
 return {cards,remainder,movedIds:[...used]};
}
function inlineReading(route,old,data,logicRenderer){
 const plan=route==='/plan/'||route==='/papers/programme/',groups=plan?data.interactions?.planGroups:data.interactions?.supplementGroups;
 if(!groups?.length)return undefined;
 const header=old.match(/^<header class="avb-heading">[\s\S]*?<\/header>/)?.[0];if(!header)throw Error('Reading page header missing');
 let source=old.slice(header.length);const moved=moveAvbSourceSections(source,groups,{kind:plan?'programme':'theory'});source=moved.remainder;
 let priorityHeading='';if(plan){const match=source.match(/<h2 id="4-priority-problems-and-acceptance-criteria">[\s\S]*?<\/h2>/);if(match){priorityHeading=match[0];source=source.replace(match[0],'');}}
 const intro=plan?`<div class="avb-plan-intro"><p class="avb-reading-lead">${esc(data.programme.lead)}</p><p>Open a priority below to read its complete problem, proposed method and acceptance criteria here.${data.concepts?' The '+a(P+'/concepts/','definitions and constructions')+' identify the retained data that each extension must preserve.':''}</p>${priorityHeading}<div class="avb-inline-groups">${moved.cards}</div><p>${a(P+'/conjectures/','The five principal open interfaces')} · ${a(P+'/results/','The proved starting points')}</p></div>`:`<div class="avb-reading-intro"><p class="avb-reading-lead">Thirteen mathematical families develop further structures in potential theory, intersections, integral operations and full secondary calculus.</p><p>Open an area to read its full theories, hypotheses and proof links here.${data.concepts?' Start with '+a(P+'/concepts/','the concept directory')+' for the objects these theories use.':''}</p><div class="avb-inline-groups">${moved.cards}</div><p>${a(P+'/papers/monograph/','The main monograph')} · ${a('#reading-map-for-the-31-later-manuscripts','Reading map for later manuscripts')}</p></div>`;
 return header+intro+logic(data,logicRenderer,plan?'programme':'supplement')+source;
}
function comparisonAddition(data){
 if(!data.comparison)return '';
 const c=data.comparison;
 return `<div class="avb-comparison-introduction">${c.introductionHtml||''}</div>${jump((c.sections||[]).map(r=>[r.id,r.title]))}${(c.sections||[]).map(r=>`<section class="avb-comparison-section avb-section" id="${esc(r.id)}"><h2>${esc(r.title)}</h2>${r.summaryHtml||''}${r.bodyHtml||''}</section>`).join('')}${c.sourceNotesHtml||''}`;
}

function sectors(data){
 return `<div class="avb-sector-list">${data.adelicSectors.map((r,i)=>`<section><span class="avb-step">0${i+1}</span><div><h3>${esc(r.title)}</h3><p class="avb-result-reference">${esc(r.reference)}</p><p><strong>Given.</strong> ${esc(r.given)}</p><p><strong>Obtained.</strong> ${esc(r.obtained)}</p><p>${a(r.link.href,'Exact hypotheses and proof →')}</p></div></section>`).join('')}</div>`;
}
function history(data){
 return `<p>${esc(data.history.intro)}</p><ol class="avb-history">${data.history.items.map(r=>`<li><span class="avb-history-year">${esc(r.year)}</span><div><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><p class="avb-source-actions">${a(r.sourceURL,r.sourceLabel)} · ${a(r.comparisonHref,'Relation to AVB')}</p></div></li>`).join('')}</ol>`;
}
function questions(data,compact=false){
 return `<div class="avb-questions">${data.openQuestions.map((r,i)=>`<section id="${r.id}"><p class="avb-section-label">Open question ${i+1}</p><h${compact?'3':'2'}>${a(r.href,r.title)}</h${compact?'3':'2'}><p>${esc(r.question)}</p>${compact?'':`<p><strong>Why it matters.</strong> ${esc(r.meaning)}</p>${r.nextTest?`<p class="avb-next-test"><strong>First test.</strong> ${esc(r.nextTest)}</p>`:''}`}<p class="avb-source-actions">${a(r.href,'Approach and completion criterion →')}${!compact&&r.additionalHref?' · '+a(r.additionalHref,'Related problem'):''}</p></section>`).join('')}</div>`;
}
function paths(data){return `<div class="avb-reading-paths">${data.readingPaths.map(r=>`<section><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><p>${links(r.links)}</p></section>`).join('')}</div>`;}
function programme(data){return `<ol class="avb-programme-stages">${data.programme.priorities.map((r,i)=>`<li><span class="avb-step">0${i+1}</span><div><h3>${a(r.href,r.label)}</h3><p>${esc(r.text)}</p></div></li>`).join('')}</ol><p class="avb-proof-actions">${links(data.programme.links)}</p>`;}
function jump(rows){return `<nav class="avb-jump-nav" aria-label="On this page">${rows.map(([id,label])=>a('#'+id,label)).join('')}</nav>`;}
function overviewDiagram(diagram){
 const nodes=new Map(diagram.nodes.map(node=>[node.id,node]));
 const nodeHTML=id=>{const node=nodes.get(id);return `<div class="avb-conjecture-node"><span class="avb-conjecture-node-label">${esc(node.label)}</span><span class="avb-conjecture-node-math" tabindex="0" role="region" aria-label="${esc(node.label)}">${math(node.symbolLatex)}</span></div>`;};
 return `<figure class="avb-conjecture-diagram" aria-labelledby="conjecture-diagram-title"><figcaption id="conjecture-diagram-title">${esc(diagram.title)}</figcaption><p class="avb-conjecture-fixed-data">${diagram.fixedDataHtml}</p>${nodeHTML('input')}<div class="avb-conjecture-routes">${diagram.routes.map(route=>`<section aria-label="${esc(route.title)}"><h4>${esc(route.title)}</h4><ol>${route.nodes.filter(id=>id!=='input').map(id=>`<li>${nodeHTML(id)}</li>`).join('')}</ol></section>`).join('')}</div><div class="avb-conjecture-comparison"><span class="avb-math">${esc(diagram.comparison.symbolLatex)}</span> <strong>${esc(diagram.comparison.label)}</strong> <span class="avb-status open">${esc(diagram.comparison.status)}</span></div><p class="avb-conjecture-diagram-scope">${diagram.scopeHtml}</p></figure>`;
}
function readerHome(data){
 const o=data.readerOverview,c=o.conjecture;
 const sourceLinks=c.sourceLinks.map(link=>`<a data-avb-edition href="${esc(link.href)}">${esc(link.label)}</a>`).join(' · ');
 const symbols=`<dl class="avb-symbol-guide">${c.symbols.map((symbol,i)=>`<div id="conjecture-symbol-${i+1}"><dt><span class="avb-math">${esc(symbol.symbolLatex)}</span><span>${esc(symbol.label)}</span></dt><dd>${symbol.meaningHtml}</dd></div>`).join('')}</dl>`;
 const requirements=`<details class="avb-overview-details" id="conjecture-requirements"><summary>${esc(c.requirementsDisclosure.title)}</summary><div>${c.requirementsDisclosure.items.map(item=>`<section><h3>${esc(item.title)}</h3><p>${item.html}</p></section>`).join('')}<p>${a(P+'/conjectures/#target-conditions','Read all requirements in the formal statement →')}</p></div></details>`;
 const guide=`<section class="avb-reader-guide" id="reading-paths"><h2>How to use this site</h2><div class="avb-reader-questions">${o.readingGuide.map(row=>`<section><h3>${esc(row.title)}</h3><p>${esc(row.text)}</p><p>${links(row.links)}</p></section>`).join('')}</div><p class="avb-reader-key">${o.readingKeyHtml}</p></section><!-- avb-home-collaboration -->`;
 const objects=`<dl class="avb-basic-objects">${o.basicObjects.map(item=>`<div id="${esc(item.id)}"><dt>${esc(item.title)}</dt><dd><p>${item.html}</p>${item.qualificationHtml?`<details class="avb-object-condition"><summary>${esc(item.qualificationTitle||'The precise condition used here')}</summary><p>${item.qualificationHtml}</p></details>`:''}<p>${a(item.href,item.linkLabel+' →')}</p></dd></div>`).join('')}</dl>`;
 const established=`<ul class="avb-overview-results">${data.mainResults.map(result=>`<li><strong>${a(result.resultHref,o.resultLabels[result.key]||result.title)}</strong><span>${a(result.statementHref,'Source theorem')}</span></li>`).join('')}</ul>`;
 return heading(data.homepage.eyebrow,data.homepage.title,data.homepage.lead)+guide+
 section('significance','The question','Riemann–Roch with metrics at every place',`<p>${esc(o.significance)}</p>`)+
 section('core-concepts','Definitions','The objects to keep in view',objects+`<p class="avb-overview-bridge">${o.secondaryHtml}</p><p>${a(P+'/concepts/','All definitions and examples')} · ${a(P+'/comparison/#objects','Vector bundles, Hermitian bundles and adelic bundles')}</p><details class="avb-overview-details" id="all-concept-definitions"><summary>Browse all 13 definitions here</summary><div>${renderAvbConceptDirectory(data,{compact:true})}</div></details>`)+
 section('general-conjecture','The open problem',c.title,`<div class="avb-target avb-overview-target"><p class="avb-section-label">${a(P+'/results/AVB-000218/','Original conjecture AVB-000218')} <span class="avb-status open">Open</span></p>${c.ambientHtml}${math(c.formulaLatex)}${c.meaningHtml}</div><h3 class="avb-symbol-guide-title">What each term means</h3>${symbols}${requirements}<p class="avb-source-actions">${sourceLinks}</p>`)+
 section('conceptual-map','Reading the formula','Two constructions to compare',overviewDiagram(o.diagram)+`<details class="avb-overview-details" id="complete-concept-maps"><summary>Explore the definitions and their logical connections</summary><div>${renderAvbConceptMaps(data,{prefix:'home-concept',compact:true})}<p>${a(P+'/map/','Open the research map and proof guides →')}</p></div></details>`)+
 section('main-theorems','Established results','What is known so far',`<p>${esc(o.resultsIntro)}</p>${established}${o.knownResultsHtml}<p>${a(P+'/results/','All principal and independent results')} · ${a(P+'/supplement/','Supplementary results')}</p>`)+
 section('history','Background','Compare the objects, then the formulas',`<p>${o.historyHtml}</p><details class="avb-overview-details" id="historical-background"><summary>Historical references and their relation to this project</summary><div>${history(data)}</div></details>`)+
 section('open-questions','Research programme','What remains to be constructed',`<p>${esc(o.openProblemsIntro)}</p><p>${a(P+'/conjectures/','The complete conjecture')} · ${a(P+'/map/common-category/','Proposed steps')} · ${a(P+'/plan/','Long-term research plan')}</p><details class="avb-overview-details" id="principal-open-questions"><summary>Explore the five main open problems</summary><div>${questions(data,true)}</div></details>`)+
 `<div class="avb-archive-note"><p>${a(P+'/papers/monograph/','Read the monograph')} · ${a(P+'/papers/','PDF and source downloads')} · ${a(P+'/results/catalogue/','Permanent-object catalogue')} · ${a(P+'/edition/','Edition and review status')}</p></div>`;
}
function conceptHome(data){
 const c=data.concepts;
 const established=data.mainResults.map(r=>`<li><h3>${a(r.resultHref,r.title)}</h3><p>${esc(r.summary)}</p><p class="avb-source-actions">${a(r.resultHref,'Definitions, hypotheses and statement')} · ${a(r.statementHref,'Exact source theorem')}</p></li>`).join('');
 return heading(data.homepage.eyebrow,data.homepage.title,data.homepage.lead)+
 `<div class="avb-actions">${a(P+'/concepts/','Explore the concepts','button button-dark')}${a(P+'/comparison/','Compare the definitions','button button-outline')}${a(P+'/map/','Follow the research map','button button-outline')}</div>`+
 jump([['significance','Why these objects'],['core-concepts','Concepts and definitions'],['conceptual-map','Connections'],['main-theorems','What they enable'],['history','History'],['open-questions','Open programme']])+
 section('significance','The question','What is the project trying to prove?',`<p class="avb-reading-lead">${esc(data.homepage.significance)}</p>${c.introductionHtml}<p>${a(P+'/comparison/#objects','Start with vector bundles, Hermitian bundles and adelic bundles →')}</p>`)+
 section('core-concepts','Definitions','Definitions to read first',`<p>Each entry begins with the data and conditions that define an object. Open it here for the definition; its own page explains the permitted maps, operations, examples and resulting theorems.</p>${renderAvbConceptDirectory(data,{compact:true})}<p class="avb-section-end">${a(P+'/concepts/','Read the complete concept directory →')}</p>`)+
 section('conceptual-map','How the definitions support one another','From local objects to the adelic problem',`<p>The connections below name the data used by each construction. Follow a node to its definition or a numbered connection to its source. The ${a(P+'/map/','proof map')} supplies the hypotheses for the corresponding theorems.</p>${renderAvbConceptMaps(data,{prefix:'home-concept',compact:true})}`)+
 section('main-theorems','Consequences of the definitions','What has been proved',`<p>The four main theorem families concern operations on normed bundles, local secondary classes, perfect direct images and adelic comparisons of determinant norms. Each result page gives its definitions, full hypotheses and proof.</p><ul class="avb-concept-consequences">${established}</ul><p>${a(P+'/results/','All principal and independent results →')} · ${a(P+'/supplement/','Thirteen groups of supplementary results')}</p>`)+
 section('history','The inherited structures and the new problem','Background and earlier results',history(data)+`<p>${a(P+'/comparison/','Compare the objects first, then their Riemann–Roch theorems →')}</p>`)+
 section('open-questions','The open problem','A common adelic category remains open',`<div class="avb-target"><p class="avb-section-label">${a(P+'/results/AVB-000218/','Original conjecture AVB-000218')} <span class="avb-status open">Open</span></p><p>${esc(data.homepage.target.text)}</p><p>${esc(data.homepage.statusLine)}</p><p>${a(P+'/conjectures/','Precise target and required conditions')} · ${a(P+'/map/common-category/','Proposed steps and unresolved questions')}</p></div>${questions(data,true)}<p>${a(P+'/plan/','Long-term research plan: problems, methods and completion criteria →')}</p>`)+
 section('reading-paths','Choose an entry point','Reading guide',paths(data))+
 `<div class="avb-archive-note"><p><strong>The source corpus.</strong> ${a(P+'/results/catalogue/','2,929 permanent objects')}, ${a(P+'/sources/','724 canonical source chapters')}, the ${a(P+'/papers/monograph/','103-page monograph')} and ${a(P+'/manuscripts/','31 later manuscripts')} remain directly accessible.</p></div>`;
}
function home(data,logicRenderer){
 if(data.readerOverview)return readerHome(data);
 if(data.concepts)return conceptHome(data);
 return heading(data.homepage.eyebrow,data.homepage.title,data.homepage.lead)+
 `<div class="avb-actions">${a(P+'/map/','Explore the research map','button button-dark')}${a(P+'/results/','Main theorems','button button-outline')}${a(P+'/papers/monograph/','Read the monograph','button button-outline')}</div>`+
 jump([['significance','Why this matters'],['main-theorems','Main theorems'],['history','History'],['open-questions','Open questions'],['reading-paths','Reading paths']])+
 section('significance','The mathematical question','Direct images, with their metrics and maps',`<p>${esc(data.homepage.significance)}</p><div class="avb-target"><p class="avb-section-label">The long-term target <span class="avb-status open">Open</span></p>${math(targetFormula)}<p>${esc(data.homepage.target.text)}</p><p>${a(data.homepage.target.href,'Precise formulation')} · ${a(P+'/results/AVB-000218/','Original conjecture AVB-000218')}</p></div><p class="avb-position"><strong>Current position.</strong> ${esc(data.homepage.statusLine)} ${a(P+'/conjectures/','See the remaining interfaces →')}</p>`)+
 section('main-theorems','What has been established','Four principal theorem families',theoremRows(data,true)+`<p class="avb-section-end">${a(P+'/results/','Theorems, proof ingredients and exact scope →')}</p>`)+
 logic(data,logicRenderer,'results')+
 section('adelic-sectors','From local constructions to global comparisons','Three adelic constructions',sectors(data))+
 section('history','Classical foundations and present purpose','From Riemann–Roch to adelic metrics',history(data)+`<p>${a(P+'/comparison/','Compare the classical theories, AVB results and remaining gaps →')}</p>`)+
 section('open-questions','What remains to be proved','The central open interfaces',questions(data,true)+`<p>${a(P+'/conjectures/','Read the open problems')} · ${a(P+'/plan/','Follow the long-term research plan')}</p>`)+
 section('reading-paths','Choose a route','Read the theory at the level you need',paths(data))+
 `<div class="avb-archive-note"><p><strong>The complete research corpus.</strong> ${a(P+'/results/catalogue/','2,929 permanent objects')}, ${a(P+'/sources/','724 canonical source chapters')}, a ${a(P+'/papers/monograph/','103-page monograph')}, and ${a(P+'/supplement/','13 supplementary mathematical families')} remain available with their recorded status and proof links.</p></div>`;
}
function results(data,logicRenderer){return heading('Progress','Main theorems and constructions',data.concepts?'Results on normed bundles, secondary characteristic classes, perfect direct images and norms on determinant lines, with their precise hypotheses and proofs.':'Four principal theorem families build the coefficient theory, local secondary comparisons, complete outputs and controlled adelic isometries.')+(data.concepts?`<div class="avb-concept-backlinks"><p class="avb-section-label">Start with the mathematical objects</p><p>${a(P+'/concepts/','Definitions, allowed maps and operations')} · ${a(P+'/comparison/','Compare the objects and theorem targets across theories')}</p></div>`:'')+`<p class="avb-orientation">Begin with a conclusion, then follow its exact statement and proof. The ${a(P+'/results/catalogue/','complete permanent-object catalogue')} and ${a(P+'/search/','search')} cover the full corpus.</p>`+jump(data.mainResults.map(r=>['theorem-'+r.key.toLowerCase(),r.key+' · '+r.title]))+theoremRows(data)+section('theorem-routes','Inputs and proof routes','How the principal results fit together',`<p>Follow the source-bound argument from its inputs to its conclusion. ${a(P+'/map/','Open the research map →')}</p>`+logic(data,logicRenderer,'results'))+furtherResults(data)+section('adelic-sectors','The global reach of the results','Three adelic constructions',sectors(data))+section('next-problems','From proved components to a common domain','What these theorems leave open',`<p>The four constructions have precise domains. A common adelic category must supply compatible overlap maps and preserve its controls under the declared operations.</p><p>${a(P+'/conjectures/','Five main open interfaces →')} · ${a(P+'/plan/','Research plan and acceptance criteria →')}</p>`);}
function conjectures(data,old,logicRenderer){
 const target=data.target?`<div class="avb-target-statement">${data.target.statementHtml||''}</div>${data.target.significanceHtml||''}${data.target.definitionsHtml||''}${data.target.conditionsHtml||''}`:math(targetFormula)+`<p>${esc(data.homepage.target.text)}</p>`;
 return heading('Conjectures and open problems','Toward a common adelic Riemann–Roch theory','The open problem is to construct a common category with independently defined norms, secondary classes and compatible comparison maps.')+(data.researchMap?jump([['target-statement','Conjecture'],['target-significance','Why it matters'],['target-definitions','Definitions'],['target-conditions','Required conditions']]):'')+`<div class="avb-target"><p class="avb-section-label">Original target · AVB-000218 <span class="avb-status open">Open</span></p>${target}<p>${a(data.homepage.target.href,'Full formulation and hypotheses')} · ${a(P+'/results/AVB-000218/','Permanent conjecture record')}</p></div>`+(data.researchMap?`<p class="avb-guide-backlinks">${a(P+'/map/common-category/','Follow the proposed route to the common category →')}</p>`:'')+logic(data,logicRenderer,'target')+jump(data.openQuestions.map((r,i)=>[r.id,'0'+(i+1)+' · '+['Mixed cones','Orientations','Common category','Units','Classical comparisons'][i]]))+questions(data)+section('long-term-route','Research programme','A route from examples to a category',`<p>${esc(data.programme.lead)}</p>${programme(data)}`)+`<details class="avb-archive-details" id="all-open-records"><summary>All recorded conjectures, problems and questions</summary>${old}</details>`;
}
function paperRow(number,title,meta,text,actions){return `<section class="avb-paper-row"><span class="avb-paper-number">${number}</span><div><p class="avb-paper-meta">${meta}</p><h2>${title}</h2><p>${text}</p><p class="avb-paper-actions">${links(actions)}</p></div></section>`;}
function papers(data){return heading('Papers and sources','Read the complete mathematical arguments','Read by concept, follow a proof, or work through the original monograph and its precise programme toward the open adelic target.')+(data.concepts?`<div class="avb-concept-backlinks"><p>${a(P+'/concepts/','Start from the definitions')} · ${a(P+'/comparison/','Compare the structures')} · ${a(P+'/map/','Choose a proof route')}</p></div>`:'')+paperRow('01','Adelic Arithmetic Riemann–Roch: A Unified Development','Monograph · 103 pages · 15 chapters and 3 appendices','The continuous development of norms on vector bundles, local secondary Riemann–Roch, perfect model complexes and adelic comparisons. The definition pages give another route through the same material, with exact chapter and source links.',[{label:'Read online →',href:P+'/papers/monograph/'},{label:'Download PDF',href:F+'/papers/AVB_Unified_Monograph.pdf'},{label:'LaTeX source',href:F+'/papers/AVB_Monograph_Source.zip'}])+paperRow('02','A programme for the common adelic category','Research programme · 9 priority problems · 8 milestones','The existing constructions, open interfaces, proposed proof mechanisms and explicit completion criteria. Each problem retains its failure branch and precise intended scope.',[{label:'Plan and priorities →',href:P+'/plan/'},{label:'Read the full programme',href:P+'/papers/programme/'},{label:'Original conjecture',href:P+'/results/AVB-000218/'}])+paperRow('03','Thirteen groups of supplementary results','Thematic essays · statements, proofs and source links','Independent results in integral operations, potential theory, Green currents, excess intersections, cotangent corrections, finite jets and full analytic secondary theory.',[{label:'Choose a theory →',href:P+'/supplement/'},{label:'Later manuscripts',href:P+'/manuscripts/'}])+section('reading-paths','Reading routes','Where to start',paths(data))+section('canonical-sources','The mathematical reference corpus','Browse an exact statement or its source',`<p>Every permanent object links to its statement, standing context, source identity and any recorded proof. Later source-reviewed manuscripts remain separate from the canonical admission baseline.</p><p class="avb-proof-actions">${a(P+'/results/catalogue/','Permanent-object catalogue')} · ${a(P+'/sources/','724 canonical chapters')} · ${a(F+'/papers/AVB_Canonical_Mathematical_Source.zip','Download canonical TeX archive')}</p><p>${a(P+'/edition/','Edition and review scope')} · ${a(P+'/versions/','Publication history')} · ${a(P+'/papers/monograph/references/','Bibliography')}</p>`);}

function introFor(route,data){
 if(route==='/versions/'&&data.formulaReader)return `<section class="avb-reading-intro" id="presentation-formula-reading"><h2>30 November 2026 · Formula-led reading pages</h2><p>The overview begins with the general adelic Riemann–Roch conjecture, followed by the project's definitions and constructions. Formulas open their exact definitions, hypotheses and source statements. Results, classical comparisons and priority problems use the same reading structure. Definitions and logical diagrams are integrated with the overview, results and plan; earlier addresses remain available.</p><p>The source edition remains ${a(F+'/','v1.0.0')}. ${a(P+'/results/AVB-000218/','AVB-000218')} remains <strong>OPEN</strong>.</p></section>`;
 if(route==='/versions/'&&data.concepts)return `<section class="avb-reading-intro" id="presentation-2026-11-30-concepts"><h2>30 November 2026 · Concepts, definitions and comparison of structures</h2><p>The overview now begins with the objects and defining conditions needed by the programme. ${data.concepts.items.length} concept pages explain retained data, morphisms, operations, examples and theorem consequences. The comparison uses Fulton’s <em>Intersection Theory</em> (second edition, 1998) as its algebraic baseline, then distinguishes Hermitian, model, analytic and adelic structures before comparing Riemann–Roch statements.</p><p>The source edition remains ${a(F+'/','v1.0.0')}; ${a(P+'/results/AVB-000218/','AVB-000218')} remains open. Existing statements and proof diagrams keep their exact mathematical content.</p><p>${a(P+'/concepts/','Concept directory')} · ${a(P+'/comparison/','Definitions across theories')} · ${a(P+'/versions/3/','Previous project-description snapshot')} · ${a(P+'/edition/','Mathematical source and review scope')}</p></section>`;
 if(route==='/versions/'&&data.researchMap)return `<section class="avb-reading-intro" id="presentation-2026-11-30"><h2>30 November 2026 · Research map and focused guides</h2><p>The current presentation follows the principal proof routes, six question-led research guides and fifteen focused proof panels. Every connection opens its full conditions and exact source nearby. The main theorem statements precede their diagram; the complete logical graph and source register remain available on demand.</p><p>The mathematical source remains ${a(F+'/','v1.0.0')}; ${a(P+'/results/AVB-000218/','AVB-000218')} remains open.</p><p>${a(P+'/map/','Research map')} · ${a(P+'/versions/2/','Previous project-description snapshot')} · ${a(P+'/edition/','Mathematical source and review scope')}</p></section>`;
 if(route==='/versions/'&&data.logic)return `<section class="avb-reading-intro" id="presentation-2026-11-29"><h2>29 November 2026 · Statements, logical maps and reading routes</h2><p>The current presentation gives explicit statements of Theorems A–D, thirteen independent result pages, source-bound logical maps with joint premises and open steps, inline research-plan and supplementary-theory sections, and a detailed comparison with the classical literature.</p><p>The source edition remains ${a(F+'/','v1.0.0')}. Its frozen mathematical files and the open status of ${a(P+'/results/AVB-000218/','AVB-000218')} are preserved.</p><p>${a(P+'/versions/1/','Previous project-description snapshot')} · ${a(P+'/versions/0/','Original project-description snapshot')} · ${a(P+'/edition/','Mathematical source and review scope')}</p></section>`;
 if(route==='/versions/')return `<section class="avb-reading-intro" id="presentation-2026-11-29"><h2>29 November 2026 · Reading presentation</h2><p>The current pages organize the four main theorem families, historical context, open questions, research plan and paper reading paths. Citation locators are restored from their exact source, and the mobile formula layout is corrected.</p><p>The source edition remains ${a(F+'/','v1.0.0')}. Its mathematical files and the open status of ${a(P+'/results/AVB-000218/','AVB-000218')} are preserved.</p><p>${a(P+'/versions/0/','Original project-description snapshot')} · ${a(P+'/edition/','Mathematical source and review scope')}</p></section>`;
 if(route==='/plan/'||route==='/papers/programme/')return `<div class="avb-plan-intro"><p class="avb-reading-lead">${esc(data.programme.lead)}</p>${programme(data)}<p>${a(P+'/conjectures/','The five principal open interfaces')} · ${a(P+'/results/','The proved starting points')}</p></div>`;
 if(route==='/comparison/')return `<div class="avb-reading-intro"><p class="avb-reading-lead">What does an adelic refinement add to a Riemann–Roch theorem?</p><p>Follow three comparisons: the algebraic class and actual line map; the arithmetic metric and analytic torsion; and the non-Archimedean model theory. In each case, the table identifies the available AVB result and the remaining bridge.</p>${jump([['2-grothendieck-riemann-roch-and-the-actual-algebraic-drr-map','Algebraic GRR'],['3-arithmetic-riemann-roch-quillen-higher-classes-and-homogeneous-torsion','Arithmetic RR'],['4-gillet-soul-s-non-archimedean-direct-images','Non-Archimedean theory'],['5-boundaries-that-change-the-comparison','Boundaries']])}<p>${a(P+'/#history','Historical context and primary references')} · ${a(P+'/plan/#p7-establish-foundational-and-classical-comparison-theorems','The comparison problem to solve')}</p></div>`;
 if(route==='/supplement/')return `<div class="avb-reading-intro"><p class="avb-reading-lead">Thirteen mathematical families develop further structures in potential theory, intersections, integral operations and full secondary calculus.</p><p>Choose an area below. Each section explains its result, the invariant it retains, and the exact statement and proof to read next.</p><div class="avb-topic-grid">${[
 ['Algebra and integral structure','Integral operations, nilpotence and all-integer determinant interpolation.','1-integral-operations-and-the-algebra-of-complete-metric-anomalies'],
 ['Potential theory and arithmetic pairings','Curve potentials, strong Green currents and an all-place Picard pairing.','3-complete-potential-theory-on-non-archimedean-curves'],
 ['Intersections, cotangent complexes and jets','Excess intersections, normal classes, logarithmic residues and finite-jet models.','5-filtered-excess-intersections-and-an-independently-metrized-comparison'],
 ['Full analytic secondary theory','Corrected tensor labels, secondary topology and heat anomalies.','11-corrected-full-tensor-products-and-transported-triangle-classes']
 ].map(([title,text,id])=>`<section><h2>${a('#'+id,title)}</h2><p>${text}</p></section>`).join('')}</div><p>${a(P+'/papers/monograph/','The main monograph')} · ${a('#reading-map-for-the-31-later-manuscripts','Reading map for later manuscripts')}</p></div>`;
 if(route==='/map/')return `<div class="avb-reading-intro"><p class="avb-reading-lead">Read the theory through its four main constructions.</p><p>${links(data.mainResults.map(r=>({label:r.key+' · '+r.title,href:r.statementHref})))}</p><p>The volume map below gives the full source organization. For the current mathematical conclusions, begin with ${a(P+'/results/','the main theorems')}; for the missing interfaces, use ${a(P+'/conjectures/','the open problems')}.</p></div>`;
 if(route==='/papers/monograph/')return `<div class="avb-reading-intro"><p class="avb-reading-lead">From norms on vector bundles to adelic Riemann–Roch.</p>${paths(data).replace(/<h3>/g,'<h2>').replace(/<\/h3>/g,'</h2>')}<p class="avb-orientation">The contents below retain the complete chapter sequence. ${data.concepts?a(P+'/concepts/','The concept directory')+' reorganizes the definitions independently of that sequence; ':''}${a(P+'/results/','the result pages')} give the precise conclusions and proofs.</p></div>`;
 if(/^\/papers\/monograph\/(?!references)[^/]+\/$/.test(route))return `<nav class="avb-reading-context" aria-label="Mathematical context">${a(P+'/papers/monograph/','← Monograph contents')}<span>${a(P+'/results/','Main theorems')} · ${a(P+'/conjectures/','Open questions')}</span></nav>`;
 if(/^\/sources\/[^/]+\/$/.test(route))return `<nav class="avb-reading-context" aria-label="Mathematical context">${a(P+'/sources/','← Source chapters')}<span>${a(P+'/results/','Main theorems')} · ${a(P+'/search/','Find a result')}</span></nav>`;
 if(/^\/results\/AVB-\d+\/$/.test(route))return `<nav class="avb-reading-context" aria-label="Record navigation">${a('#statement','Statement')}${a('#context','Hypotheses')}${a('#proof','Proof and source')}${a('#dependencies','Dependencies')}</nav>`;
 return '';
}

/** Modify the current reading surface only; never mutate frozen source bytes. */
export function presentAvbHTML(raw,{presentation:data,sourceSHA256,logicRenderer}={}){
 if(!data)return raw;
 if(data.logic&&!logicRenderer)throw Error('A logical renderer is required for this presentation');
 if(data.schema!=='avb-current-presentation/v1'||data.sourceEdition!=='v1.0.0')throw Error('Unknown AVB presentation');
 const canonical=raw.match(/<link rel="canonical" href="[^"]*\/editions\/v1\.0\.0([^"?#]*)"/);
 if(!canonical)throw Error('AVB presentation requires an exact edition page');
 const route=canonical[1],sourcePath=route.slice(1)+(route.endsWith('/')?'index.html':'');
 if(data.sourceBindings[sourcePath]&&data.sourceBindings[sourcePath]!==sourceSHA256)throw Error('AVB presentation source binding changed: '+route);
 let html=raw.replace('class="wrap avb-page"',`class="wrap avb-page avb-current${route==='/'?' avb-home':''}${data.researchMap&&route==='/map/'?' avb-map-page':''}${(['/','/results/','/conjectures/','/papers/'].includes(route)||(data.logic&&route==='/map/')||(data.formulaReader&&['/comparison/','/plan/','/papers/programme/'].includes(route)))?' avb-overview':''}" data-avb-presentation="${esc(data.revision)}"`);
 if(data.researchMap){
  html=html.replace('<body>','<body class="avb-reading-surface">');
  html=html.replace(/<nav aria-label="Main navigation">([\s\S]*?)<\/nav>/,'<details class="avb-global-menu" open><summary>Menu</summary><nav aria-label="Main navigation">$1</nav></details>');
 }
 if(data.formulaReader)html=html.replace(/<body(?: class="([^"]*)")?>/,(_all,classes)=>`<body class="${classes?classes+' ':''}avb-formula-reading">`);
 const metadata=avbPresentationMetadata(route,data);
 if(metadata){
  html=html.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(metadata.title)+' — AVB | OpenMath</title>');
  html=html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,'$1'+esc(metadata.description)+'$2');
  html=html.replace(/(<meta property="og:title" content=")[^"]*(")/,'$1'+esc(metadata.title)+' — AVB | OpenMath$2');
 }
 const assetRevision=data.formulaReader?'?v='+encodeURIComponent(data.revision):'';
 html=html.replace('</head>',`<link rel="stylesheet" href="/assets/avb-presentation.css${assetRevision}"><link rel="stylesheet" href="/assets/avb-equations.css">${data.logic||data.interactions?'<script type="module" src="/assets/avb-logic.mjs?ui=1"></script>':''}</head>`);
 if(data.concepts&&['/','/map/'].includes(route))html=html.replace('</head>','<script type="module" src="/assets/avb-concepts.mjs?ui=1'+(data.formulaReader?'&amp;v='+encodeURIComponent(data.revision):'')+'"></script></head>');
 if(data.formulaReader)html=html.replace('src="/assets/adelic-riemann-roch.js"','src="/assets/adelic-riemann-roch.js'+assetRevision+'"');
 html=html.replace(/<div class="avb-project-bar">[\s\S]*?<\/div>/,`<div class="avb-project-bar">${route==='/'?'<span class="avb-project-label">AVB · Research programme</span>':a(P+'/','Adelic Arithmetic Riemann–Roch','avb-project-name')}<span class="avb-project-utility">${a(P+'/papers/','Papers')} · ${a(P+'/search/','Search')}</span></div>`);
 const nav=data.formulaReader?[['/','Overview'],['/results/','Results'],['/conjectures/','Conjectures'],['/comparison/','Comparison'],['/plan/','Plan'],['/supplement/','Supplement'],['/papers/','Papers']]:[['/','Overview'],...(data.concepts?[["/concepts/","Concepts"]]:[]),['/map/','Research map'],['/results/','Progress'],['/conjectures/','Conjectures'],['/comparison/','Comparison'],['/plan/','Plan'],['/supplement/','Supplement'],['/papers/','Papers']];
 html=html.replace(/<nav class="avb-nav"[^>]*>[\s\S]*?<\/nav>/,`<nav class="avb-nav" aria-label="AVB project navigation">${nav.map(([url,label])=>`<a href="${P+url}"${route===url?' aria-current="page"':''}>${label}</a>`).join('')}</nav>`);
 let body;
 html=html.replace(/(<article class="avb-article">)([\s\S]*?)(<footer class="avb-reading-footer">)/,(_all,start,old,end)=>{
  const oldContent=old.replace(/^<header class="avb-heading">[\s\S]*?<\/header>/,'');
  const formulaPage=renderAvbFormulaPage(route,data,{old,oldContent,logicRenderer,moveSourceSections:moveAvbSourceSections,diagramRenderer:overviewDiagram});
  if(formulaPage!==undefined)body=formulaPage;
  else if(route==='/')body=home(data,logicRenderer);
  else if(route==='/results/')body=results(data,logicRenderer);
  else if(route==='/conjectures/')body=conjectures(data,oldContent,logicRenderer);
  else if(route==='/papers/')body=papers(data);
  else if(route==='/comparison/'&&data.comparison)body=(data.concepts?heading('Objects first, then their Riemann–Roch theorems',data.comparison.title,data.comparison.description):heading('Classical foundations','Classical and non-Archimedean comparisons','Grothendieck–Riemann–Roch, arithmetic Riemann–Roch, non-Archimedean direct images, higher characteristic classes and Werner’s currents on Berkovich spaces.'))+comparisonAddition(data)+`<details class="avb-archive-details" id="fixed-comparison-text"><summary>Complete comparison from the fixed edition</summary>${old.replace(/<h1>/,'<h2>').replace(/<\/h1>/,'</h2>')}</details>`;
  else if(route==='/map/'&&data.researchMap)body=(data.concepts?`<div class="avb-concept-map-context"><p class="avb-section-label">Definitions → constructions → proofs</p><p>Begin with ${a(P+'/concepts/','the objects and definitions')} to identify the data used by a construction. The map below follows the resulting assertions and their complete proof conditions. ${a(P+'/comparison/','Compare the definitions across theories →')}</p></div>`:'')+renderAvbResearchMap(data,{logicRenderer})+`<details class="avb-archive-details" id="original-monograph-diagrams"><summary>Original monograph diagrams and explanations</summary>${oldContent}</details>`;
  else if(route==='/map/'&&data.logic)body=heading('Logical reading map',data.logic.title,data.logic.scope)+logicRenderer(data.logic,{canonical:true})+`<details class="avb-archive-details" id="original-monograph-diagrams"><summary>Original monograph diagrams and explanations</summary>${oldContent}</details>`;
  else if(['/plan/','/papers/programme/','/supplement/'].includes(route))body=inlineReading(route,old,data,logicRenderer)||old.replace(/(<\/header>)/,'$1'+introFor(route,data));
  else body=old.replace(/(<\/header>)/,'$1'+(route==='/comparison/'&&data.comparison?comparisonAddition(data):introFor(route,data)));
  // Retain the previous overview's fragment destinations in an explicit source
  // introduction; a bookmarked section remains readable and hash-revealable.
  if(route==='/')body+=`<details class="avb-archive-details" id="original-introduction"><summary>Complete project introduction from the fixed edition</summary>${oldContent}</details>`;
  body=body.replace(/(<div class="avb-source-body">)<h1([^>]*)>([\s\S]*?)<\/h1>/,'$1<div$2 class="avb-source-title-anchor"></div>');
  body=body.replace(/<h([123])([^>]*)>([\s\S]*?)<\/h\1>/g,(all,level,attrs,title)=>`<h${level}${attrs}>${readableTitle(title)}</h${level}>`);
  body=body.replace(/<ul class="avb-(?:result|source)-list">[\s\S]*?<\/ul>/g,list=>list.replace(/<li\b[^>]*>[\s\S]*?<\/li>/g,row=>{
   const id=row.match(/AVB-\d{6}/)?.[0];
   row=row.replace(/<strong>([\s\S]*?)<\/strong>/g,(_m,title)=>'<strong>'+readableTitle(title||esc(data.untitledRecordLabels?.[id]||'Source record'))+'</strong>');
   return row.replace(/(<a\b[^>]*>)([^<]*)(<\/a>)/g,(_m,open,title,close)=>open+readableTitle(title)+close);
  }));
  const recordID=route.match(/^\/results\/(AVB-\d+)\/$/)?.[1];
  if(recordID&&data.untitledRecordLabels?.[recordID])body=body.replace(/<h1>[\s\S]*?<\/h1>/,'<h1>'+recordID+' · '+esc(data.untitledRecordLabels[recordID])+'</h1>');
  body=body.replace(/(<a href="[^"]*\/#AVB-\d+-proof-\d+">)AVB-\d+:proof:\d+ — complete argument in its source chapter/g,'$1Read the complete proof →');
  body=body.replace(/<table>([\s\S]*?)<\/table>/g,(_all,inside)=>{
   const labels=[...inside.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m=>plain(m[1]));
   const stack=labels.length>1&&labels.length<=4;
   if(stack)inside=inside.replace(/<tr>([\s\S]*?)<\/tr>/g,(_row,cells)=>{let i=0;return '<tr>'+cells.replace(/<td>/g,()=>'<td data-label="'+esc(labels[i++]||'')+'">')+'</tr>';});
   return '<div class="avb-table-scroll" role="region" aria-label="Mathematical comparison table" tabindex="0"><table'+(stack?' data-avb-stacked="true"':'')+'>'+inside+'</table></div>';
  });
  if((route==='/plan/'||route==='/papers/programme/')&&!data.interactions?.planGroups?.length)body=body.replace(/(<h3 id="p[1-9]-[^>]*>)([\s\S]*?)(?=<h[23]\b|$)/g,'<section class="avb-programme-problem">$1$2</section>');
  if(/^\/results\/AVB-\d+\/$/.test(route))body=body.replace(/<section id="statement">/,'<section id="statement" class="avb-formal-statement">');
  return start+body+end;
 });
 const headings=[...body.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].filter(m=>!['source-and-review-scope','sources-and-status'].includes(m[1]));
 // An overview has its own compact section navigation. Long papers keep only
 // local contents beside the text; the complete volume list is one link away.
 let items=headings.map(m=>`<li>${a('#'+m[1],plain(m[2]))}</li>`).join('');
 if(route==='/comparison/'&&data.comparison)items=data.comparison.sections.map(r=>`<li>${a('#'+r.id,r.title)}</li>`).join('')+`<li>${a('#fixed-comparison-text','Complete fixed-edition comparison')}</li>`;
 if(!items&&/^\/sources\/[^/]+\/$/.test(route)){
  const formal=/<div class="(?:theorem|lemma|proposition|corollary|definition|conjecture|problem|question)">\s*<p><strong>([^<]+)<\/strong>([\s\S]*?)(?:<em>)?<span id="([^"]+)"><\/span>/g;
  const statements=[...body.matchAll(formal)].filter(m=>m[2].length<2000&&!m[2].includes('</p>'));
  items=statements.map(m=>{
   const title=plain(m[2]).trim().replace(/^[\s(.]+|[\s).]+$/g,'')||m[1];
   const id=m[1].match(/AVB-\d{6}/)?.[0],proof=id+'-proof-1';
   return '<li>'+a('#'+m[3],title)+(id&&body.includes('id="'+proof+'"')?' '+a('#'+proof,'Proof','avb-toc-proof'):'')+'</li>';
  }).join('');
 }
 if(items&&!['/','/results/','/conjectures/','/papers/'].includes(route)){
  const mobile=`<details class="avb-mobile-toc"><summary>On this page</summary><ul>${items}</ul></details>`;
  html=html.replace(/(<article class="avb-article"><header class="avb-heading">[\s\S]*?<\/header>)/,'$1'+mobile);
 }
 html=html.replace(/<aside class="avb-sidebar"[\s\S]*?<\/aside>/,`<aside class="avb-sidebar" aria-label="Reading navigation">${items?`<h2>On this page</h2><ul>${items}</ul>`:''}<details class="avb-more-navigation"><summary>Explore the project</summary><ul>${data.concepts?`<li>${a(P+'/concepts/','Concepts and definitions')}</li>`:''}<li>${a(P+'/map/','Research map')}</li><li>${a(P+'/results/catalogue/','All permanent objects')}</li><li>${a(P+'/sources/','Canonical source chapters')}</li><li>${a(P+'/manuscripts/','Later manuscripts')}</li><li>${a(P+'/results/AVB-000218/','Original open conjecture')}</li></ul></details></aside>`);
 if(data.formulaReader)html=html.replaceAll(`href="${P}/concepts/"`,`href="${P}/#core-concepts"`).replaceAll(`href="${P}/map/"`,`href="${P}/results/#theorem-routes"`);
 return html;
}

export function readableTitle(title){
 // The HTML importer escaped some TeX-only heading fallbacks. Use the supplied
 // plain-text alternative; this transformation never touches a formula body.
 return title.replace(/\\texorpdfstring\{([^{}]*)\}\{([^{}]*)\}/g,'$2').replace(/\\(?:textit|textbf|emph)\{([^{}]*)\}/g,'$1');
}
