import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {buildTaskBrief,contributionFeedbackUrl} from '../assets/bedford-taylor-collaboration.js';

const root=path.resolve(import.meta.dirname,'..');
const dist=path.join(root,'dist');
const project='/projects/bedford-taylor';
const collaborationRoute=project+'/collaboration/';
const json=async file=>JSON.parse(await readFile(file,'utf8'));
const {revision}=await json(path.join(root,'content/bedford-taylor/current.json'));
const frozen=path.join(root,'public',project.slice(1),'editions',revision);
const [programme,topics,manifest,researchMap,logicIndex,bridges]=await Promise.all([
  json(path.join(frozen,'data/programme.json')),
  json(path.join(frozen,'data/topics.json')),
  json(path.join(frozen,'manifest.json')),
  json(path.join(root,'content/bedford-taylor/research-map.json')),
  json(path.join(root,'content/bedford-taylor/research-logic.json')),
  json(path.join(root,'content/bedford-taylor/logic-bridges.json')),
]);
const logic=await Promise.all(logicIndex.components.map(file=>json(path.join(root,'content/bedford-taylor',file))));
const formal=programme.items.filter(item=>item.status==='OPEN');
const openTopics=topics.filter(item=>item.sourceStatusCode==='open');
const routes=programme.open_sufficient_routes.filter(item=>/^OPEN(?:_|$)/.test(item.status));
const routeSources={
  'QA-ORDER':{anchor:'eq:controlled-exact',parent:'REL-ALL'},
  'ED-ROOFTOP':{anchor:'eq:ordered-rooftop',parent:'ED-STRONG'},
  'ED-PACKING':{anchor:'eq:finite-rooftop-budget',parent:'ED-STRONG'},
};
const sourcePrefix=manifest.publication.basePath+manifest.publication.fixedPath;
const sorted=values=>[...values].sort();
const escapeRegex=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const decode=value=>String(value).replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi,entity=>{
  if(/^&#x/i.test(entity))return String.fromCodePoint(parseInt(entity.slice(3,-1),16));
  if(/^&#/.test(entity))return String.fromCodePoint(Number(entity.slice(2,-1)));
  return {'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"}[entity.toLowerCase()];
});
const attributes=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(match=>[match[1],decode(match[2])]));
const links=html=>[...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(match=>({html:match[0],...attributes(match[0].slice(0,match[0].indexOf('>')+1))}));
const actions=html=>links(html).filter(link=>link['data-bt-collaboration-problem']);
const readPage=route=>readFile(path.join(dist,route.replace(/^\//,''),route.endsWith('/')?'index.html':''),'utf8');
let configPromise,pagePromise,mapPromise;
const config=()=>configPromise??=json(path.join(dist,collaborationRoute.slice(1),'tasks.json'));
const page=()=>pagePromise??=readPage(collaborationRoute);
const mapPage=()=>mapPromise??=readPage(project+'/map/');

// Use semantic attributes and balanced containers: mathematical statements
// contain nested divs, and map records can contain nested lists.
function rangeAt(html,start,tag){
  const tokens=new RegExp('<\\/?'+escapeRegex(tag)+'\\b[^>]*>','g');
  tokens.lastIndex=start;
  let depth=0,token;
  while((token=tokens.exec(html))){
    if(token[0].startsWith('</'))depth--;
    else if(!token[0].endsWith('/>'))depth++;
    if(depth===0)return {html:html.slice(start,tokens.lastIndex),start,end:tokens.lastIndex,tag};
  }
  assert.fail('Unclosed collaboration test container: '+tag);
}
function element(html,attribute,value){
  const pattern=new RegExp('<([a-z][\\w:-]*)\\b(?=[^>]*\\s'+escapeRegex(attribute)+'="'+escapeRegex(value)+'")[^>]*>','g');
  const matches=[...html.matchAll(pattern)];
  assert.equal(matches.length,1,`Exactly one ${attribute}="${value}"`);
  return rangeAt(html,matches[0].index,matches[0][1]);
}
function classElements(html,className){
  return [...html.matchAll(/<([a-z][\w:-]*)\b[^>]*\sclass="([^"]*)"[^>]*>/g)]
    .filter(match=>decode(match[2]).split(/\s+/).includes(className))
    .map(match=>rangeAt(html,match.index,match[1]));
}
function deployment(data){
  assert.ok(data.links.page.endsWith(collaborationRoute),'The collaboration page has its independent current route');
  return {
    origin:data.links.page.slice(0,-collaborationRoute.length),
    base:new URL(data.links.page).pathname.slice(0,-collaborationRoute.length),
  };
}
function sourceURL(data,url){
  assert.ok(url.startsWith(sourcePrefix+'/'),'Expected an existing source-edition URL: '+url);
  return deployment(data).origin+manifest.publication.fixedPath+url.slice(sourcePrefix.length);
}
function taskFor(data,id){
  const task=data.tasks.find(item=>item.id===id);
  assert.ok(task,'Missing collaboration entry: '+id);
  return task;
}
function assertAction(html,task,context,{exactlyOne=false}={}){
  const found=actions(html).filter(link=>link['data-bt-collaboration-problem']===task.id);
  assert.ok(found.length,context+': missing collaboration action for '+task.id);
  if(exactlyOne)assert.equal(found.length,1,context+': duplicate action for '+task.id);
  for(const link of found){
    assert.equal(link.href,task.collaborationHref,context+': wrong collaboration destination');
    const url=new URL(link.href,'https://example.test');
    assert.equal(url.searchParams.get('problem'),task.id,context+': wrong selected identity');
    assert.equal(decodeURIComponent(url.hash),'#'+task.anchor,context+': wrong selected card');
  }
}
function assertFeedback(href,task,data,category){
  const url=new URL(href);
  assert.equal(url.origin+url.pathname,data.links.feedback,'The existing shared board is the only destination');
  assert.equal(url.searchParams.get('project'),'bedford-taylor');
  assert.equal(url.searchParams.get('version'),revision);
  assert.equal(url.searchParams.get('page'),task.sourceUrl,'Feedback retains the exact fixed source and fragment');
  assert.equal(url.searchParams.get('entry'),task.permanentId,'Routes do not acquire a theorem identity');
  assert.equal(url.searchParams.get('category'),category);
}
function taskBySourceURL(data,url){
  const expected=sourceURL(data,url);
  return data.tasks.find(task=>task.sourceUrl===expected);
}

test('The collaboration inventory preserves every formal target, open topic and sufficient route from the frozen registers',async()=>{
  const data=await config();
  assert.equal(data.schema,'openmath-bt-collaboration/v1');
  assert.equal(data.project,'bedford-taylor');
  assert.equal(data.edition,revision);
  assert.deepEqual(data.commonScope,programme.commonScope);
  assert.deepEqual(data.counts,{formal:14,topics:8,routes:3,total:25,formalTypes:{Conjecture:2,Question:4,Problem:8}});
  assert.deepEqual(sorted(data.tasks.map(task=>task.id)),sorted([...formal.map(item=>item.mpmId),...openTopics.map(item=>item.id),...routes.map(item=>item.id)]));
  assert.equal(new Set(data.tasks.map(task=>task.anchor)).size,data.tasks.length);
  assert.match(data.coverageNote,/overlap/i,'The 25 presentations are not asserted to be independent problems');

  for(const item of formal){
    const task=taskFor(data,item.mpmId);
    assert.equal(task.sourceId,item.id);
    assert.equal(task.permanentId,item.mpmId);
    assert.equal(task.category,'formal');
    for(const key of ['title','type','status','statement','statementTex','statementHash','contextHash','mpmRevision'])assert.equal(task[key],item[key],item.id+': exact '+key);
    assert.deepEqual(task.knownCases,item.known_cases||[]);
    assert.deepEqual(task.dependencies,item.dependencies||[]);
    assert.deepEqual(task.excludedVariants,item.excluded_variants||[]);
    assert.equal(task.nextStep,item.next_mathematical_step);
    assert.equal(task.sourceUrl,sourceURL(data,item.paperLink.href));
  }
  for(const item of openTopics){
    const task=taskFor(data,item.id);
    assert.equal(task.sourceId,item.id);
    assert.equal(task.permanentId,item.id);
    assert.equal(task.category,'topic');
    assert.equal(task.title,item.title);
    assert.equal(task.statement,item.summary);
    assert.equal(task.scope,item.scope);
    assert.equal(task.status,item.sourceStatusCode);
    assert.equal(task.sourceStatus,item.sourceStatus);
    assert.equal(task.sourceUrl,sourceURL(data,item.url));
    for(const link of item.paperLinks||[]){
      const related=formal.find(record=>record.paperLink.href===link.url);
      if(related)assert.ok(task.relatedIds.includes(related.mpmId),item.id+': related formal presentation');
    }
  }
  for(const item of routes){
    const task=taskFor(data,item.id),location=routeSources[item.id];
    assert.ok(location,'An existing route needs an inspected source locator');
    assert.equal(task.category,'route');
    assert.equal(task.permanentId,null);
    assert.equal(task.sourceId,item.id);
    assert.equal(task.statement,item.statement);
    assert.equal(task.status,item.status);
    assert.deepEqual(task.knownCases,[item.known]);
    assert.equal(task.sourceUrl,sourceURL(data,sourcePrefix+'/papers/research-program/#'+location.anchor));
    assert.ok(task.relatedIds.includes(formal.find(record=>record.id===location.parent).mpmId),item.id+': sufficient route retains its parent target');
  }
  for(const task of data.tasks){
    assert.ok(!Object.hasOwn(task,'sourceRecord'),'Current JSON does not copy raw historical deployment links');
    assert.equal(task.exactSource.text,task.statement);
    assert.ok(task.sourceFiles.length,'Every task keeps its source files');
    for(const related of task.relatedIds)taskFor(data,related);
  }
  for(const file of ['data/programme.json','data/topics.json','data/statements.json','data/source-manifest.json']){
    const binding=data.sourceBindings.files.find(item=>item.path===file);
    assert.ok(binding,'Missing recovery binding: '+file);
    assert.equal(binding.sha256,manifest.files.find(item=>item.path===file).sha256,'Exact frozen register digest: '+file);
    assert.equal(binding.url,deployment(data).origin+manifest.publication.fixedPath+'/'+file);
  }
  // The existing release and current/frozen mathematical-payload tests check
  // historical byte preservation; do not duplicate that complete corpus scan.
});

test('All 25 collaboration entries and their fixed briefs remain usable in the rendered page without JavaScript',async()=>{
  const [data,html]=await Promise.all([config(),page()]);
  const cards=[...html.matchAll(/\bdata-bt-task="([^"]+)"/g)].map(match=>decode(match[1]));
  assert.deepEqual(sorted(cards),sorted(data.tasks.map(task=>task.id)));
  const embedded=element(html,'id','bt-collaboration-data').html.match(/^[^>]*>([\s\S]*)<\/script>$/)?.[1];
  assert.ok(embedded,'The client receives the same source inventory as the static page');
  assert.deepEqual(JSON.parse(embedded),data);
  for(const task of data.tasks){
    const card=element(html,'data-bt-task',task.id).html;
    const statements=classElements(card,'bt-collab-exact-statement');
    assert.equal(statements.length,1,task.id+': one complete source statement');
    const statement=statements[0].html;
    // Decode the rendered text only. The source is literal prose: treating
    // its mathematical "<=" and "->" as HTML would erase part of the claim.
    const renderedText=decode(statement.slice(statement.indexOf('>')+1,statement.lastIndexOf('</')));
    assert.equal(renderedText,task.statement,task.id+': exact source statement remains readable');
    const destinations=links(card).map(link=>link.href);
    for(const href of [task.sourceUrl,task.currentSourceUrl,task.briefHref])assert.ok(destinations.includes(href),task.id+': missing static destination '+href);
    const discussion=destinations.filter(href=>href.startsWith(data.links.feedback+'?'));
    assert.equal(discussion.length,1,task.id+': one exact-source discussion action');
    assertFeedback(discussion[0],task,data,'question');
  }
});

test('Every formal open item links to its own collaboration entry in conjectures, the plan and the formal paper',async()=>{
  const data=await config();
  for(const route of ['/conjectures/','/programme/','/papers/research-program/']){
    const html=await readPage(project+route);
    for(const item of formal){
      const id=route==='/papers/research-program/'?item.latex_label:item.id.toLowerCase();
      assertAction(element(html,'id',id).html,taskFor(data,item.mpmId),route+id,{exactlyOne:true});
    }
    const expected=formal.map(item=>item.mpmId);
    if(route==='/papers/research-program/')expected.push(...routes.map(item=>item.id));
    assert.deepEqual(sorted(actions(html).map(link=>link['data-bt-collaboration-problem'])),sorted(expected),route+': complete and unambiguous source actions');
  }
});

test('The three sufficient routes link from their own equation context without acquiring theorem IDs',async()=>{
  const [data,html]=await Promise.all([config(),readPage(project+'/papers/research-program/')]);
  for(const item of routes){
    const task=taskFor(data,item.id),equation=element(html,'id',routeSources[item.id].anchor);
    const following=html.slice(equation.end).match(/^\s*(<([a-z][\w:-]*)\b[^>]*>)/);
    assert.ok(following,item.id+': an action follows the exact route equation');
    const next=rangeAt(html,equation.end+following[0].length-following[1].length,following[2]);
    assertAction(next.html,task,item.id+' equation action',{exactlyOne:true});
    assert.equal(task.feedback.entry,null);
  }
});

test('Every open topic page and every open catalogue row offers its own collaboration entry',async()=>{
  const [data,catalogue]=await Promise.all([config(),readPage(project+'/results/catalogue/')]);
  const rows=[...catalogue.matchAll(/<article\b[^>]*\bdata-status="open"[^>]*>/g)];
  assert.equal(rows.length,openTopics.length);
  for(const item of openTopics){
    const task=taskFor(data,item.id);
    const topicHTML=await readPage(project+'/results/'+item.id.toLowerCase()+'/');
    assertAction(element(topicHTML,'id','main-content').html,task,item.id+' topic page',{exactlyOne:true});
    assert.deepEqual(actions(topicHTML).map(link=>link['data-bt-collaboration-problem']),[item.id]);
    const row=rows.find(match=>attributes(match[0])['data-search']?.startsWith(item.id+' '));
    assert.ok(row,item.id+': source catalogue row');
    assertAction(rangeAt(catalogue,row.index,'article').html,task,item.id+' catalogue row',{exactlyOne:true});
  }
  assert.deepEqual(sorted(actions(catalogue).map(link=>link['data-bt-collaboration-problem'])),sorted(openTopics.map(item=>item.id)));
});

test('The progress overview links each of its ten individual further questions to the corresponding contribution entry',async()=>{
  const [data,html,source]=await Promise.all([config(),readPage(project+'/results/'),readFile(path.join(frozen,'results/index.html'),'utf8')]);
  const sourceGroups=classElements(source,'progress-next');
  const currentGroups=classElements(html,'progress-next');
  assert.equal(currentGroups.length,sourceGroups.length);
  let checked=0;
  for(const group of sourceGroups){
    const targets=links(group.html).map(link=>{
      const sourceId=new URL(link.href,'https://example.test').hash.slice(1);
      const item=formal.find(record=>record.id.toLowerCase()===sourceId);
      assert.ok(item,'The existing progress link identifies a formal target: '+link.href);
      return item;
    });
    const expected=deployment(data).base+project+'/conjectures/#'+targets[0].id.toLowerCase();
    const current=currentGroups.find(group=>links(group.html).some(link=>link.href===expected));
    assert.ok(current,'The progress group retains its original mathematical context');
    for(const item of targets){
      assertAction(current.html,taskFor(data,item.mpmId),'Progress further question '+item.id,{exactlyOne:true});
      checked++;
    }
  }
  assert.equal(checked,10,'Every individual further-question link is covered');
});

test('The map links open register entries and all existing formal, topic and route source references in its text records',async()=>{
  const [data,html]=await Promise.all([config(),mapPage()]);
  for(const item of openTopics)assertAction(element(html,'data-map-record',item.id).html,taskFor(data,item.id),'Complete register '+item.id,{exactlyOne:true});
  for(const item of formal)assertAction(element(html,'data-map-programme',item.id).html,taskFor(data,item.mpmId),'Primary programme register '+item.id,{exactlyOne:true});
  for(const branch of researchMap.branches)for(const node of branch.nodes.filter(item=>item.kind==='open')){
    const record=element(html,'id',node.id).html;
    for(const id of node.programmeIds)assertAction(record,taskFor(data,formal.find(item=>item.id===id).mpmId),'Open thematic node '+node.id);
    for(const id of node.topicIds.filter(id=>openTopics.some(item=>item.id===id)))assertAction(record,taskFor(data,id),'Open thematic node '+node.id);
  }
  for(const section of logic)for(const node of section.nodes){
    const record=element(html,'data-logic-node',node.id).html;
    for(const id of node.programmeIds||[])assertAction(record,taskFor(data,formal.find(item=>item.id===id).mpmId),'Logical node '+node.id);
    for(const id of (node.topicIds||[]).filter(id=>openTopics.some(item=>item.id===id)))assertAction(record,taskFor(data,id),'Logical node '+node.id);
    const firstSource=taskBySourceURL(data,node.links[0].url);
    if(firstSource){
      const heading=record.match(/<h4\b[^>]*>[\s\S]*?<\/h4>/)?.[0];
      assert.ok(heading,node.id+': source heading');
      assertAction(heading,firstSource,node.id+' first source heading');
    }
  }
  // In particular, QA-ORDER is the first source in this heading, not one of
  // the links in the node's separate source-reference div.
  assertAction(element(html,'data-logic-node','d-fixed-control').html,taskFor(data,'QA-ORDER'),'The controlled-exact route in the map');
  for(const svg of html.matchAll(/<svg\b[\s\S]*?<\/svg>/g))assert.equal(actions(svg[0]).length,0,'Collaboration actions do not rewrite source-bound SVGs');
  for(const action of actions(html))assertAction(action.html,taskFor(data,action['data-bt-collaboration-problem']),'Map action destination');
});

test('Every open logical step has a collaboration route and exact known targets remain actionable in evidence groups',async()=>{
  const [data,html]=await Promise.all([config(),mapPage()]);
  const allNodes=new Map(logic.flatMap(section=>section.nodes).concat(bridges.nodes||[]).map(node=>[node.id,node]));
  let openSteps=0,evidenceTargets=0;
  for(const section of [...logic,bridges])for(const relation of section.relations){
    const record=element(html,'data-logic-relation',relation.id).html;
    const evidence=classElements(record,'bt-logic-evidence');
    assert.equal(evidence.length,1,relation.id+': exact source-reference group');
    for(const link of relation.links){
      const task=taskBySourceURL(data,link.url);
      if(task){assertAction(evidence[0].html,task,relation.id+' evidence');evidenceTargets++;}
    }
    if(relation.kind==='open-step'){
      openSteps++;
      assert.ok(actions(record).length,relation.id+': missing participation route at the open step');
      const conclusion=allNodes.get(relation.conclusion);
      for(const id of conclusion.programmeIds||[])assertAction(record,taskFor(data,formal.find(item=>item.id===id).mpmId),relation.id+' open conclusion');
    }
  }
  assert.equal(openSteps,11);
  assert.ok(evidenceTargets>0,'The test actually checked known targets in the real evidence groups');
  assertAction(element(html,'data-logic-relation','energy-r29-model-source-extension').html,taskFor(data,'NABT-000158'),'Model-source extension needs its SOURCE-COMPAT conclusion action even though the evidence list only cites companion sources');
});

test('Fixed downloadable briefs preserve source identities, edition, hashes and precise shared-board context',async()=>{
  const data=await config();
  const {base}=deployment(data);
  for(const task of data.tasks){
    const briefURL=new URL(task.briefHref,data.links.page);
    const brief=await json(path.join(dist,briefURL.pathname.slice(base.length).replace(/^\//,'')));
    assert.equal(brief.schema,'openmath-bt-task-brief/v1');
    assert.equal(brief.project,'bedford-taylor');
    assert.equal(brief.edition,revision);
    assert.equal(brief.preparationOnly,true);
    assert.deepEqual(brief.task,task,task.id+': brief uses the selected complete source entry');
    assert.deepEqual(brief.commonScope,data.commonScope);
    assert.deepEqual(brief.sourceBindings,data.sourceBindings);
    assert.deepEqual(brief.participation.agent,data.agent);
    assertFeedback(brief.participation.feedbackUrl,task,data,'proof');
    for(const required of [task.id,revision,task.sourceUrl,task.statement,data.agent.sourceUrl,data.agent.sourceSha256])assert.ok(brief.researchPrompt.includes(required),task.id+': missing exact prompt context '+required);
    if(task.statementTex)assert.ok(brief.researchPrompt.includes(task.statementTex),task.id+': original LaTeX statement');
    for(const source of task.sourceFiles){assert.ok(brief.researchPrompt.includes(source.url));assert.ok(brief.researchPrompt.includes(source.sha256));}
    if(task.category==='route')assert.ok(!brief.researchPrompt.includes('Permanent source ID: '+task.id),'A route is not presented as a permanent theorem');
  }
  const task=taskFor(data,'NABT-000152');
  const focus='Check the fixed-background hypothesis for one stated special case.';
  const customized=buildTaskBrief(task,data,'counterexample',focus);
  assert.equal(customized.contribution.kind,'counterexample');
  assert.equal(customized.contribution.boundedFocus,focus);
  assert.equal(customized.task.statement,task.statement);
  assert.equal(customized.task.statementHash,task.statementHash);
  assert.ok(customized.researchPrompt.includes(focus));
  assertFeedback(customized.participation.feedbackUrl,task,data,'counterexample');
  for(const [kind,category] of Object.entries({proof:'proof',counterexample:'counterexample','source-audit':'correction',formalization:'formalization',exposition:'correction',question:'question'}))assertFeedback(contributionFeedbackUrl(task,data,kind),task,data,category);
});

test('The independent collaboration page is reachable from project navigation, homepage, search and sitemap',async()=>{
  const [data,html]=await Promise.all([config(),page()]);
  const currentPath=new URL(data.links.page).pathname;
  for(const route of ['/','/conjectures/','/programme/','/papers/research-program/','/map/','/collaboration/']){
    const source=route==='/collaboration/'?html:await readPage(project+route);
    const nav=element(source,'id','primary-navigation').html;
    assert.ok(links(nav).some(link=>link.href===currentPath),'Collaboration navigation on '+route);
  }
  const home=await readPage(project+'/');
  assert.ok(links(element(home,'id','main-content').html).some(link=>link.href===currentPath),'A homepage content entry is present');
  const active=links(element(html,'id','primary-navigation').html).filter(link=>link['aria-current']==='page');
  assert.equal(active.length,1);
  assert.equal(active[0].href,currentPath);
  assert.ok((await readPage('/sitemap.xml')).includes('<loc>'+data.links.page+'</loc>'));
  const search=await json(path.join(dist,'search-index.json'));
  assert.ok(search.some(item=>item.link===currentPath),'The independent page is searchable');
  for(const task of data.tasks)assert.ok(search.some(item=>item.link===task.collaborationHref),task.id+': collaboration entry is searchable');
  for(const route of ['/results/','/for-agents/'])assert.ok(links(element(await readPage(project+route),'id','main-content').html).some(link=>link.href===currentPath),'Participation entry on '+route);
});
