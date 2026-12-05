import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {feedbackIssueDraft} from '../lib/feedback.mjs';
import {validateProgramme} from '../packages/research-agent/src/protocol.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'dist');
const project='/projects/foundations/';
const directory=project+'collaboration/';
const base=(process.env.SITE_BASE_PATH ?? '/math-research-atlas').replace(/\/$/,'');
const text=name=>readFile(path.join(output,name),'utf8');
const json=async name=>JSON.parse(await text(name));
const projectedStatuses=new Set(['open','partial','conditional','comparison','pending']);

test('Foundations collaboration preserves every actionable Tag, its source status, chapter anchor and Issue context',async()=>{
  const [inventory,table,register,programme,page]=await Promise.all([
    json(directory+'tasks.json'),json('search-index.json'),json(project+'reader/tags.json'),
    json(directory+'programme.json'),text(directory+'index.html'),
  ]);
  const expected=new Map(table.filter(row=>row.project==='foundations' && /^NAG-\d{6}$/.test(row.id) && projectedStatuses.has(row.status)).map(row=>[row.id,row]));
  const pointer=JSON.parse(await readFile(path.join(root,'content/foundations/current.json')));
  assert.equal(inventory.edition,pointer.edition);
  assert.equal(inventory.tasks.length,expected.size);
  assert.deepEqual(inventory.counts,Object.fromEntries([...['open','partial','conditional','comparison','pending'].map(status=>[status,[...expected.values()].filter(row=>row.status===status).length]),['total',expected.size]]));
  validateProgramme(programme);
  const frontier=new Map(programme.frontier.map(item=>[item.id,item]));
  const anchors=new Set([...page.matchAll(/<li id="(NAG-\d{6})" data-foundations-task>/g)].map(match=>match[1]));
  assert.deepEqual(anchors,new Set(expected.keys()));
  assert.equal(frontier.size,expected.size);
  const offline={};
  const guides=new Map();
  for(const task of inventory.tasks){
    const row=expected.get(task.id);
    assert.equal(task.status,row.status,task.id);
    assert.equal(task.coverage,row.coverage,task.id);
    assert.equal(frontier.get(task.id).source_status,row.status,task.id);
    assert.equal(task.currentSourceUrl,base+'/r/'+task.id+'/',task.id);
    assert.equal(base+task.chapterHref,register.tags[task.id],task.id);
    const [member,fragment]=task.offlineLocator.split('#');
    assert.equal(member,'chapters/'+task.chapter+'.html',task.id);
    assert.equal(fragment,'book-'+task.chapter+'--'+task.chapterHref.split('#')[1],task.id);
    (offline[member]??=[]).push(fragment);
    assert.equal(task.feedback.page,'https://openmath-atlas.org'+task.chapterHref,task.id);
    const brief=await json(task.briefHref.slice(base.length));
    assert.equal(brief.schema,'openmath-foundations-tag-brief/v1');
    assert.equal(brief.edition,inventory.edition);
    assert.equal(brief.task.id,task.id);
    assert.equal(brief.task.status,task.status);
    assert.deepEqual(brief.task.sourceFiles,task.sourceFiles);
    assert.equal(brief.task.passageUrl,task.feedback.page);
    if(!guides.has(brief.guide.url)){
      const bytes=await text(new URL(brief.guide.url).pathname);
      const guide=JSON.parse(bytes);
      assert.deepEqual(guide.participation.agent,inventory.agent);
      assert.deepEqual(guide.sourceBindings,inventory.sourceBindings);
      assert.deepEqual(guide.commonScope,inventory.commonScope);
      assert.equal(guide.programme.sha256,createHash('sha256').update(await text(directory+'programme.json')).digest('hex'));
      guides.set(brief.guide.url,createHash('sha256').update(bytes).digest('hex'));
    }
    assert.equal(brief.guide.sha256,guides.get(brief.guide.url));
    const draft=feedbackIssueDraft('DongKaicheng/math-research-atlas',task.status==='pending'?'correction':'proof',new URL(brief.participation.feedbackUrl).searchParams);
    assert.deepEqual(draft.omitted,[],task.id);
    const query=new URL(draft.url).searchParams;
    assert.equal(query.get('project'),'foundations');
    assert.equal(query.get('version'),inventory.edition);
    assert.equal(query.get('target'),task.id+' — '+task.feedback.page);
    assert.ok((await text('/r/'+task.id+'/index.html')).includes('href="'+base+directory+'#'+task.id+'"'),task.id+' has a contextual collaboration action');
  }
  assert.equal(guides.size,1);
  // The archived book has its own file and fragment namespace. A matching
  // live chapter link alone would miss a dead link in every affected brief.
  const zip=path.join(root,'content/foundations/releases',pointer.edition,pointer.revision===4?'Foundations-Version-4-HTML.zip':'Foundations-Active-English-Reader-HTML.zip');
  const verify=String.raw`import json,re,sys,zipfile
with zipfile.ZipFile(sys.argv[1]) as archive:
    for member, fragments in json.load(sys.stdin).items():
        ids = set(re.findall(rb'\sid="([^"]+)"', archive.read(member)))
        missing = [fragment for fragment in fragments if fragment.encode() not in ids]
        if missing:
            raise ValueError(f'{member} lacks {missing}')
`;
  const verified=spawnSync(process.platform==='win32'?'python':'python3',['-c',verify,zip],{input:JSON.stringify(offline),encoding:'utf8'});
  assert.equal(verified.status,0,verified.stderr||verified.error?.message);
});

test('Collaboration is reachable in the current Foundations navigation and links to the reading companion',async()=>{
  const navigation=html=>html.match(/<nav class="foundation-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1].replaceAll(' aria-current="page"','');
  const home=await text(project+'index.html');
  const page=await text(directory+'index.html');
  const nav=navigation(home);
  assert.ok(nav.includes('href="'+base+directory+'">Collaboration</a>'));
  assert.ok(home.includes('href="'+base+directory+'#open"'));
  assert.equal(navigation(page),nav);
  assert.ok(page.includes('href="'+base+directory+'" aria-current="page">Collaboration</a>'));
  assert.ok(page.includes('href="'+base+project+'reading-companion/"'));
  for(const route of [project+'contents/',project+'chapters/1/','/r/NAG-900028/']){
    assert.equal(navigation(await text(route+'index.html')),nav,route);
  }
});
