import test from 'node:test';
import assert from 'node:assert/strict';
import {createTestDatabase} from './sqlite-d1.mjs';
import {createResearchNotebook,loadPublishedResearchProgramme,NOTEBOOK_LIMITS} from '../lib/research-notebook.ts';
import {canonicalJSON,digest,sha256,sourceSupportSha256,validateBundle} from '../lib/research-agent-protocol/protocol.mjs';
import './runtime-integration-suite.mjs';

function fixture({project='bedford-taylor',branch='branch-a',parent=null,usage=[],extra='one'}={}){
  const text='Software validation fixture only. Source assumptions must be retained.';
  const source={id:'fixture-source',url:`https://openmath-atlas.org/fixtures/${project}/source.txt`,sha256:sha256(text),byte_length:Buffer.byteLength(text),media_type:'text/plain'};
  const programme={schema_version:'openmath-research-programme/v1',project_id:project,programme_id:`${project}-research`,edition:'test-v1',title:'Test programme',objective:'Test byte-preserving research continuation.',source_refs:[source],frontier:[{id:'fixture-frontier',statement:'Retain exact hypotheses.',status:'open',source_ids:[source.id]}]};
  programme.source_support_sha256=sourceSupportSha256(programme);
  const artifactText=`Recorded artifact ${extra}: explicitly retain the unproved obligation.`;
  const artifact={title:'Software test artifact',sha256:sha256(artifactText),byte_length:Buffer.byteLength(artifactText),media_type:'text/plain'};
  const parentHead=parent?.checkpoints.find(cp=>cp.sha256===parent.head_checkpoint_sha256)?.value;
  const step={schema_version:'openmath-research-step/v1',run_id:`run-${extra}`,recorded_at:'2026-11-30T01:00:00.000Z',mathematical_authority:'exploration_only',idempotency_key:`step-${extra}`,summary:`Useful bounded step ${extra}`,artifact,source_ids:[source.id],used_artifact_sha256:parentHead?[parentHead.step_refs.at(-1).artifact_sha256]:[],assumptions:['The exact source assumptions still apply.'],unresolved_obligations:['The target remains open.'],next_actions:['Inspect the unresolved premise.'],status:'candidate'};
  const stepText=canonicalJSON(step),ref={step_sha256:sha256(stepText),artifact_sha256:artifact.sha256};
  const cp={schema_version:'openmath-research-checkpoint/v1',project_id:project,programme_id:programme.programme_id,edition:programme.edition,source_support_sha256:programme.source_support_sha256,run_id:`run-${extra}`,branch_id:branch,created_at:'2026-11-30T01:00:00.000Z',parent_checkpoint_sha256:parent?.head_checkpoint_sha256??null,step_refs:[...(parentHead?.step_refs??[]),ref],checkpoint_quality:'complete',checkpoint_method:'regular',checkpoint_model_calls:0,last_completed_step:step.summary,interrupted_step:null,stop_reason:'budget_limit',mathematical_authority:'exploration_only',budget:{max_calls:1,max_seconds:60,token_budget:null,budget_mode:'advisory'},usage,context_omissions:[],focus_source_id:null};
  const objects=new Map((parent?.objects??[]).map(o=>[o.sha256,o]));
  for(const [bytes,media_type] of [[text,'text/plain'],[artifactText,'text/plain'],[stepText,'application/json']])objects.set(sha256(bytes),{sha256:sha256(bytes),byte_length:Buffer.byteLength(bytes),media_type,data_base64:Buffer.from(bytes).toString('base64')});
  const payload={schema_version:'openmath-research-bundle/v1',programme,checkpoints:[{sha256:digest(cp),value:cp},...(parent?.checkpoints??[])],head_checkpoint_sha256:digest(cp),objects:[...objects.values()].sort((a,b)=>a.sha256.localeCompare(b.sha256))};
  const bundle={...payload,digest_sha256:digest(payload)};validateBundle(bundle);return bundle;
}
function setup(){
  const db=createTestDatabase(),objects=new Map();let now=new Date('2026-11-30T01:00:00.000Z');
  const bucket={async put(key,value){objects.set(key,Buffer.from(value));},async get(key){const bytes=objects.get(key);return bytes?{async arrayBuffer(){return Uint8Array.from(bytes).buffer;}}:null;}};
  const notebook=createResearchNotebook({db,bucket,loadProgramme:async p=>fixture({project:p}).programme,now:()=>now});
  return {db,bucket,objects,notebook,advance(ms){now=new Date(now.valueOf()+ms);}};
}
const alice={userId:'private-authenticated-alice'},bob={userId:'private-authenticated-bob'};
const submission=(bundle,key='request-1',rest={})=>({bundle,idempotency_key:key,public_consent:true,...rest});
const isStatus=status=>error=>error.status===status;

test('hosted programme fetch uses Worker-compatible manual redirects and rejects redirect or missing aliases',async()=>{
  for(const status of [302,404]){let calls=0;const fetcher=async(url,options)=>{calls++;assert.equal(url,'https://openmath-atlas.org/projects/bedford-taylor/collaboration/programme.json');assert.equal(options.redirect,'manual','The edge runtime rejects redirect:error; following redirects would cross the trusted source boundary');return new Response('Source unavailable',{status,headers:status===302?{Location:'https://untrusted.invalid/source.json'}:{}});};await assert.rejects(loadPublishedResearchProgramme('bedford-taylor',fetcher),isStatus(503));assert.equal(calls,1,'No redirect target may be fetched');}
  const expected=fixture().programme;assert.deepEqual(await loadPublishedResearchProgramme('bedford-taylor',async()=>Response.json(expected)),expected);
});

test('Foundations checkpoints use their own source, token and history',async()=>{
  const project='foundations';
  const bundle=fixture({project});
  const published=await loadPublishedResearchProgramme(project,async url=>{
    assert.equal(url,'https://openmath-atlas.org/projects/foundations/collaboration/programme.json');
    return Response.json(bundle.programme);
  });
  assert.equal(published.programme_id,'foundations-research');
  const x=setup();
  try {
    const token=await x.notebook.createToken(alice,{project_id:project});
    const principal=await x.notebook.authenticateToken(token.token,project);
    await assert.rejects(x.notebook.authenticateToken(token.token,'strong-green'),isStatus(401));
    await assert.rejects(x.notebook.append(principal,submission(bundle,'no-consent',{public_consent:false})),isStatus(400));
    const receipt=await x.notebook.append(principal,submission(bundle));
    assert.equal(receipt.project_id,project);
    assert.equal(receipt.mathematical_authority,'exploration_only');
    assert.equal((await x.notebook.state(project)).checkpoint_count,1);
    assert.equal((await x.notebook.state('strong-green')).checkpoint_count,0);
    assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM revisions').get().n,0);
  } finally {
    x.db.close();
  }
});

test('empty public state is explicit; append survives a new service instance and contains no private identity',async()=>{
  const x=setup();const before=await x.notebook.state('bedford-taylor');assert.equal(before.status,'waiting_for_contributor');assert.equal(before.checkpoint_count,0);assert.equal(before.source_support_sha256,fixture().programme.source_support_sha256);
  const b=fixture(),r=await x.notebook.append(alice,submission(b));assert.equal(r.schema_version,'openmath-research-receipt/v1');assert.equal(r.bundle_sha256,b.digest_sha256);assert.equal(r.duplicate,false);
  const fresh=createResearchNotebook({db:x.db,bucket:x.bucket,loadProgramme:async p=>fixture({project:p}).programme});const state=await fresh.state('bedford-taylor');assert.equal(state.checkpoint_count,1);assert.equal(state.status,'ready_to_continue');assert.equal(state.checkpoints[0].mathematical_authority,'exploration_only');assert.equal(JSON.stringify(state).includes(alice.userId),false);assert.deepEqual((await fresh.bundle(b.digest_sha256)).value,b);
  assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM projects').get().n,0);assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM revisions').get().n,0);x.db.close();
});
test('idempotent retry returns durable original receipt and conflicting key fails',async()=>{
  const x=setup(),b=fixture();const first=await x.notebook.append(alice,submission(b));const second=await x.notebook.append(alice,submission(b));assert.equal(second.receipt_id,first.receipt_id);assert.equal(second.duplicate,true);assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,1);
  await assert.rejects(x.notebook.append(alice,submission(fixture({extra:'different'}))),isStatus(409));x.db.close();
});
test('simultaneous identical retries commit one receipt and one checkpoint',async()=>{
  const x=setup(),b=fixture();const results=await Promise.all([x.notebook.append(alice,submission(b)),x.notebook.append(alice,submission(b))]);assert.equal(results[0].receipt_id,results[1].receipt_id);assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM research_notebook_receipts').get().n,1);x.db.close();
});
test('same-parent concurrent runs retain both branches instead of overwriting',async()=>{
  const x=setup(),a=fixture({branch:'shared',extra:'a'}),b=fixture({branch:'shared',extra:'b'});
  const results=await Promise.all([x.notebook.append(alice,submission(a,'a',{expected_head:null})),x.notebook.append(bob,submission(b,'b',{expected_head:null}))]);
  assert.equal(results.filter(r=>r.forked).length,1);assert.notEqual(results[0].branch_id,results[1].branch_id);const state=await x.notebook.state('bedford-taylor');assert.equal(state.checkpoint_count,2);assert.equal(state.heads.length,2);assert.deepEqual(new Set(state.heads.map(h=>h.head_sha256)),new Set([a.head_checkpoint_sha256,b.head_checkpoint_sha256]));x.db.close();
});
test('same participant resumes exact parent evidence; branch revision compares atomically',async()=>{
  const x=setup(),a=fixture({branch:'ongoing',extra:'a'});await x.notebook.append(alice,submission(a,'a'));
  const b=fixture({branch:'ongoing',parent:a,extra:'b'}),r=await x.notebook.append(alice,submission(b,'b',{expected_head:a.head_checkpoint_sha256}));assert.equal(r.forked,false);assert.equal(r.head_revision,2);assert.equal(r.parent_checkpoint_sha256,a.head_checkpoint_sha256);const recovered=(await x.notebook.bundle(b.digest_sha256)).value;assert.equal(recovered.checkpoints.length,2);assert.ok(recovered.objects.some(o=>o.sha256===a.objects[0].sha256));assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,2);x.db.close();
});
test('another participant continues the same evidence without taking over the original branch pointer',async()=>{
  const x=setup(),a=fixture({branch:'alice-run',extra:'a'});await x.notebook.append(alice,submission(a,'a'));
  const b=fixture({branch:'alice-run',parent:a,extra:'b'}),r=await x.notebook.append(bob,submission(b,'b',{expected_head:a.head_checkpoint_sha256}));assert.equal(r.forked,true);assert.notEqual(r.branch_id,'alice-run');const state=await x.notebook.state('bedford-taylor');assert.equal(state.heads.find(h=>h.branch_id==='alice-run').head_sha256,a.head_checkpoint_sha256);assert.equal(state.heads.find(h=>h.branch_id===r.branch_id).head_sha256,b.head_checkpoint_sha256);assert.equal(JSON.stringify(state).includes(bob.userId),false);
  const malicious=fixture({branch:'alice-run',extra:'unrelated'});await assert.rejects(x.notebook.append(bob,submission(malicious,'malicious',{expected_head:a.head_checkpoint_sha256})),isStatus(409));assert.equal(x.db.sqlite.prepare('SELECT head_sha256 FROM research_notebook_heads WHERE id = ?').get('bedford-taylor:alice-run').head_sha256,a.head_checkpoint_sha256);x.db.close();
});
test('history previews derive actual verified step evidence; old source contexts are returned separately',async()=>{
  const x=setup(),b=fixture();b.checkpoints[0].value.last_completed_step='A misleading marker that is not the step summary';b.checkpoints[0].sha256=digest(b.checkpoints[0].value);b.head_checkpoint_sha256=b.checkpoints[0].sha256;const {digest_sha256,...payload}=b;b.digest_sha256=digest(payload);await x.notebook.append(alice,submission(b));const state=await x.notebook.state('bedford-taylor');assert.equal(state.checkpoints[0].summary,'Useful bounded step one');assert.deepEqual(state.checkpoints[0].unresolved_obligations,['The target remains open.']);assert.equal(state.recent_objections[0].statement,'The target remains open.');
  const newer=structuredClone(b.programme);newer.edition='test-v2';newer.source_support_sha256=sourceSupportSha256(newer);const changed=createResearchNotebook({db:x.db,bucket:x.bucket,loadProgramme:async()=>newer});const after=await changed.state('bedford-taylor');assert.equal(after.checkpoints.length,0);assert.equal(after.historical_checkpoints.length,1);assert.equal(after.historical_checkpoints[0].stale_source,true);assert.equal(after.current_checkpoint_count,0);assert.equal(after.checkpoint_count,1);assert.equal(after.status,'waiting_for_contributor');x.db.close();
});
test('offline B-first handoff does not invent an A submission or download the wrong continuation head',async()=>{
  const x=setup(),a=fixture({branch:'offline-a',extra:'a'}),b=fixture({branch:'online-b',parent:a,extra:'b'});await x.notebook.append(bob,submission(b,'b-first'));
  const first=await x.notebook.state('bedford-taylor');assert.equal(first.checkpoint_count,1);assert.equal(first.stored_checkpoint_count,2);assert.equal(first.imported_ancestral_checkpoint_count,1);assert.equal(first.checkpoints.length,1);assert.equal(first.checkpoints[0].checkpoint_sha256,b.head_checkpoint_sha256);assert.equal((await x.notebook.bundle(first.checkpoints[0].bundle_sha256)).value.head_checkpoint_sha256,first.checkpoints[0].checkpoint_sha256);
  x.advance(1000);await x.notebook.append(alice,submission(a,'a-later'));const later=await x.notebook.state('bedford-taylor');assert.equal(later.checkpoint_count,2);assert.equal(later.imported_ancestral_checkpoint_count,0);const aEntry=later.checkpoints.find(c=>c.checkpoint_sha256===a.head_checkpoint_sha256);assert.equal(aEntry.bundle_sha256,a.digest_sha256);assert.equal((await x.notebook.bundle(aEntry.bundle_sha256)).value.head_checkpoint_sha256,aEntry.checkpoint_sha256);x.db.close();
});
test('only exact published programme context is accepted; spoofed programmes and foreign parents fail',async()=>{
  const x=setup();const changed=fixture();changed.programme.objective='Attacker replaces project objective';const {digest_sha256,...p}=changed;changed.digest_sha256=digest(p);await assert.rejects(x.notebook.append(alice,submission(changed)),isStatus(409));
  const a=fixture(),b=fixture({project:'strong-green'});b.checkpoints[0].value.parent_checkpoint_sha256=a.head_checkpoint_sha256;b.checkpoints[0].sha256=digest(b.checkpoints[0].value);b.head_checkpoint_sha256=b.checkpoints[0].sha256;const {digest_sha256:old,...p2}=b;b.digest_sha256=digest(p2);await assert.rejects(x.notebook.append(alice,submission(b)),isStatus(400));assert.equal(x.objects.size,0);x.db.close();
});
test('tampered bytes and contributor proof acceptance are rejected before persistence',async()=>{
  const x=setup(),b=fixture();b.objects[0].data_base64=Buffer.from('tampered').toString('base64');const {digest_sha256,...payload}=b;b.digest_sha256=digest(payload);await assert.rejects(x.notebook.append(alice,submission(b)),isStatus(400));
  const c=fixture();c.checkpoints[0].value.mathematical_authority='accepted';c.checkpoints[0].sha256=digest(c.checkpoints[0].value);c.head_checkpoint_sha256=c.checkpoints[0].sha256;const {digest_sha256:d,...rest}=c;c.digest_sha256=digest(rest);await assert.rejects(x.notebook.append(alice,submission(c)),isStatus(400));assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,0);x.db.close();
});
test('artifact consent and usage consent are independent and no JSON field can impersonate an actor',async()=>{
  const x=setup();await assert.rejects(x.notebook.append(alice,{...submission(fixture()),public_consent:false}),isStatus(400));await assert.rejects(x.notebook.append(alice,{...submission(fixture()),principal_id:bob.userId}),isStatus(400));await assert.rejects(x.notebook.append(null,submission(fixture())),isStatus(401));
  const b=fixture({usage:[{metering:'provider_reported',input_tokens:10,output_tokens:5,total_tokens:15,cached_input_tokens:2,reasoning_output_tokens:1}]});await assert.rejects(x.notebook.append(alice,submission(b)),isStatus(400));await x.notebook.append(alice,submission(b,'usage',{usage_public_consent:true}));assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,1);x.db.close();
});
test('tokens are hashed, project scoped, expiring, revocable and cannot mint another grant',async()=>{
  const x=setup(),token=await x.notebook.createToken(alice,{project_id:'bedford-taylor',label:'A laptop',expires_in_days:7});assert.equal(token.scope,'research:append');const row=x.db.sqlite.prepare('SELECT * FROM research_notebook_tokens WHERE id = ?').get(token.id);assert.equal(row.token_hash,sha256(token.token));assert.equal(JSON.stringify(row).includes(token.token),false);const principal=await x.notebook.authenticateToken(token.token,'bedford-taylor');assert.equal(principal.userId,alice.userId);await assert.rejects(x.notebook.authenticateToken(token.token,'strong-green'),isStatus(401));await assert.rejects(x.notebook.createToken(principal,{project_id:'bedford-taylor'}),isStatus(403));await assert.rejects(x.notebook.revokeToken(bob,token.id),isStatus(404));await x.notebook.revokeToken(alice,token.id);await assert.rejects(x.notebook.authenticateToken(token.token,'bedford-taylor'),isStatus(401));
  const exp=await x.notebook.createToken(alice,{project_id:'strong-green',expires_in_days:7});x.advance(8*86400000);await assert.rejects(x.notebook.authenticateToken(exp.token,'strong-green'),isStatus(401));assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM approved_editors').get().n,0);x.db.close();
});
test('transaction rechecks token revocation and scope at append admission',async()=>{
  const x=setup(),token=await x.notebook.createToken(alice,{project_id:'bedford-taylor'}),principal=await x.notebook.authenticateToken(token.token,'bedford-taylor');await x.notebook.revokeToken(alice,token.id);await assert.rejects(x.notebook.append(principal,submission(fixture())),isStatus(401));assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,0);
  const second=await x.notebook.createToken(alice,{project_id:'bedford-taylor'}),p=await x.notebook.authenticateToken(second.token,'bedford-taylor');await assert.rejects(x.notebook.append(p,submission(fixture({project:'strong-green'}))),isStatus(401));assert.equal((await x.notebook.state('strong-green')).checkpoint_count,0);x.db.close();
});
test('R2 failure never creates an accepted checkpoint; a retry can complete',async()=>{
  const x=setup(),put=x.bucket.put;x.bucket.put=async()=>{throw Error('simulated storage failure');};await assert.rejects(x.notebook.append(alice,submission(fixture())));assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM research_notebook_receipts').get().n,0);x.bucket.put=put;await x.notebook.append(alice,submission(fixture()));assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,1);x.db.close();
});
test('database failure leaves no publicly accessible orphan; retry commits only once',async()=>{
  const x=setup(),batch=x.db.batch;x.db.batch=async()=>{throw Error('simulated D1 failure');};const b=fixture();await assert.rejects(x.notebook.append(alice,submission(b)));assert.equal(x.objects.size,1);await assert.rejects(x.notebook.bundle(b.digest_sha256),isStatus(404));x.db.batch=batch;await x.notebook.append(alice,submission(b));assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,1);x.db.close();
});
test('upload limits and atomic account rate limit are enforced independently of model tokens',async()=>{
  const x=setup();await assert.rejects(x.notebook.append(alice,submission({...fixture(),padding:'x'.repeat(NOTEBOOK_LIMITS.bundleBytes)})),isStatus(413));
  for(let n=0;n<NOTEBOOK_LIMITS.writesPerHour;n++)await x.notebook.append(alice,submission(fixture({extra:String(n)}),`upload-${n}`));const objectCount=x.objects.size;await assert.rejects(x.notebook.append(alice,submission(fixture({extra:'excess'}),'excess')),isStatus(429));assert.equal(x.objects.size,objectCount,'Known rate-limited requests must not create R2 orphans');assert.equal((await x.notebook.state('bedford-taylor')).checkpoint_count,NOTEBOOK_LIMITS.writesPerHour);x.db.close();
});
