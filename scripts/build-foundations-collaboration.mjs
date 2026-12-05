import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {CONTRIBUTION_KINDS,contributionFeedbackUrl} from '../assets/research-collaboration.js';
import {sourceSupportSha256,sha256,validateProgramme} from '../packages/research-agent/src/protocol.mjs';
import {loadCollaboratorEntry} from './build-research-collaboration.mjs';
import {bookDownload} from './foundations-book-version.mjs';
import {collaborationRoute as route,escape as esc,foundationsShell,link,project} from './foundations-layout.mjs';

const atlas='https://openmath-atlas.org';
const categories=[
  {id:'open',title:'Open proof obligations',action:'Identify the missing inference and give a proof, obstruction or counterexample in the stated scope.'},
  {id:'partial',title:'Results proved in a narrower scope',action:'Read the established special case and identify the additional argument needed for the full claim.'},
  {id:'conditional',title:'Conditional results',action:'Check the stated premises and identify a proof or precise reference for an outstanding input.'},
  {id:'comparison',title:'Comparison requirements',action:'Match the constructions, domains and hypotheses on both sides of the comparison.'},
  {id:'pending',title:'Proofs awaiting review',action:'Review the published statement, argument and direct prerequisites. Record each finding against the cited source.'},
];
const groups=new Map(categories.map(item=>[item.id,item]));
const chapterName=slug=>slug.startsWith('appendix-')?'Appendix '+slug.slice(-1).toUpperCase():'Chapter '+slug;
const asJSON=value=>JSON.stringify(value)+'\n';

export async function buildFoundationsCollaboration({root,output,base,url,origin,rows,book}) {
  const edition=book.pointer.edition;
  const editionURL=atlas+book.root+'edition.json';
  const sourceFile=book.manifest.downloads.find(item=>item.file.endsWith('HTML.zip'));
  const archive={url:book.pointer.revision===4?atlas+book.root+sourceFile.file:bookDownload(book,sourceFile.file),sha256:sourceFile.sha256,label:'Offline English HTML, '+edition};
  const chapters=new Map(book.manifest.readerReceipt.chapters.map(item=>[item.route,item]));
  const {tags}=JSON.parse(await readFile(path.join(output,project.slice(1),'reader/tags.json'),'utf8'));
  const entries=rows.filter(row=>groups.has(row.status)).map(row=>{
    const href=tags[row.id];
    if(!href?.startsWith(base+project) || row.link!==url('/r/'+row.id+'/'))throw Error('Missing Foundations collaboration binding: '+row.id);
    const [chapterRoute,fragment]=href.slice(base.length).split('#');
    const chapter=chapters.get(chapterRoute);
    if(!chapter || !fragment || !/^[a-zA-Z0-9._:-]+$/.test(fragment))throw Error('Missing archived chapter locator: '+row.id);
    const note=book.manifest.editorialNotes?.[row.id];
    return {id:row.id,title:row.title,status:row.status,coverage:row.coverage,chapter:chapter.slug,
      ...(note?{editorialNote:note.text}:{}),
      chapterHref:chapterRoute+'#'+fragment,offlineLocator:'chapters/'+chapter.slug+'.html#book-'+chapter.slug+'--'+fragment};
  });
  if(!entries.length || new Set(entries.map(item=>item.id)).size!==entries.length)throw Error('Empty or duplicate Foundations collaboration register');
  const directory=path.join(output,route.slice(1));
  await mkdir(path.join(directory,'briefs'),{recursive:true});
  const projectId='foundations',programmeId='foundations-research',title='Non-Archimedean Foundations';
  const description='Find an open proof obligation or a proof awaiting review, read its exact chapter passage, and contribute to '+(book.pointer.revision===4?'Version 4.':'the third edition.');
  const counts=Object.fromEntries(categories.map(group=>[group.id,entries.filter(item=>item.status===group.id).length]));
  const context=asJSON({project:projectId,edition,edition_manifest:{url:editionURL,sha256:book.pointer.editionManifestSha256},offline_html:archive,entries});
  const contextHash=sha256(context),sourceName='sources-'+contextHash+'.json';
  await writeFile(path.join(directory,sourceName),context);
  const sourceRefs=[
    {id:'tag-locations',url:atlas+route+sourceName,sha256:contextHash,byte_length:Buffer.byteLength(context),media_type:'application/json'},
    {id:'edition-manifest',url:editionURL,sha256:book.pointer.editionManifestSha256,byte_length:book.raw.length,media_type:'application/json'},
  ];
  const runtime=JSON.parse(await readFile(path.join(root,'content/research-programmes.json'),'utf8'));
  const notebook=runtime.notebook.workspace_url+'?project=foundations';
  const stateURL=runtime.notebook.api_base+'/state?project_id=foundations';
  const programme={schema_version:'openmath-research-programme/v1',project_id:projectId,programme_id:programmeId,edition,title,
    objective:'Resolve a source-bound proof obligation or review an existing argument in Non-Archimedean Foundations. Preserve hypotheses, previously proved scopes, permanent Tags and review provenance.',
    source_refs:sourceRefs,notebook_url:runtime.notebook.origin,
    frontier_semantics:'Open refers to a contribution task. source_status preserves the mathematical status of its permanent Tag.',frontier:entries.map(item=>({id:item.id,status:'open',source_status:item.status,
      statement:item.title+' — '+item.coverage+'. '+groups.get(item.status).action+' Read '+item.offlineLocator+' in the bound archive.',source_ids:['tag-locations','edition-manifest']})),
    omissions:[{description:'Complete statements and arguments are in the chapter files of the published offline HTML.',retrieval_pointer:archive.url,
      reason:'The runtime loads the Tag locators and edition manifest. Each locator names the file and fragment in the verified archive.',
      effect_on_claims:'Read the full passage, hypotheses and dependencies before submitting a mathematical claim.'}]};
  programme.source_support_sha256=sourceSupportSha256(programme);
  validateProgramme(programme);
  const programmeBytes=asJSON(programme);
  if(Buffer.byteLength(programmeBytes)>1024*1024)throw Error('Foundations programme exceeds the released runtime manifest limit');
  await writeFile(path.join(directory,'programme.json'),programmeBytes);
  await writeFile(path.join(directory,'research-state.json'),asJSON({schema_version:'openmath-research-state/v1',project_id:projectId,programme_id:programmeId,edition,
    source_support_sha256:programme.source_support_sha256,publication_state:'exploration_only',status:'live_state_not_loaded',state_url:stateURL,notebook_url:notebook,checkpoints:[]}));
  const agent=await loadCollaboratorEntry(root,atlas);
  const config={schema:'openmath-project-collaboration/v1',project:projectId,title,edition,categories,counts:{...counts,total:entries.length},agent,
    links:{page:atlas+route,join:atlas+'/join.txt',guide:atlas+'/ai-and-math/collaboration/',feedback:atlas+'/feedback/'},
    sourceBindings:{edition,files:sourceRefs.map(({id,url,sha256,byte_length})=>({path:id,url,sha256,bytes:byte_length}))},
    commonScope:{edition,proofSeal:book.manifest.proofSeal,authority:'The permanent Tag records mathematical status. A maintainer examines each submitted proof or review.'}};
  const tasks=entries.map(item=>({...item,permanentId:item.id,category:item.status,sourceStatus:item.coverage,anchor:item.id,
    statement:item.title,exactSource:{kind:'heading',label:'Published register heading',text:item.title},
    nextStep:(item.editorialNote?item.editorialNote+' ':'')+groups.get(item.status).action+' Open '+item.offlineLocator+' in the checksummed HTML archive for the full source.',
    sourceUrl:editionURL,currentSourceUrl:url('/r/'+item.id+'/'),collaborationHref:url(route+'#'+item.id),
    briefHref:url(route+'briefs/'+item.id.toLowerCase()+'.json'),sourceFiles:[{...archive,locator:item.offlineLocator}],
    feedback:{project:projectId,entry:item.id,version:edition,page:atlas+item.chapterHref}}));
  await writeFile(path.join(directory,'tasks.json'),asJSON({...config,tasks}));
  const guide=asJSON({
    schema:'openmath-foundations-brief-guide/v1',project:projectId,title,edition,
    commonScope:config.commonScope,sourceBindings:config.sourceBindings,
    programme:{url:atlas+route+'programme.json',sha256:sha256(programmeBytes)},
    participation:{agent,joinUrl:config.links.join,guideUrl:config.links.guide},
    contributionKinds:CONTRIBUTION_KINDS.filter(item=>['source-audit','proof'].includes(item.id)),
  });
  const guideHash=sha256(guide),guideFile='brief-guide-'+guideHash+'.json';
  await writeFile(path.join(directory,guideFile),guide);
  for(const task of tasks){
    const kind=task.status==='pending'?'source-audit':'proof';
    const brief={
      schema:'openmath-foundations-tag-brief/v1',project:projectId,edition,preparationOnly:true,
      task:{id:task.id,title:task.title,status:task.status,sourceStatus:task.coverage,
        ...(task.editorialNote?{editorialNote:task.editorialNote}:{}),passageUrl:task.feedback.page,sourceFiles:task.sourceFiles},
      guide:{url:atlas+route+guideFile,sha256:guideHash},
      contribution:{kind},
      participation:{feedbackUrl:contributionFeedbackUrl(task,config,kind)},
      researchPrompt:'Verify the source archive against its SHA-256 and open the indicated passage. '+
        groups.get(task.status).action+' State the hypotheses, sources and remaining steps when requesting review.',
    };
    await writeFile(path.join(directory,'briefs',task.id.toLowerCase()+'.json'),asJSON(brief));
  }
  function renderEntry(task){
    const feedback=contributionFeedbackUrl(task,{...config,links:{...config.links,feedback:url('/feedback/')}},task.status==='pending'?'source-audit':'proof');
    return '<li id="'+task.id+'" data-foundations-task><div><code>'+task.id+'</code> '+link(task.currentSourceUrl,task.title)+'</div>'+
      (task.editorialNote?'<p>'+link('#known-obstructions','Read the mathematical objection')+'</p>':'')+
      '<div class="contribution-links">'+link(url(task.chapterHref),'Chapter passage')+link(task.briefHref,'Agent brief')+link(feedback,'Contribute')+
      '<button type="button" data-run-tag="'+task.id+'" hidden>Run settings</button></div></li>';
  }
  function renderGroup(group){
    const byChapter=new Map();
    for(const task of tasks.filter(item=>item.status===group.id)){
      if(!byChapter.has(task.chapter))byChapter.set(task.chapter,[]);
      byChapter.get(task.chapter).push(task);
    }
    const sections=[...byChapter.entries()].sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true})).map(([slug,items])=>
      '<details data-task-chapter><summary>'+esc(chapterName(slug))+' <span>('+items.length+')</span></summary><ul>'+items.map(renderEntry).join('')+'</ul></details>');
    return '<section id="'+group.id+'" data-task-group><h2>'+esc(group.title)+' <span>'+counts[group.id]+'</span></h2><p>'+esc(group.action)+'</p>'+sections.join('')+'</section>';
  }
  const runtimeHref=url('/agents/research-agent/v'+runtime.agent_version+'/');
  const readingSuggestions=book.pointer.revision===4?['NAG-900166','NAG-901404','NAG-901436'].map(id=>{
    const task=tasks.find(t=>t.id===id);
    if(!task || task.status!=='pending')throw Error('Review suggestion has a different status: '+id);
    return '<li>'+link(task.currentSourceUrl,id+' · '+task.title)+' · '+link('#'+id,'Contribute a reading')+'</li>';
  }):[];
  const focus=readingSuggestions.length?'<section id="independent-readings"><h2>Suggested independent readings</h2><p>These statements await review. The requested readings concern the hypotheses on analytic images, the semistable model in the pluriharmonicity criterion, and the residual coefficient in a flat presentation.</p><ul>'+readingSuggestions.join('')+'</ul></section>':'';
  const objections=tasks.filter(task=>task.editorialNote);
  const obstructions=objections.length?'<section id="known-obstructions"><h2>Known mathematical obstructions</h2><ul>'+
    objections.map(task=>'<li>'+link(task.currentSourceUrl,task.id+' · '+task.title)+'<p>'+esc(task.editorialNote)+'</p></li>').join('')+'</ul></section>':'';
  const foundationsQuestions=book.pointer.revision===4?[
    ['NAG-900373','Check which residual tests prove the criterion in pure dimension.'],
    ['NAG-901250','Identify the precise admissible-current input for harmonic graph intersections.'],
    ['NAG-900103','Determine when positivity of the current gives local smooth plurisubharmonic approximation.'],
  ].map(([id,prompt])=>{
    const task=tasks.find(t=>t.id===id);
    if(!task)throw Error('Missing foundational question: '+id);
    return '<li>'+link(task.currentSourceUrl,id+' · '+task.title)+' <span>'+esc(task.coverage)+'. '+esc(prompt)+'</span></li>';
  }):[];
  const questions=foundationsQuestions.length?'<section id="foundational-questions"><h2>Foundational questions</h2><ul>'+foundationsQuestions.join('')+'</ul></section>':'';
  const html='<header class="page-intro"><nav aria-label="Breadcrumb">'+link(url(project),title)+' / Collaboration</nav>'+
    '<h1>Collaboration</h1><p class="page-lead">'+esc(description)+'</p>'+
    '<nav class="page-actions" aria-label="Collaboration sections">'+categories.map(group=>link('#'+group.id,group.title)).join('')+link('#agents','Work with an agent')+'</nav></header>'+
    '<p>Each entry links to its permanent NAG Tag and chapter passage. Use <strong>Contribute</strong> to prepare a public GitHub Issue with the Tag, edition and source already filled in. A maintainer reviews contributions before changing a result’s status.</p>'+
    '<form id="collaboration-filter" hidden role="search"><label>Find a Tag or title <input type="search" name="query" maxlength="200"></label><label>Proof status <select name="status"><option value="">All statuses</option>'+
    categories.map(g=>'<option value="'+g.id+'">'+esc(g.title)+'</option>').join('')+'</select></label><output aria-live="polite"></output></form>'+
    focus+obstructions+questions+categories.map(renderGroup).join('')+
    '<section id="agents"><h2>Work with an agent</h2><p>Download the agent brief beside a Tag and open it with your own assistant. It includes the offline chapter file and anchor, SHA-256, edition and a source-specific review or proof prompt. Use '+
    link(agent.sourceUrl,'OpenMath Collaborator')+' to prepare a contribution. Consult the '+link(url(project+'reading-companion/'),'reading companion')+' for references and the subject index.</p>'+
    '<p>For a portable local checkpoint, choose <strong>Run settings</strong> beside a Tag and save the file as <code>run-config.json</code>. Extract the '+link(runtimeHref+'openmath-research-agent.zip','OpenMath Research Agent')+
    ', place the settings beside <code>cli.mjs</code>, and run <code>node cli.mjs start --config run-config.json --workspace ./foundations-research</code>. You can edit the call and time budgets in the settings before starting.</p>'+
    '<div id="shared-notebook" data-state-url="'+esc(stateURL)+'" data-edition="'+esc(edition)+'" data-support="'+programme.source_support_sha256+'">'+
    '<p id="notebook-status">Portable checkpoints can be exported from your local research workspace.</p><p hidden><a href="'+esc(notebook)+'">Open the Foundations research notebook</a> to read shared checkpoints or submit a checkpoint with public consent.</p></div>'+
    '<nav class="page-actions" aria-label="Agent resources">'+link(url(route+'tasks.json'),'Task catalogue (JSON)')+link(url(route+'programme.json'),'Research programme (JSON)')+
    link(runtimeHref+'README.md','Runtime guide')+link(url(book.root),'Fixed edition and downloads')+'</nav></section>';
  const extra='<link rel="stylesheet" href="'+esc(url('/assets/foundations-collaboration.css'))+'"><script type="module" src="'+esc(url('/assets/foundations-collaboration.js'))+'"></script>';
  await writeFile(path.join(directory,'index.html'),foundationsShell(route,'Collaboration',html,{url,canonical:origin+route,description,currentNavigation:true,layout:'foundations-collaboration',extra}));
  return {route,programmeEntry:{
    project_id:projectId,programme_id:programmeId,title,edition,source_support_sha256:programme.source_support_sha256,
    manifest_url:url(route+'programme.json'),state_url:url(route+'research-state.json')
  },search:{id:'foundations-collaboration',project:projectId,category:'Collaboration',title:title+' · Collaboration',summary:description,
    link:url(route),keywords:['proof review','open problems','NAG Tags','contributions'],body:categories.map(group=>group.title).join(' ')}};
}
