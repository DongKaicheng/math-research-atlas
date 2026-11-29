/** Source-bound logical reading views. Rendering adds no mathematical relations. */
import {avbLogicLayouts} from './avb-logic-layouts.mjs';
const P='/projects/adelic-riemann-roch';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=value=>String(value).replace(/[^a-zA-Z0-9_.:-]/g,'-');
const href=value=>{if(!/^(?:\/|#|https:\/\/)/.test(value||''))throw Error('Invalid logical source link');return esc(value);};
const link=(url,label,attributes='')=>`<a href="${href(url)}"${String(url).includes(P+'/editions/')?' data-avb-edition':''}${attributes}>${esc(label)}</a>`;
export const avbLogicKinds={implication:'Deduction','conditional-implication':'Conditional deduction','proof-dependency':'Proof input','open-step':'Open step',obstruction:'Blocked shortcut'};
const statuses={established:'Established in source',conditional:'Conditional',open:'Open',hypothesis:'Hypothesis','model-case':'Model case',obstruction:'Obstruction',definition:'Definition',external:'External input',withdrawn:'Withdrawn'};
const words=(value,width)=>{const out=[];let line='';for(const word of String(value??'').split(/\s+/)){if(line&&(line+' '+word).length>width){out.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)out.push(line);return out;};
const anchor=(kind,value)=>'logic-'+kind+'-'+id(value);
// This source-reading pointer predates the frozen-path convention in the map.
// The identical supplementary argument remains in the original source edition.
const evidenceHref=url=>url?.startsWith(P+'/supplement/')?P+'/editions/v1.0.0'+url.slice(P.length):url;

function records(graph){
 if(graph?.schema!=='math-logic-map/v1')throw Error('Unknown AVB logical-map schema');
 const nodes=new Map(),relations=new Map(),sources=new Map();
 for(const source of graph.sources||[]){if(sources.has(source.id))throw Error('Duplicate logical source');sources.set(source.id,source);}
 for(const node of graph.nodes||[]){if(nodes.has(node.id)||!statuses[node.status])throw Error('Invalid logical node '+node.id);nodes.set(node.id,node);}
 for(const relation of graph.relations||[]){
  if(relations.has(relation.id)||!avbLogicKinds[relation.kind]||!relation.from?.length||!Array.isArray(relation.conditions))throw Error('Invalid logical relation '+relation.id);
  if(new Set(relation.from).size!==relation.from.length)throw Error('Duplicate joint premise '+relation.id);
  for(const key of [...relation.from,relation.to])if(!nodes.has(key))throw Error('Missing logical endpoint '+key);
  relations.set(relation.id,relation);
 }
 for(const group of graph.alternatives||[]){if(group.relations?.length<2)throw Error('An alternative requires separate sufficient routes');for(const key of group.relations){const r=relations.get(key);if(!r||!['implication','conditional-implication'].includes(r.kind)||r.to!==group.to)throw Error('Invalid sufficient alternative '+group.id);}}
 for(const record of [...nodes.values(),...relations.values()])for(const key of record.sourceIds||[])if(!sources.has(key))throw Error('Missing logical source '+key);
 return {nodes,relations,sources,alternatives:graph.alternatives||[]};
}
function selectView(graph,registry,viewId,nodeIds){
 if(nodeIds?.length){
  for(const key of nodeIds)if(!registry.nodes.has(key))throw Error('Unknown focused result '+key);
  const selected=graph.relations.filter(r=>nodeIds.includes(r.to)||r.from.some(key=>nodeIds.includes(key)));
  const selectedNodes=new Set([...nodeIds,...selected.flatMap(r=>[...r.from,r.to])]);
  return {id:'result-'+nodeIds.map(id).join('-'),title:'Inputs, consequences and remaining steps',description:'Read the precise inputs and conditions around this result. A proof input or an open step is not a sufficient deduction.',nodeIds:graph.nodes.filter(n=>selectedNodes.has(n.id)).map(n=>n.id),relationIds:selected.map(r=>r.id),complete:false};
 }
 const view=graph.views.find(v=>v.id===viewId);if(!view)throw Error('Unknown logical view '+viewId);return view;
}
export function avbLogicSelectedView(graph,{view,viewId,nodeIds=[]}={}){const registry=records(graph);return view||selectView(graph,registry,viewId,nodeIds);}
function viewRecords(view,registry){
 const nodeIds=new Set(view.nodeIds),nodes=view.nodeIds.map(key=>{const n=registry.nodes.get(key);if(!n)throw Error('Unknown view node '+key);return n;});
 const relations=view.relationIds.map(key=>{const r=registry.relations.get(key);if(!r)throw Error('Unknown view relation '+key);for(const endpoint of [...r.from,r.to])if(!nodeIds.has(endpoint))throw Error('View omits joint premise or conclusion '+key);return r;});
 if(nodes.length!==nodeIds.size||relations.length!==new Set(view.relationIds).size)throw Error('Duplicate logical view record');
 const chosen=new Set(view.relationIds);return {nodes,relations,alternatives:registry.alternatives.filter(a=>a.relations.every(key=>chosen.has(key)))};
}

// Strongly connected components keep reciprocal relations intact. Condensing
// them is a layout operation only; every declared relation is still drawn.
function ranks(vertices,edges){
 const adjacency=new Map(vertices.map(v=>[v.key,[]]));for(const [a,b] of edges)adjacency.get(a).push(b);
 let next=0;const index=new Map(),low=new Map(),stack=[],onStack=new Set(),components=[];
 function visit(key){index.set(key,next);low.set(key,next++);stack.push(key);onStack.add(key);for(const to of adjacency.get(key)){if(!index.has(to)){visit(to);low.set(key,Math.min(low.get(key),low.get(to)));}else if(onStack.has(to))low.set(key,Math.min(low.get(key),index.get(to)));}if(low.get(key)===index.get(key)){const component=[];let at;do{at=stack.pop();onStack.delete(at);component.push(at);}while(at!==key);components.push(component);}}
 for(const vertex of vertices)if(!index.has(vertex.key))visit(vertex.key);
 const componentOf=new Map();components.forEach((c,i)=>c.forEach(key=>componentOf.set(key,i)));
 const incoming=components.map(()=>new Set()),outgoing=components.map(()=>new Set()),level=components.map(()=>0);
 for(const [a,b] of edges){const from=componentOf.get(a),to=componentOf.get(b);if(from!==to){incoming[to].add(from);outgoing[from].add(to);}}
 const queue=components.map((_,i)=>i).filter(i=>!incoming[i].size);while(queue.length){const from=queue.shift();for(const to of outgoing[from]){level[to]=Math.max(level[to],level[from]+1);incoming[to].delete(from);if(!incoming[to].size)queue.push(to);}}
 return new Map(vertices.map(v=>[v.key,level[componentOf.get(v.key)]]));
}
export function avbLogicGeometrySpec(nodes,relations,alternatives=[]){
 const vertices=nodes.map(n=>({key:'n:'+n.id,node:n,lines:words(n.label,27),width:246}));
 for(const [index,r] of relations.entries())vertices.push({key:'r:'+r.id,relation:r,number:String(index+1).padStart(2,'0'),lines:words((r.from.length+r.conditions.length>1?'AND · ':'')+avbLogicKinds[r.kind]+' '+String(index+1).padStart(2,'0'),30),width:232});
 for(const alternative of alternatives)vertices.push({key:'a:'+alternative.id,alternative,width:190,height:66});
 for(const v of vertices)if(!v.alternative)v.height=v.node?58+v.lines.length*19:46+v.lines.length*17;
 const alternativeFor=new Map(alternatives.flatMap(a=>a.relations.map(key=>[key,a])));
 const edges=relations.flatMap(r=>[...r.from.map(key=>['n:'+key,'r:'+r.id]),['r:'+r.id,alternativeFor.has(r.id)?'a:'+alternativeFor.get(r.id).id:'n:'+r.to]]);
 for(const a of alternatives)edges.push(['a:'+a.id,'n:'+a.to]);
 return {vertices,edges,alternativeFor};
}
function geometry(nodes,relations,alternatives,viewId){
 const {vertices,edges,alternativeFor}=avbLogicGeometrySpec(nodes,relations,alternatives);
 const cached=avbLogicLayouts.entries[viewId];
 if(cached){
  if(cached.positions.length!==vertices.length||cached.paths.length!==edges.length)throw Error('Stale AVB diagram coordinates: '+viewId);
  const position=new Map(vertices.map((v,i)=>[v.key,{...v,x:cached.positions[i][0],y:cached.positions[i][1]}]));
  return {position,width:cached.width,height:cached.height,alternativeFor,edgePaths:new Map(edges.map((e,i)=>[e.join('|'),cached.paths[i]]))};
 }
 const level=ranks(vertices,edges),groups=new Map();
 for(const v of vertices){const rank=level.get(v.key);if(!groups.has(rank))groups.set(rank,[]);groups.get(rank).push(v);}
 const position=new Map();let y=28,width=0;
 for(const rank of [...groups.keys()].sort((a,b)=>a-b)){
  const all=groups.get(rank);for(let start=0;start<all.length;start+=3){const row=all.slice(start,start+3),rowHeight=Math.max(...row.map(v=>v.height));let x=28;for(const v of row){position.set(v.key,{...v,x,y,rowBottom:y+rowHeight});x+=v.width+34;}width=Math.max(width,x-6);y+=rowHeight+88;}
 }
 const byY=new Map();for(const v of position.values()){if(!byY.has(v.y))byY.set(v.y,[]);byY.get(v.y).push(v);}for(const row of byY.values()){const end=Math.max(...row.map(v=>v.x+v.width)),shift=(width-28-end)/2;for(const v of row)v.x+=Math.max(0,shift);}
 // Dedicated outside lanes are used only where a direct connector would cross
 // an unrelated box. No hidden layout edge is rendered as mathematical input.
 const lanePadding=18+edges.length*3;for(const v of position.values())v.x+=lanePadding;width+=2*lanePadding;
 return {position,width:Math.max(360,width),height:Math.max(180,y-48),alternativeFor};
}
function connector(start,end,layout,lane){
 if(layout.edgePaths)return layout.edgePaths.get(start.key+'|'+end.key);
 const x1=start.x+start.width/2,y1=start.y+start.height,x2=end.x+end.width/2,y2=end.y,mid=(y1+y2)/2;
 const others=[...layout.position.values()].filter(v=>v!==start&&v!==end),steps=Math.max(30,Math.ceil((Math.abs(y2-y1)+Math.abs(x2-x1))/8));let collision=false;
 for(let i=1;i<steps&&!collision;i++){const t=i/steps,u=1-t,x=u*u*u*x1+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x2,y=u*u*u*y1+3*u*u*t*mid+3*u*t*t*mid+t*t*t*y2;collision=others.some(v=>x>v.x-3&&x<v.x+v.width+3&&y>v.y-3&&y<v.y+v.height+3);}
 if(!collision)return `M${x1},${y1} C${x1},${mid} ${x2},${mid} ${x2},${y2}`;
 const side=(x1+x2)/2<layout.width/2?16+lane*3:layout.width-16-lane*3,exit=start.rowBottom+20,entry=end.y-20;
 return `M${x1},${y1} L${x1},${exit} L${side},${exit} L${side},${entry} L${x2},${entry} L${x2},${y2}`;
}
function svgText(lines,x,y,className,lineHeight){if(!lines.length)return '';return `<text class="${className}" x="${x}" y="${y}">${lines.map((line,i)=>`<tspan x="${x}" dy="${i?lineHeight:0}">${esc(line)}</tspan>`).join('')}</text>`;}
function svgFor(view,selected,canonicalPath){
 const layout=geometry(selected.nodes,selected.relations,selected.alternatives,view.id),{position,width,height,alternativeFor}=layout,prefix='avb-svg-'+id(view.id),label=prefix+'-title';
 const paths=[];let lane=0;
 for(const relation of selected.relations){
  const gate=position.get('r:'+relation.id),end=position.get(alternativeFor.has(relation.id)?'a:'+alternativeFor.get(relation.id).id:'n:'+relation.to),kind=relation.kind;
  for(const key of relation.from){const start=position.get('n:'+key);paths.push(`<path class="avb-logic-edge kind-${kind}" data-relation="${esc(relation.id)}" d="${connector(start,gate,layout,lane++)}"/>`);}
  paths.push(`<path class="avb-logic-edge kind-${kind}" data-relation="${esc(relation.id)}" d="${connector(gate,end,layout,lane++)}" marker-end="url(#${prefix}-${kind==='obstruction'?'bar':'arrow'})"/>`);
 }
 for(const alternative of selected.alternatives)paths.push(`<path class="avb-logic-edge kind-implication" data-alternative="${esc(alternative.id)}" d="${connector(position.get('a:'+alternative.id),position.get('n:'+alternative.to),layout,lane++)}" marker-end="url(#${prefix}-arrow)"/>`);

 const boxes=[...position.values()].sort((a,b)=>a.y-b.y||a.x-b.x).map(v=>{
  if(v.alternative){const a=v.alternative;return `<a href="${href(canonicalPath+'#'+anchor('alternative',a.id))}" class="avb-logic-alternative-gate" data-logic-alternative="${esc(a.id)}" tabindex="0" aria-label="OR: ${esc(a.label)}"><title>${esc(a.explanation)}</title><rect x="${v.x}" y="${v.y}" width="${v.width}" height="${v.height}" rx="30"/>${svgText(['OR'],v.x+v.width/2,v.y+27,'avb-logic-svg-or',18)}${svgText(['Separately sufficient routes'],v.x+v.width/2,v.y+51,'avb-logic-svg-or-note',14)}</a>`;}
  if(v.node){const n=v.node;return `<a href="${href(n.href||canonicalPath+'#'+anchor('node',n.id))}"${String(n.href).includes(P+'/editions/')?' data-avb-edition':''} class="avb-logic-node status-${esc(n.status)}" data-logic-node="${esc(n.id)}" tabindex="0" aria-label="${esc(n.label+'; '+statuses[n.status])}"><title>${esc(n.label+' — '+statuses[n.status])}</title><rect x="${v.x}" y="${v.y}" width="${v.width}" height="${v.height}" rx="5"/>${svgText([statuses[n.status]],v.x+15,v.y+22,'avb-logic-svg-status',14)}${svgText(v.lines,v.x+15,v.y+48,'avb-logic-svg-label',19)}</a>`;}
  const r=v.relation,scope=r.conditions.length?' · '+r.conditions.length+' condition'+(r.conditions.length===1?'':'s'):'';
  return `<a href="${href(canonicalPath+'#'+anchor('relation',r.id))}" class="avb-logic-gate kind-${esc(r.kind)}" data-logic-relation="${esc(r.id)}" tabindex="0" aria-label="${esc(avbLogicKinds[r.kind]+' '+v.number+': '+r.label+'; all '+r.from.length+' inputs'+scope)}"><title>${esc('All displayed inputs'+scope+' — '+avbLogicKinds[r.kind]+': '+r.label)}</title><rect x="${v.x}" y="${v.y}" width="${v.width}" height="${v.height}" rx="7"/>${svgText(v.lines,v.x+14,v.y+25,'avb-logic-svg-relation',17)}${svgText([r.conditions.length?`${r.conditions.length} additional hypotheses apply`:'Read the full argument'],v.x+14,v.y+30+v.lines.length*17,'avb-logic-svg-condition',15)}</a>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="group" aria-labelledby="${label}"><title id="${label}">${esc(view.title)}. Every input and condition is retained. Read the connected text below for complete statements and sources.</title><defs><marker id="${prefix}-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M1,1 L8,4.5 L1,8" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker><marker id="${prefix}-bar" markerWidth="9" markerHeight="12" refX="4" refY="6" orient="auto"><path d="M4,1 L4,11" fill="none" stroke="context-stroke" stroke-width="2"/></marker></defs>${paths.join('')}${boxes}</svg>`;
}
function sourceLinks(sourceIds,registry){return (sourceIds||[]).map(key=>{const s=registry.sources.get(key);return link(s.href,s.label);}).join(' · ');}
function nodeLink(node,canonicalPath){return link(node.href||canonicalPath+'#'+anchor('node',node.id),node.label);}
function conditions(relation){return relation.conditions.length?`<div class="avb-logic-conditions"><strong>Additional hypotheses — all required</strong><ul>${relation.conditions.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div>`:'';}
function flow(relation,registry,canonicalPath){return `<div class="avb-logic-flow kind-${esc(relation.kind)}"><ul class="avb-logic-inputs">${relation.from.map(key=>`<li><span class="avb-logic-status">${esc(statuses[registry.nodes.get(key).status])}</span>${nodeLink(registry.nodes.get(key),canonicalPath)}</li>`).join('<li class="avb-logic-and" aria-label="and">AND</li>')}</ul>${conditions(relation)}<p class="avb-logic-flow-kind">${link(canonicalPath+'#'+anchor('relation',relation.id),avbLogicKinds[relation.kind]+' · '+relation.label)}</p><p class="avb-logic-flow-conclusion"><span>${esc(statuses[registry.nodes.get(relation.to).status])}</span>${nodeLink(registry.nodes.get(relation.to),canonicalPath)}</p></div>`;}
function relationRecord(r,registry,canonicalPath,index){return `<details class="avb-logic-relation-record kind-${esc(r.kind)}" id="${anchor('relation',r.id)}"><summary><span class="avb-guide-number">${String(index+1).padStart(2,'0')}</span><span><span class="avb-logic-status">${esc(avbLogicKinds[r.kind])}</span><strong>${esc(r.label)}</strong></span><span class="avb-guide-plus" aria-hidden="true">+</span></summary><div>${flow(r,registry,canonicalPath)}<h4>${r.kind==='open-step'?'The missing argument':r.kind==='obstruction'?'Why this shortcut fails':'Why the connection holds'}</h4><p class="avb-logic-explanation">${esc(r.explanation)}</p><p class="avb-logic-evidence">${r.href?link(evidenceHref(r.href),r.kind==='open-step'?'Open problem and proposed route in its source':'Complete argument in its source')+' · ':''}${sourceLinks(r.sourceIds,registry)}</p>${link('#'+anchor('relation',r.id),'Link to this argument',' class="avb-logic-permalink"')}</div></details>`;}
function renderView(view,registry,canonicalPath,headingLevel=3,{bare=false,textOpen=false,textLink,explanations=false,initialFit=false}={}){
 const selected=viewRecords(view,registry),label='avb-logic-find-'+id(view.id);
 const svg=svgFor(view,selected,canonicalPath);
 const options=selected.nodes.map(n=>`<option value="${esc(n.id)}">${esc(n.label)}</option>`).join('');
 const connected=selected.relations.map((r,i)=>explanations?relationRecord(r,registry,canonicalPath,i):flow(r,registry,canonicalPath)).join('')+selected.alternatives.map(group=>`<p class="avb-logic-or-note"${explanations?` id="${anchor('alternative',group.id)}"`:''}><strong>OR · ${esc(group.label)}.</strong> ${esc(group.explanation)} ${link(P+'/map/#'+anchor('alternative',group.id),'Read the alternative routes')}</p>`).join('')+selected.nodes.filter(n=>!selected.relations.some(r=>r.to===n.id||r.from.includes(n.id))).map(n=>`<p class="avb-logic-isolated"><span class="avb-logic-status">${esc(statuses[n.status])}</span>${nodeLink(n,canonicalPath)} — ${esc(n.scope)}</p>`).join('');
 return `<section class="avb-logic-view" id="logic-view-${id(view.id)}">${bare?'':`<header><h${headingLevel}>${esc(view.title)}</h${headingLevel}><p>${esc(view.description)}</p></header>`}<figure class="avb-logic-figure" data-avb-logic-diagram${initialFit?' data-avb-initial-fit':''}><figcaption>Read from top to bottom. Open a result for its statement, or a numbered connection for all hypotheses and the proof.</figcaption><div class="avb-logic-tools" hidden><label for="${label}">Find a result</label><select id="${label}" data-avb-logic-find><option value="">Choose a result or an open problem…</option>${options}</select><button type="button" data-avb-logic-zoom="clear">Clear highlight</button><span class="avb-logic-location" aria-live="polite"></span><div class="avb-logic-scale-tools"><button type="button" data-avb-logic-zoom="out" aria-label="Zoom out">−</button><output aria-live="polite">100%</output><button type="button" data-avb-logic-zoom="in" aria-label="Zoom in">+</button><button type="button" data-avb-logic-zoom="fit">Fit width</button><button type="button" data-avb-logic-zoom="reset">Readable size</button><button type="button" data-avb-logic-zoom="height" aria-pressed="false">Show full height</button></div></div><div class="avb-logic-canvas" tabindex="0" role="region" aria-label="${esc(view.title)} interactive diagram">${svg}</div><p class="avb-logic-scale-note">Fit width shows the route; Readable size restores the labels. Every connection keeps its full conditions below.</p></figure>${textLink?`<p class="avb-logic-text-link">${link(textLink,'Read the complete connections as text — all inputs, conditions and sources →')}</p>`:explanations?`<div class="avb-logic-step-list"><h4>Connections, conditions and proof sources</h4>${connected}</div>`:`<details class="avb-logic-text"${textOpen?' open':''}><summary>Read the connections as text <span>All joint inputs and additional hypotheses</span></summary>${connected}</details>`}</section>`;
}
function canonicalRecords(graph,registry,canonicalPath){
 return `<section class="avb-logic-records" id="logical-records"><h2>Statements and exact scope</h2><p>These reading identities refer to the cited mathematical sources; they do not replace permanent object IDs.</p>${graph.nodes.map(n=>`<details class="avb-logic-node-record" id="${anchor('node',n.id)}"><summary><span class="avb-logic-status">${esc(statuses[n.status])}</span><strong>${esc(n.label)}</strong></summary><div><p>${esc(n.statement)}</p><p><strong>Scope.</strong> ${esc(n.scope)}</p><p>${n.href?link(n.href,'Read the complete result')+' · ':''}${sourceLinks(n.sourceIds,registry)}</p></div></details>`).join('')}<h2 id="logical-relations">Arguments and open steps</h2>${graph.relations.map(r=>`<details class="avb-logic-relation-record kind-${esc(r.kind)}" id="${anchor('relation',r.id)}"><summary><span class="avb-logic-status">${esc(avbLogicKinds[r.kind])}</span><strong>${esc(r.label)}</strong></summary><div>${flow(r,registry,canonicalPath)}<p class="avb-logic-explanation">${esc(r.explanation)}</p><p class="avb-logic-evidence">${r.href?link(evidenceHref(r.href),r.kind==='open-step'?'Open problem and proposed route in its source':'Complete argument in its source')+' · ':''}${sourceLinks(r.sourceIds,registry)}</p>${link('#'+anchor('relation',r.id),'Link to this argument',' class="avb-logic-permalink"')}</div></details>`).join('')}${(graph.alternatives||[]).map(group=>`<section class="avb-logic-alternative" id="${anchor('alternative',group.id)}"><h3>OR · ${esc(group.label)}</h3><p>${esc(group.explanation)}</p><p>Each route below is separately sufficient, with its own joint premises and conditions.</p><ul>${group.relations.map(key=>`<li>${link(canonicalPath+'#'+anchor('relation',key),registry.relations.get(key)?.label||key)}</li>`).join('')}</ul></section>`).join('')}</section>`;
}

/** A derived SVG and a connected HTML projection of the same selected records. */
export function renderAvbLogic(graph,{viewId,view,canonicalPath=P+'/map/',canonical=false,recordsOnly=false,nodeIds=[],headingLevel=2,bare=false,textOpen=false,textLink,explanations=false,initialFit=false}={}){
 if(!graph)return '';
 const registry=records(graph);if(recordsOnly)return canonicalRecords(graph,registry,canonicalPath);
 const views=canonical?graph.views:[view||selectView(graph,registry,viewId,nodeIds)];
 for(const view of views)if(view.complete&&(view.nodeIds.length!==graph.nodes.length||view.relationIds.length!==graph.relations.length))throw Error('Incomplete complete logical view');
 const legend=`<p class="avb-logic-legend"><span class="kind-implication">Solid: deduction</span><span class="kind-proof-dependency">Dashed: proof input</span><span class="kind-open-step">Purple dashed: open step</span><span class="kind-obstruction">Barred: blocked shortcut</span></p>`;
 return `<section class="avb-logic-map" data-avb-logic="${esc(graph.id)}">${bare?'':canonical?`<p class="avb-logic-scope">${esc(graph.scope)}</p><nav class="avb-jump-nav" aria-label="Logical map views">${views.map(v=>link('#logic-view-'+id(v.id),v.title)).join('')}${link('#logical-records','Statements and arguments')}</nav>`:`<h${headingLevel}>Logical structure</h${headingLevel}>`}${bare?'':legend}${views.map(v=>renderView(v,registry,canonicalPath,headingLevel+1,{bare,textOpen,textLink,explanations,initialFit})).join('')}${canonical?canonicalRecords(graph,registry,canonicalPath):bare?'':`<p class="avb-source-actions">${link(canonicalPath,'Open the complete reading map and source records →')}</p>`}</section>`;
}

/** Enhance only bounded diagram navigation; native disclosures work without JS. */
export function enhanceAvbLogic(root=document){
 for(const menu of root.querySelectorAll('.avb-global-menu'))if(!menu.dataset.avbMenuReady){menu.dataset.avbMenuReady='true';const narrow=matchMedia('(max-width:760px)');menu.open=!narrow.matches;narrow.addEventListener('change',event=>{menu.open=!event.matches;});}
 const reveal=()=>{let key;try{key=decodeURIComponent(location.hash.slice(1));}catch{return;}const target=root.getElementById(key);if(!target)return;for(let at=target;at;at=at.parentElement)if(at.tagName==='DETAILS')at.open=true;requestAnimationFrame(()=>{target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});});};
 addEventListener('hashchange',reveal);if(location.hash)reveal();
 for(const figure of root.querySelectorAll('[data-avb-logic-diagram]')){
  if(figure.dataset.avbLogicReady)continue;figure.dataset.avbLogicReady='true';
  const svg=figure.querySelector('svg'),canvas=figure.querySelector('.avb-logic-canvas'),tools=figure.querySelector('.avb-logic-tools');if(!svg||!canvas||!tools)continue;
  const width=Number(svg.getAttribute('viewBox').split(/\s+/)[2]),select=figure.querySelector('[data-avb-logic-find]'),note=figure.querySelector('.avb-logic-location');let scale=1,selected,automaticFit=figure.hasAttribute('data-avb-initial-fit');
  const apply=()=>{svg.style.width=(width*scale)+'px';tools.querySelector('output').textContent=Math.round(scale*100)+'%';};
  const locate=()=>{if(!selected)return;const bounds=selected.getBoundingClientRect(),frame=canvas.getBoundingClientRect();canvas.scrollLeft+=bounds.left-frame.left+bounds.width/2-canvas.clientWidth/2;canvas.scrollTop+=bounds.top-frame.top+bounds.height/2-canvas.clientHeight/2;};
  const fit=()=>{if(canvas.clientWidth>24){scale=Math.min(1,Math.max(.8,(canvas.clientWidth-24)/width));apply();}};
  tools.hidden=false;if(automaticFit)fit();else apply();
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(automaticFit)fit();}).observe(canvas);
  select.addEventListener('change',()=>{selected?.classList.remove('is-located');selected=[...svg.querySelectorAll('[data-logic-node]')].find(n=>n.dataset.logicNode===select.value);if(!selected){note.textContent='';return;}automaticFit=false;selected.classList.add('is-located');if(scale<1){scale=1;apply();}locate();note.textContent='Located: '+select.selectedOptions[0].textContent+'. Open the highlighted result to read its full statement.';});
  tools.addEventListener('click',event=>{const button=event.target.closest('[data-avb-logic-zoom]');if(!button)return;const action=button.dataset.avbLogicZoom,previous=scale,cx=canvas.scrollLeft+canvas.clientWidth/2,cy=canvas.scrollTop+canvas.clientHeight/2;automaticFit=false;if(action==='clear'){selected?.classList.remove('is-located');selected=undefined;select.value='';note.textContent='';return;}if(action==='in')scale=Math.min(2,scale+.2);if(action==='out')scale=Math.max(.2,scale-.2);if(action==='reset')scale=1;if(action==='fit')scale=Math.min(1,(canvas.clientWidth-24)/width);if(action==='height'){const full=canvas.classList.toggle('is-full-height');button.setAttribute('aria-pressed',String(full));button.textContent=full?'Scrolling canvas':'Show full height';}apply();if(action==='fit'){canvas.scrollLeft=0;canvas.scrollTop=0;}else if(selected)locate();else if(scale!==previous){canvas.scrollLeft=cx*scale/previous-canvas.clientWidth/2;canvas.scrollTop=cy*scale/previous-canvas.clientHeight/2;}});
 }
 // Native hash scrolling cannot reveal a closed ancestor by itself. The shared
 // AVB reader handles changed hashes; this also covers reactivating the same one.
 root.addEventListener('click',event=>{const a=event.target.closest('a[href]');if(!a)return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname!==location.pathname||!u.hash)return;let key;try{key=decodeURIComponent(u.hash.slice(1));}catch{return;}const target=root.getElementById(key);if(!target)return;for(let at=target;at;at=at.parentElement)if(at.tagName==='DETAILS')at.open=true;if(u.hash===location.hash)requestAnimationFrame(()=>{target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});});});
}
if(typeof document!=='undefined'&&new URL(import.meta.url).searchParams.get('ui')==='1'){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>enhanceAvbLogic(),{once:true});else enhanceAvbLogic();
}
