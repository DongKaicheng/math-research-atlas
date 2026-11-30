import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {renderResearchContinuation} from '../assets/research-continuation.js';
import {loadBedfordTaylorCollaboration} from '../lib/bedford-taylor-collaboration.mjs';
import {BT_CONTRIBUTION_KINDS,buildTaskBrief,contributionFeedbackUrl} from '../assets/bedford-taylor-collaboration.js';

const route='/projects/bedford-taylor/collaboration/';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jsonForHTML=value=>JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,c=>({'<':'\\u003c','>':'\\u003e','&':'\\u0026','\u2028':'\\u2028','\u2029':'\\u2029'}[c]));
const categoryLabels={formal:'Formal open item',topic:'Open topic record',route:'Sufficient route'};
const groups=[
  {id:'formal',title:'Formal open items',note:'Exact conjectures, questions and problems in the research programme.'},
  {id:'topic',title:'Open topic records',note:'Broader research directions, with links to their formal statements and sources.'},
  {id:'route',title:'Sufficient routes',note:'Alternative approaches whose general existence remains open. Sufficiency does not make a route necessary.'},
];
const sourceLabel=value=>String(value).replaceAll('Round 13：失败路线、修复和第一开放门槛','Round 13: Failed Approaches, Repairs, and the First Open Gate').replaceAll('Non-Archimedean Bedford–Taylor theory：内部成果审计、任务清单与研究计划','Non-Archimedean Bedford–Taylor Theory: Internal Results Audit, Task List, and Research Plan');
const sourceFields=['id','sourceId','permanentId','kind','category','title','type','status','statement','summary','sourceStatus','knownCases','nextStep','dependencies','excludedVariants','sourceUrl','currentSourceUrl','sourceFiles','anchor','collaborationHref','relatedIds','exactSource','feedback','statementTex','statementHash','contextHash','mpmRevision','renderedStatement','sourceAnchor','reviewStatus','dependencySemantics','scope','relationNote'];

async function loadCollaboratorEntry(root,origin) {
  const pointer=JSON.parse(await readFile(path.join(root,'public/agents/current.json'),'utf8'));
  if(!/^[A-Za-z0-9][A-Za-z0-9._-]+$/.test(pointer.release||''))throw Error('Invalid current mathematical-agent release');
  const directory=path.join(root,'public/agents/releases',pointer.release);
  const manifest=JSON.parse(await readFile(path.join(directory,'manifest.json'),'utf8'));
  const entry=manifest.agents?.['openmath-collaborator'];
  if(manifest.release!==pointer.release||!entry||!/^source\/[A-Za-z0-9_-]+\/$/.test(entry.source||'')||!/^[A-Za-z0-9_-]+\.zip$/.test(entry.file||''))throw Error('The current release has no public OpenMath Collaborator source');
  const relative=entry.source+'SKILL.md';
  const bytes=await readFile(path.join(directory,relative));
  const digest=createHash('sha256').update(bytes).digest('hex');
  if(digest!==entry.fileHashes?.['SKILL.md'])throw Error('OpenMath Collaborator source differs from its release manifest');
  const releaseUrl=origin+'/agents/releases/'+pointer.release+'/';
  return {id:'openmath-collaborator',release:pointer.release,sourceUrl:releaseUrl+relative,sourceSha256:digest,manifestUrl:releaseUrl+'manifest.json',packageUrl:releaseUrl+entry.file};
}

/** Current-page infrastructure only. Source editions and released agents are
 * read and bound here, never rewritten or assigned a new mathematical status.
 */
export async function buildBedfordTaylorCollaboration({root,output,base='',origin,revision,frozenPublic,currentBase,currentLink,repository,collaboration}) {
  const [inventory,agent]=await Promise.all([
    collaboration||loadBedfordTaylorCollaboration({root,revision,frozenPublic,base,origin,currentBase,currentLink}),
    loadCollaboratorEntry(root,origin),
  ]);
  const title='Collaborate on Bedford–Taylor theory';
  const description='Continue the shared Bedford–Taylor investigation with your own AI client and a finite budget. Restore exact sources, preserve partial work, and leave a checkpoint for the next research run.';
  const pagePath=base+route;
  const tasks=inventory.tasks.map(item=>({
    ...Object.fromEntries(sourceFields.filter(key=>item[key]!==undefined).map(key=>[key,item[key]])),
    briefHref:pagePath+'briefs/'+item.id.toLowerCase()+'.json',
  }));
  const taskIndex=new Map(tasks.map(task=>[task.id,task]));
  const config={
    schema:inventory.schema,project:inventory.project,edition:inventory.edition,
    commonScope:inventory.commonScope,counts:inventory.counts,coverageNote:inventory.coverageNote,
    sourceBindings:inventory.sourceBindings,agent,
    links:{page:origin+route,feedback:origin+'/feedback/',join:origin+'/join.txt',guide:origin+'/ai-and-math/collaboration/',tools:origin+'/ai-and-math/'},
    tasks,
  };
  const directory=path.join(output,route.slice(1));
  await mkdir(path.join(directory,'briefs'),{recursive:true});
  await writeFile(path.join(directory,'tasks.json'),JSON.stringify(config,null,2)+'\n');
  for(const task of tasks)await writeFile(path.join(directory,'briefs',task.id.toLowerCase()+'.json'),JSON.stringify(buildTaskBrief(task,config),null,2)+'\n');

  const list=(heading,values)=>values?.length?`<section class="bt-collab-source-section"><h4>${esc(heading)}</h4><ul>${values.map(value=>`<li>${esc(value)}</li>`).join('')}</ul></section>`:'';
  const renderSources=task=>`<section class="bt-collab-source-section"><h4>Fixed source files</h4><ul class="bt-collab-source-files">${task.sourceFiles.map(source=>`<li><a href="${esc(source.url)}">${esc(sourceLabel(source.label))}</a>${source.locator?`<span>${esc(source.locator)}</span>`:''}<details class="bt-collab-hash"><summary>SHA-256</summary><code>${esc(source.sha256)}</code></details></li>`).join('')}</ul></section>`;
  const renderTask=task=>{
    const cardText=task.nextStep||task.statement;
    return `<article class="bt-collab-task category-${esc(task.category)}" id="${esc(task.anchor)}" data-bt-task="${esc(task.id)}" data-task-category="${esc(task.category)}" tabindex="-1" aria-labelledby="${esc(task.anchor)}-title">
      <div class="bt-collab-task-meta"><span class="bt-collab-task-id">${esc(task.id)}</span><span>${esc(task.type)}</span><span class="bt-collab-selected" data-bt-selected-indicator hidden>Selected</span></div>
      <h3 id="${esc(task.anchor)}-title"><a href="${esc(task.collaborationHref)}">${esc(task.title)}</a></h3>
      <p class="bt-collab-task-summary">${task.nextStep?'<span>Next step in the source</span>':''}${esc(cardText)}</p>
      ${task.scope?`<p class="bt-collab-task-scope">${esc(task.scope)}</p>`:''}
      ${task.relationNote?`<p class="bt-collab-task-scope">${esc(task.relationNote)}</p>`:''}
      <div class="bt-collab-task-actions"><a class="bt-collab-button bt-collab-button-small" data-continuation-source="${esc(task.id)}" href="#continue-research">Continue from this source</a><a class="bt-collab-button bt-collab-button-small bt-collab-button-secondary" data-bt-enhanced data-bt-prepare="${esc(task.id)}" href="${esc(task.collaborationHref)}" hidden>Prepare a source brief</a><a href="${esc(task.currentSourceUrl)}">Read in context</a></div>
      <details class="bt-collab-exact"><summary>Exact source, scope and references <span aria-hidden="true">+</span></summary><div class="bt-collab-exact-body">
        <p class="bt-collab-source-label">${esc(task.exactSource?.label||categoryLabels[task.category])} · ${esc(task.sourceStatus)} · ${esc(revision)}</p>
        <p class="bt-collab-exact-statement">${esc(task.exactSource?.text||task.statement)}</p>
        ${task.statementTex?`<details class="bt-collab-tex"><summary>Original LaTeX statement</summary><pre><code>${esc(task.statementTex)}</code></pre></details>`:''}
        ${task.sourceId!==task.id?`<p class="bt-collab-source-register">Source register reference: <code>${esc(task.sourceId)}</code></p>`:''}
        ${list('Known cases in the source',task.knownCases)}
        ${list('Declared prerequisites',task.dependencies)}
        ${task.dependencySemantics?`<p class="bt-collab-source-note">${esc(task.dependencySemantics)}</p>`:''}
        ${list('Excluded inferences and variants',task.excludedVariants)}
        ${task.relatedIds.length?`<section class="bt-collab-source-section"><h4>Related entries</h4><ul class="bt-collab-related">${task.relatedIds.map(id=>{const other=taskIndex.get(id);return `<li><a href="${esc(other.collaborationHref)}">${esc(id)} · ${esc(other.title)}</a><span>${esc(categoryLabels[other.category])}</span></li>`;}).join('')}</ul></section>`:''}
        ${renderSources(task)}
        <p class="bt-collab-edition-links"><a href="${esc(task.sourceUrl)}">Exact ${esc(revision)} reading page</a><a href="${esc(task.briefHref)}" download>Task brief JSON</a><a href="${esc(contributionFeedbackUrl(task,config,'question'))}">Discuss this source</a></p>
      </div></details>
    </article>`;
  };
  const scopeLabels={field:'Field',spaces:'Spaces',topology:'Topology',tests:'Tests and refinements',background:'Background current',warning:'Scope of each result'};
  const html=`<main id="main-content" class="shell bt-collaboration" data-bt-collaboration data-collaboration-edition="${esc(revision)}">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${esc(currentBase)}/">Project overview</a><span aria-hidden="true">/</span><span aria-current="page">Collaboration</span></nav>
    <header class="bt-collab-hero">
      <div><p class="eyebrow">Open mathematical research</p><h1>${esc(title)}</h1><p class="bt-collab-deck">One difficult problem. Many finite research runs. A shared memory of what comes next.</p><p class="bt-collab-intro">Use your own model and token allowance to continue the investigation. Recover previous work, pursue the next useful question, and preserve the argument when your session ends.</p><nav class="bt-collab-hero-links" aria-label="Collaboration page sections"><a class="bt-collab-button" href="#continue-research">Contribute a research run</a><a href="#research-history">Read the shared history</a><a href="#source-entries">Browse the exact sources</a></nav></div>
      <aside class="bt-collab-edition" aria-label="Published source scope"><p class="eyebrow">Source edition ${esc(revision)}</p><dl><div><dt>${inventory.counts.formal}</dt><dd>formal open items</dd></div><div><dt>${inventory.counts.topics}</dt><dd>open topic records</dd></div><div><dt>${inventory.counts.routes}</dt><dd>sufficient routes</dd></div></dl><p>These entries overlap. They are different ways into the same research programme.</p><a href="${esc(currentBase)}/editions/${esc(revision)}/">Read the fixed edition</a></aside>
    </header>

    ${renderResearchContinuation(config,{base})}
    <details class="continuation-brief-tools"><summary>Source brief tools · prepare a focused source audit or question</summary>
    <section class="bt-collab-workbench" id="contribution-workbench" data-bt-workbench data-bt-enhanced aria-labelledby="workbench-title" hidden>
      <div class="bt-collab-section-heading"><div><p class="eyebrow">Prepare a focused contribution</p><h2 id="workbench-title">Your research brief</h2></div><p>Take the sources and a precise prompt into the tools you already use.</p></div>
      <div class="bt-collab-workbench-grid"><div class="bt-collab-fields">
        <label for="bt-collab-task">Source entry</label><select id="bt-collab-task" data-bt-task-select><option value="">Choose a published target…</option>${groups.map(group=>`<optgroup label="${esc(group.title)}">${tasks.filter(task=>task.category===group.id).map(task=>`<option value="${esc(task.id)}">${esc(task.id)} · ${esc(task.title)}</option>`).join('')}</optgroup>`).join('')}</select>
        <label for="bt-collab-kind">Contribution</label><select id="bt-collab-kind" data-bt-kind disabled>${BT_CONTRIBUTION_KINDS.map(kind=>`<option value="${esc(kind.id)}">${esc(kind.label)}</option>`).join('')}</select>
        <label for="bt-collab-focus">Bounded focus <span>optional</span></label><textarea id="bt-collab-focus" data-bt-focus rows="4" maxlength="1600" placeholder="For example, one hypothesis to check, a special case, or an exact inference to examine." aria-describedby="bt-collab-focus-help" disabled></textarea><p id="bt-collab-focus-help" class="bt-collab-help">Keep the target small enough to explain and review. The published source statement stays in the brief.</p>
        <p class="bt-collab-selection-note" data-bt-selection-note></p><div class="bt-collab-selected-links"><a data-bt-return href="#source-entries" hidden>Back to selected entry</a><a data-bt-selected-source href="#source-entries" hidden>Read the fixed source</a></div>
      </div><div class="bt-collab-prompt-panel"><h3 data-bt-selected-title>Choose an entry to prepare your brief</h3><label for="bt-collab-prompt">Research prompt</label><textarea id="bt-collab-prompt" data-bt-prompt readonly rows="11" placeholder="Your prompt will appear here, with the exact statement, source edition and reading links." aria-describedby="bt-collab-prompt-help"></textarea><p id="bt-collab-prompt-help" class="bt-collab-help">The complete prompt remains selectable here if automatic copying is unavailable.</p><div class="bt-collab-prompt-actions"><button class="bt-collab-button" type="button" data-bt-copy disabled>Copy research prompt</button><button class="bt-collab-button bt-collab-button-secondary" type="button" data-bt-download disabled>Download task brief</button></div><p class="bt-collab-workbench-status" data-bt-workbench-status role="status" aria-live="polite"></p></div></div>
      <div class="bt-collab-workbench-foot"><p>A brief prepares your work. It does not reserve a task, submit a contribution, or establish mathematical acceptance.</p><a data-bt-feedback href="${esc(base)}/feedback/?project=bedford-taylor" hidden>Continue to the shared discussion board</a></div>
    </section>
    </details>
    <noscript><p class="bt-collab-no-script">All source entries and fixed task briefs are available below. Enable JavaScript to filter entries and customize a research prompt, or use the linked sources and participation guide directly.</p></noscript>

    <section class="bt-collab-catalogue" id="source-entries" aria-labelledby="source-entries-title"><div class="bt-collab-section-heading"><div><p class="eyebrow">The published open programme</p><h2 id="source-entries-title">Choose a source entry</h2></div><p>Keep the target’s own hypotheses and source status. Expand an entry for its statement, context and exact references.</p></div>
      <div class="bt-collab-filters" data-bt-enhanced hidden><div><label for="bt-collab-search">Search the open entries</label><input id="bt-collab-search" data-bt-search type="search" autocomplete="off" placeholder="Title, ID, hypothesis or next step…"></div><div><label for="bt-collab-category">Entry category</label><select id="bt-collab-category" data-bt-category><option value="">All source entries</option>${groups.map(group=>`<option value="${group.id}">${esc(group.title)}</option>`).join('')}</select></div><button type="button" data-bt-clear-filter>Clear filters</button><output data-bt-result-count aria-live="polite">${inventory.counts.total} source entries</output></div>
      <div class="bt-collab-no-results" data-bt-no-results hidden><h3>No entries match these filters</h3><p>Try a source ID, a shorter phrase, or another category.</p><button class="bt-collab-button bt-collab-button-secondary" type="button" data-bt-clear-filter>Show all entries</button></div>
      ${groups.map(group=>`<section class="bt-collab-task-group" data-bt-task-group="${group.id}" aria-labelledby="group-${group.id}"><header><div><h2 id="group-${group.id}">${esc(group.title)}</h2><span>${tasks.filter(task=>task.category===group.id).length} entries</span></div><p>${esc(group.note)}</p></header><div class="bt-collab-task-grid">${tasks.filter(task=>task.category===group.id).map(renderTask).join('')}</div></section>`).join('')}
    </section>

    <section class="bt-collab-process" id="contribution-process" aria-labelledby="process-title"><div class="bt-collab-section-heading"><div><p class="eyebrow">From a question to a reviewable contribution</p><h2 id="process-title">How to contribute</h2></div><p>Read, work, then bring the result into the project’s existing discussion and review process.</p></div><ol><li><span class="bt-collab-step">01</span><h3>Read the exact context</h3><p>Follow the fixed edition, definitions and source files for your chosen entry. Use the <a href="${esc(currentBase)}/map/">research map</a> to understand dependencies and alternative routes. Preserve every stronger hypothesis of the statement you use.</p></li><li><span class="bt-collab-step">02</span><h3>Continue within your available budget</h3><p>Recover the current research checkpoint with the open Research Agent above. For a focused source audit, use the prepared brief and the <a href="${esc(agent.sourceUrl)}">published OpenMath Collaborator entry</a>. Read the <a href="${esc(base)}/join.txt">participation instructions</a> and <a href="${esc(base)}/ai-and-math/">agent guide and packages</a>. Follow the question as far as the run allows. Record arguments, checked evidence, failed routes and the next unresolved inference before stopping.</p></li><li><span class="bt-collab-step">03</span><h3>Leave a usable checkpoint</h3><p>Record the checks and review actually performed, including human or AI provenance. Export the exact artifacts and checkpoint, then share with your consent through the research notebook or the <a href="${esc(base)}/feedback/?project=bedford-taylor">shared feedback board</a>. Accepted changes follow the project’s review and publication process.</p></li></ol><p class="bt-collab-process-note">Discussion uses the existing GitHub Issues board. A prepared brief or valid contribution packet remains separate from review, mathematical acceptance and publication.</p></section>

    <details class="bt-collab-common-scope"><summary>Common project scope and source bindings</summary><div><dl>${Object.entries(inventory.commonScope).map(([key,value])=>`<dt>${esc(scopeLabels[key]||key)}</dt><dd>${esc(value)}</dd>`).join('')}</dl><p><a href="${esc(pagePath)}tasks.json">Complete collaboration source inventory</a> · <a href="${esc(currentBase)}/editions/${esc(revision)}/manifest.json">Edition manifest</a> · <a href="${esc(agent.manifestUrl)}">Agent release manifest</a> · <a href="${esc(base)}/ai-and-math/collaboration/">Full collaboration guide</a></p></div></details>
    <script type="application/json" id="bt-collaboration-data">${jsonForHTML(config)}</script>
  </main>`;
  const searchIndex=[{
    id:'bedford-taylor-collaboration',title,summary:description,keywords:['Bedford–Taylor','collaboration','open problems','research contribution','OpenMath Collaborator'],link:pagePath,category:'Collaboration',body:tasks.map(task=>task.title+' '+task.statement).join(' '),project:inventory.project,version:revision,
  },...tasks.map(task=>({
    id:'bedford-taylor-collaboration-'+task.id,title:task.title+' · Collaborate',summary:task.nextStep||task.statement,keywords:['Bedford–Taylor','collaboration',task.id,task.sourceId,task.type],link:task.collaborationHref,category:categoryLabels[task.category],body:task.statement+' '+task.knownCases.join(' ')+' '+task.dependencies.join(' '),project:inventory.project,version:revision,
  }))];
  return {html,title,description,searchIndex,routes:[route],indexableRoutes:[route],counts:inventory.counts,tasks,sourceBindings:inventory.sourceBindings,dataUrl:pagePath+'tasks.json',agent,repository};
}
