const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const regex=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

export function collaborationAction(task,{inline=false,label='Work on this problem'}={}){
  const link=`<a class="atlas-collaboration-link" data-bt-collaboration-problem="${esc(task.id)}" href="${esc(task.collaborationHref)}">${esc(label)} <span aria-hidden="true">→</span></a>`;
  return inline?`<span class="atlas-collaboration-inline">${link}</span>`:`<p class="atlas-collaboration-action">${link}</p>`;
}

// The input is trusted, generated edition HTML. Find the closing element of a
// known source container; nested mathematical divs must not truncate it.
function containerAt(html,start,tag){
  const tokens=new RegExp('<\\/?'+regex(tag)+'\\b[^>]*>','gi');
  tokens.lastIndex=start;
  let depth=0,token;
  while((token=tokens.exec(html))){
    if(/^<\//.test(token[0]))depth--;
    else if(!/\/>$/.test(token[0]))depth++;
    if(depth===0)return {start,close:token.index,end:tokens.lastIndex};
  }
  throw Error('Unclosed source container for collaboration: '+tag);
}

function containerWith(html,tag,attribute,value){
  const tokens=new RegExp('<'+regex(tag)+'\\b[^>]*>','gi');
  const matchAttribute=new RegExp('\\s'+regex(attribute)+'="'+regex(value)+'"');
  let token;
  while((token=tokens.exec(html)))if(matchAttribute.test(token[0]))return containerAt(html,token.index,tag);
  return null;
}

function applyInsertions(html,insertions){
  return insertions.sort((a,b)=>b.position-a.position).reduce((text,{position,content})=>text.slice(0,position)+content+text.slice(position),html);
}

/** Add current-only participation links around exact existing mathematical
 * containers. Neither their statements nor their frozen source are changed.
 */
export function addBedfordTaylorCollaborationLinks(html,{route,tasks,currentBase}){
  const insertions=[];
  const formal=tasks.filter(task=>task.category==='formal');
  const topics=tasks.filter(task=>task.category==='topic');
  const routes=tasks.filter(task=>task.category==='route');
  function at(container,task,{after=false,inline=false,label}={}){
    if(!container)throw Error('Missing collaboration insertion target: '+route+' '+task.id);
    insertions.push({position:after?container.end:container.close,content:collaborationAction(task,{inline,label})});
  }
  if(['/conjectures/','/programme/','/papers/research-program/'].includes(route)){
    for(const task of formal){
      const tag=route==='/conjectures/'?'article':route==='/programme/'?'li':'div';
      const id=route==='/papers/research-program/'?task.sourceAnchor:task.sourceId.toLowerCase();
      at(containerWith(html,tag,'id',id),task,{inline:tag==='li'});
    }
  }
  if(route==='/papers/research-program/')for(const task of routes){
    at(containerWith(html,'p','id',task.sourceAnchor),task,{after:true,label:'Work on this sufficient route'});
  }
  const topic=topics.find(task=>route==='/results/'+task.id.toLowerCase()+'/');
  if(topic){
    const heading=/<header\b[^>]*class="page-title"[^>]*>/.exec(html);
    at(heading?containerAt(html,heading.index,'header'):null,topic,{after:true,label:'Contribute to this open direction'});
  }
  if(route==='/results/catalogue/'){
    const rows=[...html.matchAll(/<article\b[^>]*\bdata-status="open"[^>]*>/g)];
    for(const task of topics){
      const row=rows.find(match=>new RegExp('\\sdata-search="'+regex(task.id)+'(?:\\s|&|$)').test(match[0]));
      at(row?containerAt(html,row.index,'article'):null,task,{label:'Contribute to this open direction'});
    }
  }
  if(route==='/results/'){
    const block=containerWith(html,'div','id','open-problems');
    if(!block)throw Error('Missing Bedford–Taylor open-problem overview');
    insertions.push({position:block.close,content:`<p class="atlas-collaboration-action"><a class="atlas-collaboration-link" href="${esc(currentBase)}/collaboration/">Explore the collaboration page <span aria-hidden="true">→</span></a></p>`});
  }
  if(route==='/for-agents/'){
    const heading=/<h1\b[^>]*>[\s\S]*?<\/h1>/.exec(html);
    if(!heading)throw Error('Missing Bedford–Taylor agent heading');
    insertions.push({position:heading.index+heading[0].length,content:`<p class="atlas-collaboration-action"><a class="atlas-collaboration-link" href="${esc(currentBase)}/collaboration/">Choose an open problem and prepare a contribution <span aria-hidden="true">→</span></a></p>`});
  }
  const linked=applyInsertions(html,insertions);
  return route==='/results/'?addBedfordTaylorSourceCollaborationLinks(linked,{tasks}):linked;
}

/** Source-reference lists are navigation projections. Link their exact
 * known targets while leaving every SVG, formula and logical record intact.
 */
export function addBedfordTaylorSourceCollaborationLinks(html,{tasks}){
  const targets=new Map();
  const key=value=>{
    const parsed=new URL(value,'https://atlas.invalid');
    let route=parsed.pathname;
    const index=route.indexOf('/projects/bedford-taylor/');
    if(index<0)return null;
    route=route.slice(index).replace(/\/editions\/v\d+\.\d+\.\d+(?=\/)/,'');
    return route+decodeURIComponent(parsed.hash);
  };
  for(const task of tasks){
    for(const href of [task.sourceUrl,task.currentSourceUrl])targets.set(key(href),task);
    if(task.category==='formal')targets.set('/projects/bedford-taylor/conjectures/#'+task.sourceId.toLowerCase(),task);
  }
  // Source-reference groups are the accessible text below the logical SVGs.
  // Avoid adding HTML anchors inside an SVG or inside a full-card link.
  const blocks=[...html.matchAll(/<(div|ul)\b[^>]*class="[^"]*\b(?:bt-logic-node-links|bt-logic-evidence|bt-logic-premises|bt-logic-conclusion|bt-map-source-links|bt-map-formal-links|bt-map-record-links|progress-next)\b[^"]*"[^>]*>/g)].map(match=>({index:match.index,tag:match[1]}));
  // A logical node's primary source is its heading, outside the supplemental
  // link list. The complete topic register likewise has its own source rows.
  for(const node of html.matchAll(/<li\b[^>]*\sdata-logic-node="[^"]*"[^>]*>/g)){
    const container=containerAt(html,node.index,'li');
    const heading=/<h4\b[^>]*>/.exec(html.slice(node.index,container.close));
    if(heading)blocks.push({index:node.index+heading.index,tag:'h4'});
  }
  for(const row of html.matchAll(/<li\b[^>]*\sdata-map-record="[^"]*"[^>]*>/g))blocks.push({index:row.index,tag:'li'});
  const insertions=[];
  const inserted=new Set();
  for(const block of blocks){
    const container=containerAt(html,block.index,block.tag);
    const inner=html.slice(block.index,container.close);
    const linked=new Set();
    for(const link of inner.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>[\s\S]*?<\/a>/g)){
      const href=link[1].replace(/&amp;/g,'&');
      const task=targets.get(key(href));
      if(task&&!linked.has(task.id)){
        linked.add(task.id);
        const position=block.index+link.index+link[0].length;
        const identity=position+':'+task.id;
        if(!inserted.has(identity)){
          inserted.add(identity);
          insertions.push({position,content:collaborationAction(task,{inline:true,label:'Collaborate'})});
        }
      }
    }
  }
  return applyInsertions(html,insertions);
}
