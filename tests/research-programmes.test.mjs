import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {loadResearchProgrammeRelease,sha256,contextProjection,jsonBytes} from '../lib/research-programmes.mjs';
import {validateProgramme,sourceSupportSha256} from '../packages/research-agent/src/protocol.mjs';

const root=path.resolve(import.meta.dirname,'..');
const {registry,programmes}=await loadResearchProgrammeRelease(root);
test('All three programmes pin exact immutable source bytes and original entry identities',async()=>{
  assert.equal(programmes.length,3);
  for(const {entry,programme} of programmes){
    validateProgramme(programme);assert.equal(programme.source_support_sha256,sourceSupportSha256(programme));
    const taskBytes=await readFile(path.join(root,'dist/projects',programme.project_id,'collaboration/tasks.json'));
    const inventory=JSON.parse(taskBytes);
    assert.equal(sha256(jsonBytes(contextProjection(inventory))),entry.context_sha256);
    assert.deepEqual(programme.frontier.map(f=>f.id),inventory.tasks.map(t=>t.id));
    assert.ok(programme.omissions[0].effect_on_claims.includes('unresolved'));
    assert.ok(programme.source_refs.length>1);
    for(const source of programme.source_refs){
      const bytes=await readFile(path.join(root,'public',new URL(source.url).pathname.slice(1)));
      assert.equal(sha256(bytes),source.sha256);assert.equal(bytes.length,source.byte_length);
    }
    for(const source of programme.source_mapping){
      const original=new URL(source.original_url);
      const expected='/projects/'+programme.project_id+'/'+source.original_path;
      const direct=original.pathname===expected && !original.search && !original.hash;
      const exact=direct?original.pathname.slice(1):path.join('projects',programme.project_id,'editions',programme.edition,source.original_path);
      const bytes=await readFile(path.join(root,'public',exact));
      assert.equal(sha256(bytes),source.sha256,'Original exact TeX remains unchanged');
    }
    const current=JSON.parse(await readFile(path.join(root,'dist/projects',programme.project_id,'collaboration/programme.json')));
    assert.deepEqual(current,programme);
  }
});
test('Discovery never fabricates research progress or mathematical acceptance',async()=>{
  const directory=JSON.parse(await readFile(path.join(root,'dist/collaboration/research-programmes.json')));
  assert.equal(directory.release,registry.release);assert.deepEqual(directory.programmes.map(row=>row.project_id).sort(),
    ['adelic-riemann-roch','bedford-taylor','foundations','strong-green']);
  const row=directory.programmes.find(row=>row.project_id==='foundations');
  const programme=JSON.parse(await readFile(path.join(root,'dist/projects/foundations/collaboration/programme.json'),'utf8'));
  assert.equal(row.source_support_sha256,sourceSupportSha256(programme));
  assert.equal(row.edition,JSON.parse(await readFile(path.join(root,'content/foundations/current.json'))).edition);
  for(const {programme} of programmes){
    const state=JSON.parse(await readFile(path.join(root,'dist/projects',programme.project_id,'collaboration/research-state.json')));
    assert.equal(state.checkpoint_count,null);assert.equal(state.publication_state,'exploration_only');
    assert.equal(state.source_support_sha256,programme.source_support_sha256);
    assert.match(state.state_url,/\/api\/research\/v1\/state\?project_id=/);
    assert.deepEqual(state.checkpoints,[]);
  }
});
test('Open runtime archive matches all reviewed public source bytes',async()=>{
  const output=execFileSync('python3',['scripts/package-research-agent.py','--verify'],{cwd:root,encoding:'utf8'});
  const current=JSON.parse(await readFile(path.join(root,'packages/research-agent/package.json'),'utf8'));
  assert.equal(registry.agent_version,current.version);
  assert.ok(output.startsWith('Verified Research Agent '+current.version+': '),output);
});
