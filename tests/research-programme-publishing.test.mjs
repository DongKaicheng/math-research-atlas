import test from 'node:test';
import assert from 'node:assert/strict';
import {copyFile,cp,mkdtemp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {RESEARCH_PROJECTS,jsonBytes,sha256,loadResearchProgrammeRelease} from '../lib/research-programmes.mjs';
import {buildResearchProgrammes} from '../scripts/build-research-programmes.mjs';

const root=path.resolve(import.meta.dirname,'..');

test('A new source context retains deployed services, unchanged project checkpoints and usable discovery URLs',async t=>{
  const fixture=await mkdtemp(path.join(tmpdir(),'research-publishing-'));
  t.after(()=>rm(fixture,{recursive:true,force:true}));
  const write=async(relative,bytes)=>{
    const target=path.join(fixture,relative);
    await mkdir(path.dirname(target),{recursive:true});
    await writeFile(target,bytes);
  };
  for(const relative of ['scripts/freeze-research-programmes.mjs','lib/research-programmes.mjs','packages/research-agent/src/protocol.mjs']){
    await mkdir(path.dirname(path.join(fixture,relative)),{recursive:true});
    await copyFile(path.join(root,relative),path.join(fixture,relative));
  }
  const previous={
    schema_version:'openmath-research-registry/v1',release:'2099-01-01-previous',agent_version:'0.1.1',
    notebook:{status:'available',origin:'https://research.example.org',workspace_url:'https://research.example.org/research-notebook',api_base:'https://research.example.org/api/research/v1'},
    projects:{},
  };
  await write('content/research-programmes.json',jsonBytes(previous));
  const originalRelease='public/collaboration/releases/'+previous.release+'/unchanged.txt';
  await write(originalRelease,'Earlier context remains immutable.\n');
  for(const project of RESEARCH_PROJECTS){
    const source=Buffer.from('% Test fixture only: '+project+'\n');
    const file={path:'sources/example.tex',bytes:source.length,sha256:sha256(source),url:'https://openmath-atlas.org/projects/'+project+'/editions/v1.0.0/sources/example.tex',role:'Test source'};
    const inventory={project,edition:'v1.0.0',presentationRevision:'fixture',commonScope:{},coverageNote:'Test fixture only.',sourceBindings:{files:[file]},tasks:[{id:'test-problem',statement:'Test-only open source problem.',status:'Open target',sourceFiles:[file],sourceUrl:file.url}]};
    await write('public/projects/'+project+'/editions/v1.0.0/'+file.path,source);
    await write('dist/projects/'+project+'/collaboration/tasks.json',jsonBytes(inventory));
  }
  const release='2099-01-02-context-regression';
  const command=path.join(fixture,'scripts/freeze-research-programmes.mjs');
  execFileSync(process.execPath,[command,release],{cwd:fixture,encoding:'utf8',timeout:10000});
  const {registry,programmes}=await loadResearchProgrammeRelease(fixture);
  assert.equal(registry.release,release);
  assert.equal(registry.agent_version,previous.agent_version,'Freezing source context must not downgrade the runtime');
  assert.deepEqual(registry.notebook,previous.notebook,'Deployment endpoints and availability are not source-release settings');
  assert.equal(await readFile(path.join(fixture,originalRelease),'utf8'),'Earlier context remains immutable.\n');
  assert.deepEqual(programmes.map(item=>item.programme.project_id),RESEARCH_PROJECTS);
  for(const {programme} of programmes)assert.equal(programme.notebook_url,previous.notebook.origin);
  const frozenRegistry=await readFile(path.join(fixture,'content/research-programmes.json'));
  assert.throws(()=>execFileSync(process.execPath,[command,release],{cwd:fixture,stdio:'pipe',timeout:10000}),/immutable/);
  assert.deepEqual(await readFile(path.join(fixture,'content/research-programmes.json')),frozenRegistry);

  // Existing global selections may reuse only programme.json, with context
  // and source files still bound to their original immutable release.
  const selectionOnly='2099-01-02-selection-only';
  for(const item of programmes)await write('public/collaboration/releases/'+selectionOnly+'/'+item.programme.project_id+'/programme.json',item.bytes);
  await write('content/research-programmes.json',jsonBytes({...registry,release:selectionOnly}));

  // A presentation update in AVB must not rebind the other projects' checkpoints.
  const avbTasks='dist/projects/adelic-riemann-roch/collaboration/tasks.json';
  const changed=JSON.parse(await readFile(path.join(fixture,avbTasks),'utf8'));
  changed.presentationRevision='fixture-avb-updated';
  const freshTex=Buffer.from('% An additional fixed-edition source.\n');
  const freshFile={path:'sources/extra.tex',bytes:freshTex.length,sha256:sha256(freshTex),url:'https://openmath-atlas.org/projects/adelic-riemann-roch/editions/v1.0.0/sources/extra.tex',role:'Additional test source'};
  await write('public/projects/adelic-riemann-roch/editions/v1.0.0/'+freshFile.path,freshTex);
  changed.sourceBindings.files.push(freshFile);
  await write(avbTasks,jsonBytes(changed));
  const secondRelease='2099-01-03-avb-context-regression';
  execFileSync(process.execPath,[command,secondRelease],{cwd:fixture,encoding:'utf8',timeout:10000});
  const next=await loadResearchProgrammeRelease(fixture);
  assert.equal(next.registry.release,secondRelease);
  assert.equal(next.registry.agent_version,previous.agent_version);
  assert.deepEqual(next.registry.notebook,previous.notebook);
  for(const before of programmes){
    const project=before.programme.project_id;
    const after=next.programmes.find(item=>item.programme.project_id===project);
    const oldDir=path.join(fixture,'public/collaboration/releases',release,project);
    const newDir=path.join(fixture,'public/collaboration/releases',secondRelease,project);
    assert.deepEqual(await readFile(path.join(oldDir,'programme.json')),before.bytes,'An old immutable programme is never rewritten');
    if(project==='adelic-riemann-roch'){
      assert.notEqual(after.entry.context_sha256,before.entry.context_sha256);
      assert.notEqual(after.entry.sha256,before.entry.sha256);
      assert.notEqual(after.programme.source_support_sha256,before.programme.source_support_sha256);
      assert.equal(after.programme.context_release,secondRelease);
      const oldTex=before.programme.source_refs.find(source=>source.media_type==='text/x-tex');
      const reusedTex=after.programme.source_refs.find(source=>source.sha256===oldTex.sha256);
      const freshRef=after.programme.source_refs.find(source=>source.sha256===freshFile.sha256);
      assert.deepEqual(reusedTex,oldTex);
      assert.ok(freshRef.url.includes('/'+secondRelease+'/'));
      assert.ok(after.programme.source_refs.find(source=>source.id==='source-context').url.includes('/'+secondRelease+'/'));
      assert.deepEqual(await readdir(path.join(newDir,'sources')),[freshFile.sha256+'.tex']);
    }else{
      assert.deepEqual(after.entry,before.entry,'Unchanged projects retain exact registry hashes');
      assert.deepEqual(after.bytes,before.bytes,'Unchanged programmes retain exact original bytes');
      assert.deepEqual(await readFile(path.join(newDir,'context.json')),await readFile(path.join(oldDir,'context.json')));
      assert.equal(after.programme.context_release,release);
      assert.equal(after.programme.source_support_sha256,before.programme.source_support_sha256);
      assert.deepEqual(after.programme.source_refs,before.programme.source_refs);
      assert.deepEqual((await readdir(newDir)).sort(),['context.json','programme.json'],'Reused programmes do not duplicate source files');
    }
  }
  const explanation=await readFile(path.join(fixture,'public/collaboration/releases',secondRelease,'README.md'),'utf8');
  assert.match(explanation,/different original `context_release` values/);
  assert.match(explanation,/bedford-taylor \| Exact immutable reuse/);
  assert.match(explanation,/adelic-riemann-roch \| New context/);

  // Reuse still verifies the original source bytes before writing a selection.
  const reused=next.programmes.find(item=>item.programme.project_id==='bedford-taylor');
  const boundSource=reused.programme.source_refs.find(source=>source.id!=='source-context');
  const boundFile=path.join(fixture,'public',new URL(boundSource.url).pathname.slice(1));
  const originalSource=await readFile(boundFile),altered=Buffer.from(originalSource);
  altered[0]^=1;
  await writeFile(boundFile,altered);
  const selectedRegistry=await readFile(path.join(fixture,'content/research-programmes.json'));
  const rejectedRelease='2099-01-04-corrupt-source';
  assert.throws(()=>execFileSync(process.execPath,[command,rejectedRelease],{cwd:fixture,stdio:'pipe',timeout:10000}),/Previous research source differs/);
  assert.deepEqual(await readFile(path.join(fixture,'content/research-programmes.json')),selectedRegistry);
  await assert.rejects(readdir(path.join(fixture,'public/collaboration/releases',rejectedRelease)),{code:'ENOENT'});
  await writeFile(boundFile,originalSource);

  // Fixed runtime files use a v-prefixed release directory, including under a preview base.
  for(const name of ['openmath-research-agent.zip','README.md','manifest.json'])await write('public/agents/research-agent/v'+previous.agent_version+'/'+name,'Test runtime fixture.\n');
  await cp(path.join(fixture,'public'),path.join(fixture,'dist'),{recursive:true});
  const directory=await buildResearchProgrammes({root:fixture,output:path.join(fixture,'dist'),base:'/preview'});
  assert.equal(directory.release,secondRelease,'The unchanged loader validates a mixed-context selection');
  assert.equal(directory.agent.version,previous.agent_version);
  assert.deepEqual(directory.notebook,previous.notebook);
  for(const key of ['package_url','readme_url','manifest_url']){
    const url=directory.agent[key];
    assert.ok(url.startsWith('/preview/agents/research-agent/v'+previous.agent_version+'/'),url);
    assert.equal(await readFile(path.join(fixture,'dist',url.slice('/preview/'.length)),'utf8'),'Test runtime fixture.\n');
  }
  for(const project of RESEARCH_PROJECTS){
    const state=JSON.parse(await readFile(path.join(fixture,'dist/projects',project,'collaboration/research-state.json')));
    assert.equal(state.transport,'available');
    assert.equal(state.publication_state,'exploration_only');
    assert.equal(state.checkpoint_count,null);
    assert.deepEqual(state.checkpoints,[]);
  }

  // A byte-bound transport mismatch is rejected and identifies the exact field.
  // Reuse complete immutable selections while publishing only the changed AVB context.
  changed.presentationRevision='fixture-avb-reader-update';
  await write(avbTasks,jsonBytes(changed));
  const scopedRelease='2099-01-05-avb-scoped-selection';
  execFileSync(process.execPath,[command,scopedRelease,'--reuse-frozen-selections'],{cwd:fixture});
  const scoped=await loadResearchProgrammeRelease(fixture);
  assert.deepEqual(scoped.registry.selection_releases,{'bedford-taylor':secondRelease,'strong-green':secondRelease});
  assert.deepEqual((await readdir(path.join(fixture,'public/collaboration/releases',scopedRelease))).sort(),['README.md','adelic-riemann-roch']);
  for(const item of scoped.programmes.filter(item=>item.programme.project_id!=='adelic-riemann-roch')){
    const earlier=next.programmes.find(old=>old.programme.project_id===item.programme.project_id);
    assert.equal(item.relative,earlier.relative);
    assert.deepEqual(item.bytes,earlier.bytes);
  }
  // A later selection must be able to follow these already-reused paths.
  const repeated='2099-01-06-repeat-selection';
  execFileSync(process.execPath,[command,repeated,'--reuse-frozen-selections'],{cwd:fixture});
  const again=await loadResearchProgrammeRelease(fixture);
  assert.deepEqual(again.programmes.map(item=>item.relative),scoped.programmes.map(item=>item.relative));
  assert.deepEqual(await readdir(path.join(fixture,'public/collaboration/releases',repeated)),['README.md']);
  await write('content/research-programmes.json',selectedRegistry);
  changed.presentationRevision='fixture-avb-updated';
  await write(avbTasks,jsonBytes(changed));
  const divergent=JSON.parse(await readFile(path.join(fixture,avbTasks),'utf8'));
  divergent.sourceBindings.files[0].sha256='f'.repeat(64);
  await write(avbTasks,jsonBytes(divergent));
  await assert.rejects(buildResearchProgrammes({root:fixture,output:path.join(fixture,'dist'),base:'/preview'}),error=>{
    assert.match(error.message,/Research context changed\. Review and freeze a new context release for adelic-riemann-roch/);
    assert.ok(error.message.includes('$.source_bindings.files[0].sha256: expected '));
    assert.ok(error.message.includes('actual "'+'f'.repeat(64)+'"'));
    assert.ok(error.message.length<4000,'Context diagnostics must stay bounded');
    return true;
  });
});
