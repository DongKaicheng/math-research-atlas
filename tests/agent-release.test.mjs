import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {execFileSync,spawnSync} from 'node:child_process';

const repo=path.resolve(import.meta.dirname,'..');
const read=async p=>readFile(path.join(repo,'dist',p),'utf8');
const pointer=JSON.parse(await readFile(path.join(repo,'public/agents/current.json'),'utf8'));
const release=`agents/releases/${pointer.release}/`;
const manifest=JSON.parse(await readFile(path.join(repo,'public',release,'manifest.json'),'utf8'));
const legacyIds=['math-project-maintainer','math-research-publisher','math-writing-editor'];
const openIds=['continue-research','openmath-collaborator'];
const ids=[...legacyIds,...openIds];
const legacyRelease='2026-11-19-project-administration';
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');

test('Public skill archives are fixed, hashed and source-complete',async()=>{
  assert.equal(manifest.schema,'math-agent-release/v2');
  assert.equal(manifest.release,pointer.release);
  assert.deepEqual(Object.keys(manifest.agents).sort(),ids.slice().sort());
  const registry=await readFile(path.join(repo,'public',release,manifest.registry));
  assert.equal(manifest.registry,'registry.json');
  assert.equal(sha256(registry),manifest.registrySha256);
  assert.deepEqual(JSON.parse(registry).agents.map(a=>a.id).sort(),ids.slice().sort());
  for(const id of ids){
    const entry=manifest.agents[id];
    assert.equal(entry.file,id+'.zip');
    const local=await readFile(path.join(repo,'public',release,entry.file));
    const built=await readFile(path.join(repo,'dist',release,entry.file));
    assert.deepEqual(local,built,id);
    assert.equal(local.length,entry.bytes,id);
    assert.equal(sha256(local),entry.sha256,id);
  }
});

test('The three earlier archives retain their bytes and original license scope',async()=>{
  const original=JSON.parse(await readFile(path.join(repo,'public','agents','releases',legacyRelease,'manifest.json'),'utf8'));
  assert.equal(original.schema,'math-agent-release/v1');
  for(const id of legacyIds){
    const entry=manifest.agents[id];
    assert.equal(entry.originRelease,legacyRelease);
    assert.equal(entry.sha256,original.agents[id].sha256);
    assert.deepEqual(await readFile(path.join(repo,'public',release,entry.file)),await readFile(path.join(repo,'public','agents','releases',legacyRelease,entry.file)));
    for(const field of ['license','fileHashes','source'])assert.equal(Object.hasOwn(entry,field),false,id+' '+field);
  }
});

test('Open skill sources include complete licenses and agree with every declared hash',async()=>{
  for(const id of openIds){
    const entry=manifest.agents[id];
    assert.equal(entry.license,'MIT');
    assert.equal(entry.source,`source/${id}/`);
    assert.equal(Object.keys(entry.fileHashes).length,entry.files);
    for(const required of ['SKILL.md','LICENSE','NOTICE'])assert.ok(Object.hasOwn(entry.fileHashes,required),id+' '+required);
    for(const [relative,hash] of Object.entries(entry.fileHashes)){
      assert.ok(!relative.startsWith('/')&&!relative.includes('\\')&&!relative.split('/').some(p=>!p||p==='.'||p==='..'));
      const local=await readFile(path.join(repo,'public',release,entry.source,relative));
      const built=await readFile(path.join(repo,'dist',release,entry.source,relative));
      assert.equal(sha256(local),hash,id+'/'+relative);
      assert.deepEqual(built,local,id+'/'+relative);
    }
    assert.match(await read(release+entry.source+'LICENSE'),/MIT License/);
    assert.ok((await read(release+entry.source+'NOTICE')).trim());
  }
});

test('Archive verifier accepts both frozen schemas and checks archive/source parity',()=>{
  for(const selected of [legacyRelease,pointer.release]){
    const output=execFileSync('python3',['scripts/package-agents.py','--verify','--release',selected],{cwd:repo,encoding:'utf8'});
    assert.match(output,/Verified math-project-maintainer/);
    if(selected===pointer.release)assert.match(output,/Verified openmath-collaborator/);
  }
});

test('Released local helpers pass their trusted fixture and schema interoperability suites',()=>{
  // Run only these reviewed, repository-owned suites, never a contributed file.
  execFileSync('python3',['-c','import jsonschema'],{cwd:repo,stdio:'pipe'});
  for(const id of openIds){
    const suite=path.join(repo,'public',release,manifest.agents[id].source,'scripts','tests');
    const result=spawnSync('python3',['-m','unittest','discover','-s',suite,'-p','test_*.py','-v'],{
      cwd:repo,encoding:'utf8',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'},timeout:60000,
    });
    const output=(result.stdout||'')+(result.stderr||'');
    assert.ifError(result.error);
    assert.equal(result.status,0,`${id}: ${output}`);
    assert.match(output,/Ran [1-9][0-9]* tests?/);
    assert.doesNotMatch(output,/\bskipped\b/i,`${id}: ${output}`);
  }
});

test('Homepage exposes five skills and an executable research agent without replacing its three primary links',async()=>{
  const home=await read('index.html');
  assert.match(home,/id="home-agents-title">Five research skills and one executable agent/);
  assert.ok(home.includes("/math-research-atlas/ai-and-math/#openmath-research-agent"));
  assert.match(home,/href="\/math-research-atlas\/ai-and-math\/"/);
  assert.equal((home.match(/class="simple-quick-links"/g)||[]).length,1);
  assert.match(home,/About this site/);
  assert.match(home,/Feedback &amp; discussion/);
  assert.match(home,/Why this site\?/);
});

test('Agent page links exact downloadable archives, proof maps and shared feedback',async()=>{
  const page=await read('ai-and-math/index.html');
  assert.match(page,/Logical relationships, not just a list/);
  assert.match(page,/Every jointly required premise/);
  assert.match(page,/Separate sufficient proof routes/);
  assert.match(page,/Missing inferences/);
  assert.match(page,/<code>SKILL\.md<\/code>/);
  for(const id of ids){
    assert.match(page,new RegExp(`id="${id}"`));
    assert.ok(page.includes(`/math-research-atlas/${release}${id}.zip`));
    assert.ok(page.includes(manifest.agents[id].sha256));
  }
  assert.match(page,/href="\/math-research-atlas\/projects\/bedford-taylor\/map\/#total-logic"/);
  assert.match(page,/href="\/math-research-atlas\/projects\/strong-green\/results\/proof-diagrams\/"/);
  assert.match(page,/href="\/math-research-atlas\/feedback\/"/);
  assert.doesNotMatch(page,/Research and foundations|id="research-sites"/);
  assert.doesNotMatch(page,/appgprj_|spectacularsheep\.chatgpt\.site/i);
  assert.match(await read('sitemap.xml'),/math-research-atlas\/ai-and-math\//);
  assert.match(await read('updates/index.html'),/Mathematical agents: open collaboration release/);
});

test('Open collaboration has precise public entry points and keeps one feedback route',async()=>{
  const agents=await read('ai-and-math/index.html');
  assert.match(agents,/id="open-collaboration"/);
  assert.match(agents,/Online task leases and automatic mathematical acceptance are not deployed/);
  for(const route of ['/ai-and-math/collaboration/','/join.txt','/collaboration/manifest.json'])assert.ok(agents.includes(`href="/math-research-atlas${route}"`),route);
  for(const id of openIds){
    const source=manifest.agents[id].source;
    for(const file of ['SKILL.md','LICENSE','NOTICE'])assert.ok(agents.includes(`/math-research-atlas/${release}${source}${file}`));
  }
  const page=await read('ai-and-math/collaboration/index.html');
  assert.match(page,/Open mathematical collaboration/);
  assert.match(page,/rel="canonical"/);
  assert.ok(page.includes('/math-research-atlas/feedback/'));
  assert.match(page,/id="choose-a-project"/);
  assert.match(await read('sitemap.xml'),/math-research-atlas\/ai-and-math\/collaboration\//);
  assert.match(await read('search-index.json'),/Open mathematical collaboration/);
  assert.ok((await read('join.txt')).trim());
  for(const filename of ['manifest.json','project-profiles.json','sources.json'])JSON.parse(await read('collaboration/'+filename));
});


test('Executable Research Agent has its own catalogue card and search entry, separate from skill archives',async()=>{
  const registry=JSON.parse(await readFile(path.join(repo,'content/research-programmes.json'),'utf8'));
  const runtime='agents/research-agent/v'+registry.agent_version+'/';
  const released=JSON.parse(await readFile(path.join(repo,'public',runtime,'manifest.json'),'utf8'));
  const page=await read('ai-and-math/index.html');
  assert.equal((page.match(/id="openmath-research-agent"/g)||[]).length,1);
  const card=page.match(/<article class="agent-card" id="openmath-research-agent">[\s\S]*?<\/article>/)?.[0];
  assert.ok(card);
  assert.ok(card.includes('OpenMath Research Agent v'+registry.agent_version));
  for(const file of [released.archive,'README.md','manifest.json','LICENSE','NOTICE'])assert.ok(card.includes('/math-research-atlas/'+runtime+file));
  assert.ok(card.includes(released.archive_sha256));
  assert.ok(card.includes('NODE.JS 20+'));
  const search=JSON.parse(await read('search-index.json'));
  assert.ok(search.some(row=>row.title==='OpenMath Research Agent'&&row.link==='/math-research-atlas/ai-and-math/#openmath-research-agent'));
});
