import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createTestDatabase} from './sqlite-d1.mjs';
import {createResearchNotebook} from '../lib/research-notebook.ts';
import {Workspace} from '../../research-agent/src/runtime.mjs';
import {syncWorkspace,downloadBundle,getNotebookState} from '../../research-agent/src/sync.mjs';
import {sha256,sourceSupportSha256,validateBundle} from '../../research-agent/src/protocol.mjs';

// This adapter replaces only HTTP and R2 transport. Authentication, immutable
// bundle validation, the production SQL transaction, receipts, and the actual
// client Workspace/sync implementation execute unchanged. No external request,
// public research write, model execution or mathematical acceptance occurs.
const ORIGIN='https://notebook.example.invalid';
const alice={userId:'integration-participant-a'},bob={userId:'integration-participant-b'};
function testProgramme(){
  const bytes=Buffer.from('Software transport fixture: retain the stated hypotheses and the unresolved obligation.');
  const source={id:'source-fixture',url:'https://openmath-atlas.org/fixtures/source.txt',sha256:sha256(bytes),byte_length:bytes.length,media_type:'text/plain'};
  const programme={schema_version:'openmath-research-programme/v1',project_id:'bedford-taylor',programme_id:'bedford-taylor-research',edition:'transport-test-v1',title:'Research transport fixture',objective:'Verify exact continuation through the real runtime and notebook.',source_refs:[source],frontier:[{id:'open-obligation',statement:'The obligation remains open.',status:'open',source_ids:[source.id]}]};
  programme.source_support_sha256=sourceSupportSha256(programme);
  return {programme,sourceBytes:new Map([[source.sha256,bytes]])};
}
function researchStep(id,used=[]){return {idempotency_key:id,summary:`Recorded evidence ${id}`,artifact:{title:`Evidence ${id}`,media_type:'text/plain',text:`Explicit software-test research artifact ${id}; the mathematical target remains unproved.`},source_ids:['source-fixture'],used_artifact_sha256:used,assumptions:['Keep the exact source hypotheses.'],unresolved_obligations:['No theorem is accepted by this test.'],next_actions:['Inspect the precise remaining obligation.'],status:'candidate'};}
async function harness(t,programme){
  const directory=await mkdtemp(join(tmpdir(),'openmath-real-sync-')),db=createTestDatabase(),objects=new Map();
  t.after(async()=>{db.close();await rm(directory,{recursive:true,force:true});});
  const bucket={async put(key,bytes){objects.set(key,Buffer.from(bytes));},async get(key){const bytes=objects.get(key);return bytes?{async arrayBuffer(){return Uint8Array.from(bytes).buffer;}}:null;}};
  const notebook=createResearchNotebook({db,bucket,loadProgramme:async project=>{assert.equal(project,programme.project_id);return programme;}});
  const tokenA=(await notebook.createToken(alice,{project_id:programme.project_id})).token;
  const tokenB=(await notebook.createToken(bob,{project_id:programme.project_id})).token;
  const requests=[],receipts=[];
  const fetchImpl=async(location,options={})=>{
    const url=new URL(location);assert.equal(url.origin,ORIGIN,'The integration must not make an external request');
    try{
      if(url.pathname==='/api/research/v1/checkpoints'){
        assert.equal(options.method,'POST');const payload=JSON.parse(options.body),headers=new Headers(options.headers),authorization=headers.get('authorization');
        assert.ok(authorization?.startsWith('Bearer '));
        const principal=await notebook.authenticateToken(authorization.slice(7),payload.bundle.programme.project_id);
        requests.push({expected_head:payload.expected_head,bundle_sha256:payload.bundle.digest_sha256,idempotency_key:payload.idempotency_key});
        const receipt=await notebook.append(principal,payload);receipts.push(receipt);
        return Response.json(receipt,{status:201});
      }
      if(url.pathname==='/api/research/v1/state')return Response.json(await notebook.state(url.searchParams.get('project_id')));
      if(url.pathname.startsWith('/api/research/v1/bundles/'))return Response.json((await notebook.bundle(url.pathname.split('/').at(-1))).value);
      throw new Error('Unexpected integration transport path');
    }catch(error){return Response.json({error:error.message},{status:error.status??500});}
  };
  return {directory,db,notebook,fetchImpl,tokenA,tokenB,requests,receipts};
}

test('real runtime sync accepts sequential redacted checkpoints and fresh-participant continuation against SQLite',async t=>{
  const {programme,sourceBytes}=testProgramme(),x=await harness(t,programme),a=new Workspace(join(x.directory,'a'));
  await a.initialize(programme,{sourceBytes});const aFirstStep=await a.recordStep(researchStep('a-first'));
  await a.addUsage({metering:'estimated',input_tokens:10,output_tokens:5,total_tokens:15,cached_input_tokens:null,reasoning_output_tokens:null});
  const localFirst=await a.checkpoint({stop_reason:'budget_limit'});
  const aFirst=await syncWorkspace(a,{origin:ORIGIN,token:x.tokenA,public_consent:true,fetchImpl:x.fetchImpl});
  assert.equal(aFirst.receipt.parent_checkpoint_sha256,null);assert.equal(x.requests[0].expected_head,null);
  assert.notEqual(aFirst.receipt.checkpoint_sha256,localFirst.sha256,'Private usage redaction changes the exported checkpoint hash');

  const aSecondStep=await a.recordStep(researchStep('a-second',[aFirstStep.artifact_sha256]));
  await a.checkpoint({stop_reason:'budget_limit'});
  const beforeRejectedOverride=x.requests.length;
  await assert.rejects(syncWorkspace(a,{origin:ORIGIN,token:x.tokenA,public_consent:true,fetchImpl:x.fetchImpl,expected_head:null}),/expected_head|parent/i);
  assert.equal(x.requests.length,beforeRejectedOverride,'An explicit wrong null override must be rejected before network dispatch');
  const aSecond=await syncWorkspace(a,{origin:ORIGIN,token:x.tokenA,public_consent:true,fetchImpl:x.fetchImpl});
  assert.equal(aSecond.receipt.parent_checkpoint_sha256,aFirst.receipt.checkpoint_sha256);
  assert.equal(x.requests.at(-1).expected_head,aFirst.receipt.checkpoint_sha256,'Use the exact exported, usage-redacted parent, not the private journal parent');
  assert.equal(aSecond.receipt.head_revision,2);assert.equal(aSecond.receipt.forked,false);
  const retriedA=await syncWorkspace(a,{origin:ORIGIN,token:x.tokenA,public_consent:true,fetchImpl:x.fetchImpl});
  assert.equal(retriedA.receipt.receipt_id,aSecond.receipt.receipt_id);assert.equal(retriedA.receipt.duplicate,true);
  assert.deepEqual(x.requests.at(-1),x.requests.at(-2),'Retries preserve the exact payload identity and parent');

  const downloaded=await downloadBundle(aSecond.bundle_sha256,{origin:ORIGIN,fetchImpl:x.fetchImpl}),b=new Workspace(join(x.directory,'fresh-b'));
  await b.initialize(programme,{sourceBytes});await b.importBundle(downloaded);
  await assert.rejects(readFile(b.file('last-sync.json')),{code:'ENOENT'});
  await b.recordStep(researchStep('b-continues-a',[aSecondStep.artifact_sha256]));await b.checkpoint({stop_reason:'budget_limit'});
  const bFirst=await syncWorkspace(b,{origin:ORIGIN,token:x.tokenB,public_consent:true,fetchImpl:x.fetchImpl});
  assert.equal(bFirst.receipt.parent_checkpoint_sha256,aSecond.receipt.checkpoint_sha256);
  assert.equal(x.requests.at(-1).expected_head,aSecond.receipt.checkpoint_sha256);
  assert.equal(bFirst.receipt.mathematical_authority,'exploration_only');assert.notEqual(bFirst.receipt.branch_id,aSecond.receipt.branch_id);
  const storedB=await downloadBundle(bFirst.bundle_sha256,{origin:ORIGIN,fetchImpl:x.fetchImpl});
  const checkedB=validateBundle(storedB),bHead=checkedB.checkpoints.get(storedB.head_checkpoint_sha256);
  assert.equal(bHead.parent_checkpoint_sha256,aSecond.receipt.checkpoint_sha256);assert.equal(bHead.step_refs.length,3);
  const bStep=JSON.parse(checkedB.objects.get(bHead.step_refs.at(-1).step_sha256).bytes.toString('utf8'));
  assert.deepEqual(bStep.used_artifact_sha256,[aSecondStep.artifact_sha256]);
  const savedB=JSON.parse(await readFile(b.file('last-sync.json'),'utf8'));
  assert.equal(savedB.receipt.receipt_id,bFirst.receipt.receipt_id);assert.equal(savedB.receipt.bundle_sha256,storedB.digest_sha256);
  const state=await getNotebookState(programme.project_id,{origin:ORIGIN,fetchImpl:x.fetchImpl});
  assert.equal(state.current_checkpoint_count,3);assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM research_notebook_receipts').get().n,3);
  assert.equal(state.heads.find(h=>h.branch_id===aSecond.receipt.branch_id).head_sha256,aSecond.receipt.checkpoint_sha256,'B must not advance A’s authenticated run pointer');
  assert.equal(state.heads.find(h=>h.branch_id===bFirst.receipt.branch_id).head_sha256,bFirst.receipt.checkpoint_sha256);
});

test('a lost real server receipt is retried idempotently before the client advances its shared pointer',async t=>{
  const {programme,sourceBytes}=testProgramme(),x=await harness(t,programme),workspace=new Workspace(join(x.directory,'retry'));
  await workspace.initialize(programme,{sourceBytes});await workspace.recordStep(researchStep('retry-step'));await workspace.checkpoint();
  let loseResponse=true;
  const unreliable=async(...args)=>{const response=await x.fetchImpl(...args);if(loseResponse){loseResponse=false;assert.equal(response.status,201);throw new Error('Injected transport loss after durable D1 commit');}return response;};
  await assert.rejects(syncWorkspace(workspace,{origin:ORIGIN,token:x.tokenA,public_consent:true,fetchImpl:unreliable}),/transport loss/);
  await assert.rejects(readFile(workspace.file('last-sync.json')),{code:'ENOENT'});
  assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM research_notebook_receipts').get().n,1);
  const recovered=await syncWorkspace(workspace,{origin:ORIGIN,token:x.tokenA,public_consent:true,fetchImpl:unreliable});
  assert.equal(recovered.receipt.receipt_id,x.receipts[0].receipt_id);assert.equal(recovered.receipt.duplicate,true);
  assert.equal(x.db.sqlite.prepare('SELECT COUNT(*) AS n FROM research_notebook_receipts').get().n,1);
  assert.equal(JSON.parse(await readFile(workspace.file('last-sync.json'),'utf8')).receipt.receipt_id,recovered.receipt.receipt_id);
});

test('preserved actual Bedford–Taylor A/B bundles use the corrected authenticated sync contract unchanged',async t=>{
  const root=process.env.MATH_ATLAS_TEST_ROOT;
  assert.ok(root,'The notebook test driver supplies its package root');
  const evidence=resolve(root,'../../docs/validation/research-agent-2026-11-30');
  const aBundle=JSON.parse(await readFile(join(evidence,'a/handoff-a.json'),'utf8')),bBundle=JSON.parse(await readFile(join(evidence,'b/handoff-b.json'),'utf8'));
  validateBundle(aBundle);validateBundle(bBundle);const x=await harness(t,aBundle.programme);
  // These immutable archived exports already exist. Only their export source is
  // selected here; syncWorkspace, authentication, SQLite and receipts are real.
  const a=new Workspace(join(x.directory,'archive-a')),b=new Workspace(join(x.directory,'archive-b'));
  a.exportBundle=async()=>aBundle;b.exportBundle=async()=>bBundle;
  const first=await syncWorkspace(a,{origin:ORIGIN,token:x.tokenA,public_consent:true,share_usage:true,usage_public_consent:true,fetchImpl:x.fetchImpl});
  const second=await syncWorkspace(b,{origin:ORIGIN,token:x.tokenB,public_consent:true,share_usage:true,usage_public_consent:true,fetchImpl:x.fetchImpl});
  assert.equal(first.bundle_sha256,aBundle.digest_sha256);assert.equal(first.receipt.checkpoint_sha256,aBundle.head_checkpoint_sha256);
  assert.equal(second.bundle_sha256,bBundle.digest_sha256);assert.equal(second.receipt.checkpoint_sha256,bBundle.head_checkpoint_sha256);
  assert.equal(second.receipt.parent_checkpoint_sha256,aBundle.head_checkpoint_sha256);assert.equal(x.requests[1].expected_head,aBundle.head_checkpoint_sha256);
  assert.deepEqual((await x.notebook.bundle(second.bundle_sha256)).value,bBundle);
  assert.equal((await x.notebook.state('bedford-taylor')).current_checkpoint_count,2);
});
