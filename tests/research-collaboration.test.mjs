import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {
  CONTRIBUTION_KINDS,buildContributionPrompt,buildTaskBrief,contributionFeedbackUrl,
  matchingTaskIds,sourceStatusLabel,taskPreview,
} from '../assets/research-collaboration.js';
import {renderAvbSourceProse} from '../lib/avb-collaboration-reading.mjs';
import {escapeHTML,jsonForHTML,serializeSourceTask,taskBriefFilename} from '../scripts/build-research-collaboration.mjs';

const root = path.resolve(import.meta.dirname,'..');
const dist = path.join(root,'dist');
const projects = ['strong-green','adelic-riemann-roch'];
const json = async file => JSON.parse(await readFile(file,'utf8'));
const readPage = route => readFile(path.join(dist,route.replace(/^\//,''),'index.html'),'utf8');
const routeFor = project => '/projects/' + project + '/collaboration/';
const escapeRE = value => String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const decode = value => String(value).replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);/gi,entity => {
  if (/^&#x/i.test(entity)) return String.fromCodePoint(parseInt(entity.slice(3,-1),16));
  if (/^&#/.test(entity)) return String.fromCodePoint(Number(entity.slice(2,-1)));
  return {'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"}[entity.toLowerCase()];
});
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(match => [match[1],decode(match[2])]));
const links = html => [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(match => ({html:match[0],...attributes(match[0].slice(0,match[0].indexOf('>') + 1))}));
const loaded = new Map();
function projectData(project) {
  if (!loaded.has(project)) loaded.set(project,Promise.all([
    json(path.join(dist,routeFor(project).slice(1),'tasks.json')),
    readPage(routeFor(project)),
  ]).then(([config,html]) => ({config,html})));
  return loaded.get(project);
}

function rangeAt(html,start,tag) {
  const tokens = new RegExp('<\\/?' + escapeRE(tag) + '\\b[^>]*>','g');
  tokens.lastIndex = start;
  let depth = 0, token;
  while ((token = tokens.exec(html))) {
    if (token[0].startsWith('</')) depth--;
    else if (!token[0].endsWith('/>')) depth++;
    if (depth === 0) return html.slice(start,tokens.lastIndex);
  }
  assert.fail('Unclosed collaboration container: ' + tag);
}
function element(html,attribute,value) {
  const pattern = new RegExp('<([a-z][\\w:-]*)\\b(?=[^>]*\\s' + escapeRE(attribute) + '="' + escapeRE(escapeHTML(value)) + '")[^>]*>','g');
  const matches = [...html.matchAll(pattern)];
  assert.equal(matches.length,1,'Exactly one ' + attribute + '="' + value + '"');
  return rangeAt(html,matches[0].index,matches[0][1]);
}
function deployment(config) {
  const route = routeFor(config.project);
  assert.ok(config.links.page.endsWith(route));
  return {base:new URL(config.links.page).pathname.slice(0,-route.length),origin:config.links.page.slice(0,-route.length)};
}
function assertFeedback(href,task,config,category) {
  const url = new URL(href);
  assert.equal(url.origin + url.pathname,config.links.feedback);
  assert.equal(url.searchParams.get('project'),config.project);
  assert.equal(url.searchParams.get('version'),task.sourceEdition||config.edition);
  assert.equal(url.searchParams.get('page'),task.sourceUrl);
  assert.equal(url.searchParams.get('entry'),task.permanentId);
  assert.equal(url.searchParams.get('category'),category);
}
function assertNoSourceRecord(value) {
  if (!value || typeof value !== 'object') return;
  assert.ok(!Object.hasOwn(value,'sourceRecord'),'Raw loader records must not enter public collaboration JSON');
  for (const child of Object.values(value)) assertNoSourceRecord(child);
}

for (const project of projects) {
  test(project + ': generic page keeps all source passages readable without JavaScript and compact previews distinct',async () => {
    const {config,html} = await projectData(project);
    const projectCard = await json(path.join(root,'content/projects',project + '.json'));
    assert.equal(config.schema,'openmath-project-collaboration/v1');
    assert.equal(config.project,project);
    assert.equal(config.title,projectCard.project.title);
    assert.equal(config.edition,projectCard.edition);
    assert.ok(html.includes('<h1>Collaborate on ' + escapeHTML(config.title) + '</h1>'));
    const source=element(html,'id','research-collaboration-data');
    if(project==='adelic-riemann-roch'){
      const bytes=await readFile(path.join(dist,'projects',project,'collaboration/tasks.json'));
      assert.ok(source.includes('data-integrity="sha256-'+createHash('sha256').update(bytes).digest('base64')+'"'));
      assert.ok(source.includes('data-src="tasks.json?v='+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'"'));
      assert.deepEqual(JSON.parse(bytes),config);
      assert.equal([...html.matchAll(/<a\b[^>]*data-continuation-source="[^"]+"[^>]*>/g)].filter(m=>m[0].includes('data-research-enhanced hidden')).length,config.tasks.length);
    }else{
      const embedded=source.match(/^[^>]*>([\s\S]*)<\/script>$/)?.[1];
      assert.deepEqual(JSON.parse(embedded),config);
    }
    const cards = [...html.matchAll(/\bdata-research-task="([^"]+)"/g)].map(match => decode(match[1]));
    assert.deepEqual(cards.sort(),config.tasks.map(task => task.id).sort());
    assert.equal(new Set(config.tasks.map(task => task.anchor)).size,config.tasks.length);
    assertNoSourceRecord(config);
    for (const task of config.tasks) {
      assert.match(task.anchor,/^[A-Za-z0-9][A-Za-z0-9._-]*$/);
      assert.match(taskBriefFilename(task.id),/^[a-z0-9._-]+\.json$/);
      const link = new URL(task.collaborationHref,config.links.page);
      assert.equal(link.origin + link.pathname,config.links.page);
      assert.equal(link.searchParams.get('problem'),task.id);
      assert.equal(decodeURIComponent(link.hash),'#' + task.anchor);
      const card = element(html,'data-research-task',task.id);
      const statement = card.match(/<p class="research-collab-exact-statement">([\s\S]*?)<\/p>/);
      assert.ok(statement,task.id + ': a complete source passage is disclosed');
      assert.equal(decode(statement[1]),task.exactSource.text,task.id + ': exact text survives literal HTML serialization');
      const sourceDisclosure = card.match(/<details class="research-collab-exact">([\s\S]*)<\/details>/);
      assert.ok(sourceDisclosure?.[1].includes(statement[0]),task.id + ': long source text stays inside its disclosure');
      const preview = taskPreview(task);
      assert.ok(preview.text.length <= 281,task.id + ': compact preview');
      const previewHTML = project === 'adelic-riemann-roch' ? renderAvbSourceProse(preview.text,escapeHTML) : escapeHTML(preview.text);
      assert.ok(card.includes('<span>' + escapeHTML(preview.label) + '</span>' + previewHTML));
      assert.ok(card.includes('Source status: ' + escapeHTML(sourceStatusLabel(task))));
      const destinations = links(card).map(link => link.href);
      for (const href of [task.sourceUrl,task.currentSourceUrl,task.briefHref]) assert.ok(destinations.includes(href),task.id + ': static source destination');
      const feedback = destinations.filter(href => href.startsWith(config.links.feedback + '?'));
      assert.equal(feedback.length,1);
      assertFeedback(feedback[0],task,config,'question');
    }
    assert.ok(html.includes('/assets/research-collaboration.css'));
    assert.ok(html.includes('/assets/research-collaboration.js'));
  });

  test(project + ': prompts and downloaded briefs retain the selected project, edition, provenance and bounded focus',async () => {
    const {config} = await projectData(project);
    const {base} = deployment(config);
    assert.equal(config.sourceBindings.edition,config.edition);
    if (config.sourceBindings.presentationRevision) assert.equal(config.presentationRevision,config.sourceBindings.presentationRevision);
    assert.ok(config.sourceBindings.files.length);
    assert.equal(config.agent.id,'openmath-collaborator');
    assert.match(config.agent.sourceSha256,/^[a-f0-9]{64}$/);
    let permanent = 0, planning = 0;
    for (const task of config.tasks) {
      if (task.permanentId) permanent++; else planning++;
      const filename = new URL(task.briefHref,config.links.page).pathname.slice(base.length).replace(/^\//,'');
      const brief = await json(path.join(dist,filename));
      assert.equal(brief.schema,'openmath-project-task-brief/v1');
      assert.equal(brief.project,project);
      assert.equal(brief.title,config.title);
      assert.equal(brief.edition,config.edition);
      if (config.presentationRevision) {
        assert.equal(brief.presentationRevision,config.presentationRevision);
        assert.ok(brief.researchPrompt.includes('Editorial presentation revision: ' + config.presentationRevision));
      }
      assert.equal(brief.preparationOnly,true);
      assert.deepEqual(brief.task,task);
      assert.deepEqual(brief.commonScope,config.commonScope);
      assert.deepEqual(brief.sourceBindings,config.sourceBindings);
      assert.deepEqual(brief.participation.agent,config.agent);
      assert.ok(brief.researchPrompt.startsWith('Work on one bounded mathematical contribution to ' + config.title + '.'));
      for (const value of [task.id,task.sourceUrl,task.exactSource.text,task.status,task.sourceStatus,config.edition,config.agent.sourceUrl,config.agent.sourceSha256].filter(Boolean)) assert.ok(brief.researchPrompt.includes(value),task.id + ': complete prompt source context');
      if (task.statementTex) assert.ok(brief.researchPrompt.includes(task.statementTex));
      if (task.recordContentHash) assert.ok(brief.researchPrompt.includes(task.recordContentHash));
      for (const source of task.sourceFiles) { assert.ok(brief.researchPrompt.includes(source.url)); assert.ok(brief.researchPrompt.includes(source.sha256)); }
      assert.ok(!brief.researchPrompt.includes('published Bedford–Taylor project'));
      assertFeedback(brief.participation.feedbackUrl,task,config,'proof');
    }
    assert.ok(permanent && planning,'Both permanent records and source/planning references exercise the shared interface');
    const task = config.tasks.find(task => !task.permanentId);
    const focus = 'Check one hypothesis in this exact source; retain every other assumption.';
    for (const kind of CONTRIBUTION_KINDS) {
      const brief = buildTaskBrief(task,config,kind.id,focus);
      assert.equal(brief.contribution.kind,kind.id);
      assert.equal(brief.contribution.boundedFocus,focus);
      assert.equal(brief.contribution.acceptanceTest,kind.test);
      assert.deepEqual(brief.task,task);
      assert.ok(brief.researchPrompt.includes(focus));
      assert.equal(brief.researchPrompt,buildContributionPrompt(task,config,kind.id,focus));
      assertFeedback(brief.participation.feedbackUrl,task,config,kind.feedback);
      // Even an incidental planning reference in feedback metadata cannot be
      // turned into a theorem identity by the generic preparation helper.
      assert.equal(new URL(contributionFeedbackUrl({...task,feedback:{...task.feedback,entry:task.id}},config,kind.id)).searchParams.has('entry'),false);
    }
  });

  test(project + ': category, source-status and text search can recover a particular published target',async () => {
    const {config} = await projectData(project);
    const task = config.tasks.find(task => task.permanentId);
    const query = task.id.toLowerCase();
    assert.ok(matchingTaskIds(config.tasks,{query}).includes(task.id));
    assert.ok(matchingTaskIds(config.tasks,{query,category:task.category,status:sourceStatusLabel(task)}).includes(task.id));
    assert.deepEqual(matchingTaskIds(config.tasks,{query:'NO_SOURCE_CAN_HAVE_THIS_MARKER_82A1'}),[]);
    for (const category of config.categories) {
      const matches = matchingTaskIds(config.tasks,{category:category.id});
      assert.equal(matches.length,config.categoryCounts[category.id]);
      assert.ok(matches.length,category.id + ': real entries exercise the filter');
      assert.ok(matches.every(id => config.tasks.find(task => task.id === id).category === category.id));
    }
  });
}

test('AVB task disclosures typeset source-bound equations before the literal source',async () => {
  const {html,config} = await projectData('adelic-riemann-roch');
  for (const [id,tex] of [['AVB-000070',String.raw`\sum_{j+k=i}`],['P6',String.raw`\Omega_\Delta=\frac{a_Mv_1}{a_Lv_0v_2}`]]) {
    const card = element(html,'data-research-task',id);
    const start = card.indexOf('<div class="research-collab-statement-reading">');
    assert.ok(start >= 0,id);
    const reading = rangeAt(card,start,'div');
    assert.ok(reading.includes('<math') && reading.includes('class="katex-html"'),id);
    const equations = [...reading.matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)].map(match => decode(match[1]));
    assert.ok(equations.some(equation => equation.includes(tex)),id);
    const raw = card.indexOf('<summary>Original source text</summary>',start + reading.length);
    assert.ok(raw > start,id);
    assert.ok(card.slice(raw).includes(escapeHTML(config.tasks.find(task => task.id === id).exactSource.text)),id);
  }
});

test('The shared collaboration hub and global navigation reach the Foundations and Research workspaces',async () => {
  const [{config},hub,home] = await Promise.all([projectData('strong-green'),readPage('/collaborate/'),readPage('/')]);
  const {base,origin} = deployment(config);
  const hubPath = base + '/collaborate/';
  const hubLinks = links(hub).map(link => link.href);
  for (const project of [...projects,'bedford-taylor','foundations']) assert.ok(hubLinks.includes(base + routeFor(project)),project + ': hub reaches current collaboration page');
  for (const html of [hub,home,...(await Promise.all(projects.map(project => projectData(project)))).map(page => page.html)]) {
    const header = html.match(/<header\b[^>]*class="site-header"[^>]*>/);
    assert.ok(header,'Global atlas header');
    const navigation = rangeAt(html,header.index,'header');
    const collaboration = links(navigation).filter(link => /Collaborate/.test(link.html));
    assert.equal(collaboration.length,1);
    assert.equal(collaboration[0].href,hubPath);
  }
  const sitemap = await readFile(path.join(dist,'sitemap.xml'),'utf8');
  assert.ok(sitemap.includes('<loc>' + origin + '/collaborate/</loc>'));
  const search = await json(path.join(dist,'search-index.json'));
  for (const project of projects) {
    assert.ok(sitemap.includes('<loc>' + origin + routeFor(project) + '</loc>'));
    assert.ok(search.some(entry => entry.link === base + routeFor(project)));
    assert.ok(links((await projectData(project)).html).some(link => link.href === hubPath));
  }
});

test('Explicit public serialization excludes loader records and safely embeds mathematical source characters',() => {
  const task = serializeSourceTask({id:'DEMO-1',sourceId:'source:one',permanentId:null,title:'A < B & C',statement:'</script> \\forall x, x < y',sourceRecord:{private:'hidden'},sourceProvenance:{citation:'public',sourceRecord:{private:'hidden'}},sourceFiles:[],feedback:{entry:'DEMO-1'}},'/projects/demo/collaboration/');
  assertNoSourceRecord(task);
  assert.equal(task.feedback.entry,null);
  const embedded = jsonForHTML(task);
  assert.ok(!embedded.includes('<'));
  assert.ok(!embedded.includes('&'));
  assert.deepEqual(JSON.parse(embedded),task);
  assert.equal(taskPreview({statement:'x '.repeat(1000)}).text.length <= 281,true);
  assert.match(taskBriefFilename('../source:unsafe'),/^[a-z0-9._-]+\.json$/);
});
