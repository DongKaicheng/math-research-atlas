#!/usr/bin/env node
// Read-only replay: no model calls, network requests, writes, or proof acceptance.
import fs from 'node:fs/promises';
import {canonicalJSON,sha256,validateBundle} from '../../../packages/research-agent/src/protocol.mjs';
import assert from 'node:assert/strict';

const directory=new URL('./',import.meta.url);
const read=relative=>fs.readFile(new URL(relative,directory));
const bundleFiles=['a/handoff-a.json','b/handoff-b.json'];
const loaded=[];
for(const file of bundleFiles){const bytes=await read(file);const bundle=JSON.parse(bytes.toString('utf8'));const validated=validateBundle(bundle);loaded.push({file,bytes,bundle,...validated});}
const [a,b]=loaded;
assert.equal(a.bundle.programme.project_id,'bedford-taylor');
assert.equal(a.bundle.programme.programme_id,'bedford-taylor-research');
assert.equal(a.bundle.programme.edition,'v1.0.1');
assert.equal(canonicalJSON(a.bundle.programme),canonicalJSON(b.bundle.programme));
const publishedProgramme=JSON.parse(await fs.readFile(new URL('../../../public/collaboration/releases/2026-11-30-research-agent-r1/bedford-taylor/programme.json',import.meta.url),'utf8'));
assert.equal(canonicalJSON(a.bundle.programme),canonicalJSON(publishedProgramme));
const aHead=a.checkpoints.get(a.bundle.head_checkpoint_sha256);
const bHead=b.checkpoints.get(b.bundle.head_checkpoint_sha256);
assert.equal(aHead.step_refs.length,1);
assert.equal(bHead.step_refs.length,2);
assert.equal(aHead.parent_checkpoint_sha256,null);
assert.equal(bHead.parent_checkpoint_sha256,a.bundle.head_checkpoint_sha256);
assert.equal(canonicalJSON(b.checkpoints.get(a.bundle.head_checkpoint_sha256)),canonicalJSON(aHead));
assert.notEqual(aHead.run_id,bHead.run_id);
assert.notEqual(aHead.branch_id,bHead.branch_id);
assert.equal(canonicalJSON(aHead.step_refs[0]),canonicalJSON(bHead.step_refs[0]));
const aRef=aHead.step_refs[0];
const bRef=bHead.step_refs[1];
const aNote=await read('a/note-a.md');
const bNote=await read('b/continuation-b.md');
assert.equal(sha256(aNote),aRef.artifact_sha256);
assert.equal(sha256(bNote),bRef.artifact_sha256);
assert.ok(a.objects.get(aRef.artifact_sha256).bytes.equals(aNote));
assert.ok(b.objects.get(aRef.artifact_sha256).bytes.equals(aNote));
assert.ok(b.objects.get(bRef.artifact_sha256).bytes.equals(bNote));
const aStep=JSON.parse(a.objects.get(aRef.step_sha256).bytes.toString('utf8'));
const bStep=JSON.parse(b.objects.get(bRef.step_sha256).bytes.toString('utf8'));
assert.ok(bStep.used_artifact_sha256.includes(aRef.artifact_sha256));
assert.equal(aStep.status,'candidate');
assert.equal(bStep.status,'candidate');
for(const source of a.bundle.programme.source_refs){assert.ok(a.objects.get(source.sha256).bytes.equals(b.objects.get(source.sha256).bytes));assert.equal(a.objects.get(source.sha256).bytes.length,source.byte_length);const url=new URL(source.url);assert.equal(url.origin,'https://openmath-atlas.org');const publishedBytes=await fs.readFile(new URL('../../../public'+url.pathname,import.meta.url));assert.ok(publishedBytes.equals(a.objects.get(source.sha256).bytes));}
for(const head of [aHead,bHead]){
  assert.equal(head.mathematical_authority,'exploration_only');
  assert.equal(head.checkpoint_model_calls,0);
  assert.equal(head.budget.budget_mode,'advisory');
  assert.ok(head.usage.length>0);
  for(const usage of head.usage){assert.equal(usage.metering,'unavailable');for(const key of ['input_tokens','output_tokens','total_tokens','cached_input_tokens','reasoning_output_tokens'])assert.equal(usage[key],null);}
}

// Screen the JSON envelope and decoded objects, not the opaque base64 text.
// This detects common leakage forms; it is not a universal secret detector.
const screeningPatterns={
  credential:/\b(?:Bearer\s+[A-Za-z0-9._-]{16,300}|sk-(?:proj-)?[A-Za-z0-9_-]{16,300}|gh[pousr]_[A-Za-z0-9]{15,300})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i,
  absolute_private_path:/\/workspace\/|\/home\/|\/Users\/|\/tmp\/|file:\/\/|[A-Z]:\\Users\\/,
  email:/[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,200}\.[A-Za-z]{2,20}/,
  credential_assignment:/(?:api[_-]?key|access[_-]?token|authorization|password)\s*[:=]\s*["']?[A-Za-z0-9._-]{16,300}/i,
};
let screenedObjectCount=0;
for(const entry of loaded){
  const envelope={...entry.bundle,objects:entry.bundle.objects.map(({data_base64,...metadata})=>metadata)};
  const pieces=[JSON.stringify(envelope),...entry.objects.values()].map(value=>typeof value==='string'?value:value.bytes.toString('utf8'));
  for(const piece of pieces)for(const [name,pattern] of Object.entries(screeningPatterns))assert.ok(!pattern.test(piece),`Potential ${name} in ${entry.file}`);
  screenedObjectCount+=entry.objects.size;
}
const extraFiles=['a/note-a.md','b/continuation-b.md','b/validation-b.json','b/client-b.json'];
for(const file of extraFiles){const text=(await read(file)).toString('utf8');for(const [name,pattern] of Object.entries(screeningPatterns))assert.ok(!pattern.test(text),`Potential ${name} in ${file}`);}
const provenance=JSON.parse((await read('b/client-b.json')).toString('utf8'));
assert.equal(provenance.different_provider_claim,false);
assert.equal(provenance.model_api_requested,false);
const previous=JSON.parse((await read('b/validation-b.json')).toString('utf8'));
assert.equal(previous.full_unconditional_completion_foundations_recovered,false);
assert.equal(previous.bundle_digest_sha256,b.bundle.digest_sha256);
assert.equal(previous.bundle_file_sha256,sha256(b.bytes));
assert.equal(previous.artifact_sha256,bRef.artifact_sha256);

const fileRecords=[];
for(const relative_path of [...bundleFiles,...extraFiles]){const bytes=await read(relative_path);fileRecords.push({relative_path,bytes:bytes.length,file_sha256:sha256(bytes)});}
const report={
  schema_version:'openmath-research-handoff-validation/v1',
  validation_date:'2026-11-30',
  status:'passed',
  validation_scope:'Recomputed exact artifact integrity, source closure, checkpoint ancestry, distinct run/branch identities, predecessor reference, candidate status, and unavailable usage. This is software validation, not mathematical proof acceptance.',
  programme:{project_id:a.bundle.programme.project_id,programme_id:a.bundle.programme.programme_id,edition:a.bundle.programme.edition,focus:'ED-PACKING',source_support_sha256:a.bundle.programme.source_support_sha256,source_count:a.bundle.programme.source_refs.length,source_bytes:a.bundle.programme.source_refs.reduce((sum,source)=>sum+source.byte_length,0)},
  a:{bundle_digest_sha256:a.bundle.digest_sha256,checkpoint_sha256:a.bundle.head_checkpoint_sha256,step_sha256:aRef.step_sha256,artifact_sha256:aRef.artifact_sha256,argument_bytes:aNote.length,requested_budget:aHead.budget},
  b:{bundle_digest_sha256:b.bundle.digest_sha256,checkpoint_sha256:b.bundle.head_checkpoint_sha256,parent_checkpoint_sha256:bHead.parent_checkpoint_sha256,step_sha256:bRef.step_sha256,artifact_sha256:bRef.artifact_sha256,argument_bytes:bNote.length,recorded_budget:bHead.budget},
  checks:{runtime_validation:true,matches_frozen_atlas_programme:true,source_bytes_match_frozen_atlas_files:true,source_bytes_preserved:true,prior_argument_bytes_preserved:true,exact_parent_checkpoint_preserved:true,distinct_run_and_branch:true,b_explicitly_references_a_artifact:true,math_status_candidate:true,mathematical_authority_exploration_only:true,checkpoint_model_calls_zero:true,usage_unavailable_and_null:true},
  provenance:{execution:'Actual authoring in the current ChatGPT client, as recorded in the notes; this replay verifies the resulting artifacts, not hidden client history.',model_label:provenance.model,different_provider_claim:false,runtime_model_api_requested:false,manual_client_budget_enforced:false},
  missing_foundations:previous.missing_foundations,
  boundaries:{full_unconditional_completion_foundations_recovered:false,geometric_fixed_background_savings_constructed:false,ed_packing_solved:false,novelty_verified:false,independent_mathematical_acceptance:false,public_notebook_submission_verified:false},
  privacy_screen:{status:'no_matches',screened_bundle_objects:screenedObjectCount,patterns:Object.keys(screeningPatterns),note:'A source-side receipt containing an absolute local path was not copied. Source papers and bibliography retain original attribution and terms. The screen supplements manual inspection; it is not a universal guarantee.'},
  files:fileRecords,
};
assert.ok(fileRecords.reduce((sum,file)=>sum+file.bytes,0)<1000000,'Evidence exceeds requested one-megabyte bound');
process.stdout.write(JSON.stringify(report,null,2)+'\n');
