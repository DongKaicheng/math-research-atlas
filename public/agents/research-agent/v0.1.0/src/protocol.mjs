import { createHash } from 'node:crypto';

export const VERSION = '0.1.0';
export const LIMITS = Object.freeze({ sourceBytes: 16 * 1024 * 1024, totalBytes: 48 * 1024 * 1024, artifactBytes: 2 * 1024 * 1024, objects: 1000, sources: 64, contextBytes: 24 * 1024 * 1024 });
export const STATES = ['open', 'candidate', 'blocked', 'superseded', 'withdrawn'];
export function canonicalJSON(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonicalJSON).join(',') + ']';
  return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonicalJSON(value[k])).join(',') + '}';
}
export function sha256(value) { return createHash('sha256').update(value).digest('hex'); }
export function digest(value) { return sha256(Buffer.from(canonicalJSON(value), 'utf8')); }
export function invariant(value, message) { if (!value) throw new Error(message); }
export function hash(value, label = 'hash') { invariant(typeof value === 'string' && /^[a-f0-9]{64}$/.test(value), `Invalid ${label}`); }
export function id(value, label = 'id') { invariant(typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(value), `Invalid ${label}`); }
export function text(value, label, max = 40000) { invariant(typeof value === 'string' && value.trim().length > 0 && Buffer.byteLength(value) <= max, `Invalid ${label}`); }
export function exactKeys(value, allowed, required = []) {
  invariant(value && typeof value === 'object' && !Array.isArray(value), 'Expected a JSON object');
  for (const key of Object.keys(value)) invariant(allowed.includes(key), `Unexpected field: ${key}`);
  for (const key of required) invariant(Object.hasOwn(value, key), `Missing field: ${key}`);
}
export function safeURL(value) {
  const url = new URL(value);
  invariant(url.protocol === 'https:' && !url.username && !url.password, 'Only credential-free HTTPS URLs are accepted');
  invariant(!/^(localhost|.*\.localhost|127\.[\d.]+|0\.0\.0\.0|\[::1\]|10\.[\d.]+|192\.168\.[\d.]+|169\.254\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+)$/i.test(url.hostname), 'Private network URLs are not accepted');
  return url;
}
export function sourceProjection(programme) {
  return { project_id: programme.project_id, programme_id: programme.programme_id, edition: programme.edition, source_refs: programme.source_refs.map(({ id, url, sha256, byte_length, media_type }) => ({ id, url, sha256, byte_length, media_type })).sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0) };
}
export function sourceSupportSha256(programme) { return digest(sourceProjection(programme)); }
export function validateProgramme(programme) {
  invariant(programme?.schema_version === 'openmath-research-programme/v1', 'Unsupported programme schema');
  for (const key of ['project_id', 'programme_id']) id(programme[key], key);
  for (const key of ['edition', 'title', 'objective']) text(programme[key], key);
  invariant(Array.isArray(programme.source_refs) && programme.source_refs.length > 0 && programme.source_refs.length <= LIMITS.sources, 'Programme must have 1–64 exact source references');
  const ids = new Set(); let total = 0;
  for (const source of programme.source_refs) {
    id(source.id, 'source id'); invariant(!ids.has(source.id), 'Duplicate source id'); ids.add(source.id);
    safeURL(source.url); hash(source.sha256); text(source.media_type, 'source media type', 200);
    invariant(Number.isSafeInteger(source.byte_length) && source.byte_length >= 0 && source.byte_length <= LIMITS.sourceBytes, 'Source exceeds byte bound'); total += source.byte_length;
  }
  invariant(total <= LIMITS.totalBytes, 'Programme exceeds total source bound');
  invariant(programme.source_support_sha256 === sourceSupportSha256(programme), 'Programme source support hash mismatch');
  invariant(Array.isArray(programme.frontier), 'Programme frontier must be an array');
  for (const item of programme.frontier) {
    id(item.id); text(item.statement, 'frontier statement'); invariant(STATES.includes(item.status), 'Frontier carries unsupported mathematical authority');
    invariant(Array.isArray(item.source_ids) && item.source_ids.every(x => ids.has(x)), 'Unknown frontier source');
  }
  invariant(!programme.notebook_url || safeURL(programme.notebook_url), 'Invalid notebook URL');
  return programme;
}
export function normalizedUsage(raw) {
  if (raw == null) return { metering: 'unavailable', input_tokens: null, output_tokens: null, total_tokens: null, cached_input_tokens: null, reasoning_output_tokens: null };
  exactKeys(raw, ['metering','input_tokens','output_tokens','total_tokens','cached_input_tokens','reasoning_output_tokens'], ['metering','input_tokens','output_tokens']);
  invariant(['provider_reported','estimated','unavailable'].includes(raw.metering), 'Unknown metering');
  const usage = { ...raw, total_tokens: raw.total_tokens ?? null, cached_input_tokens: raw.cached_input_tokens ?? null, reasoning_output_tokens: raw.reasoning_output_tokens ?? null };
  for (const key of ['input_tokens','output_tokens','total_tokens','cached_input_tokens','reasoning_output_tokens']) invariant(usage[key] === null || (Number.isSafeInteger(usage[key]) && usage[key] >= 0), `Invalid ${key}`);
  if (usage.input_tokens === null || usage.output_tokens === null) invariant(usage.total_tokens === null, 'Partial usage cannot supply a full total');
  else { const total = usage.input_tokens + usage.output_tokens; invariant(Number.isSafeInteger(total), 'Usage overflow'); invariant(usage.total_tokens === null || usage.total_tokens === total, 'Token total double-counts or conflicts'); usage.total_tokens = total; }
  invariant(usage.cached_input_tokens === null || (usage.input_tokens !== null && usage.cached_input_tokens <= usage.input_tokens), 'Cached input is a subset');
  invariant(usage.reasoning_output_tokens === null || (usage.output_tokens !== null && usage.reasoning_output_tokens <= usage.output_tokens), 'Reasoning output is a subset');
  if (usage.metering === 'unavailable') invariant(Object.entries(usage).every(([k,v]) => k === 'metering' || v === null), 'Unavailable usage must remain null');
  return usage;
}
export function validateBudget(input = {}) {
  exactKeys(input, ['max_calls','max_seconds','token_budget','budget_mode']);
  const b = { max_calls: input.max_calls ?? 3, max_seconds: input.max_seconds ?? 600, token_budget: input.token_budget ?? null, budget_mode: input.budget_mode ?? 'advisory' };
  invariant(Number.isSafeInteger(b.max_calls) && b.max_calls >= 1 && b.max_calls <= 1000, 'max_calls must be 1–1000 adapter dispatches');
  invariant(Number.isSafeInteger(b.max_seconds) && b.max_seconds >= 1 && b.max_seconds <= 86400, 'max_seconds must be 1–86400');
  invariant(b.token_budget === null || (Number.isSafeInteger(b.token_budget) && b.token_budget > 0), 'Invalid token budget');
  invariant(['strict','advisory'].includes(b.budget_mode), 'Unknown budget mode');
  invariant(!(b.budget_mode === 'strict' && b.token_budget !== null), 'The local-command adapter cannot enforce a strict token ceiling; explicitly choose advisory or omit token_budget');
  return b;
}
export function validateStep(input, programme, knownHashes = new Set()) {
  exactKeys(input, ['idempotency_key','summary','artifact','source_ids','used_artifact_sha256','assumptions','unresolved_obligations','next_actions','status','negative_attempt'], ['idempotency_key','summary','artifact','source_ids','assumptions','unresolved_obligations','next_actions','status']);
  id(input.idempotency_key, 'idempotency key'); text(input.summary, 'step summary'); invariant(STATES.includes(input.status), 'Contributions may not declare accepted, proved or reviewed mathematical status');
  exactKeys(input.artifact, ['title','media_type','text'], ['title','media_type','text']);
  text(input.artifact.title, 'artifact title', 500); invariant(['text/plain','text/markdown','application/json','text/x-tex'].includes(input.artifact.media_type), 'Artifact media type must be inert text'); text(input.artifact.text, 'artifact text', LIMITS.artifactBytes);
  const sourceIds = new Set(programme.source_refs.map(s => s.id));
  invariant(Array.isArray(input.source_ids) && input.source_ids.length > 0 && input.source_ids.every(s => sourceIds.has(s)), 'Each step must cite existing exact sources');
  for (const key of ['assumptions','unresolved_obligations','next_actions']) { invariant(Array.isArray(input[key]) && input[key].length <= 100, `Invalid ${key}`); input[key].forEach(v => text(v,key)); }
  invariant(Array.isArray(input.used_artifact_sha256 ?? []), 'Invalid used artifact references');
  for (const value of input.used_artifact_sha256 ?? []) { hash(value); invariant(knownHashes.has(value), 'Used artifact is not in the recovered context'); }
  if (input.negative_attempt) {
    exactKeys(input.negative_attempt, ['scope','attempt','failure_kind','observed_obstruction','reopen_when'], ['scope','attempt','failure_kind','observed_obstruction','reopen_when']);
    invariant(['not_solved','method_obstruction','counterexample_candidate','execution_failure'].includes(input.negative_attempt.failure_kind), 'Unknown failure kind');
    for (const [key,value] of Object.entries(input.negative_attempt)) text(value, key);
  }
  return input;
}
export function validateCheckpoint(cp, programme) {
  exactKeys(cp, ['schema_version','project_id','programme_id','edition','source_support_sha256','run_id','branch_id','created_at','parent_checkpoint_sha256','step_refs','checkpoint_quality','checkpoint_method','checkpoint_model_calls','last_completed_step','interrupted_step','stop_reason','mathematical_authority','budget','usage','context_omissions','focus_source_id'], ['schema_version','project_id','programme_id','edition','source_support_sha256','run_id','branch_id','created_at','parent_checkpoint_sha256','step_refs','checkpoint_quality','checkpoint_method','checkpoint_model_calls','last_completed_step','interrupted_step','stop_reason','mathematical_authority','budget','usage','context_omissions','focus_source_id']);
  invariant(cp.schema_version === 'openmath-research-checkpoint/v1', 'Unsupported checkpoint schema');
  invariant(cp.project_id === programme.project_id && cp.programme_id === programme.programme_id && cp.edition === programme.edition && cp.source_support_sha256 === programme.source_support_sha256, 'Checkpoint scope or source edition differs; explicit source reconciliation required');
  invariant(cp.mathematical_authority === 'exploration_only', 'Checkpoint cannot grant mathematical acceptance');
  id(cp.run_id); id(cp.branch_id); invariant(!Number.isNaN(Date.parse(cp.created_at)), 'Invalid checkpoint date');
  invariant(cp.parent_checkpoint_sha256 === null || /^[a-f0-9]{64}$/.test(cp.parent_checkpoint_sha256), 'Invalid parent checkpoint');
  invariant(Array.isArray(cp.step_refs) && cp.step_refs.length <= LIMITS.objects, 'Invalid checkpoint steps');
  for (const s of cp.step_refs) { exactKeys(s,['step_sha256','artifact_sha256'],['step_sha256','artifact_sha256']); hash(s.step_sha256); hash(s.artifact_sha256); }
  invariant(['complete','incomplete'].includes(cp.checkpoint_quality), 'Invalid checkpoint quality');
  invariant(['regular','mechanical_emergency'].includes(cp.checkpoint_method), 'Invalid checkpoint method');
  invariant(cp.checkpoint_model_calls === 0, 'This runtime uses zero model calls to write every checkpoint');
  invariant(['checkpoint','completed','budget_limit','user_stop','blocked','interrupted','execution_failure'].includes(cp.stop_reason), 'Invalid stop reason');
  for (const k of ['last_completed_step','interrupted_step']) invariant(cp[k] === null || typeof cp[k] === 'string', 'Invalid checkpoint step marker');
  invariant(cp.checkpoint_method !== 'mechanical_emergency' || cp.checkpoint_quality === 'incomplete', 'Emergency recovery must be marked incomplete');
  validateBudget(cp.budget); invariant(Array.isArray(cp.usage), 'Invalid usage records'); cp.usage.forEach(normalizedUsage);
  invariant(Array.isArray(cp.context_omissions), 'Invalid omissions');
  invariant(cp.focus_source_id === null || (programme.source_refs.some(s=>s.id===cp.focus_source_id) || programme.frontier.some(s=>s.id===cp.focus_source_id)), 'Unknown focus source');
  return cp;
}

export function validateBundle(bundle) {
  exactKeys(bundle,['schema_version','programme','checkpoints','head_checkpoint_sha256','objects','digest_sha256'],['schema_version','programme','checkpoints','head_checkpoint_sha256','objects','digest_sha256']);
  invariant(bundle.schema_version==='openmath-research-bundle/v1','Unsupported bundle schema');const {digest_sha256,...payload}=bundle;invariant(digest(payload)===digest_sha256,'Bundle digest mismatch');validateProgramme(bundle.programme);hash(bundle.head_checkpoint_sha256);
  invariant(Array.isArray(bundle.objects)&&bundle.objects.length<=LIMITS.objects,'Bundle object bound exceeded');const objects=new Map();let total=0;
  for(const object of bundle.objects){exactKeys(object,['sha256','byte_length','media_type','data_base64'],['sha256','byte_length','media_type','data_base64']);hash(object.sha256);invariant(typeof object.data_base64==='string' && object.data_base64.length<=Math.ceil(LIMITS.sourceBytes*4/3)+4,'Invalid encoded object');const bytes=Buffer.from(object.data_base64,'base64');invariant(bytes.toString('base64')===object.data_base64,'Noncanonical base64');invariant(bytes.length===object.byte_length&&sha256(bytes)===object.sha256,'Bundle object integrity mismatch');total+=bytes.length;invariant(total<=LIMITS.totalBytes,'Bundle exceeds total bytes');invariant(!objects.has(object.sha256),'Duplicate bundle object');objects.set(object.sha256,{...object,bytes});}
  for(const source of bundle.programme.source_refs){const obj=objects.get(source.sha256);invariant(obj&&obj.byte_length===source.byte_length,'Missing exact source bytes');}
  invariant(Array.isArray(bundle.checkpoints)&&bundle.checkpoints.length>0&&bundle.checkpoints.length<=LIMITS.objects,'Invalid checkpoint collection');const checkpoints=new Map();
  for(const entry of bundle.checkpoints){exactKeys(entry,['sha256','value'],['sha256','value']);hash(entry.sha256);invariant(digest(entry.value)===entry.sha256,'Checkpoint digest mismatch');validateCheckpoint(entry.value,bundle.programme);invariant(!checkpoints.has(entry.sha256),'Duplicate checkpoint');checkpoints.set(entry.sha256,entry.value);}
  const seen=new Set();let cursor=bundle.head_checkpoint_sha256;
  while(cursor){invariant(!seen.has(cursor),'Cyclic checkpoint ancestry');seen.add(cursor);const cp=checkpoints.get(cursor);invariant(cp,'Unresolved parent checkpoint');const known=new Set(bundle.programme.source_refs.map(s=>s.sha256));
    for(const ref of cp.step_refs){const raw=objects.get(ref.step_sha256);const artifact=objects.get(ref.artifact_sha256);invariant(raw&&artifact,'Missing checkpoint evidence');const step=JSON.parse(raw.bytes.toString('utf8'));invariant(step.schema_version==='openmath-research-step/v1'&&step.mathematical_authority==='exploration_only','Invalid step authority');invariant(step.artifact.sha256===ref.artifact_sha256&&step.artifact.byte_length===artifact.bytes.length,'Step artifact reference mismatch');const {schema_version,run_id,recorded_at,mathematical_authority,...input}=step;validateStep({...input,artifact:{title:step.artifact.title,media_type:step.artifact.media_type,text:artifact.bytes.toString('utf8')}},bundle.programme,known);known.add(ref.artifact_sha256);}
    if(cp.parent_checkpoint_sha256){const parent=checkpoints.get(cp.parent_checkpoint_sha256);invariant(parent,'Unresolved parent checkpoint');invariant(cp.step_refs.length>=parent.step_refs.length && parent.step_refs.every((r,i)=>canonicalJSON(r)===canonicalJSON(cp.step_refs[i])),'Child checkpoint drops or rewrites parent evidence');}
    cursor=cp.parent_checkpoint_sha256;
  }
  invariant(seen.size===checkpoints.size,'Bundle contains unrelated checkpoint branches');return {objects,checkpoints};
}
