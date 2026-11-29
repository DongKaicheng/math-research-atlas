import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const project='bedford-taylor';
const projectPath='/projects/'+project;
const sha256=value=>createHash('sha256').update(value).digest('hex');
const isOpen=value=>/^OPEN(?:_|$)/i.test(String(value||''));
const unique=values=>[...new Set(values)];
const routeLocations={
  'QA-ORDER':{
    title:'Fixed-control full-exact approximation',
    anchor:'eq:controlled-exact',
    parent:'REL-ALL',
    topic:'O02'
  },
  'ED-ROOFTOP':{
    title:'Fixed-background ordered-rooftop continuity',
    anchor:'eq:ordered-rooftop',
    parent:'ED-STRONG',
    topic:'O04'
  },
  'ED-PACKING':{
    title:'Sublinear finite-minorant energy budgets',
    anchor:'eq:finite-rooftop-budget',
    parent:'ED-STRONG',
    topic:'O04'
  }
};

/** A read-only collaboration view of the selected, immutable source edition.
 * Formal targets, topic presentations and sufficient routes retain different
 * identities. Their sum is a coverage count, not a count of independent
 * conjectures. No mathematical status, review or source record is rewritten.
 */
export async function loadBedfordTaylorCollaboration({root,revision,frozenPublic,base='',origin,currentBase,currentLink}={}){
  if(!root||!/^v\d+\.\d+\.\d+$/.test(revision||''))throw Error('A reviewed Bedford–Taylor edition is required for collaboration');
  base=String(base).replace(/\/$/,'');
  if(base&&!/^\/(?!\/)/.test(base))throw Error('Invalid collaboration deployment base');
  currentBase=String(currentBase||base+projectPath).replace(/\/$/,'');
  frozenPublic=frozenPublic||path.join(root,'public',projectPath.slice(1),'editions',revision);
  const manifestBytes=await readFile(path.join(frozenPublic,'manifest.json'));
  const manifest=JSON.parse(manifestBytes);
  const fixedPath=projectPath+'/editions/'+revision;
  if(manifest.project!==project||manifest.revision!==revision||manifest.publication?.fixedPath!==fixedPath)throw Error('Collaboration source edition does not match its manifest');
  origin=String(origin||manifest.publication.origin).replace(/\/$/,'');
  const originURL=new URL(origin);
  if(!['https:','http:'].includes(originURL.protocol)||originURL.search||originURL.hash)throw Error('Invalid collaboration deployment origin');
  // Like the existing site builders, origin includes the deployment base path.
  const sourceBase=manifest.publication.basePath;
  const sourceFixedBase=sourceBase+fixedPath;
  const sourceFixedOrigin=manifest.publication.origin+fixedPath;
  const fixedURL=suffix=>origin+fixedPath+'/'+suffix.replace(/^\//,'');
  const fileIndex=new Map(manifest.files.map(file=>[file.path,file]));
  const loaded=new Map();
  const bindingIndex=new Map();
  bindingIndex.set('manifest.json',{path:'manifest.json',url:fixedURL('manifest.json'),sha256:sha256(manifestBytes),bytes:manifestBytes.length,role:'edition manifest'});
  async function readBound(relative,role){
    if(!relative||relative.startsWith('/')||relative.split('/').includes('..'))throw Error('Invalid collaboration source path');
    if(loaded.has(relative))return loaded.get(relative);
    const expected=fileIndex.get(relative);
    if(!expected)throw Error('Collaboration source is not in the frozen manifest: '+relative);
    const bytes=await readFile(path.join(frozenPublic,relative));
    const digest=sha256(bytes);
    if(digest!==expected.sha256||bytes.length!==expected.bytes)throw Error('Frozen collaboration source differs from its manifest: '+relative);
    loaded.set(relative,bytes);
    bindingIndex.set(relative,{path:relative,url:fixedURL(relative),sha256:digest,bytes:bytes.length,role});
    return bytes;
  }
  function suffixFor(sourceURL){
    for(const prefix of [sourceFixedBase,sourceFixedOrigin]){
      if(sourceURL===prefix||sourceURL.startsWith(prefix+'/'))return sourceURL.slice(prefix.length)||'/';
    }
    throw Error('Collaboration source must belong to the selected frozen edition: '+sourceURL);
  }
  const absoluteSource=sourceURL=>fixedURL(suffixFor(sourceURL));
  function currentSource(sourceURL){
    const suffix=suffixFor(sourceURL);
    let result=typeof currentLink==='function'?currentLink(sourceURL):currentBase+suffix;
    if(result.startsWith(sourceFixedBase))result=base+fixedPath+result.slice(sourceFixedBase.length);
    else if(result.startsWith(sourceFixedOrigin))result=origin+fixedPath+result.slice(sourceFixedOrigin.length);
    else if(sourceBase&&result.startsWith(sourceBase+'/'))result=base+result.slice(sourceBase.length);
    return result;
  }
  async function validateSourceLink(sourceURL){
    const suffix=suffixFor(sourceURL);
    const [routeAndQuery,fragment]=suffix.split('#');
    const route=routeAndQuery.split('?')[0];
    const relative=route.replace(/^\//,'')+(route.endsWith('/')?'index.html':'');
    const bytes=await readBound(relative,'source reading page');
    if(fragment&&!bytes.toString('utf8').includes('id="'+decodeURIComponent(fragment)+'"'))throw Error('Missing collaboration source anchor: '+sourceURL);
  }
  const inputPaths=['data/programme.json','data/topics.json','data/statements.json','data/source-manifest.json'];
  const inputBytes=await Promise.all(inputPaths.map(relative=>readBound(relative,'authoritative source register')));
  const [programme,topics,statements,sourceManifest]=inputBytes.map(bytes=>JSON.parse(bytes));
  if(!Array.isArray(programme.items)||!Array.isArray(programme.open_sufficient_routes)||!Array.isArray(topics)||!Array.isArray(statements)||!Array.isArray(sourceManifest))throw Error('Invalid Bedford–Taylor collaboration source registers');
  const formal=programme.items.filter(item=>isOpen(item.status));
  const openTopics=topics.filter(item=>item.sourceStatusCode==='open');
  const routes=programme.open_sufficient_routes.filter(item=>isOpen(item.status));
  const openMature=statements.filter(item=>isOpen(item.status)||isOpen(item.sourceStatus)||['conjecture','question','problem'].includes(String(item.kind).toLowerCase()));
  if(openMature.length)throw Error('New open mature statements require a reviewed collaboration mapping');
  if(formal.length!==programme.count||formal.some(item=>!['Conjecture','Question','Problem'].includes(item.type)))throw Error('Formal collaboration coverage needs review against the selected programme');
  const sourceIndex=new Map(sourceManifest.map(item=>[item.id,item]));
  const formalBySourceId=new Map(formal.map(item=>[item.id,item]));
  const formalByHref=new Map(formal.map(item=>[item.paperLink?.href,item]));
  const programmeSource=await readBound('downloads/NA_BT_Research_Program.tex','formal programme source');
  const programmeText=programmeSource.toString('utf8');
  await readBound('downloads/NA_BT_Research_Program.pdf','formal programme PDF');
  const paperURL=sourceFixedBase+'/papers/research-program/';
  function sourceFile(relative,label,locator){
    const bound=bindingIndex.get(relative);
    if(!bound)throw Error('Unbound collaboration source file: '+relative);
    return {url:bound.url,sha256:bound.sha256,label,...(locator?{locator}:{})};
  }
  function texSource(label){
    const literal='\\label{'+label+'}';
    const position=programmeText.indexOf(literal);
    if(position<0)throw Error('Missing collaboration source label: '+label);
    const line=programmeText.slice(0,position).split('\n').length;
    return sourceFile('downloads/NA_BT_Research_Program.tex','Research programme · TeX',label+' · line '+line);
  }
  const tasks=[];
  function addTask({id,sourceId,permanentId,kind,title,type,status,statement,sourceURL,sourceFiles,knownCases=[],nextStep='',dependencies=[],excludedVariants=[],...extra}){
    if(!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(id)||tasks.some(task=>task.id===id))throw Error('Invalid or repeated collaboration identity: '+id);
    const anchor='task-'+id.toLowerCase();
    const exactLabel=kind==='formal'?extra.renderedStatement:kind==='topic'?sourceId+' · '+type:sourceId+' · sufficient route';
    tasks.push({
      id,sourceId,permanentId,kind,category:kind,title,type,status,statement,summary:statement,
      sourceStatus:status,knownCases,nextStep,dependencies,excludedVariants,
      sourceUrl:absoluteSource(sourceURL),currentSourceUrl:currentSource(sourceURL),sourceFiles,
      anchor,collaborationHref:currentBase+'/collaboration/?problem='+encodeURIComponent(id)+'#'+anchor,
      relatedIds:[],exactSource:{label:exactLabel,text:statement},
      feedback:{project,entry:permanentId,version:revision,page:absoluteSource(sourceURL)},
      ...extra
    });
  }
  for(const item of formal){
    if(!item.mpmId||!item.paperLink?.href||!item.statement||!item.latex_label)throw Error('Formal collaboration item lacks its source binding: '+item.id);
    await validateSourceLink(item.paperLink.href);
    addTask({
      id:item.mpmId,sourceId:item.id,permanentId:item.mpmId,kind:'formal',title:item.title,type:item.type,status:item.status,
      statement:item.statement,statementTex:item.statementTex,sourceURL:item.paperLink.href,
      sourceFiles:[sourceFile('data/programme.json','Formal programme register','items: '+item.id),texSource(item.latex_label),sourceFile('downloads/NA_BT_Research_Program.pdf','Research programme · PDF','page '+item.pdf_page)],
      knownCases:[...(item.known_cases||[])],nextStep:item.next_mathematical_step||'',dependencies:[...(item.dependencies||[])],excludedVariants:[...(item.excluded_variants||[])],
      statementHash:item.statementHash,contextHash:item.contextHash,mpmRevision:item.mpmRevision,
      renderedStatement:item.rendered_statement,sourceAnchor:item.latex_label,reviewStatus:item.reviewStatus,
      dependencySemantics:item.dependencySemantics
    });
  }
  for(const item of openTopics){
    await validateSourceLink(item.url);
    const sourceFiles=[sourceFile('data/topics.json','Research topic register','topic: '+item.id)];
    for(const reference of item.sources||[]){
      const source=sourceIndex.get(reference.id);
      if(!source||source.url!==reference.url||source.sha256!==reference.sha256)throw Error('Open topic source disagrees with the source manifest: '+item.id);
      const relative=suffixFor(source.url).replace(/^\//,'');
      const bytes=await readBound(relative,'topic source');
      if(sha256(bytes)!==source.sha256)throw Error('Open topic source file differs from its source-manifest hash: '+item.id);
      sourceFiles.push(sourceFile(relative,source.title));
    }
    addTask({
      id:item.id,sourceId:item.id,permanentId:item.id,kind:'topic',title:item.title,type:item.sourceStatus,status:item.sourceStatusCode,
      statement:item.summary,sourceURL:item.url,sourceFiles,sourceStatus:item.sourceStatus,scope:item.scope,
      reviewStatus:item.reviewStatus
    });
  }
  for(const item of routes){
    const location=routeLocations[item.id];
    if(!location||!formalBySourceId.has(location.parent)||!openTopics.some(topic=>topic.id===location.topic))throw Error('Open sufficient route requires a reviewed source mapping: '+item.id);
    const sourceURL=paperURL+'#'+location.anchor;
    await validateSourceLink(sourceURL);
    addTask({
      id:item.id,sourceId:item.id,permanentId:null,kind:'route',title:location.title,type:'Sufficient route',status:item.status,
      statement:item.statement,sourceURL,
      sourceFiles:[sourceFile('data/programme.json','Open sufficient-route register','open_sufficient_routes: '+item.id),texSource(location.anchor)],
      knownCases:item.known?[item.known]:[],sourceAnchor:location.anchor,
      titleSource:'Display label for the existing '+item.id+' route',
      relationNote:'A sufficient route to '+location.parent+'; its existence in general is open, and sufficiency does not make it necessary.'
    });
  }
  const taskIndex=new Map(tasks.map(task=>[task.id,task]));
  const relationships=[];
  function relate(left,right,kind,sourceURL){
    if(!taskIndex.has(left)||!taskIndex.has(right))throw Error('Unknown related collaboration identity');
    taskIndex.get(left).relatedIds.push(right);
    taskIndex.get(right).relatedIds.push(left);
    relationships.push({from:left,to:right,kind,sourceUrl:absoluteSource(sourceURL)});
  }
  for(const topic of openTopics){
    for(const link of topic.paperLinks||[]){
      const target=formalByHref.get(link.url);
      if(target)relate(topic.id,target.mpmId,'related presentation',link.url);
    }
  }
  for(const route of routes){
    const location=routeLocations[route.id],parent=formalBySourceId.get(location.parent);
    relate(route.id,parent.mpmId,'sufficient route',paperURL+'#'+location.anchor);
    relate(location.topic,route.id,'related route presentation',paperURL+'#'+location.anchor);
  }
  for(const task of tasks)task.relatedIds=unique(task.relatedIds);
  const formalTypes=Object.fromEntries(unique(formal.map(item=>item.type)).map(type=>[type,formal.filter(item=>item.type===type).length]));
  return {
    schema:'openmath-bt-collaboration/v1',project,edition:revision,commonScope:programme.commonScope,tasks,
    counts:{formal:formal.length,topics:openTopics.length,routes:routes.length,total:tasks.length,formalTypes},
    relationships,
    coverageNote:'Formal targets, open topic presentations and sufficient routes overlap. The total counts source-bound collaboration entries, not independent mathematical problems.',
    sourceBindings:{
      edition:revision,
      files:[...bindingIndex.values()].sort((a,b)=>a.path.localeCompare(b.path)),
      selection:{
        formal:'programme.json items with an OPEN status; retain the existing permanent mathematical ID',
        topics:'topics.json records with sourceStatusCode equal to open; retain the existing topic ID',
        routes:'programme.json open_sufficient_routes with an OPEN status; retain the existing route ID without inventing a theorem identity',
        matureStatements:{file:'data/statements.json',count:statements.length,openCount:openMature.length},
        exclusions:'Established results, model cases, conditional sufficient theorems and counterexamples are not reclassified as open problems.'
      }
    }
  };
}
