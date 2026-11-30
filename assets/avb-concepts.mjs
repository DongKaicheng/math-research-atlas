/** Reading architecture for source-bound mathematical objects and definitions. */
const P='/projects/adelic-riemann-roch',C=P+'/concepts/';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(href,label,cls='')=>`<a${cls?` class="${cls}"`:''} href="${esc(href)}">${esc(label)}</a>`;
const roles={'background':'Established background','project-definition':'Definition used in this project','constructed-sector':'Established construction','open-target':'Open target'};
const kinds={'uses-definition':'Uses this definition','construction':'Specified construction','forgetful':'Forgets structure','open-extension':'Open extension'};
const sources=rows=>(rows||[]).map(s=>`<a data-avb-edition href="${esc(s.href)}">${esc(s.label)}</a>`).join(' · ');
export const avbConceptURL=item=>C+item.slug+'/';
const readingURL=(item,data)=>data.formulaReader?P+'/#concept-'+item.id:avbConceptURL(item);
export function avbConceptMetadata(route,data){
 if(!data.concepts)return undefined;
 if(route==='/concepts/')return {title:data.concepts.title,description:data.concepts.description};
 const item=data.concepts.items.find(c=>route==='/concepts/'+c.slug+'/');
 return item?{title:item.title+' · Concepts',description:item.summary}:undefined;
}
function itemById(data,id){const item=data.concepts.items.find(c=>c.id===id);if(!item)throw Error('Unknown concept '+id);return item;}
export function avbConceptNavigation(data,active){
 return `<nav class="avb-concept-navigation avb-guide-navigation" aria-label="Concepts and definitions"><a class="avb-guide-nav-home" href="${data.formulaReader?P+'/#core-concepts':C}"${active==='index'?' aria-current="page"':''}>All concepts and definitions</a>${data.concepts.groups.map(group=>`<div><p>${esc(group.title)}</p>${group.conceptIds.map(id=>{const item=itemById(data,id);return `<a href="${avbConceptURL(item)}"${active===id?' aria-current="page"':''}>${esc(item.title)}</a>`;}).join('')}</div>`).join('')}<div><p>Continue reading</p>${a(P+'/comparison/','Definitions across theories')}${a(data.formulaReader?P+'/results/#theorem-routes':P+'/map/','Proofs and research routes')}${a(P+'/conjectures/','The common adelic target')}</div></nav>`;
}
export function avbConceptBacklinks(data,{resultSlug,guideId}={}){
 const items=data.concepts?.items.filter(c=>resultSlug?c.resultSlugs?.includes(resultSlug):c.guideIds?.includes(guideId))||[];
 return items.length?`<div class="avb-concept-backlinks"><p class="avb-section-label">Objects used in this argument</p><p>${items.map(c=>a(readingURL(c,data),c.title)).join(' · ')}</p></div>`:'';
}
function conceptPreview(item,{compact=false}={}){
 const excerpt=item.overviewHtml||item.definitionHtml.match(/<p\b[^>]*>[\s\S]*?<\/p>/)?.[0]||'';
 return `<details class="avb-concept-preview" id="concept-${esc(item.id)}"><summary><span class="avb-concept-preview-main"><span class="avb-concept-role${item.role==='open-target'?' is-open':''}">${esc(roles[item.role])}</span><strong>${esc(item.title)}</strong><span class="avb-concept-summary">${esc(item.summary)}</span></span><span class="avb-guide-plus" aria-hidden="true">+</span></summary><div class="avb-concept-preview-body">${compact?excerpt:item.definitionHtml}<p class="avb-concept-source-line">${sources(item.sourceLinks.slice(0,2))}</p><p>${a(avbConceptURL(item),'Definition, structure, operations and examples →','avb-concept-read')}</p></div></details>`;
}
export function renderAvbConceptDirectory(data,{compact=false}={}){
 return `<div class="avb-concept-directory">${data.concepts.groups.map((group,i)=>`<section class="avb-concept-group" id="concept-group-${esc(group.id)}"><header><p class="avb-section-label">${String(i+1).padStart(2,'0')} · ${esc(group.kicker||'Definitions and constructions')}</p><h${compact?'3':'2'}>${esc(group.title)}</h${compact?'3':'2'}><p>${esc(group.intro||group.summary||'')}</p></header>${group.conceptIds.map(id=>conceptPreview(itemById(data,id),{compact})).join('')}</section>`).join('')}</div>`;
}
function wrap(text,max=24){const lines=[''];for(const word of String(text).split(/\s+/)){const last=lines.length-1;if((lines[last]+' '+word).trim().length>max&&lines[last])lines.push(word);else lines[last]+=(lines[last]?' ':'')+word;}return lines;}

/** A definition/construction diagram. It does not replace the reviewed proof graph. */
export function renderAvbConceptDiagram(panel,data,{prefix='concept'}={}){
 const ids=panel.conceptIds,nodes=ids.map(id=>itemById(data,id)),edges=panel.relationIds.map(id=>{const r=data.concepts.relations.find(r=>r.id===id);if(!r)throw Error('Unknown concept relation '+id);return r;});
 const rank=new Map(ids.map(id=>[id,0]));
 for(let n=0;n<ids.length;n++){let changed=false;for(const e of edges){if(!rank.has(e.from)||!rank.has(e.to))throw Error('Concept diagram omits an endpoint');if(rank.get(e.to)<=rank.get(e.from)){rank.set(e.to,rank.get(e.from)+1);changed=true;}}if(!changed)break;if(n===ids.length-1)throw Error('A concept diagram must have an acyclic reading direction');}
 const rows=[];for(const id of ids){const r=rank.get(id);(rows[r]??=[]).push(id);}
 const layers=rows.filter(Boolean).flatMap(row=>Array.from({length:Math.ceil(row.length/3)},(_,i)=>row.slice(i*3,i*3+3)));
 const width=840,nodeW=244,nodeH=112,rowGap=86,top=22,bottom=22,positions=new Map();
 layers.forEach((row,r)=>row.forEach((id,c)=>positions.set(id,{x:(width-row.length*nodeW-(row.length-1)*30)/2+c*(nodeW+30),y:top+r*(nodeH+rowGap),row:r})));
 const height=top+layers.length*nodeH+Math.max(0,layers.length-1)*rowGap+bottom;
 const uid=prefix+'-'+panel.id;
 const paths=edges.map((edge,i)=>{const from=positions.get(edge.from),to=positions.get(edge.to),x1=from.x+nodeW/2,y1=from.y+nodeH,x2=to.x+nodeW/2,y2=to.y,mid=(y1+y2)/2;const skipsRow=to.row-from.row>1,lane=x1<width/2?14:width-14,labelX=skipsRow?lane:(x1+x2)/2;const path=skipsRow?`M${x1},${y1} C${x1},${y1+16} ${lane},${y1+16} ${lane},${y1+32} L${lane},${y2-32} C${lane},${y2-16} ${x2},${y2-16} ${x2},${y2}`:`M${x1},${y1} C${x1},${mid} ${x2},${mid} ${x2},${y2}`;return `<path class="avb-concept-edge ${edge.kind==='open-extension'?'is-open':''}" d="${path}" marker-end="url(#${uid}-arrow${edge.kind==='open-extension'?'-open':''})"/><a href="#${uid}-relation-${esc(edge.id)}" aria-label="Connection ${i+1}: ${esc(edge.label)}"><circle class="avb-concept-edge-label" cx="${labelX}" cy="${mid}" r="13"/><text class="avb-concept-edge-number" x="${labelX}" y="${mid+4}">${i+1}</text></a>`;}).join('');
 const boxes=nodes.map(item=>{const pos=positions.get(item.id),lines=wrap(item.diagramLabel||item.title),start=pos.y+49-(lines.length-1)*9;return `<a href="${readingURL(item,data)}" class="avb-concept-node${item.role==='open-target'?' is-open':''}" aria-label="Read the definition: ${esc(item.title)}"><rect x="${pos.x}" y="${pos.y}" width="${nodeW}" height="${nodeH}" rx="5"/><text class="avb-concept-node-title" x="${pos.x+18}" y="${start}">${lines.map((line,i)=>`<tspan x="${pos.x+18}" dy="${i?21:0}">${esc(line)}</tspan>`).join('')}</text><text class="avb-concept-node-role" x="${pos.x+18}" y="${pos.y+nodeH-17}">${esc(item.role==='open-target'?'OPEN · AVB-000218':roles[item.role])}</text></a>`;}).join('');
 return `<section class="avb-concept-diagram" id="${esc(uid)}"><header><h3>${esc(panel.title)}</h3><p>${esc(panel.intro||panel.summary||'')}</p></header><figure><div class="avb-concept-canvas" role="region" aria-label="${esc(panel.title)}; horizontally scrollable diagram" tabindex="0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${uid}-title ${uid}-desc"><title id="${uid}-title">${esc(panel.title)}</title><desc id="${uid}-desc">${esc(edges.map((e,i)=>(i+1)+'. '+itemById(data,e.from).title+' → '+itemById(data,e.to).title+': '+e.label).join('; '))}. Each object opens its definition. Numbered connections are explained immediately below.</desc><defs><marker id="${uid}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9" fill="none" stroke="#63826a" stroke-width="1.5"/></marker><marker id="${uid}-arrow-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9" fill="none" stroke="#916b99" stroke-width="1.5"/></marker></defs>${paths}${boxes}</svg></div><figcaption>Click an object for its definition; open a numbered connection for its precise meaning. Dashed arrows identify an open extension. On a narrow screen, scroll the diagram or use the connections below.</figcaption></figure><div class="avb-concept-relations">${edges.map((r,i)=>`<details id="${uid}-relation-${esc(r.id)}"><summary><span>${i+1}</span><strong>${esc(r.label)}</strong><span class="avb-guide-plus" aria-hidden="true">+</span></summary><div><p class="avb-concept-relation-kind">${esc(kinds[r.kind])}</p><p>${a(readingURL(itemById(data,r.from),data),itemById(data,r.from).title)} → ${a(readingURL(itemById(data,r.to),data),itemById(data,r.to).title)}</p><p>${esc(r.explanation)}</p><p class="avb-concept-source-line">${sources(r.sourceLinks)}</p></div></details>`).join('')}</div></section>`;
}
export function renderAvbConceptMaps(data,{prefix='concept',compact=false}={}){
 const panels=data.concepts.diagramPanels||[];
 return `<div class="avb-concept-maps">${panels.map((panel,i)=>compact?`<details class="avb-concept-map-disclosure"${i===0?' open':''}><summary><strong>${esc(panel.title)}</strong><span class="avb-guide-plus" aria-hidden="true">+</span></summary><div>${renderAvbConceptDiagram(panel,data,{prefix})}</div></details>`:renderAvbConceptDiagram(panel,data,{prefix})).join('')}</div>`;
}
function resultList(item,data){
 return `<ul class="avb-concept-results">${(item.resultSlugs||[]).map(slug=>{const result=data.featuredResults.find(r=>r.slug===slug);if(!result)throw Error('Unknown concept result '+slug);return `<li><h3>${a(P+'/theorems/'+slug+'/',result.title)}</h3><p>${esc(result.meaning||result.summary)}</p><p>${a(P+'/theorems/'+slug+'/#hypotheses','Definitions and hypotheses')} · ${a(P+'/theorems/'+slug+'/#statement','Precise statement')} · ${a(P+'/theorems/'+slug+'/#proof','Proof')}</p></li>`;}).join('')}</ul>`;
}
export function renderAvbConceptIndex(data){
 const c=data.concepts;
 return `<div class="avb-concept-index"><header class="avb-heading"><p class="eyebrow">Definitions used in the project</p><h1>${esc(c.title)}</h1><p class="avb-deck">${esc(c.description)}</p></header><nav class="avb-map-entry-links" aria-label="Concept reading sections">${a('#concept-directory','The definitions')}${a('#concept-connections','How the objects fit together')}${a(P+'/comparison/','Compare definitions across theories')}</nav><section class="avb-concept-introduction" id="concept-purpose"><h2>Which data are needed?</h2>${c.introductionHtml}</section><section id="concept-directory"><header><p class="avb-section-label">Objects, conditions and permitted operations</p><h2>The definitions</h2><p>Open a definition here, or follow its page for the objects, maps, operations, examples and results. The labels distinguish established background, definitions used in this project, proved constructions and the open target.</p></header>${renderAvbConceptDirectory(data)}</section><section id="concept-connections" class="avb-section"><p class="avb-section-label">Definition dependencies and constructions</p><h2>How the objects fit together</h2><p>These diagrams specify which data a construction uses and which extension remains open. The ${a(P+'/map/','research map')} gives the hypotheses and proofs of the resulting theorems.</p>${renderAvbConceptMaps(data)}</section><section class="avb-section"><h2>From objects to theorems</h2><p>${a(P+'/comparison/','Compare the definitions and their theorem targets')} · ${a(P+'/results/','Read the established results')} · ${a(P+'/conjectures/','Formulate the common adelic category')}</p></section></div>`;
}
export function renderAvbConcept(item,data){
 const c=data.concepts,group=c.groups.find(g=>g.conceptIds.includes(item.id)),related=(item.relatedIds||[]).map(id=>itemById(data,id));
 const toc=[['definition','Definition'],['purpose','Why it is needed'],['structure','What is retained'],['operations','Operations'],['examples','Examples and boundaries'],['results','Results'],['concept-sources','Sources']];
 return `<div class="avb-concept-page-body" data-avb-concept="${esc(item.id)}"><nav class="avb-guide-breadcrumb" aria-label="Concept breadcrumb">${a(data.formulaReader?P+'/#core-concepts':C,'Concepts and definitions')}<span>/</span><span>${esc(group.title)}</span></nav><header class="avb-heading"><p class="eyebrow">${esc(item.subtitle||roles[item.role])}</p><h1>${esc(item.title)}</h1><p class="avb-deck">${esc(item.summary)}</p><p class="avb-concept-role${item.role==='open-target'?' is-open':''}">${esc(roles[item.role])}${item.role==='open-target'?' · AVB-000218 OPEN':''}</p></header><nav class="avb-map-entry-links" aria-label="Concept page sections">${toc.map(([id,label])=>a('#'+id,label)).join('')}</nav><section class="avb-concept-definition" id="definition"><p class="avb-section-label">The object and its defining conditions</p><h2>Definition</h2>${item.definitionHtml}<p class="avb-concept-source-line">${sources(item.sourceLinks.slice(0,2))}</p></section><section class="avb-section" id="purpose"><h2>Why this definition is needed</h2>${item.purposeHtml}</section><section class="avb-section" id="structure"><h2>What the object retains</h2>${item.structureHtml}</section><section class="avb-section" id="operations"><h2>Maps, equivalences and operations</h2>${item.operationsHtml}</section><section class="avb-section" id="examples"><h2>Examples and boundaries</h2>${item.exampleHtml}</section><section class="avb-section" id="results"><p class="avb-section-label">What can be proved with these objects</p><h2>${item.role==='open-target'?'Established inputs and the open conclusion':'Results built on this definition'}</h2>${item.resultsIntroHtml||''}${resultList(item,data)}<p>${(item.guideIds||[]).map(id=>{const g=data.researchMap.guides.find(g=>g.id===id);if(!g)throw Error('Unknown concept guide '+id);return a(P+'/map/'+g.slug+'/',g.title+(g.id==='common-category'?' · proposed research route':' · proof route'));}).join(' · ')}</p></section><section class="avb-section avb-concept-sources" id="concept-sources"><h2>Exact definitions and mathematical sources</h2><p>${sources(item.sourceLinks)}</p>${item.recordIds?.length?`<p>Permanent records: ${item.recordIds.map(id=>`<a data-avb-edition href="${P}/editions/v1.0.0/results/${id}/">${esc(id)}</a>`).join(' · ')}.</p>`:''}<p>${a(P+'/edition/','Source and review scope')} · ${a(P+'/comparison/','Definitions in other theories')}</p></section>${related.length?`<nav class="avb-concept-related" aria-label="Related concepts"><h2>Continue with these objects</h2>${related.map(r=>`<a href="${avbConceptURL(r)}"><strong>${esc(r.title)} →</strong><span>${esc(r.summary)}</span></a>`).join('')}</nav>`:''}</div>`;
}

/** Keep the first object readable when a wide diagram opens on a narrow screen. */
export function enhanceAvbConcepts(root=document){
 for(const canvas of root.querySelectorAll('.avb-concept-canvas')){
  if(canvas.dataset.avbConceptEnhanced)continue;
  canvas.dataset.avbConceptEnhanced='true';
  let userPanned=false,frame;
  const center=()=>{
   if(userPanned||!canvas.clientWidth)return;
   const node=canvas.querySelector('.avb-concept-node rect');if(!node)return;
   const box=canvas.getBoundingClientRect(),object=node.getBoundingClientRect();
   canvas.scrollLeft=Math.max(0,Math.min(canvas.scrollWidth-canvas.clientWidth,canvas.scrollLeft+object.left+object.width/2-box.left-canvas.clientWidth/2));
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(center);};
  canvas.addEventListener('pointerdown',()=>{userPanned=true;},{passive:true});
  canvas.addEventListener('wheel',event=>{if(event.deltaX||event.shiftKey)userPanned=true;},{passive:true});
  canvas.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key))userPanned=true;});
  for(let parent=canvas.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.addEventListener('toggle',schedule);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(schedule).observe(canvas);
  schedule();
 }
}
if(typeof window!=='undefined'&&new URL(import.meta.url).searchParams.get('ui')==='1'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>enhanceAvbConcepts(),{once:true});else enhanceAvbConcepts();
}
