import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRunConfig,buildLaunchCommands,inspectCheckpointBundle,
  validateResearchState,renderResearchContinuation,researchProgrammeURL,
} from '../assets/research-continuation.js';

const digest = 'a'.repeat(64), otherDigest = 'b'.repeat(64);
const fixture = project => ({
  project,title:'Fixture programme <with exact scope>',edition:'fixture-v1',
  links:{page:'https://openmath-atlas.org/projects/' + project + '/collaboration/'},
  tasks:[{id:'FIXTURE-QUESTION-1',title:'A question <with hypotheses>',anchor:'fixture-question-1',category:'formal',statement:'Fixture only.',collaborationHref:'?problem=FIXTURE-QUESTION-1#fixture-question-1'},{id:'FIXTURE-ROUTE-1',title:'An alternative route',anchor:'fixture-route-1',category:'route',statement:'An open sufficient route.',collaborationHref:'?problem=FIXTURE-ROUTE-1#fixture-route-1'}],
});
const programme = project => ({schema_version:'openmath-research-programme/v1',project_id:project,programme_id:project + '-main',edition:'fixture-v1',source_support_sha256:digest});
const bundle = project => ({schema_version:'openmath-research-bundle/v1',programme:programme(project),head_checkpoint_sha256:digest,checkpoints:[{sha256:digest,value:{mathematical_authority:'exploration_only'}}],objects:[{sha256:digest,byte_length:4,media_type:'text/plain',data_base64:'dGVzdA=='}],digest_sha256:digest});
const state = project => ({schema_version:'openmath-research-state/v1',...programme(project),schema_version:'openmath-research-state/v1',checkpoints:[{checkpoint_sha256:digest,edition:'fixture-v1',source_support_sha256:digest,mathematical_authority:'exploration_only'}]});

for (const project of ['bedford-taylor','strong-green','adelic-riemann-roch']) {
  test(project + ': continuation starts at the programme, preserving optional exact source focus',() => {
    const config = fixture(project);
    const run = createRunConfig(config,{programmeId:project + '-main',tokenBudget:8000});
    assert.equal(run.schema_version,'openmath-research-run-config/v1');
    assert.equal(run.project_id,project);
    assert.equal(run.programme_id,project + '-main');
    assert.equal(run.programme_url,researchProgrammeURL(config));
    assert.equal(run.focus_source_id,null);
    assert.equal(run.adapter_file,null);
    assert.equal(run.checkpoint_file,null);
    assert.deepEqual(run.budget,{max_calls:4,max_seconds:900,token_budget:8000,budget_mode:'advisory'});
    const focused = createRunConfig(config,{focusSourceId:'FIXTURE-QUESTION-1',checkpointFile:'prior-run.json'});
    assert.equal(focused.focus_source_id,'FIXTURE-QUESTION-1');
    assert.equal(focused.checkpoint_file,'./prior-run.json');
    assert.match(buildLaunchCommands(run),/node cli\.mjs start --config \.\/run-config\.json --workspace/);
    assert.match(buildLaunchCommands(run),/node cli\.mjs mcp --workspace/);
    assert.match(buildLaunchCommands(run),/--adapter \.\/trusted-adapter\.json/);
  });

  test(project + ': public page offers a real local runner, history and sources without fabricated activity',() => {
    const html = renderResearchContinuation(fixture(project));
    for (const id of ['research-state','continue-research','research-approaches','research-history']) assert.ok(html.includes('id="' + id + '"'));
    assert.match(html,/The whole research programme/);
    assert.match(html,/openmath-research-agent\.zip/);
    assert.match(html,/Token planning limit/);
    assert.match(html,/Tokens are advisory/);
    assert.match(html,/A completed run is not a solved mathematical problem/);
    assert.match(html,/data-continuation-download disabled/);
    assert.match(html,/data-continuation-history/);
    assert.ok(html.includes('&lt;with exact scope&gt;'));
    assert.ok(html.includes('&lt;with hypotheses&gt;'));
    assert.ok(!html.includes('<with hypotheses>'));
    assert.ok(!/\d+ active (?:agents|runs)/i.test(html));
    assert.ok(!/\d+%/.test(html));
    assert.ok(html.includes('?problem=FIXTURE-ROUTE-1#fixture-route-1'));
  });

  test(project + ': checkpoint recognition retains programme scope and explicitly defers byte verification',() => {
    const summary = inspectCheckpointBundle(bundle(project),fixture(project),'prior-run.json');
    assert.equal(summary.programmeId,project + '-main');
    assert.equal(summary.head,digest);
    assert.equal(summary.checkpointCount,1);
    assert.equal(summary.artifactCount,1);
    const wrongProject = bundle(project); wrongProject.programme.project_id = 'different-project';
    assert.throws(() => inspectCheckpointBundle(wrongProject,fixture(project)),/different project/);
    const wrongEdition = bundle(project); wrongEdition.programme.edition = 'fixture-v0';
    assert.throws(() => inspectCheckpointBundle(wrongEdition,fixture(project)),/another source edition/);
    const missingParent = bundle(project); missingParent.head_checkpoint_sha256 = otherDigest;
    assert.throws(() => inspectCheckpointBundle(missingParent,fixture(project)),/referenced checkpoint/);
    assert.throws(() => inspectCheckpointBundle(bundle(project),fixture(project),'../private.json'),/Rename the checkpoint/);
  });

  test(project + ': history cannot silently switch source support or claim proof acceptance',() => {
    assert.equal(validateResearchState(state(project),programme(project)).checkpoints.length,1);
    const stale = state(project); stale.source_support_sha256 = otherDigest;
    assert.throws(() => validateResearchState(stale,programme(project)),/different source version/);
    const wrongProgramme = state(project); wrongProgramme.programme_id = 'other-main';
    assert.throws(() => validateResearchState(wrongProgramme,programme(project)),/another programme/);
    const falseProof = state(project); falseProof.checkpoints[0].mathematical_authority = 'accepted';
    assert.throws(() => validateResearchState(falseProof,programme(project)),/unsupported mathematical authority/);
    const mixedScope = state(project); mixedScope.checkpoints[0].source_support_sha256 = otherDigest;
    assert.throws(() => validateResearchState(mixedScope,programme(project)),/different source support/);
  });
}

test('run settings reject invalid ceilings and unknown cross-project focus',() => {
  const config = fixture('bedford-taylor');
  for (const maxCalls of [0,-1,1.2,101,Infinity,'1; curl example.invalid']) assert.throws(() => createRunConfig(config,{maxCalls}),/dispatches/);
  for (const maxSeconds of [0,29,14401,1.1]) assert.throws(() => createRunConfig(config,{maxSeconds}),/time limit/);
  for (const tokenBudget of [0,-1,1.3,10000001]) assert.throws(() => createRunConfig(config,{tokenBudget}),/token planning/);
  assert.throws(() => createRunConfig(config,{focusSourceId:'OTHER-PROJECT-QUESTION'}),/not part of this project/);
  assert.throws(() => createRunConfig(config,{programmeId:'../../other'}),/programme identifier/);
  assert.equal(createRunConfig(config,{tokenBudget:''}).budget.token_budget,null);
});
