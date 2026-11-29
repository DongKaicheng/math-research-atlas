import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const project='strong-green';
const projectPath='/projects/'+project;
const digest=value=>createHash('sha256').update(value).digest('hex');
const unique=values=>[...new Set(values)];
const safe=value=>String(value).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
const escapeRE=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const decode=value=>String(value).replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(_all,entity)=>{
  if(entity[0]==='#')return String.fromCodePoint(entity[1].toLowerCase()==='x'?parseInt(entity.slice(2),16):parseInt(entity.slice(1),10));
  return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}[entity.toLowerCase()];
});

// These are relationships between existing source presentations, not new
// theorem identities or asserted equivalences. Paper labels stay intact.
const paperRelations={
  'arithmetic-conjectures#conj:offcentral':['OPEN-OFFCENTRAL'],
  'arithmetic-conjectures#conj:AJ':['OPEN-AJ-KERNEL'],
  'arithmetic-conjectures#conj:residual-northcott':['OPEN-RESIDUAL-NC'],
  'arithmetic-conjectures#conj:residual-positivity':['OPEN-REAL-POSITIVITY'],
  'arithmetic-conjectures#conj:detection':['OPEN-SCALAR-DETECTION'],
  'arithmetic-conjectures#conj:lattice':['OPEN-INTEGRAL-LATTICE'],
  'arithmetic-conjectures#conj:ramification':['OPEN-CLASS-RAMIFICATION'],
  'determinant-metrics#prob:semistable-metric':['OPEN-BAD-REDUCTION-METRIC'],
  'determinant-metrics#prob:family-height':['BB-FAMILY-HEIGHTS'],
  'green-height-route#groute:strong-green':['STRONG-G'],
  'green-height-route#groute:existence':['STRONG-G'],
  'green-height-route#groute:gluing':['BB-TROPICAL-INTERFACE'],
  'green-height-route#groute:comparison':['BB-GLOBAL'],
  'obstruction-height-route#obroute:global-vanishing':['BB-GLOBAL','BB-RESIDUAL-PERIODS'],
  'obstruction-height-route#obroute:remaining-source':['BB-RESIDUAL-PERIODS'],
  'strong-g-programme#conj:strong-green':['STRONG-G'],
  'strong-g-programme#conj:periods':['BB-RESIDUAL-PERIODS'],
  'strong-g-programme#conj:global-height':['BB-GLOBAL'],
  'strong-g-programme#hyp:assembly':['BB-RESIDUAL-PERIODS'],
  'strong-g-programme#conj:global-periods':['BB-GLOBAL','BB-RESIDUAL-PERIODS'],
  'strong-g-programme#prob:obstruction-vanishing':['STRONG-G','BB-RESIDUAL-PERIODS'],
  'strong-g-programme#prob:global-construction':['BB-GLOBAL','STRONG-G'],
  'strong-g-programme#prob:height-comparison':['BB-GLOBAL'],
  'strong-g-programme#prob:central-arithmetic':['OPEN-OFFCENTRAL','OPEN-AJ-KERNEL','OPEN-REAL-POSITIVITY'],
  'strong-g-programme#prob:residual-northcott':['OPEN-RESIDUAL-NC'],
  'zhang-height-route#hyp:zhang-model-projection':[],
  'zhang-height-route#problem:zhang-liftings':['BB-GLOBAL'],
  'zhang-height-route#problem:zhang-strata':['BB-GLOBAL'],
  'zhang-height-route#problem:zhang-calculation':['BB-GLOBAL'],
  'zhang-height-route#problem:zhang-green-comparison':['STRONG-G','BB-GLOBAL'],
};
const programmeIds=['source','comparison','arithmetic','finiteness'];
const routeRelated={
  'obstruction-route':['STRONG-G','BB-GLOBAL','BB-RESIDUAL-PERIODS'],
  'direct-route':['STRONG-G','BB-GLOBAL','BB-TROPICAL-INTERFACE'],
  'zhang-route':['BB-GLOBAL'],
  'source-periods':['BB-RESIDUAL-PERIODS'],
  'tropical-primitives':['BB-TROPICAL-INTERFACE','STRONG-G'],
};
const arithmeticRoutes=[
  {label:'sec:height-gap-route',related:['OPEN-RESIDUAL-NC','OPEN-REAL-POSITIVITY','OPEN-SCALAR-DETECTION'],note:'The descent criterion is proved. The route still needs a finite Kummer quotient, a genuine positive height gap and real positivity on the specified integral image.'},
  {label:'sec:arithmetic-steps',related:['OPEN-SCALAR-DETECTION','OPEN-INTEGRAL-LATTICE','OPEN-REAL-POSITIVITY','OPEN-CLASS-RAMIFICATION','OPEN-RESIDUAL-NC'],note:'The source presents alternative sufficient arithmetic inputs. The common-lattice and height-gap alternatives are not both required.'},
];

function containerEnd(html,start,tag){
  const pattern=new RegExp('<\\/?'+escapeRE(tag)+'\\b[^>]*>','gi');pattern.lastIndex=start;
  let depth=0,token;
  while((token=pattern.exec(html))){depth+=token[0].startsWith('</')?-1:1;if(depth===0)return pattern.lastIndex;}
  throw Error('Unclosed Strong Green source container: '+tag);
}

/** Recover prose and the original TeX annotations without duplicating KaTeX's
 * visual and accessibility trees. The full, byte-exact TeX is retained too. */
function readingText(html){
  const changes=[];
  for(const token of html.matchAll(/<span\b[^>]*class="[^"]*\bkatex(?:-display)?\b[^"]*"[^>]*>/g)){
    if(changes.some(change=>token.index<change.end))continue;
    const end=containerEnd(html,token.index,'span'),part=html.slice(token.index,end);
    const tex=part.match(/<annotation\b[^>]*encoding="application\/x-tex"[^>]*>([\s\S]*?)<\/annotation>/)?.[1];
    if(!tex)throw Error('Source mathematical expression lacks its TeX annotation');
    const display=/\bkatex-display\b/.test(token[0]);
    changes.push({start:token.index,end,text:(display?'\\[':'\\(')+decode(tex)+(display?'\\]':'\\)')});
  }
  for(const change of changes.reverse())html=html.slice(0,change.start)+change.text+html.slice(change.end);
  return decode(html.replace(/<li\b[^>]*>/g,'\n• ').replace(/<\/(?:p|div|li|h[1-6]|ol|ul)>/g,'\n').replace(/<[^>]*>/g,'')).replace(/[\t ]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}

function paperStatements(html){
  const stack=[],out=[];
  for(const token of html.matchAll(/<\/?div\b[^>]*>/g)){
    if(token[0].startsWith('</')){
      const opening=stack.pop();if(!opening)throw Error('Unbalanced Strong Green paper HTML');
      if(!opening.kind)continue;
      const body=html.slice(opening.start,token.index+token[0].length);
      const label=body.match(/<span\b[^>]*class="paper-anchor"[^>]*id="([^"]+)"/)?.[1];
      const heading=body.match(/<strong>\s*(Conjecture|Problem|Hypothesis)\s+([\dA-Z.]+)\s*<\/strong>\s*\(([^]*?)\)\./);
      if(!label||!heading)throw Error('Labelled open paper statement has no source heading');
      out.push({label,kind:opening.kind,number:heading[2],title:readingText(heading[3]),body,text:readingText(body)});
    }else{
      const classes=token[0].match(/\bclass="([^"]*)"/)?.[1].split(/\s+/)||[];
      stack.push({start:token.index,kind:classes.find(kind=>['conjecture','problem','hypothesis'].includes(kind))});
    }
  }
  if(stack.length)throw Error('Unclosed Strong Green paper HTML');
  return out;
}

function texStatements(tex){
  return [...tex.matchAll(/\\begin\{(conjecture|problem|question|hypothesis)\}(?:\[([^\]]*)\])?([\s\S]*?)\\end\{\1\}/g)].map(match=>({
    kind:match[1],label:match[3].match(/\\label(?:\[[^\]]*\])?\{([^}]+)\}/)?.[1],
    title:match[2],tex:match[0],line:tex.slice(0,match.index).split('\n').length,
  }));
}

function paperSection(paper,label){
  const heading=new RegExp('<h([23])\\b[^>]*id="'+escapeRE(label)+'"[^>]*>([\\s\\S]*?)<\\/h\\1>').exec(paper.html);
  if(!heading)throw Error('Missing arithmetic route section: '+label);
  const after=heading.index+heading[0].length,next=/<h[23]\b/.exec(paper.html.slice(after));
  const html=paper.html.slice(heading.index,next?after+next.index:undefined);
  const start=paper.tex.indexOf('\\label{'+label+'}');
  if(start<0)throw Error('Missing arithmetic route TeX label: '+label);
  const sectionStart=paper.tex.lastIndexOf('\\subsection',start),tail=paper.tex.slice(start),end=/\n\\(?:sub)?section\{/.exec(tail);
  return {title:readingText(heading[2]).replace(/^\d+(?:\.\d+)*\.?\s*/,''),text:readingText(html.slice(heading[0].length)),tex:paper.tex.slice(sectionStart,end?start+end.index:undefined),line:paper.tex.slice(0,sectionStart).split('\n').length};
}

/** Read-only projection of the current, frozen public mathematical corpus.
 * Neither conditional results nor unreviewed drafts are automatically tasks. */
export async function loadStrongGreenCollaboration({root,base='',origin='https://openmath-atlas.org'}={}){
  if(!root)throw Error('A repository root is required for Strong Green collaboration');
  base=String(base).replace(/\/$/,'');if(base&&!/^\/(?!\/)/.test(base))throw Error('Invalid collaboration base');
  origin=String(origin).replace(/\/$/,'');const originURL=new URL(origin);
  if(!['http:','https:'].includes(originURL.protocol)||originURL.search||originURL.hash)throw Error('Invalid collaboration origin');
  const current=JSON.parse(await readFile(path.join(root,'content/strong-green/current.json'),'utf8'));
  const edition=current.revision;
  if(!/^v\d+\.\d+\.\d+$/.test(edition||''))throw Error('Invalid Strong Green edition');
  const card=JSON.parse(await readFile(path.join(root,'content/projects/strong-green.json'),'utf8'));
  if(card.edition!==edition)throw Error('Strong Green edition pointer and project card disagree');
  const fixedPath=projectPath+'/editions/'+edition,publicRoot=path.join(root,'public',fixedPath.slice(1));
  const currentBase=base+projectPath,fixedURL=relative=>origin+fixedPath+'/'+relative.replace(/^\//,'');
  const checksumBytes=await readFile(path.join(publicRoot,'checksums.json'));
  const checksums=JSON.parse(checksumBytes);
  if(checksums.project!==project||checksums.revision!==edition)throw Error('Strong Green checksum edition mismatch');
  const prefix=fixedPath.slice(1)+'/',files=new Map(checksums.files.map(file=>[file.path.slice(prefix.length),file]));
  if(checksums.files.some(file=>!file.path.startsWith(prefix)))throw Error('Unexpected Strong Green checksum path');
  const bindings=new Map([['checksums.json',{path:'checksums.json',url:fixedURL('checksums.json'),sha256:digest(checksumBytes),bytes:checksumBytes.length,role:'frozen edition checksums'}]]),loaded=new Map();
  async function bound(relative,role,expectedHash){
    if(!relative||relative.startsWith('/')||relative.split('/').includes('..'))throw Error('Invalid public Strong Green source path');
    if(!loaded.has(relative)){
      const expected=files.get(relative);if(!expected)throw Error('Strong Green source is absent from its frozen checksum inventory: '+relative);
      const bytes=await readFile(path.join(publicRoot,relative)),sha256=digest(bytes);
      if(sha256!==expected.sha256||bytes.length!==expected.bytes)throw Error('Strong Green frozen source checksum mismatch: '+relative);
      loaded.set(relative,bytes);bindings.set(relative,{path:relative,url:fixedURL(relative),sha256,bytes:bytes.length,role});
    }
    if(expectedHash&&bindings.get(relative).sha256!==expectedHash)throw Error('Strong Green source metadata hash mismatch: '+relative);
    return loaded.get(relative);
  }
  const manifest=JSON.parse(await bound('manifest.json','frozen release manifest'));
  if(manifest.atlasProjectId!==project||manifest.revision!==edition)throw Error('Strong Green manifest edition mismatch');
  const research=await bound('research.json','permanent records and curated programme',manifest.bundleSha256);
  const bundle=JSON.parse(research),entryById=new Map(bundle.entries.map(entry=>[entry.id,entry]));
  if(bundle.edition.revision!==edition||bundle.entries.length!==manifest.records)throw Error('Strong Green research register mismatch');
  const localBundle=await readFile(path.join(root,'content/strong-green/releases',edition,'bundle.json'));
  if(!localBundle.equals(research))throw Error('Current Strong Green inputs differ from the frozen public register');
  function sourceFile(relative,label,locator){const item=bindings.get(relative);if(!item)throw Error('Unbound source '+relative);return {url:item.url,sha256:item.sha256,label,...(locator?{locator}:{})};}
  const currentURL=relative=>currentBase+'/'+relative.replace(/^\//,'');
  async function validatePage(relative){
    const [route,anchor]=relative.split('#'),file=route.replace(/^\//,'')+(route.endsWith('/')?'index.html':'/index.html');
    const html=(await bound(file,'exact reading page')).toString('utf8');
    if(anchor&&!html.includes('id="'+anchor+'"'))throw Error('Missing Strong Green source anchor: '+relative);
    return html;
  }
  const papers=new Map();
  for(const registered of bundle.papers){
    const slug=registered.slug,metadata=JSON.parse(await readFile(path.join(root,'content/strong-green/releases',edition,'papers',slug+'.json'),'utf8'));
    if(metadata.revision!==edition||digest(metadata.html)!==registered.htmlSha256||metadata.htmlSha256!==registered.htmlSha256)throw Error('Strong Green rendered paper source mismatch: '+slug);
    const tex=(await bound('papers/'+slug+'.tex','complete mathematical paper source',registered.sourceSha256)).toString('utf8');
    await bound('papers/'+slug+'.pdf','matching mathematical paper PDF',registered.pdfSha256);
    await validatePage('papers/'+slug+'/');
    papers.set(slug,{...metadata,tex,statements:paperStatements(metadata.html),texStatements:texStatements(tex)});
  }
  const tasks=[];
  function add({id,sourceId,permanentId=null,category,type,status='open',sourceStatus=status,title,statement,sourceRoute,sourceFiles,relatedIds=[],...extra}){
    if(!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(id)||tasks.some(task=>task.id===id))throw Error('Invalid Strong Green collaboration key: '+id);
    const anchor='task-'+safe(id);
    tasks.push({id,sourceId,permanentId,category,kind:category,type,status,sourceStatus,title,statement,sourceUrl:fixedURL(sourceRoute),currentSourceUrl:currentURL(sourceRoute),sourceFiles,
      anchor,collaborationHref:currentBase+'/collaboration/?problem='+encodeURIComponent(id)+'#'+anchor,knownCases:[],nextStep:'',dependencies:[],excludedVariants:[],relatedIds,
      feedback:{project,entry:permanentId,version:edition,page:fixedURL(sourceRoute)},exactSource:{label:sourceId,text:statement},...extra});
  }
  const open=bundle.entries.filter(entry=>entry.status==='open');
  if(open.length!==14||open.some(entry=>!['conjecture','question'].includes(entry.kind)))throw Error('Review Strong Green open-record coverage for this edition');
  for(const entry of open){
    const sourceRoute='entries/'+entry.id+'/';await validatePage(sourceRoute);
    const sourceFiles=[sourceFile('research.json','Permanent mathematical record','entries: '+entry.id),sourceFile(sourceRoute+'index.html','Exact record reading page',entry.id+' · '+entry.source.locator)];
    if(entry.source.url){const relative=entry.source.url.replace(/^\//,'');await bound(relative,'published record source',entry.source.sha256);sourceFiles.push(sourceFile(relative,'Published source',entry.source.locator));}
    if(entry.id==='OPEN-DISCRIMINANT'){
      await validatePage('papers/arithmetic-conjectures/#eq:discriminant-target');
      sourceFiles.push(sourceFile('papers/arithmetic-conjectures.tex','Arithmetic conjectures · current quantitative question','eq:discriminant-target'),sourceFile('papers/arithmetic-conjectures/index.html','Arithmetic conjectures · fixed reading page','eq:discriminant-target'));
    }
    add({id:entry.id,sourceId:entry.id,permanentId:entry.id,category:'record',type:entry.kind==='question'?'Research question':'Conjecture',title:entry.title,status:entry.status,statement:entry.statement,summary:entry.summary,
      sourceRoute,sourceFiles,nextStep:entry.approach||'',dependencies:[...entry.dependencies],recordContentHash:entry.contentHash,
      sourceProvenance:entry.source.url?'The published source and permanent record are both bound below.':'This record preserves the earlier mathematical synthesis. Its exact public register and current formal paper presentations are supplied here; an unpublished source file is not offered as a download.',
      dependencySemantics:'These are the declared inputs and context of the permanent record. A dependency list by itself is not a mathematical implication.'});
  }
  const foundPaperLabels=[];
  for(const [slug,paper]of papers){
    if(paper.statements.length!==paper.texStatements.length)throw Error('Strong Green paper statement coverage mismatch: '+slug);
    for(const source of paper.texStatements){
      const identity=slug+'#'+source.label,rendered=paper.statements.find(item=>item.label===source.label);
      if(!Object.hasOwn(paperRelations,identity)||!rendered||rendered.kind!==source.kind)throw Error('Review new or changed Strong Green paper task: '+identity);
      foundPaperLabels.push(identity);
      const category=source.kind==='hypothesis'?'condition':'formal',sourceRoute='papers/'+slug+'/#'+source.label;
      await validatePage(sourceRoute);
      const name=source.kind[0].toUpperCase()+source.kind.slice(1);
      add({id:safe(slug+'--'+source.label),sourceId:identity,category,type:name,status:category==='condition'?'retained-condition':'open',sourceStatus:name+' '+rendered.number,title:rendered.title,
        statement:rendered.text,statementTex:source.tex,sourceRoute,sourceAnchor:source.label,paperSlug:slug,renderedStatement:name+' '+rendered.number,
        sourceFiles:[sourceFile('papers/'+slug+'.tex',paper.title+' · TeX',source.label+' · line '+source.line),sourceFile('papers/'+slug+'.pdf',paper.title+' · PDF',name+' '+rendered.number),sourceFile('papers/'+slug+'/index.html',paper.title+' · fixed reading page',source.label)],
        relatedIds:[...paperRelations[identity]],scope:paper.slug==='arithmetic-conjectures'?'The fixed pointed product, all stated subproducts and finite extensions, and the curve-normalized height system H1–H4. Definitions and integral images are recorded in the common project scope.':paper.slug==='determinant-metrics'?'The field, model, normalization and family hypotheses are part of this exact problem statement.':'The original field, prescribed support, full actual test class, complementary degrees and supplied model data remain as stated in this paper and its surrounding definitions.',
        knownCases:paper.slug==='strong-g-programme'||paper.slug.endsWith('height-route')?[paper.evidence]:[],
        relationNote:category==='condition'?'An explicitly retained comparison hypothesis in this edition. Conditional deductions using it retain their published statuses.':'A labelled paper formulation that can overlap a permanent record or another paper formulation; its existing source label is preserved.',
        exactSource:{label:paper.title+' · '+name+' '+rendered.number+' · '+source.label,text:rendered.text}});
    }
  }
  if(foundPaperLabels.length!==Object.keys(paperRelations).length)throw Error('A reviewed Strong Green source statement disappeared');
  for(const id of programmeIds){
    const step=bundle.researchProgramme.problems.find(item=>item.id===id);if(!step)throw Error('Missing Strong Green programme stage: '+id);
    const sourceRoute='programme/#'+id;await validatePage(sourceRoute);
    const statement=[step.goal,step.formula,step.method,step.output,step.depends].join('\n\n');
    add({id:'programme-'+id,sourceId:id,category:'programme',type:'Research programme stage',status:'open-direction',sourceStatus:'Research programme stage',title:step.title,statement,summary:step.goal,sourceRoute,
      sourceFiles:[sourceFile('research.json','Curated research programme','researchProgramme.problems: '+id),sourceFile('programme/index.html','Fixed programme reading page','#'+id)],
      sourceAnchor:id,nextStep:step.method,dependencies:[step.depends],scope:step.formula,relatedIds:step.records.filter(record=>open.some(entry=>entry.id===record)),
      relationNote:'The programme stage includes its established inputs and its remaining objective. It does not change the status of the linked results.',
      exactSource:{label:'Research programme · Step '+step.number+' · '+id,text:statement}});
  }
  for(const route of bundle.researchRoutes.routes){
    if(!Object.hasOwn(routeRelated,route.id))throw Error('Review new Strong Green construction route: '+route.id);
    const sourceRoute='routes/'+route.slug+'/';await validatePage(sourceRoute);
    add({id:route.id,sourceId:route.id,category:'route',type:'Construction route',status:'open-route',sourceStatus:route.status,title:route.title,statement:[route.summary,route.difficulty,route.conclusion].join('\n\n'),summary:route.summary,sourceRoute,
      sourceFiles:[sourceFile('research.json','Curated construction route','researchRoutes.routes: '+route.id),sourceFile(sourceRoute+'index.html','Fixed route reading page',route.title)],routeSlug:route.slug,
      knownCases:[route.progress],nextStep:route.difficulty,scope:bundle.researchRoutes.overview.context,relatedIds:routeRelated[route.id],
      relationNote:'An alternative construction route with established deductions and an open general input. The three construction routes are not jointly required.'});
  }
  for(const id of ['source-periods','tropical-primitives']){
    const owner=bundle.researchRoutes.routes.find(route=>route.sections.some(section=>section.id===id)),section=owner?.sections.find(item=>item.id===id);
    if(!section)throw Error('Missing Strong Green local approach: '+id);
    const sourceRoute='routes/'+owner.slug+'/#'+id;await validatePage(sourceRoute);
    add({id,sourceId:id,category:'route',type:'Local sufficient method',status:'open-route',sourceStatus:'Proposed local method',title:section.title,statement:section.text,sourceRoute,routeSlug:owner.slug,sourceAnchor:id,
      sourceFiles:[sourceFile('research.json','Curated local method','researchRoutes.routes: '+owner.id+' · sections: '+id),sourceFile('routes/'+owner.slug+'/index.html','Fixed local-method reading page','#'+id)],relatedIds:routeRelated[id],
      relationNote:'A local method for the existing construction routes. Its comparison and realization conditions remain part of the task.'});
  }
  const arithmetic=papers.get('arithmetic-conjectures');
  for(const route of arithmeticRoutes){
    const section=paperSection(arithmetic,route.label),sourceRoute='papers/arithmetic-conjectures/#'+route.label;await validatePage(sourceRoute);
    add({id:safe('arithmetic-conjectures--'+route.label),sourceId:'arithmetic-conjectures#'+route.label,category:'route',type:'Arithmetic sufficient route',status:'open-premises',sourceStatus:'Sufficient route with additional arithmetic inputs',title:section.title,
      statement:section.text,statementTex:section.tex,sourceRoute,paperSlug:'arithmetic-conjectures',sourceAnchor:route.label,scope:'The fixed-field residual quadratic height and projected integral image, with the height system H1–H4 and the field-of-definition hypotheses stated in the source.',
      sourceFiles:[sourceFile('papers/arithmetic-conjectures.tex',arithmetic.title+' · TeX',route.label+' · line '+section.line),sourceFile('papers/arithmetic-conjectures.pdf',arithmetic.title+' · PDF',route.label),sourceFile('papers/arithmetic-conjectures/index.html',arithmetic.title+' · fixed reading page',route.label)],
      relatedIds:route.related,relationNote:route.note,exactSource:{label:arithmetic.title+' · '+section.title+' · '+route.label,text:section.text}});
  }
  const byId=new Map(tasks.map(task=>[task.id,task]));
  for(const task of tasks)for(const relatedId of [...task.relatedIds]){const other=byId.get(relatedId);if(!other)throw Error('Unknown Strong Green related task: '+relatedId);other.relatedIds.push(task.id);}
  for(const task of tasks)task.relatedIds=unique(task.relatedIds).filter(id=>id!==task.id);
  const categories=[
    {id:'record',title:'Open permanent records',note:'The 14 records explicitly marked open in the current mathematical register: nine conjectures and five research questions.'},
    {id:'formal',title:'Formal paper statements',note:'Exact labelled conjectures and problems from the 11 papers. These presentations overlap the permanent records and one another.'},
    {id:'condition',title:'Retained comparison conditions',note:'The two hypotheses explicitly retained by the current source audit. These are separate from established conditional deductions.'},
    {id:'programme',title:'Research programme directions',note:'Four programme stages with substantive remaining objectives. The established curved construction and proved height implication remain context.'},
    {id:'route',title:'Construction methods and sufficient routes',note:'Three global construction routes, two local methods and two arithmetic sufficient routes, with every additional input retained.'},
  ];
  const counts=Object.fromEntries(categories.map(category=>[category.id,tasks.filter(task=>task.category===category.id).length]));
  Object.assign(counts,{total:tasks.length,records:counts.record,formalTypes:{Conjecture:tasks.filter(task=>task.category==='formal'&&task.type==='Conjecture').length,Problem:tasks.filter(task=>task.category==='formal'&&task.type==='Problem').length},conditions:counts.condition,programmes:counts.programme,routes:counts.route});
  return {schema:'openmath-project-collaboration/v1',project,title:bundle.project.title,edition,
    description:'Choose a published Strong Green or Beilinson–Bloch research target, preserve its exact hypotheses and edition, and prepare one bounded contribution.',
    commonScope:{'Local data · BB-LOCAL-DATA':entryById.get('BB-LOCAL-DATA').statement,'Global construction':bundle.researchRoutes.overview.context,'Height system · BB-HEIGHT-DATA':entryById.get('BB-HEIGHT-DATA').statement,'Central residual objects · BB-CENTRAL-DATA':entryById.get('BB-CENTRAL-DATA').statement,'Integral images · BB-INTEGRAL-IMAGE':entryById.get('BB-INTEGRAL-IMAGE').statement},
    categories,tasks,counts,navigation:[{label:'Overview',href:currentBase+'/'},{label:'Research map',href:currentBase+'/research-map/'},{label:'Conjectures',href:currentBase+'/conjectures/'},{label:'Sources',href:currentBase+'/sources/'},{label:'Feedback',href:base+'/feedback/?project='+project+'&version='+edition}],
    coverageNote:'The entries overlap: permanent records, labelled paper formulations, retained conditions and programme routes can address the same mathematics. The total counts source-bound entry points, not independent open problems. Conditional theorems, proved inputs and draft records are not automatically reclassified as open. Collaboration selection keys for paper labels and programme sections are not new permanent mathematical IDs.',
    sourceBindings:{edition,files:[...bindings.values()].sort((a,b)=>a.path.localeCompare(b.path)),selection:{records:'All records whose source status is open; preserve the original permanent ID.',papers:'Every Conjecture and Problem environment in the 11 current public papers, plus the two retained Hypothesis environments; preserve exact existing labels and full TeX.',programme:'The source, comparison, arithmetic and finiteness stages; the analytic construction and global Strong-G implication are established inputs.',routes:'The three curated construction routes, the source-periods and tropical-primitives methods, and the height-gap and detector-to-Northcott sections.',excluded:{proved:bundle.entries.filter(entry=>entry.status==='proved').length,conditional:bundle.entries.filter(entry=>entry.status==='conditional').length,draft:bundle.entries.filter(entry=>entry.status==='draft').length},scope:'Current public release register, its 11 complete papers and its curated programme/routes. Historical archival notes are provenance and proof sources, not additional unreviewed task inventories.'}}};
}
