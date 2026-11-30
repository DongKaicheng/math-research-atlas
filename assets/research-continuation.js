/** Shared public entry to the executable continuation runtime.
 * This page configures a local run. It never starts a model or posts research.
 * A shared notebook, when advertised, is a separate authenticated service.
 */
const esc = value => String(value ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const identifier = value => /^[a-z0-9][a-z0-9._-]*$/i.test(String(value || ''));
const hash = value => /^[a-f0-9]{64}$/.test(String(value || ''));
const MAX_BUNDLE_BYTES = 32 * 1024 * 1024;
const safeURL = (value,base) => { if (typeof value !== 'string' || !value.trim()) return null; try { const url = new URL(value,base); return url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname)) ? url.href : null; } catch { return null; } };
const cleanTitle = (value,limit = 400) => String(value || '').slice(0,limit);
const shellQuote = value => "'" + String(value).replaceAll("'","'\\''") + "'";

export function researchProgrammeURL(config) {
  if (!identifier(config.project)) throw Error('Invalid research project identifier.');
  return new URL('programme.json',config.links.page).href;
}

export function createRunConfig(config,settings = {}) {
  const maxCalls = Number(settings.maxCalls ?? 4), maxSeconds = Number(settings.maxSeconds ?? 900);
  const tokenBudget = settings.tokenBudget == null || settings.tokenBudget === '' ? null : Number(settings.tokenBudget);
  if (!Number.isSafeInteger(maxCalls) || maxCalls < 1 || maxCalls > 100) throw Error('Choose 1–100 adapter dispatches.');
  if (!Number.isSafeInteger(maxSeconds) || maxSeconds < 30 || maxSeconds > 14400) throw Error('Choose a time limit between 30 seconds and 4 hours.');
  if (tokenBudget !== null && (!Number.isSafeInteger(tokenBudget) || tokenBudget < 1 || tokenBudget > 10000000)) throw Error('Choose a positive whole-number token planning limit.');
  const focus = settings.focusSourceId || null;
  if (focus && !config.tasks.some(task => task.id === focus)) throw Error('The selected source is not part of this project edition.');
  const programmeId = settings.programmeId || config.project;
  if (!identifier(programmeId)) throw Error('Invalid research programme identifier.');
  const checkpointFile = settings.checkpointFile || null;
  if (checkpointFile && (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.json$/i.test(checkpointFile) || checkpointFile.length > 180)) throw Error('Rename the checkpoint file using letters, digits, dots, underscores or hyphens, with a .json extension.');
  return {
    schema_version:'openmath-research-run-config/v1',
    project_id:config.project,
    programme_id:programmeId,
    programme_url:researchProgrammeURL(config),
    focus_source_id:focus,
    budget:{max_calls:maxCalls,max_seconds:maxSeconds,token_budget:tokenBudget,budget_mode:'advisory'},
    checkpoint_file:checkpointFile ? './' + checkpointFile : null,
    adapter_file:null,
  };
}

export function buildLaunchCommands(runConfig) {
  if (runConfig.schema_version !== 'openmath-research-run-config/v1' || !identifier(runConfig.project_id)) throw Error('Invalid run configuration.');
  const workspace = './' + runConfig.project_id + '-research';
  return [
    '# Run inside the extracted research-agent package (Node.js 20+).',
    '# Put run-config.json and any imported checkpoint beside cli.mjs.',
    'node cli.mjs start --config ./run-config.json --workspace ' + shellQuote(workspace),
    '',
    '# Connect your existing AI client to these local research tools:',
    'node cli.mjs mcp --workspace ' + shellQuote(workspace),
    '',
    '# Or run a local command adapter that you have configured and reviewed:',
    'node cli.mjs run --workspace ' + shellQuote(workspace) + ' --adapter ./trusted-adapter.json',
  ].join('\n');
}

export function inspectCheckpointBundle(value,config,filename = 'research-checkpoint.json') {
  if (!value || value.schema_version !== 'openmath-research-bundle/v1') throw Error('Choose an OpenMath research bundle exported by the continuation agent.');
  const programme = value.programme;
  if (!programme || programme.project_id !== config.project) throw Error('This checkpoint belongs to a different project. Open that project’s collaboration page.');
  if (programme.edition !== config.edition) throw Error('This checkpoint uses another source edition. Resume it with its original programme or explicitly reconcile the changed source before continuing.');
  if (!identifier(programme.programme_id)) throw Error('The bundle has no valid programme identity.');
  if (!Array.isArray(value.checkpoints) || !Array.isArray(value.objects) || !hash(value.digest_sha256)) throw Error('The bundle is incomplete. Export it again with the research agent.');
  if (value.head_checkpoint_sha256 !== null && (!hash(value.head_checkpoint_sha256) || !value.checkpoints.some(item => item.sha256 === value.head_checkpoint_sha256))) throw Error('The bundle does not contain its referenced checkpoint.');
  if (!value.checkpoints.every(item => hash(item.sha256) && item.value && typeof item.value === 'object')) throw Error('The checkpoint index is malformed.');
  if (!value.objects.every(item => hash(item.sha256) && Number.isSafeInteger(item.byte_length) && item.byte_length >= 0 && typeof item.data_base64 === 'string')) throw Error('The artifact index is malformed.');
  // The browser only recognizes the envelope. The runtime verifies all byte
  // hashes and the programme support digest before accepting any imported work.
  createRunConfig(config,{checkpointFile:filename});
  return {filename,programmeId:programme.programme_id,head:value.head_checkpoint_sha256,checkpointCount:value.checkpoints.length,artifactCount:value.objects.length};
}

export function validateResearchState(state,programme) {
  if (!state || state.schema_version !== 'openmath-research-state/v1' || state.project_id !== programme.project_id || state.programme_id !== programme.programme_id) throw Error('The research state belongs to another programme.');
  if (state.edition !== programme.edition || state.source_support_sha256 !== programme.source_support_sha256) throw Error('The shared state is bound to a different source version. Read its original programme before resuming it.');
  if (!Array.isArray(state.checkpoints)) throw Error('The research state has no checkpoint index.');
  for (const item of state.checkpoints) {
    if (!hash(item.checkpoint_sha256 || item.sha256) || item.mathematical_authority !== 'exploration_only') throw Error('The shared checkpoint record is malformed or claims unsupported mathematical authority.');
    if (item.edition && item.edition !== programme.edition) throw Error('A checkpoint uses another source edition.');
    if (item.source_support_sha256 && item.source_support_sha256 !== programme.source_support_sha256) throw Error('A checkpoint uses different source support.');
  }
  return state;
}

export function renderResearchContinuation(config,{base = ''} = {}) {
  const title = config.title || 'Bedford–Taylor theory';
  const programmeURL = researchProgrammeURL(config);
  const agentPath = base + '/agents/research-agent/v0.1.0/';
  const sourceOptions = config.tasks.map(task => `<option value="${esc(task.id)}">${esc(task.id)} · ${esc(task.title)}</option>`).join('');
  const approaches = config.tasks.filter(task => task.category === 'route' || task.kind === 'route' || /route/i.test(task.category)).slice(0,3);
  return `<section class="research-continuation" data-research-continuation data-project="${esc(config.project)}" aria-label="Continue the shared research">
    <nav class="continuation-section-nav" aria-label="Research continuation sections"><a href="#research-state">Current research</a><a href="#continue-research">Contribute a run</a><a href="#research-approaches">Approaches &amp; objections</a><a href="#research-history">Research history</a><a href="#source-entries">Exact sources</a></nav>
    <section class="continuation-state" id="research-state" aria-labelledby="continuation-state-title"><div><p class="eyebrow">A research process that outlasts one session</p><h2 id="continuation-state-title">Pick up where the research leaves off.</h2><p data-continuation-objective>Continue the ${esc(title)} programme from its exact published sources, preserving useful arguments, failed approaches and unresolved objections for the next researcher.</p></div><aside class="continuation-state-card"><span class="continuation-state-label">Shared research state</span><strong data-continuation-state-title>Read the latest checkpoint</strong><p data-continuation-state-message>Open the research history below, or start from the source programme when no checkpoint is available.</p><p class="continuation-source-edition">Source edition <b>${esc(config.edition)}</b></p><a href="${esc(programmeURL)}" data-continuation-programme-link>Source-bound programme JSON</a></aside></section>

    <section class="continuation-workspace" id="continue-research" aria-labelledby="continuation-run-title"><header><div><p class="eyebrow">Your model. Your budget. Shared continuity.</p><h2 id="continuation-run-title">Contribute a research run</h2></div><p>Continue a line of reasoning, challenge an assumption, or investigate an obstacle. Leave the exact state another person needs to continue.</p></header>
      <div class="continuation-workspace-grid"><form class="continuation-settings" data-continuation-form>
        <label for="continuation-focus">Research focus <span>optional</span></label><select id="continuation-focus" data-continuation-focus><option value="">The whole research programme</option>${sourceOptions}</select><p class="continuation-help">A source entry is an entry point into the investigation. You can follow the argument across runs without claiming or splitting a task.</p>
        <fieldset class="continuation-budget"><legend>Set the limits for this run</legend><div><label for="continuation-calls">Adapter dispatches</label><input id="continuation-calls" data-continuation-calls type="number" min="1" max="100" value="4" required><label for="continuation-minutes">Time limit in minutes</label><input id="continuation-minutes" data-continuation-minutes type="number" min="1" max="240" value="15" required></div><label for="continuation-tokens">Token planning limit</label><select id="continuation-tokens" data-continuation-tokens><option value="4000">4,000 tokens</option><option value="8000" selected>8,000 tokens</option><option value="16000">16,000 tokens</option><option value="32000">32,000 tokens</option><option value="">Use the AI client’s own limit</option></select><p class="continuation-help">The command runner enforces its dispatch count and time limit. Tokens are advisory when your client cannot expose or enforce exact usage; your client’s own model limits still apply.</p></fieldset>
        <label for="continuation-checkpoint">Resume a checkpoint <span>optional</span></label><input id="continuation-checkpoint" data-continuation-checkpoint type="file" accept=".json,application/json"><p class="continuation-help">Choose a portable bundle from another run. This file stays on your device. The agent verifies its sources and artifact hashes on import.</p><div class="continuation-import-status" data-continuation-import-status role="status">No local checkpoint selected.</div><button class="continuation-text-button" type="button" data-continuation-clear-checkpoint hidden>Clear checkpoint selection</button>
        <p class="continuation-focus-summary" data-continuation-focus-summary>Starting from the whole programme. Existing work and objections guide the next step.</p><button class="continuation-primary" type="submit" data-continuation-download disabled>Download run settings</button>
      </form><div class="continuation-launch"><div class="continuation-agent-heading"><span class="continuation-agent-mark" aria-hidden="true">↳</span><div><p class="eyebrow">OpenMath Research Agent</p><h3>Carry the work into your own AI client</h3></div></div><p>The open runtime restores precise sources and prior work, records new artifacts, and exports a portable checkpoint when you stop.</p><div class="continuation-agent-links"><a class="continuation-secondary" href="${esc(agentPath)}openmath-research-agent.zip" data-continuation-package>Download agent</a><a href="${esc(agentPath)}README.md" data-continuation-guide>Setup &amp; adapter guide</a></div><ol class="continuation-start-steps"><li><strong>Restore.</strong> Download the agent and run settings. Keep a checkpoint bundle beside the settings if you selected one.</li><li><strong>Investigate.</strong> Connect your existing AI client through the local MCP server, or configure a trusted command adapter.</li><li><strong>Leave a handoff.</strong> Export the checkpoint with your argument, evidence and next obstruction, including useful partial or failed work.</li></ol><label for="continuation-command">Local launch commands</label><textarea id="continuation-command" data-continuation-command readonly rows="11" spellcheck="false">${esc(buildLaunchCommands(createRunConfig(config,{tokenBudget:8000})))}</textarea><button class="continuation-secondary" type="button" data-continuation-copy disabled>Copy launch commands</button><p class="continuation-help">The page prepares your local run. Model execution begins in your AI client or configured adapter. The package requires Node.js 20 or newer.</p><div class="continuation-run-status" data-continuation-status role="status" aria-live="polite"></div></div></div>
      <footer class="continuation-workspace-footer"><span>Recover → investigate → checkpoint → continue</span><p>Stopping a run preserves its work. A completed run is not a solved mathematical problem.</p></footer>
    </section>
    <noscript><p class="continuation-noscript">Download the agent and follow its setup guide to run it locally. JavaScript enables the run settings form and reads the current research history. Every exact source remains available below.</p></noscript>

    <div class="continuation-evidence-grid"><section id="research-approaches" class="continuation-approaches" aria-labelledby="continuation-approaches-title"><header><p class="eyebrow">Ways forward, and reasons to pause</p><h2 id="continuation-approaches-title">Approaches &amp; objections</h2></header><p>Read earlier attempts before choosing the next move. Preserve a route’s hypotheses and record why it failed, changed or remains open.</p><div data-continuation-frontier>${approaches.length ? `<ul class="continuation-frontier-list">${approaches.map(task => `<li><span>Published source route</span><a href="${esc(task.collaborationHref)}">${esc(task.title)}</a><p>${esc(cleanTitle(task.nextStep || task.summary || task.statement,230))}</p></li>`).join('')}</ul>` : '<p class="continuation-empty">The source catalogue below records the published starting points. New research checkpoints will add attempts and objections as they are shared.</p>'}</div><a href="#source-entries">Explore all source entry points</a></section>
      <section id="research-history" class="continuation-history" aria-labelledby="continuation-history-title"><header><p class="eyebrow">Keep useful work available to the next run</p><h2 id="continuation-history-title">Research history</h2></header><div data-continuation-history><p class="continuation-empty">The <a href="${esc(new URL('research-state.json',config.links.page).href)}">published research-state record</a> lists available checkpoints. A local export becomes shared only after the project’s contribution intake receives it.</p></div><p class="continuation-history-status" data-continuation-history-status role="status"></p><a href="${esc(base)}/feedback/?project=${esc(config.project)}" data-continuation-intake>Contribution and review entry</a><p class="continuation-help">Shared exploration and mathematical publication have separate records. An uploaded checkpoint, software check or AI assessment does not accept a proof.</p></section></div>
  </section>`;
}

export function initializeResearchContinuation(config) {
  if (typeof document === 'undefined') return;
  const root = document.querySelector('[data-research-continuation]');
  if (!root || root.dataset.project !== config.project || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const field = name => root.querySelector('[data-continuation-' + name + ']');
  const form = field('form'), focus = field('focus'), calls = field('calls'), minutes = field('minutes'), tokens = field('tokens');
  const checkpoint = field('checkpoint'), importStatus = field('import-status'), clearCheckpoint = field('clear-checkpoint');
  const command = field('command'), status = field('status'), download = field('download'), copy = field('copy');
  if (![form,focus,calls,minutes,tokens,checkpoint,importStatus,clearCheckpoint,command,status,download,copy].every(Boolean)) return;
  let imported = null, programmeId = config.project, activeDownload = null;
  let programmeReady = false, checkpointError = null;
  let checkpointReading = false, importGeneration = 0;
  const makeConfig = () => createRunConfig(config,{focusSourceId:focus.value,maxCalls:calls.value,maxSeconds:Number(minutes.value) * 60,tokenBudget:tokens.value,programmeId:imported?.programmeId || programmeId,checkpointFile:imported?.filename || null});
  function refresh() {
    try { command.value = buildLaunchCommands(makeConfig()); download.disabled = checkpointReading || !programmeReady || !!checkpointError; copy.disabled = false; status.textContent = ''; }
    catch (error) { download.disabled = true; status.textContent = error.message; }
    const task = config.tasks.find(item => item.id === focus.value);
    field('focus-summary').textContent = task ? 'Source focus: ' + task.id + ' · ' + task.title + '. Keep its edition and hypotheses when continuing.' : 'Starting from the whole programme. Existing work and objections guide the next step.';
  }
  function selectFromLocation() {
    const requested = new URLSearchParams(location.search).get('problem');
    const task = config.tasks.find(item => item.id === requested || '#' + item.anchor === location.hash);
    if (task) { focus.value = task.id; refresh(); }
  }
  form.addEventListener('input',refresh);
  form.addEventListener('change',refresh);
  form.addEventListener('submit',event => {
    event.preventDefault();
    if (!form.reportValidity() || checkpointReading || !programmeReady || checkpointError) return;
    try {
      const runConfig = makeConfig();
      if (activeDownload) URL.revokeObjectURL(activeDownload);
      activeDownload = URL.createObjectURL(new Blob([JSON.stringify(runConfig,null,2) + '\n'],{type:'application/json;charset=utf-8'}));
      const anchor = document.createElement('a'); anchor.href = activeDownload; anchor.download = 'run-config.json';
      document.body.append(anchor); anchor.click(); anchor.remove();
      status.textContent = 'Run settings downloaded. Place run-config.json beside cli.mjs' + (imported ? ' and ' + imported.filename : '') + ', then use the launch commands. No model has been started and nothing has been uploaded.';
    } catch (error) { status.textContent = error.message; }
  });
  copy.addEventListener('click',async () => {
    try { if (!navigator.clipboard?.writeText) throw Error(); await navigator.clipboard.writeText(command.value); status.textContent = 'Launch commands copied. Run the start command first, then choose either the MCP connection or your trusted command adapter.'; }
    catch { command.focus(); command.select(); status.textContent = 'The commands are selected. Copy them with your keyboard or selection menu.'; }
  });
  checkpoint.addEventListener('change',async () => {
    const generation = ++importGeneration;
    imported = null; checkpointError = null;
    const file = checkpoint.files?.[0];
    clearCheckpoint.hidden = !file;
    if (!file) { importStatus.textContent = 'No local checkpoint selected.'; refresh(); return; }
    checkpointReading = true; download.disabled = true;
    try {
      if (file.size > MAX_BUNDLE_BYTES) throw Error('This bundle is larger than the 32 MiB browser preview limit. Import it directly with the local research agent.');
      const parsed = JSON.parse(await file.text());
      if (generation !== importGeneration) return;
      imported = inspectCheckpointBundle(parsed,config,file.name);
      importStatus.textContent = 'Recognized ' + imported.checkpointCount + ' checkpoint(s) and ' + imported.artifactCount + ' artifact(s). The local agent will verify all hashes before resuming. Keep this file beside run-config.json.';
    } catch (error) { if (generation !== importGeneration) return; checkpointError = error instanceof SyntaxError ? 'This file is not valid JSON. Choose a bundle exported by the research agent.' : error.message; importStatus.textContent = checkpointError; }
    finally { if (generation === importGeneration) { checkpointReading = false; refresh(); } }
  });
  clearCheckpoint.addEventListener('click',() => { checkpoint.value = ''; importGeneration++; checkpointReading = false; imported = null; checkpointError = null; clearCheckpoint.hidden = true; importStatus.textContent = 'No local checkpoint selected.'; refresh(); });
  document.addEventListener('click',event => {
    const link = event.target.closest('[data-continuation-source]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const task = config.tasks.find(item => item.id === link.dataset.continuationSource);
    if (!task) return;
    event.preventDefault(); focus.value = task.id; refresh();
    const url = new URL(location.href); url.searchParams.set('problem',task.id); url.hash = 'continue-research';
    history.pushState({},'',url.pathname + url.search + url.hash);
    document.getElementById('continue-research').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    focus.focus({preventScroll:true});
  });
  window.addEventListener('popstate',selectFromLocation); window.addEventListener('hashchange',selectFromLocation);
  window.addEventListener('pagehide',() => { if (activeDownload) URL.revokeObjectURL(activeDownload); });
  selectFromLocation(); refresh();

  async function readJSON(url) {
    const response = await fetch(url,{credentials:'omit',headers:{Accept:'application/json'}});
    if (!response.ok) throw Error('The current research record could not be read.');
    const text = await response.text();
    if (text.length > 5 * 1024 * 1024) throw Error('The research record is too large for this summary.');
    return JSON.parse(text);
  }
  const programmePromise = readJSON(researchProgrammeURL(config)).then(programme => {
    if (programme.schema_version !== 'openmath-research-programme/v1' || programme.project_id !== config.project || programme.edition !== config.edition || !identifier(programme.programme_id)) throw Error('The published programme does not match this source edition.');
    programmeId = programme.programme_id; programmeReady = true;
    if (programme.objective) field('objective').textContent = cleanTitle(programme.objective,1800);
    if (programme.notebook_url) { const notebook = safeURL('/research-notebook?project=' + encodeURIComponent(config.project),programme.notebook_url); if (notebook) { field('intake').href = notebook; field('intake').textContent = 'Open the shared research notebook'; } }
    refresh();
    return programme;
  });
  const statePromise = readJSON(new URL('research-state.json',config.links.page).href).then(async state => {
    if (state.state_url) {
      const url = safeURL(state.state_url,config.links.page);
      if (!url) throw Error('The shared state endpoint is invalid.');
      return readJSON(url);
    }
    return state;
  });
  Promise.all([programmePromise,statePromise]).then(([programme,state]) => {
    renderHistory(validateResearchState(state,programme),programme);
  }).catch(error => {
    field('state-title').textContent = 'Research state unavailable';
    field('state-message').textContent = 'You can still restore the published sources and continue a local checkpoint. The shared record could not be verified on this page.';
    field('history-status').textContent = error.message;
    if (!programmeReady) { download.disabled = true; status.textContent = 'The source-bound programme could not be verified. Read the setup guide or retry before downloading run settings.'; }
  });
  function renderHistory(state,programme) {
    const checkpoints = Array.isArray(state.checkpoints) ? state.checkpoints : [];
    const count = Number.isSafeInteger(state.current_checkpoint_count) ? state.current_checkpoint_count : checkpoints.length;
    field('state-title').textContent = count ? 'Continue from shared work' : 'Waiting for a contributor';
    field('state-message').textContent = count ? count + ' published checkpoint' + (count === 1 ? ' is' : 's are') + ' available. Read the argument and its objections before continuing.' : 'No shared checkpoint has been published for this programme yet. Start from its exact sources and leave a reusable handoff.';
    const history = field('history'); history.replaceChildren();
    if (!count) { const p = document.createElement('p'); p.className = 'continuation-empty'; p.textContent = 'The research history begins with the first received checkpoint. Source catalogues and software tests are not research contributions.'; history.append(p); }
    else {
      const list = document.createElement('ol'); list.className = 'continuation-history-list';
      for (const item of [...checkpoints].sort((a,b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))).slice(0,8)) {
        const li = document.createElement('li'), heading = document.createElement('strong'), p = document.createElement('p');
        heading.textContent = cleanTitle(item.title || item.summary || 'Research checkpoint',160);
        const evidence = item.evidence || item;
        p.textContent = cleanTitle(item.next_obstruction || (evidence.unresolved_obligations || []).join(' ') || item.continuation || item.description || 'Exploratory work awaiting mathematical review.',360);
        li.append(heading,p);
        if (hash(item.sha256 || item.checkpoint_sha256)) { const code = document.createElement('code'); code.textContent = (item.sha256 || item.checkpoint_sha256).slice(0,16) + '…'; li.append(code); }
        const url = safeURL(item.bundle_url || item.url,config.links.page);
        if (url) { const a = document.createElement('a'); a.href = url; a.textContent = 'Read or download checkpoint'; li.append(a); }
        list.append(li);
      }
      history.append(list);
    }
    const notebookURL = safeURL(state.notebook_url || (programme.notebook_url ? new URL('/research-notebook?project=' + encodeURIComponent(config.project),programme.notebook_url).href : null),config.links.page);
    if (notebookURL && (state.notebook_url || programme.notebook_url)) { field('intake').href = notebookURL; field('intake').textContent = 'Open the shared research notebook'; }
    if (state.updated_at || state.last_updated) { const date = new Date(state.updated_at || state.last_updated); if (!Number.isNaN(date.valueOf())) field('history-status').textContent = 'Published research-state record: ' + date.toISOString().slice(0,10) + '.'; }
    if (state.stale_checkpoint_count) { const p = document.createElement('p'); p.className = 'continuation-help'; p.textContent = state.stale_checkpoint_count + ' earlier checkpoint(s) use different sources. Read them with their original programme in the notebook; reconcile sources before continuing.'; history.append(p); }
    const frontier = Array.isArray(state.frontier) ? state.frontier : [];
    if (frontier.length) {
      const list = document.createElement('ul'); list.className = 'continuation-frontier-list';
      for (const item of frontier.slice(0,5)) {
        const li = document.createElement('li'), label = document.createElement('span'), p = document.createElement('p');
        label.textContent = item.source_status ? 'Published source · ' + cleanTitle(item.source_status,120) : (['open','candidate','blocked','superseded','withdrawn'].includes(item.status) ? 'Exploration · ' + item.status : 'Exploratory record');
        p.textContent = cleanTitle(item.statement || item.title,600); li.append(label,p); list.append(li);
      }
      field('frontier').replaceChildren(list);
      const objections = Array.isArray(state.recent_objections) ? state.recent_objections : [];
      if (objections.length) { const title = document.createElement('h3'); title.textContent = 'Obligations from recent research'; field('frontier').append(title); const ul = document.createElement('ul'); for (const objection of objections.slice(0,5)) { const li = document.createElement('li'); li.textContent = cleanTitle(typeof objection === 'string' ? objection : (objection.obligation || objection.statement || objection.summary),600); ul.append(li); } field('frontier').append(ul); }
    }
  }
}
