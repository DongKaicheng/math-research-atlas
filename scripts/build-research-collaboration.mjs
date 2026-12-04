import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadAvbTaskStatements,renderAvbSourceProse} from '../lib/avb-collaboration-reading.mjs';
import {renderResearchContinuation} from '../assets/research-continuation.js';
import {
  CONTRIBUTION_KINDS,buildTaskBrief,contributionFeedbackUrl,formatSourceValue,
  sourceStatusLabel,taskPreview,
} from '../assets/research-collaboration.js';

export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const jsonForHTML = value => JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,char => ({'<':'\\u003c','>':'\\u003e','&':'\\u0026','\u2028':'\\u2028','\u2029':'\\u2029'}[char]));
const esc = escapeHTML;
const safeId = value => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(String(value || ''));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const displayKey = value => String(value).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]+/g,' ').replace(/^./,char => char.toUpperCase());
const safeHref = value => /^(?:https?:\/\/|\/(?!\/)|#|\?)/i.test(String(value || ''));

// Public JSON is an explicit projection. Historical deployment records and
// private/source-loader objects never leak through an object spread.
const sourceFields = [
  'id','sourceId','permanentId','kind','category','type','status','sourceStatus',
  'title','statement','statementTex','summary','nextStep','knownCases','dependencies',
  'excludedVariants','sourceUrl','currentSourceUrl','anchor','collaborationHref','relatedIds',
  'statementHash','contextHash','recordContentHash','mpmRevision','sourceAnchor','reviewStatus',
  'dependencySemantics','scope','hypotheses','entrySpecificScope','contextText',
  'relationNote','sourceClassification','sourceStatusDetail','sourceRevision','sourceProvenance',
  'sourceMarkdown','sourceTex','sourceProject','sourceEdition',
];
const readerEditionFields = ['edition','status','canonicalAdmission','manifestURL','manifestSHA256','readingURL','scopeURL','PDFURL','sourceURL'];

function publicValue(value) {
  if (value == null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (Array.isArray(value)) return value.map(publicValue);
  if (typeof value === 'object') return Object.fromEntries(Object.entries(value)
    .filter(([key,item]) => !['sourceRecord','__proto__','constructor','prototype'].includes(key) && item !== undefined && typeof item !== 'function')
    .map(([key,item]) => [key,publicValue(item)]));
  return null;
}

const projectFields = (object,keys) => Object.fromEntries(keys.filter(key => object?.[key] !== undefined).map(key => [key,publicValue(object[key])]));

export function taskBriefFilename(id) {
  return String(id).toLowerCase().replace(/[^a-z0-9._-]/g,char => '-' + char.codePointAt(0).toString(16) + '-') + '.json';
}

export function serializeSourceTask(item,pagePath) {
  const task = projectFields(item,sourceFields);
  task.permanentId = item.permanentId || null;
  for (const key of ['knownCases','dependencies','excludedVariants','relatedIds']) task[key] = publicValue(item[key] || []);
  task.sourceFiles = (item.sourceFiles || []).map(source => projectFields(source,['url','sha256','label','locator']));
  task.exactSource = {label:String(item.exactSource?.label || 'Published source passage'),text:String(item.exactSource?.text ?? item.statement ?? '')};
  task.feedback = projectFields(item.feedback || {},['project','entry','version','page']);
  // Planning and paper references are still exact source contexts, but they do
  // not become permanent theorem IDs in the existing feedback form.
  if (!task.permanentId) task.feedback.entry = null;
  task.briefHref = pagePath + 'briefs/' + taskBriefFilename(task.id);
  return task;
}

export async function loadCollaboratorEntry(root,origin) {
  const pointer = JSON.parse(await readFile(path.join(root,'public/agents/current.json'),'utf8'));
  if (!safeId(pointer.release)) throw Error('Invalid current mathematical-agent release');
  const directory = path.join(root,'public/agents/releases',pointer.release);
  const manifest = JSON.parse(await readFile(path.join(directory,'manifest.json'),'utf8'));
  const entry = manifest.agents?.['openmath-collaborator'];
  if (manifest.release !== pointer.release || !entry || !/^source\/[A-Za-z0-9_-]+\/$/.test(entry.source || '') || !/^[A-Za-z0-9_-]+\.zip$/.test(entry.file || '')) throw Error('The current release has no valid public OpenMath Collaborator entry');
  const relative = entry.source + 'SKILL.md';
  const [sourceBytes,packageBytes] = await Promise.all([readFile(path.join(directory,relative)),readFile(path.join(directory,entry.file))]);
  const sourceDigest = sha256(sourceBytes), packageDigest = sha256(packageBytes);
  if (sourceDigest !== entry.fileHashes?.['SKILL.md']) throw Error('OpenMath Collaborator source differs from its release manifest');
  if (packageDigest !== entry.sha256 || packageBytes.length !== entry.bytes) throw Error('OpenMath Collaborator package differs from its release manifest');
  const releaseUrl = origin.replace(/\/$/,'') + '/agents/releases/' + pointer.release + '/';
  return {id:'openmath-collaborator',release:pointer.release,sourceUrl:releaseUrl + relative,sourceSha256:sourceDigest,manifestUrl:releaseUrl + 'manifest.json',packageUrl:releaseUrl + entry.file,packageSha256:packageDigest};
}

function validateInventory(inventory,origin) {
  if (inventory?.schema !== 'openmath-project-collaboration/v1' || !safeId(inventory.project)) throw Error('Invalid project collaboration inventory');
  if (!inventory.title || !inventory.edition || !Array.isArray(inventory.categories) || !Array.isArray(inventory.tasks)) throw Error('Collaboration inventory needs its title, edition, categories and tasks');
  const categories = new Set(), ids = new Set(), anchors = new Set(), filenames = new Set();
  for (const category of inventory.categories) {
    if (!safeId(category.id) || !category.title || categories.has(category.id)) throw Error('Invalid or duplicate collaboration category: ' + category.id);
    categories.add(category.id);
  }
  for (const task of inventory.tasks) {
    if (!task.id || ids.has(task.id) || !safeId(task.anchor) || anchors.has(task.anchor) || filenames.has(taskBriefFilename(task.id))) throw Error('Invalid or duplicate collaboration task identity: ' + task.id);
    if (!categories.has(task.category) || !task.title || typeof task.statement !== 'string') throw Error('Incomplete collaboration source entry: ' + task.id);
    if (!/^https?:\/\//i.test(task.sourceUrl || '') || !safeHref(task.currentSourceUrl) || !safeHref(task.collaborationHref)) throw Error('Invalid collaboration source URL: ' + task.id);
    if (!Array.isArray(task.sourceFiles) || !task.sourceFiles.length) throw Error('Missing fixed source files: ' + task.id);
    for (const source of task.sourceFiles) if (!/^https?:\/\//i.test(source.url || '') || !/^[a-f0-9]{64}$/.test(source.sha256 || '') || !source.label) throw Error('Invalid fixed source binding: ' + task.id);
    if (task.feedback?.project && task.feedback.project !== inventory.project) throw Error('Feedback project differs from the source inventory: ' + task.id);
    if (task.feedback?.version && task.feedback.version !== (task.sourceEdition || inventory.edition)) throw Error('Feedback edition differs from the source inventory: ' + task.id);
    if (task.feedback?.page && task.feedback.page !== task.sourceUrl) throw Error('Feedback page differs from the exact source: ' + task.id);
    ids.add(task.id); anchors.add(task.anchor); filenames.add(taskBriefFilename(task.id));
  }
  if (inventory.sourceBindings?.edition && inventory.sourceBindings.edition !== inventory.edition) throw Error('Source binding edition differs from the collaboration inventory');
  for (const file of inventory.sourceBindings?.files || []) {
    if (!/^https?:\/\//i.test(file.url || '') || !/^[a-f0-9]{64}$/.test(file.sha256 || '') || !file.path) throw Error('Invalid collaboration source inventory binding');
    if (file.decodedSHA256 && !/^[a-f0-9]{64}$/.test(file.decodedSHA256)) throw Error('Invalid decoded source identity: ' + file.path);
  }
  if (Object.hasOwn(inventory.sourceBindings || {},'readerEdition')) {
    const reader = inventory.sourceBindings.readerEdition;
    if (!reader || !safeId(reader.edition) || reader.status !== 'source-reviewed-reader-edition' || reader.canonicalAdmission !== false || !/^[a-f0-9]{64}$/.test(reader.manifestSHA256 || '')) throw Error('Invalid source-reviewed reader edition identity');
    const fixed = new URL(origin.replace(/\/$/,'') + '/projects/' + inventory.project + '/monograph/editions/' + reader.edition + '/');
    const exact = {manifestURL:'manifest.json',readingURL:'',scopeURL:'scope/'};
    for (const key of ['manifestURL','readingURL','scopeURL','PDFURL','sourceURL']) {
      let target;
      try { target = new URL(reader[key]); } catch { throw Error('Invalid reader edition source URL: ' + key); }
      if (target.protocol !== 'https:' || target.username || target.password || target.origin !== fixed.origin || !target.pathname.startsWith(fixed.pathname) || target.search || target.hash) throw Error('Reader source must identify the same fixed edition: ' + key);
      const relative = target.pathname.slice(fixed.pathname.length);
      if (Object.hasOwn(exact,key) ? relative !== exact[key] : !(key === 'PDFURL' ? /^[A-Za-z0-9_.-]+\.pdf$/ : /^[A-Za-z0-9_.-]+\.zip$/).test(relative)) throw Error('Invalid fixed reader source path: ' + key);
    }
  }
  if (inventory.counts?.total !== undefined && inventory.counts.total !== inventory.tasks.length) throw Error('Collaboration task count does not match the source inventory');
}

/** Current collaboration infrastructure only. Fixed mathematics and released
 * agent packages are read and bound here, never rewritten or reclassified. */
export async function buildResearchCollaboration({root,output,base = '',origin,repository,inventory}) {
  validateInventory(inventory,origin);
  const agent = await loadCollaboratorEntry(root,origin);
  const route = '/projects/' + inventory.project + '/collaboration/';
  const pagePath = base + route, projectBase = base + '/projects/' + inventory.project;
  const title = 'Collaborate on ' + inventory.title;
  const description = 'Continue the shared ' + inventory.title + ' investigation with your own AI client and a finite budget. Restore exact sources, preserve partial work, and leave a checkpoint for the next research run.';
  const categories = inventory.categories.map(category => projectFields(category,['id','title','note']));
  const tasks = inventory.tasks.map(task => serializeSourceTask(task,pagePath));
  const taskIndex = new Map(tasks.map(task => [task.id,task]));
  const categoryIndex = new Map(categories.map(category => [category.id,category]));
  const categoryTasks = new Map(categories.map(category => [category.id,tasks.filter(task => task.category === category.id)]));
  const sourceStatuses = [...new Set(tasks.map(sourceStatusLabel))].sort((a,b) => a.localeCompare(b));
  const config = {
    schema:inventory.schema,project:inventory.project,title:inventory.title,description,edition:inventory.edition,
    ...projectFields(inventory,['presentationRevision']),
    commonScope:publicValue(inventory.commonScope || {}),categories,
    counts:publicValue(inventory.counts || {total:tasks.length}),
    categoryCounts:Object.fromEntries([...categoryTasks].map(([id,entries]) => [id,entries.length])),
    coverageNote:String(inventory.coverageNote || ''),
    sourceBindings:{edition:inventory.sourceBindings?.edition || inventory.edition,...projectFields(inventory.sourceBindings,['presentationRevision','baselineSnapshot']),...(inventory.sourceBindings?.presentationContent ? {presentationContent:projectFields(inventory.sourceBindings.presentationContent,['revision','encoding','sha256','bytes'])} : {}),...(inventory.sourceBindings?.readerEdition ? {readerEdition:projectFields(inventory.sourceBindings.readerEdition,readerEditionFields)} : {}),files:(inventory.sourceBindings?.files || []).map(file => projectFields(file,['path','url','sha256','bytes','role','decodedSHA256','decodedBytes']))},
    agent,
    links:{page:origin + route,feedback:origin + '/feedback/',join:origin + '/join.txt',guide:origin + '/ai-and-math/collaboration/',tools:origin + '/ai-and-math/',hub:origin + '/collaborate/'},
    tasks,
  };
  const directory = path.join(output,route.slice(1));
  await mkdir(path.join(directory,'briefs'),{recursive:true});
  const sharedInventory=inventory.project==='adelic-riemann-roch';
  const indent=sharedInventory?undefined:2;
  const inventoryJSON=JSON.stringify(config,null,indent)+'\n';
  await writeFile(path.join(directory,'tasks.json'),inventoryJSON);
  const inventoryIntegrity='sha256-'+createHash('sha256').update(inventoryJSON).digest('base64');
  const inventoryScript=sharedInventory
    ? `<script type="application/json" id="research-collaboration-data" data-src="tasks.json?v=${sha256(inventoryJSON).slice(0,16)}" data-integrity="${inventoryIntegrity}"></script>`
    : `<script type="application/json" id="research-collaboration-data">${jsonForHTML(config)}</script>`;
  // Each file contains one selected entry with its exact public source context.
  await Promise.all(tasks.map(task => writeFile(path.join(directory,'briefs',taskBriefFilename(task.id)),JSON.stringify(buildTaskBrief(task,config),null,indent) + '\n')));

  const sourceProse = sharedInventory ? value => renderAvbSourceProse(value,esc) : esc;
  const statements = sharedInventory ? await loadAvbTaskStatements(root,base,config) : new Map();
  const list = (heading,values) => values?.length ? `<section class="research-collab-source-section"><h4>${esc(heading)}</h4><ul>${values.map(value => `<li>${sourceProse(formatSourceValue(value))}</li>`).join('')}</ul></section>` : '';
  const sourceContext = (heading,value) => value == null || value === '' ? '' : `<section class="research-collab-source-section"><h4>${esc(heading)}</h4><p class="research-collab-source-context">${sourceProse(formatSourceValue(value))}</p></section>`;
  const renderHash = (hash,label = 'SHA-256') => `<details class="research-collab-hash"><summary>${esc(label)}</summary><code>${esc(hash)}</code></details>`;
  const reader = config.sourceBindings.readerEdition;
  const readerSection = reader ? `<section class="research-collab-source-section research-collab-reader-edition" aria-labelledby="reader-edition-title"><h2 id="reader-edition-title">Later source-reviewed reading edition</h2><p>Read ${esc(reader.edition)} for the restricted results and their exact hypotheses before continuing a historical task. The task statements and canonical admission remain those of source edition ${esc(config.edition)}.</p><p><a href="${esc(reader.readingURL)}">Read the monograph</a> · <a href="${esc(reader.scopeURL)}">Review scope</a> · <a href="${esc(reader.manifestURL)}">Exact edition manifest</a> · <a href="${esc(reader.PDFURL)}">PDF</a> · <a href="${esc(reader.sourceURL)}">LaTeX source</a></p>${renderHash(reader.manifestSHA256,'Reading edition manifest SHA-256')}</section>` : '';
  const renderSources = task => `<section class="research-collab-source-section"><h4>Fixed source files</h4><ul class="research-collab-source-files">${task.sourceFiles.map(source => `<li><a href="${esc(source.url)}">${esc(source.label)}</a>${source.locator ? `<span>${esc(source.locator)}</span>` : ''}${renderHash(source.sha256)}</li>`).join('')}</ul></section>`;
  const renderTask = task => {
    const preview = taskPreview(task);
    const rawSource = `<p class="research-collab-exact-statement">${esc(task.exactSource.text)}</p>`;
    const typesetPassage = sharedInventory && /\\(?:\(|\[)|\$/.test(task.exactSource.text);
    const reading = statements.get(task.id) || (typesetPassage
      ? task.exactSource.text.split(/\n{2,}/).map(paragraph => '<p>' + sourceProse(paragraph) + '</p>').join('') : '');
    const sourceStatement = reading
      ? `<div class="research-collab-statement-reading">${reading}</div><details class="research-collab-tex"><summary>Original source text</summary>${rawSource}</details>` : rawSource;
    const metadata = ['sourceClassification','sourceStatusDetail','sourceRevision','reviewStatus','statementHash','contextHash','recordContentHash'].filter(key => task[key] != null && task[key] !== '');
    return `<article class="research-collab-task" id="${esc(task.anchor)}" data-research-task="${esc(task.id)}" data-task-category="${esc(task.category)}" tabindex="-1" aria-labelledby="${esc(task.anchor)}-title">
      <div class="research-collab-task-meta"><span class="research-collab-task-id">${esc(task.id)}</span><span>${esc(task.type || categoryIndex.get(task.category).title)}</span><span class="research-collab-selected" data-research-selected-indicator hidden>Selected</span><span class="research-collab-task-status">Entry status: ${esc(task.status || sourceStatusLabel(task))}</span></div>
      <h3 id="${esc(task.anchor)}-title"><a href="${esc(task.collaborationHref)}">${esc(task.title)}</a></h3>
      <p class="research-collab-task-summary"><span>${esc(preview.label)}</span>${sourceProse(preview.text)}</p>
      <div class="research-collab-task-actions"><a class="research-collab-button research-collab-button-small" data-continuation-source="${esc(task.id)}"${sharedInventory?' data-research-enhanced hidden':''} href="#continue-research">Continue from this source</a><a class="research-collab-button research-collab-button-small research-collab-button-secondary" data-research-enhanced data-research-prepare="${esc(task.id)}" href="${esc(task.collaborationHref)}" hidden>Prepare a source brief</a><a href="${esc(task.currentSourceUrl)}">Read in context</a></div>
      <details class="research-collab-exact"><summary>Exact source, scope and references <span aria-hidden="true">+</span></summary><div class="research-collab-exact-body">
        <p class="research-collab-source-label">${esc(task.exactSource.label)} · Source status: ${esc(sourceStatusLabel(task))} · ${esc(task.sourceEdition || config.edition)}</p>
        ${sourceStatement}
        ${task.statementTex && task.statementTex !== task.exactSource.text ? `<details class="research-collab-tex"><summary>Original LaTeX statement</summary><pre><code>${esc(task.statementTex)}</code></pre></details>` : ''}
        ${task.sourceId && task.sourceId !== task.id ? `<p class="research-collab-source-register">Source reference: <code>${esc(task.sourceId)}</code></p>` : ''}
        <p class="research-collab-source-register">${task.permanentId ? `Permanent source ID: <code>${esc(task.permanentId)}</code>` : 'Source or programme reference; no permanent mathematical ID is assigned to this collaboration entry.'}</p>
        ${metadata.length ? `<section class="research-collab-source-section"><h4>Source metadata</h4><dl>${metadata.map(key => `<dt>${esc(displayKey(key))}</dt><dd>${esc(formatSourceValue(task[key]))}</dd>`).join('')}</dl></section>` : ''}
        ${list('Known cases in the source',task.knownCases)}${list('Declared prerequisites',task.dependencies)}
        ${sourceContext('Dependency semantics',task.dependencySemantics)}${sourceContext('Entry-specific scope',task.scope)}${sourceContext('Source-specific scope',task.entrySpecificScope)}${sourceContext('Hypotheses',task.hypotheses)}
        ${sourceContext('Surrounding source context',task.contextText)}${sourceContext('Suggested next step',task.nextStep)}${list('Excluded inferences and variants',task.excludedVariants)}${sourceContext('Relationship to other entries',task.relationNote)}${sourceContext('Source provenance',task.sourceProvenance)}
        ${['sourceMarkdown','sourceTex'].filter(key => task[key]).map(key => `<details class="research-collab-tex"><summary>${key === 'sourceMarkdown' ? 'Original source Markdown' : 'Original source LaTeX'}</summary><pre><code>${esc(task[key])}</code></pre></details>`).join('')}
        ${task.relatedIds.length ? `<section class="research-collab-source-section"><h4>Related source entries</h4><ul class="research-collab-related">${task.relatedIds.map(id => { const other = taskIndex.get(id); return other ? `<li><a href="${esc(other.collaborationHref)}">${esc(id)} · ${esc(other.title)}</a><span>${esc(categoryIndex.get(other.category).title)}</span></li>` : `<li><code>${esc(id)}</code></li>`; }).join('')}</ul></section>` : ''}
        ${renderSources(task)}
        <p class="research-collab-edition-links"><a href="${esc(task.sourceUrl)}">Exact ${esc(task.sourceEdition || config.edition)} source page</a><a href="${esc(task.briefHref)}" download>Task brief JSON</a><a href="${esc(contributionFeedbackUrl(task,config,'question'))}">Discuss this source</a></p>
      </div></details>
    </article>`;
  };
  const defaultNavigation = [{label:'Project overview',href:projectBase + '/'},{label:'Sources',href:projectBase + '/sources/'},{label:'Conjectures',href:projectBase + '/conjectures/'},{label:'Feedback',href:base + '/feedback/?project=' + encodeURIComponent(inventory.project)}];
  const navigation = (inventory.navigation || defaultNavigation).filter(link => safeHref(link.href));
  if (!navigation.some(link => link.href === pagePath)) navigation.push({label:'Collaboration',href:pagePath});
  const html = `<main id="main-content" class="wrap research-collaboration" data-research-collaboration data-collaboration-project="${esc(inventory.project)}" data-collaboration-edition="${esc(config.edition)}">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${esc(base)}/collaborate/">All collaboration</a><span aria-hidden="true">/</span><a href="${esc(projectBase)}/">${esc(inventory.title)}</a><span aria-hidden="true">/</span><span aria-current="page">Collaboration</span></nav>
    <nav class="research-collab-project-nav" aria-label="Project navigation">${navigation.map(link => `<a href="${esc(link.href)}"${link.href === pagePath ? ' aria-current="page"' : ''}>${esc(link.label || link.title)}</a>`).join('')}</nav>
    <header class="research-collab-hero">
      <div><p class="eyebrow">Open mathematical research</p><h1>${esc(title)}</h1><p class="research-collab-deck">One difficult problem. Many finite research runs. A shared memory of what comes next.</p><p class="research-collab-intro">${esc(description)}</p><nav class="research-collab-hero-links" aria-label="Collaboration page sections"><a class="research-collab-button" href="#continue-research">Contribute a research run</a><a href="#research-history">Read the shared history</a><a href="#source-entries">Browse the exact sources</a></nav></div>
      <aside class="research-collab-edition" aria-label="Published source scope"><p class="eyebrow">Source edition ${esc(config.edition)}</p><dl><div><dt>${tasks.length}</dt><dd>source entries</dd></div>${categories.map(category => `<div><dt>${categoryTasks.get(category.id).length}</dt><dd>${esc(category.title)}</dd></div>`).join('')}</dl><p>Each entry keeps its source status, exact edition and mathematical scope.</p><a href="${esc(projectBase)}/editions/${esc(config.edition)}/">Read the fixed edition</a></aside>
    </header>
${readerSection ? '\n    ' + readerSection + '\n' : ''}
    ${renderResearchContinuation(config,{base})}
    <details class="continuation-brief-tools"><summary>Source brief tools · prepare a focused source audit or question</summary>
    <section class="research-collab-workbench" id="contribution-workbench" data-research-workbench data-research-enhanced aria-labelledby="workbench-title" hidden>
      <div class="research-collab-section-heading"><div><p class="eyebrow">Prepare a focused contribution</p><h2 id="workbench-title">Your research brief</h2></div><p>Take the sources and a precise prompt into the tools you already use.</p></div>
      <div class="research-collab-workbench-grid"><div class="research-collab-fields">
        <label for="research-collab-task">Source entry</label><select id="research-collab-task" data-research-task-select><option value="">Choose a published source entry…</option>${categories.map(category => `<optgroup label="${esc(category.title)}">${categoryTasks.get(category.id).map(task => `<option value="${esc(task.id)}">${esc(task.id)} · ${esc(task.title)}</option>`).join('')}</optgroup>`).join('')}</select>
        <label for="research-collab-kind">Contribution</label><select id="research-collab-kind" data-research-kind disabled>${CONTRIBUTION_KINDS.map(kind => `<option value="${esc(kind.id)}">${esc(kind.label)}</option>`).join('')}</select>
        <label for="research-collab-focus">Bounded focus <span>optional</span></label><textarea id="research-collab-focus" data-research-focus rows="4" maxlength="1600" placeholder="One hypothesis to check, a special case, or an exact inference to examine." aria-describedby="research-collab-focus-help" disabled></textarea><p id="research-collab-focus-help" class="research-collab-help">Keep the target precise. Your focus and contribution type are included in the prompt and downloaded brief.</p><p class="research-collab-selection-note" data-research-selection-note>Select a source entry below. Your brief will include its exact edition, status and source context.</p><div class="research-collab-selected-links"><a data-research-selected-source hidden>Read the fixed source</a><a data-research-return hidden>Return to this entry</a></div>
      </div><div class="research-collab-prompt-panel"><h3 data-research-selected-title>Choose an entry to prepare your brief</h3><label for="research-collab-prompt">Research prompt</label><textarea id="research-collab-prompt" data-research-prompt readonly rows="12" spellcheck="false" placeholder="Your source-linked prompt will appear here."></textarea><div class="research-collab-prompt-actions"><button class="research-collab-button" type="button" data-research-copy disabled>Copy research prompt</button><button class="research-collab-button research-collab-button-secondary" type="button" data-research-download disabled>Download task brief</button></div><p class="research-collab-workbench-status" data-research-workbench-status role="status" aria-live="polite"></p></div></div>
      <div class="research-collab-workbench-foot"><p>The brief prepares work in your own research environment. Public discussion uses the project’s existing feedback board; mathematical acceptance follows its review process.</p><a data-research-feedback hidden>Open contextual feedback</a></div>
    </section>
    </details>
    <noscript><p class="research-collab-no-script">Every source entry, exact statement and downloadable task brief is available below. Enable JavaScript to filter the catalogue and customize a research prompt.</p></noscript>

    <section class="research-collab-catalogue" id="source-entries" aria-labelledby="source-entries-title">
      <div class="research-collab-section-heading"><div><p class="eyebrow">Published research targets and source references</p><h2 id="source-entries-title">Choose a source entry</h2></div><p>Read each entry in its own scope. Expand its source panel for the complete statement, hypotheses and exact references.</p></div>
      ${config.coverageNote ? `<p class="research-collab-coverage">${esc(config.coverageNote)}</p>` : ''}
      <nav class="research-collab-group-nav" aria-label="Source categories">${categories.map(category => `<a href="#group-${esc(category.id)}">${esc(category.title)}<span>${categoryTasks.get(category.id).length}</span></a>`).join('')}</nav>
      <div class="research-collab-filters" data-research-enhanced hidden><div><label for="research-collab-search">Search the source entries</label><input id="research-collab-search" data-research-search type="search" autocomplete="off" placeholder="Title, ID, hypothesis or next step…"></div><div><label for="research-collab-category">Entry category</label><select id="research-collab-category" data-research-category><option value="">All source entries</option>${categories.map(category => `<option value="${esc(category.id)}">${esc(category.title)}</option>`).join('')}</select></div><div><label for="research-collab-source-status">Source status</label><select id="research-collab-source-status" data-research-source-status><option value="">All source statuses</option>${sourceStatuses.map(status => `<option value="${esc(status)}">${esc(status)}</option>`).join('')}</select></div><button type="button" data-research-clear-filter>Clear filters</button><output data-research-result-count aria-live="polite">${tasks.length} source entries</output></div>
      <div class="research-collab-no-results" data-research-no-results hidden><h3>No entries match these filters</h3><p>Try a source ID, a shorter phrase, or another category or status.</p><button class="research-collab-button research-collab-button-secondary" type="button" data-research-clear-filter>Show all entries</button></div>
      ${categories.map(category => `<section class="research-collab-task-group" id="group-${esc(category.id)}" data-research-task-group="${esc(category.id)}" aria-labelledby="group-${esc(category.id)}-title"><header><div><h2 id="group-${esc(category.id)}-title">${esc(category.title)}</h2><span data-research-group-count>${categoryTasks.get(category.id).length} entries</span></div>${category.note ? `<p>${esc(category.note)}</p>` : ''}</header><div class="research-collab-task-grid">${categoryTasks.get(category.id).map(renderTask).join('')}</div></section>`).join('')}
    </section>

    <section class="research-collab-process" id="contribution-process" aria-labelledby="process-title"><div class="research-collab-section-heading"><div><p class="eyebrow">From a question to a reviewable contribution</p><h2 id="process-title">How to contribute</h2></div><p>Read, work, then bring the result into the project’s existing discussion and review process.</p></div><ol><li><span class="research-collab-step">01</span><h3>Read the exact context</h3><p>Follow the fixed edition, definitions and source files for your chosen entry. Check its hypotheses, source status and relationships to other entries. Keep the source’s distinction between a formal statement, a retained condition and a research route.</p></li><li><span class="research-collab-step">02</span><h3>Continue within your available budget</h3><p>Recover the current research checkpoint with the open Research Agent above. For a focused source audit, use the prepared brief and the <a href="${esc(agent.sourceUrl)}">published OpenMath Collaborator entry</a>. Read the <a href="${esc(base)}/join.txt">participation instructions</a> and <a href="${esc(base)}/ai-and-math/">agent guide and packages</a>. Follow the question as far as the run allows. Record arguments, checked evidence, failed routes and the next unresolved inference before stopping.</p></li><li><span class="research-collab-step">03</span><h3>Leave a usable checkpoint</h3><p>Record the checks and review actually performed, including human or AI provenance. Export the exact artifacts and checkpoint. Share with your consent through the research notebook or the <a href="${esc(base)}/feedback/?project=${esc(inventory.project)}">shared feedback board</a>. Accepted changes follow the project’s review and publication process.</p></li></ol><p class="research-collab-process-note">Discussion uses the existing GitHub Issues board. A prepared brief or valid contribution packet remains separate from review, mathematical acceptance and publication.</p></section>

    <details class="research-collab-common-scope"><summary>Common project scope and source bindings</summary><div><dl>${Object.entries(config.commonScope).map(([key,value]) => `<dt>${esc(displayKey(key))}</dt><dd>${sourceProse(formatSourceValue(value))}</dd>`).join('')}${config.presentationRevision ? `<dt>Editorial presentation revision</dt><dd>${esc(config.presentationRevision)}</dd>` : ''}${config.sourceBindings.baselineSnapshot ? `<dt>Baseline source snapshot</dt><dd>${esc(formatSourceValue(config.sourceBindings.baselineSnapshot))}</dd>` : ''}</dl><p><a href="${esc(pagePath)}tasks.json">Complete collaboration source inventory</a> · <a href="${esc(agent.manifestUrl)}">Agent release manifest</a> · <a href="${esc(base)}/ai-and-math/collaboration/">Full collaboration guide</a></p><ul class="research-collab-source-bindings">${config.sourceBindings.files.map(file => `<li><a href="${esc(file.url)}">${esc(file.path)}</a>${file.role ? `<span>${esc(file.role)}</span>` : ''}${renderHash(file.sha256,file.decodedSHA256 && file.decodedSHA256 !== file.sha256 ? 'Transport SHA-256' : 'SHA-256')}${file.decodedSHA256 && file.decodedSHA256 !== file.sha256 ? renderHash(file.decodedSHA256,'Decoded content SHA-256') : ''}</li>`).join('')}</ul></div></details>
    ${inventoryScript}
  </main>`;
  const searchIndex = [{
    id:inventory.project + '-collaboration',title,summary:description,keywords:[inventory.title,'collaboration','research contribution','OpenMath Collaborator'],link:pagePath,category:'Collaboration',body:tasks.map(task => task.title + ' ' + task.statement).join(' '),project:inventory.project,version:config.edition,
  },...tasks.map(task => ({
    id:inventory.project + '-collaboration-' + task.id,title:task.title + ' · Collaborate',summary:taskPreview(task).text,keywords:[inventory.title,'collaboration',task.id,task.sourceId,task.type].filter(Boolean),link:task.collaborationHref,category:categoryIndex.get(task.category).title,body:[task.statement,...task.knownCases,...task.dependencies].map(formatSourceValue).join(' '),project:inventory.project,version:config.edition,
  }))];
  return {html,title,description,routes:[route],indexableRoutes:[route],searchIndex,tasks,counts:config.counts,sourceBindings:config.sourceBindings,dataUrl:pagePath + 'tasks.json',agent,repository};
}
