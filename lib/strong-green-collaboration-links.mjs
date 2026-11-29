const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const regex=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

export function strongGreenCollaborationAction(task,{inline=false,label='Work on this problem'}={}){
  const link=`<a class="atlas-collaboration-link" data-sg-collaboration-problem="${esc(task.id)}" href="${esc(task.collaborationHref)}">${esc(label)} <span aria-hidden="true">→</span></a>`;
  return inline?`<span class="atlas-collaboration-inline">${link}</span>`:`<p class="atlas-collaboration-action">${link}</p>`;
}

function containerAt(html,start,tag){
  const tokens=new RegExp('<\\/?'+regex(tag)+'\\b[^>]*>','gi');tokens.lastIndex=start;
  let depth=0,token;
  while((token=tokens.exec(html))){
    depth+=token[0].startsWith('</')?-1:1;
    if(depth===0)return {start,close:token.index,end:tokens.lastIndex};
  }
  throw Error('Unclosed Strong Green collaboration source container: '+tag);
}

function containerWith(html,tag,attribute,value){
  const tokens=new RegExp('<'+regex(tag)+'\\b[^>]*>','gi'),attributeRE=new RegExp('\\s'+regex(attribute)+'="'+regex(value)+'"');
  let token;while((token=tokens.exec(html)))if(attributeRE.test(token[0]))return containerAt(html,token.index,tag);
  return null;
}

function sourceStatement(html,anchor){
  const position=html.indexOf('id="'+anchor+'"');if(position<0)return null;
  const stack=[];
  for(const token of html.matchAll(/<\/?div\b[^>]*>/g)){
    if(token.index>position)break;
    if(token[0].startsWith('</'))stack.pop();else stack.push(token);
  }
  const start=[...stack].reverse().find(token=>/\bclass="[^"]*\b(?:conjecture|problem|hypothesis)\b/.test(token[0]));
  return start?containerAt(html,start.index,'div'):null;
}

function sourceSectionEnd(html,anchor){
  const heading=new RegExp('<h([23])\\b[^>]*id="'+regex(anchor)+'"[^>]*>[\\s\\S]*?<\\/h\\1>').exec(html);
  if(!heading)return null;
  const after=heading.index+heading[0].length,next=/<h[23]\b/.exec(html.slice(after));
  return next?after+next.index:null;
}

function apply(html,insertions){
  return insertions.sort((a,b)=>b.position-a.position).reduce((text,item)=>text.slice(0,item.position)+item.content+text.slice(item.position),html);
}

function routeKey(value){
  const url=new URL(String(value).replace(/&amp;/g,'&'),'https://atlas.invalid');
  const index=url.pathname.indexOf('/projects/strong-green/');if(index<0)return null;
  const pathname=url.pathname.slice(index).replace(/\/editions\/v\d+\.\d+\.\d+(?=\/)/,'').replace(/\/$/,'');
  return pathname+'/'+decodeURIComponent(url.hash);
}

/** Append CTAs to accessible source-reference groups, never SVG links, math
 * spans, source statements or full-card anchors. Every source stays intact. */
export function addStrongGreenSourceCollaborationLinks(html,{tasks}){
  const targets=new Map();
  for(const task of tasks){
    for(const url of [task.sourceUrl,task.currentSourceUrl])targets.set(routeKey(url),task);
    if(task.category==='route'&&task.routeSlug){
      targets.set('/projects/strong-green/routes/#'+task.sourceId,task);
    }
  }
  const discriminant=tasks.find(task=>task.id==='OPEN-DISCRIMINANT');
  if(discriminant)targets.set('/projects/strong-green/papers/arithmetic-conjectures/#eq:discriminant-target',discriminant);
  const eligible=/\b(?:logic-source-links|logic-detail-body|map-record|map-branch-reading|family-record-links|principal-record|route-logical-steps|route-mathematical-section|routes-common-target|progress-next|progress-proof-links|progress-sources|proof-evidence)\b/;
  const insertions=[],inserted=new Set();
  for(const opening of html.matchAll(/<(div|ul|li|section|nav)\b[^>]*\bclass="([^"]*)"[^>]*>/g)){
    if(!eligible.test(opening[2]))continue;
    const container=containerAt(html,opening.index,opening[1]),inner=html.slice(opening.index,container.close),linked=new Set();
    for(const link of inner.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>[\s\S]*?<\/a>/g)){
      if(/data-sg-collaboration-problem=/.test(link[0]))continue;
      const task=targets.get(routeKey(link[1]));if(!task||linked.has(task.id))continue;
      linked.add(task.id);
      const position=opening.index+link.index+link[0].length,key=position+':'+task.id;
      if(!inserted.has(key)){
        inserted.add(key);insertions.push({position,content:strongGreenCollaborationAction(task,{inline:true,label:'Collaborate'})});
      }
    }
  }
  return apply(html,insertions);
}

/** Current reading projection only. Root integration handles the shared
 * project navigation and homepage invitation. Frozen routes are rejected. */
export function addStrongGreenCollaborationLinks(html,{route,inventory,tasks=inventory?.tasks,currentBase}={}){
  if(!Array.isArray(tasks))throw Error('Strong Green collaboration tasks are required');
  if(!route)throw Error('Strong Green collaboration route is required');
  if(/\/editions\//.test(route)||/\/versions\/[^/]+/.test(route))return html;
  if(html.includes('data-sg-collaboration-problem='))return html;
  const projectStart=route.indexOf('/projects/strong-green');
  if(projectStart>=0)route=route.slice(projectStart+'/projects/strong-green'.length);
  route='/'+route.replace(/^\/+|\/+$/g,'')+'/';if(route==='//')route='/';
  const insertions=[];
  function at(container,task,{after=false,label}={}){
    if(!container)throw Error('Missing Strong Green collaboration insertion target: '+route+' '+task.sourceId);
    insertions.push({position:after?container.end:container.close,content:strongGreenCollaborationAction(task,{label})});
  }
  const record=tasks.find(task=>task.category==='record'&&route==='/entries/'+task.permanentId+'/');
  if(record)at(containerWith(html,'section','id','statement'),record,{after:true});
  if(route==='/entries/BB-H16-KERNEL-DOMAIN/'){
    const condition=tasks.find(task=>task.sourceId==='strong-g-programme#hyp:assembly');
    if(condition)at(containerWith(html,'section','id','statement'),condition,{after:true,label:'Work on the retained finite-test comparison'});
  }
  if(route==='/records/'){
    const rows=[...html.matchAll(/<article\b[^>]*\bdata-status="open"[^>]*>/g)];
    for(const task of tasks.filter(task=>task.category==='record')){
      const row=rows.find(match=>new RegExp('\\sdata-search="'+regex(task.id)+'(?:\\s|&|$)').test(match[0]));
      at(row?containerAt(html,row.index,'article'):null,task);
    }
  }
  if(route.startsWith('/papers/')){
    const slug=route.split('/')[2];
    for(const task of tasks.filter(task=>task.paperSlug===slug)){
      if(['formal','condition'].includes(task.category))at(sourceStatement(html,task.sourceAnchor),task,{after:true,label:task.category==='condition'?'Work on this comparison condition':'Work on this problem'});
      else if(task.category==='route'){
        const position=sourceSectionEnd(html,task.sourceAnchor);if(position===null)throw Error('Missing Strong Green source-route section: '+task.sourceId);
        insertions.push({position,content:strongGreenCollaborationAction(task,{label:'Work on this sufficient route'})});
      }
    }
    if(slug==='arithmetic-conjectures'){
      const discriminant=tasks.find(task=>task.id==='OPEN-DISCRIMINANT'),position=sourceSectionEnd(html,'sec:varying-field-obstacle');
      if(discriminant&&position!==null)insertions.push({position,content:strongGreenCollaborationAction(discriminant,{label:'Work on the quantitative discriminant question'})});
    }
  }
  if(route==='/programme/')for(const task of tasks.filter(task=>task.category==='programme'))at(containerWith(html,'section','id',task.sourceAnchor),task,{label:'Contribute to this research direction'});
  if(route==='/routes/'){
    for(const task of tasks.filter(task=>task.category==='route'&&task.type==='Construction route'))at(containerWith(html,'section','id',task.sourceId),task,{label:'Work on this construction route'});
    for(const task of tasks.filter(task=>task.type==='Local sufficient method'))at(containerWith(html,'a','id',task.sourceId),task,{after:true,label:'Work on this local method'});
  }
  if(route.startsWith('/routes/')&&route!=='/routes/'){
    const slug=route.split('/')[2],construction=tasks.find(task=>task.type==='Construction route'&&task.routeSlug===slug);
    if(construction){
      const header=/<header\b[^>]*class="[^"]*\broutes-heading\b[^"]*"[^>]*>/.exec(html);
      at(header?containerAt(html,header.index,'header'):null,construction,{after:true,label:'Work on this construction route'});
    }
    for(const task of tasks.filter(task=>task.type==='Local sufficient method'&&task.routeSlug===slug))at(containerWith(html,'section','id',task.sourceAnchor),task,{label:'Work on this local method'});
  }
  const linked=apply(html,insertions);
  return ['/conjectures/','/research-map/','/routes/','/results/'].includes(route)||route.startsWith('/routes/')||route.startsWith('/results/proof-diagrams/')
    ?addStrongGreenSourceCollaborationLinks(linked,{tasks}):linked;
}
