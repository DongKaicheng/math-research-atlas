const project='adelic-riemann-roch';
const projectPath='/projects/'+project;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapeRE=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

/** Only navigation locators travel with the verified reader. Mathematical
 * statements and their complete source bindings stay in the collaboration
 * inventory, rather than being duplicated in every reader configuration. */
export function createAdelicRiemannRochCollaborationLinks(inventory){
  if(inventory?.schema!=='openmath-project-collaboration/v1'||inventory.project!==project)throw Error('Invalid AVB collaboration inventory');
  const currentBase=inventory.currentBase||new URL(inventory.tasks[0].collaborationHref,'https://atlas.invalid').pathname.replace(/\/collaboration\/$/,'');
  return {
    schema:'avb-collaboration-links/v1',project,edition:inventory.edition,
    presentationRevision:inventory.presentationRevision,currentBase,
    ...(inventory.sourceBindings?.readerEdition?{readerEdition:inventory.sourceBindings.readerEdition}:{}),
    tasks:inventory.tasks.map(task=>({
      id:task.id,title:task.title,href:task.collaborationHref,category:task.category,
      sourceId:task.sourceId,permanentId:task.permanentId,
      sourceRoute:task.sourceRoute,sourceAnchor:task.sourceAnchor||'',
      placements:(task.placements||[]).map(({route,anchor='',mode,label})=>({route,anchor,mode,...(label?{label}:{})}))
    }))
  };
}

function action(task,{inline=false,label}={}){
  const text=label||(task.category==='route'?'Work on this research route':task.category==='topic'?'Contribute to this open interface':'Work on this problem');
  const link=`<a class="atlas-collaboration-link" data-avb-collaboration-problem="${esc(task.id)}" href="${esc(task.href)}">${esc(text)} <span aria-hidden="true">→</span></a>`;
  return inline?`<span class="atlas-collaboration-inline">${link}</span>`:`<p class="atlas-collaboration-action">${link}</p>`;
}

// Input is the trusted, generated reading edition, after presentation and URL
// projection. Balance containers rather than truncating nested math elements.
function containerAt(html,start,tag){
  const tokens=new RegExp('<\\/?'+escapeRE(tag)+'\\b[^>]*>','gi');
  tokens.lastIndex=start;let depth=0,token;
  while((token=tokens.exec(html))){
    if(/^<\//.test(token[0]))depth--;
    else if(!/\/>$/.test(token[0]))depth++;
    if(depth===0)return {start,close:token.index,end:tokens.lastIndex};
  }
  throw Error('Unclosed AVB collaboration container: '+tag);
}

function elementWithID(html,id){
  const match=new RegExp('<([A-Za-z][A-Za-z0-9]*)\\b[^>]*\\sid="'+escapeRE(id)+'"[^>]*>').exec(html);
  return match?{...containerAt(html,match.index,match[1]),tag:match[1]}:null;
}

function containingClass(html,index,tag,className){
  const tags=new RegExp('<'+escapeRE(tag)+'\\b[^>]*\\sclass="[^"]*\\b'+escapeRE(className)+'\\b[^"]*"[^>]*>','g');
  let match,found;
  while((match=tags.exec(html))&&match.index<=index){
    const box=containerAt(html,match.index,tag);
    if(box.end>index)found=box;
  }
  return found||null;
}

function headingSection(html,anchor){
  const heading=elementWithID(html,anchor);
  if(!heading||!/^h[1-6]$/.test(heading.tag))return null;
  const wrapped=containingClass(html,heading.start,'section','avb-programme-problem');
  if(wrapped)return wrapped;
  const level=Number(heading.tag.slice(1));
  const next=new RegExp('<h[1-'+level+']\\b|<footer\\b[^>]*class="avb-reading-footer"','g');
  next.lastIndex=heading.end;
  const boundary=next.exec(html);
  if(!boundary)throw Error('Missing AVB source-section boundary: '+anchor);
  return {start:heading.start,close:boundary.index,end:boundary.index};
}

/** Add participation links only to the current reading projection. The caller
 * deliberately skips this function for fixed-edition views. Both the static
 * transport and verified runtime use this identical browser-safe helper. */
export function addAdelicRiemannRochCollaborationLinks(html,{route,links,base=''}={}){
  if(!links)return html;
  if(links.schema!=='avb-collaboration-links/v1'||links.project!==project||!Array.isArray(links.tasks))throw Error('Invalid AVB collaboration link map');
  const currentBase=links.currentBase||String(base).replace(/\/$/,'')+projectPath;
  if(!route){
    const canonical=html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"/);
    if(canonical){const pathname=new URL(canonical[1],'https://atlas.invalid').pathname;route=pathname.slice(pathname.indexOf(projectPath)+projectPath.length);}
  }
  if(!route||route.startsWith('/editions/'))return html;
  const insertions=[],identities=new Set();
  const insert=(box,task,{inline=false,label,position}={})=>{
    if(!box)throw Error('Missing AVB collaboration placement: '+route+' '+task.id);
    if(html.slice(box.start,box.end).includes('data-avb-collaboration-problem="'+task.id+'"'))return;
    const at=position??box.close,key=at+':'+task.id;
    if(identities.has(key))return;identities.add(key);
    insertions.push({position:at,content:action(task,{inline,label})});
  };
  for(const task of links.tasks){
    for(const placement of task.placements||[]){
      if(placement.route!==route)continue;
      let box;
      if(placement.mode==='container')box=elementWithID(html,placement.anchor);
      else if(placement.mode==='section')box=headingSection(html,placement.anchor);
      else if(placement.mode==='formal'){
        const anchor=elementWithID(html,placement.anchor);
        if(anchor)for(const cls of ['problem','question','conjecture']){box=containingClass(html,anchor.start,'div',cls);if(box)break;}
      }else if(placement.mode==='target'){
        const match=/<div\b[^>]*class="[^"]*\bavb-target\b[^"]*"[^>]*>/.exec(html);
        box=match?containerAt(html,match.index,'div'):html.includes('avb-formula-reading')?elementWithID(html,'conjecture-formula'):null;
      }else if(placement.mode==='article-end'){
        const start=html.indexOf('<article class="avb-article">'),close=html.indexOf('<footer class="avb-reading-footer">',start);
        box=start>=0&&close>start?{start,close,end:close}:null;
      }else throw Error('Unknown AVB collaboration placement mode: '+placement.mode);
      insert(box,task,{label:placement.label});
    }
  }
  // The same permanent source question can occur in several current directory
  // rows. Keep the CTA beside its actual row, outside the existing card link.
  if(['/conjectures/','/results/catalogue/','/search/'].includes(route)||/^\/results\/volumes\/[^/]+\/$/.test(route)){
    const tasks=links.tasks.filter(task=>task.permanentId);
    for(const match of html.matchAll(/<li\b[^>]*\bdata-search="[^"]*"[^>]*>/g)){
      const box=containerAt(html,match.index,'li'),inside=html.slice(box.start,box.end);
      const task=tasks.find(item=>new RegExp('/results/'+escapeRE(item.permanentId)+'/').test(inside));
      if(task)insert(box,task,{inline:true});
    }
  }
  // Route rows are a separate prose presentation of the same named strategies.
  if(['/plan/','/papers/programme/'].includes(route)){
    const routeTable=headingSection(html,'6-choice-among-the-research-routes');
    if(!routeTable)throw Error('Missing AVB research-route table');
    const rows=html.slice(routeTable.start,routeTable.close);
    for(const task of links.tasks.filter(item=>item.category==='route'&&item.id!=='ROUTE-FOUNDATIONS')){
      const prefix=task.id==='ROUTE-C-E'?'C + E':task.id.replace('ROUTE-','')+':';
      for(const row of rows.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)){
        if(!row[0].includes(prefix))continue;
        const firstCell=row[0].match(/<td\b[^>]*>[\s\S]*?<\/td>/);
        if(!firstCell)continue;
        const start=routeTable.start+row.index,position=start+firstCell.index+firstCell[0].lastIndexOf('</td>');
        insert({start,close:start+row[0].length,end:start+row[0].length},task,{inline:true,position,label:'Collaborate'});
      }
    }
  }
  // The graph's source-reference text is an accessible reading projection.
  // Attach to actual existing source links, never inside an SVG or to an
  // implication edge. P1–P9 and the permanent target keep their identities.
  const sourceKey=value=>{
    const url=new URL(value,'https://atlas.invalid');
    const at=url.pathname.indexOf(projectPath+'/');if(at<0)return null;
    return url.pathname.slice(at).replace(/\/editions\/v\d+\.\d+\.\d+(?=\/)/,'')+decodeURIComponent(url.hash);
  };
  const sourceTasks=new Map();
  for(const task of links.tasks.filter(item=>['canonical','programme'].includes(item.category))){
    sourceTasks.set(projectPath+task.sourceRoute+(task.sourceAnchor?'#'+task.sourceAnchor:''),task);
    if(task.permanentId)sourceTasks.set(projectPath+'/results/'+task.permanentId+'/',task);
  }
  const blocks=/<(ul|p|details)\b[^>]*class="[^"]*\b(?:avb-logic-inputs|avb-logic-flow-conclusion|avb-logic-isolated|avb-logic-evidence|avb-logic-node-record)\b[^"]*"[^>]*>/g;
  for(const match of html.matchAll(blocks)){
    const box=containerAt(html,match.index,match[1]),inside=html.slice(box.start,box.close),linked=new Set();
    for(const link of inside.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>[\s\S]*?<\/a>/g)){
      const task=sourceTasks.get(sourceKey(link[1].replaceAll('&amp;','&')));
      if(!task||linked.has(task.id))continue;linked.add(task.id);
      insert(box,task,{inline:true,label:'Collaborate',position:box.start+link.index+link[0].length});
    }
  }
  let result=insertions.sort((a,b)=>b.position-a.position).reduce((text,item)=>text.slice(0,item.position)+item.content+text.slice(item.position),html);
  result=result.replace(/(<nav\b[^>]*class="avb-nav"[^>]*>)([\s\S]*?)(<\/nav>)/,(all,start,inside,end)=>inside.includes('/collaboration/')?all:start+inside+`<a href="${esc(currentBase)}/collaboration/">Collaborate</a>`+end);
  return result;
}
