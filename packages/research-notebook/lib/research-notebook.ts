import {canonicalJSON,digest,sha256,validateBundle,validateProgramme} from './research-agent-protocol/protocol.mjs';
import {HttpError} from './http';

export const NOTEBOOK_PROJECTS=['bedford-taylor','strong-green','adelic-riemann-roch','foundations'] as const;
export const NOTEBOOK_LIMITS={bundleBytes:2*1024*1024,checkpoints:50,objects:256,writesPerHour:30};
export const NOTEBOOK_ORIGIN='https://kaicheng-math-atlas.spectacularsheep.chatgpt.site';
export const ATLAS_ORIGIN='https://openmath-atlas.org';
export type NotebookPrincipal={userId:string;tokenId?:string};
type Dependencies={db:D1Database;bucket:R2Bucket;loadProgramme:(project:string)=>Promise<any>;now?:()=>Date};
type ReceiptRow={id:string;principal_id:string;project_id:string;programme_id:string;idempotency_key:string;request_hash:string;checkpoint_sha256:string;bundle_sha256:string;branch_id:string;parent_sha256:string|null;head_revision:number;forked:number;created_at:string};

export function notebookProject(value:unknown):string{
  if(typeof value!=='string'||!NOTEBOOK_PROJECTS.includes(value as any))throw new HttpError(404,'This research notebook is not available.');
  return value;
}
function requirePrincipal(p:NotebookPrincipal){if(!p?.userId||typeof p.userId!=='string')throw new HttpError(401,'Sign in or provide a project-scoped notebook token.');}
function keys(x:any,allowed:string[],required:string[]=[]){if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!allowed.includes(k))||required.some(k=>!Object.hasOwn(x,k)))throw new HttpError(400,'The request does not match the notebook contract.');}
function safeHash(x:unknown){if(typeof x!=='string'||!/^([a-f0-9]{64})$/.test(x))throw new HttpError(400,'A SHA-256 identifier is required.');return x;}
function receiptValue(row:ReceiptRow,duplicate=false){return {schema_version:'openmath-research-receipt/v1',receipt_id:row.id,project_id:row.project_id,programme_id:row.programme_id,checkpoint_sha256:row.checkpoint_sha256,bundle_sha256:row.bundle_sha256,branch_id:row.branch_id,parent_checkpoint_sha256:row.parent_sha256,created_at:row.created_at,duplicate,head_revision:row.head_revision,forked:!!row.forked,mathematical_authority:'exploration_only'};}
function evidencePreview(cp:any,objects:Map<string,any>){
  const ref=cp.step_refs.at(-1);if(!ref)return {summary:'Checkpoint with no completed research step.',assumptions:[],unresolved_obligations:[],next_actions:[],negative_attempt:null,source_ids:[],evidence_preview_truncated:false};
  const step=JSON.parse(objects.get(ref.step_sha256).bytes.toString('utf8'));let truncated=false;
  const short=(value:string,max=2000)=>{if(value.length>max)truncated=true;return value.slice(0,max);};
  const list=(values:string[])=>{if(values.length>12)truncated=true;return values.slice(0,12).map(v=>short(v));};
  const result={step_sha256:ref.step_sha256,artifact_sha256:ref.artifact_sha256,summary:short(step.summary,1000),assumptions:list(step.assumptions),unresolved_obligations:list(step.unresolved_obligations),next_actions:list(step.next_actions),negative_attempt:step.negative_attempt?Object.fromEntries(Object.entries(step.negative_attempt).map(([k,v])=>[k,short(String(v),1500)])):null,source_ids:step.source_ids,evidence_preview_truncated:false};result.evidence_preview_truncated=truncated;return result;
}

/** The source host is fixed in code. A submitted programme cannot select a
 * different server, become a project grant, or replace the published sources. */
export async function loadPublishedResearchProgramme(project:string,fetcher:typeof fetch=fetch){
  notebookProject(project);
  const url=`${ATLAS_ORIGIN}/projects/${project}/collaboration/programme.json`;
  // Workers supports manual/follow, but rejects Node's redirect:'error'.
  // Manual mode retains the source boundary: every 3xx is rejected below.
  const response=await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{Accept:'application/json'}});
  if(!response.ok)throw new HttpError(503,'The exact published programme is temporarily unavailable. No checkpoint was accepted.');
  const reader=response.body?.getReader();if(!reader)throw new HttpError(503,'The programme source was empty.');
  const chunks:Uint8Array[]=[];let size=0;
  for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>1024*1024){await reader.cancel();throw new HttpError(503,'The programme exceeds the supported source bound.');}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
  let programme:any;try{programme=validateProgramme(JSON.parse(new TextDecoder().decode(bytes)));}catch{throw new HttpError(503,'The published programme failed its integrity checks.');}
  if(programme.project_id!==project||programme.programme_id!==`${project}-research`)throw new HttpError(503,'The published programme has a different project scope.');
  return programme;
}

/** No operation here writes mathematical projects, drafts, reviews or editions.
 * Files are inert R2 objects; D1 commits public metadata and the durable receipt
 * in one batch after all immutable bytes have been stored successfully. */
export function createResearchNotebook(deps:Dependencies){
  const db=deps.db,bucket=deps.bucket,clock=deps.now??(()=>new Date());
  const programmeFor=async(project:string)=>{const p=await deps.loadProgramme(notebookProject(project));validateProgramme(p);if(p.project_id!==project||p.programme_id!==`${project}-research`)throw new HttpError(503,'Programme scope mismatch.');return p;};

  async function authenticateToken(raw:string,project:string):Promise<NotebookPrincipal>{
    notebookProject(project);
    if(!/^omrn_[A-Za-z0-9_-]{43}$/.test(raw))throw new HttpError(401,'The notebook token is invalid or expired.');
    const row=await db.prepare('SELECT id,owner_id FROM research_notebook_tokens WHERE token_hash = ? AND project_id = ? AND revoked_at IS NULL AND expires_at > ?').bind(sha256(raw),project,clock().toISOString()).first<{id:string;owner_id:string}>();
    if(!row)throw new HttpError(401,'The notebook token is invalid, expired or outside this project.');
    return {userId:row.owner_id,tokenId:row.id};
  }
  async function listTokens(principal:NotebookPrincipal){
    requirePrincipal(principal);
    const rows=await db.prepare('SELECT id,project_id,label,created_at,expires_at,revoked_at FROM research_notebook_tokens WHERE owner_id = ? ORDER BY created_at DESC LIMIT 100').bind(principal.userId).all();
    return {tokens:rows.results};
  }
  async function createToken(principal:NotebookPrincipal,input:any){
    requirePrincipal(principal);if(principal.tokenId)throw new HttpError(403,'Use a signed-in session to create a notebook token.');
    keys(input,['project_id','label','expires_in_days'],['project_id']);const project=notebookProject(input.project_id);
    const label=String(input.label??'Local research agent').trim(),days=input.expires_in_days??30;
    if(!label||label.length>100||![7,30].includes(days))throw new HttpError(400,'Use a short label and a 7- or 30-day expiry.');
    const now=clock(),created=now.toISOString(),expires=new Date(now.valueOf()+days*86400000).toISOString();
    const raw='omrn_'+Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url'),id=crypto.randomUUID();
    const result=await db.prepare('INSERT INTO research_notebook_tokens(id,owner_id,token_hash,project_id,label,created_at,expires_at,revoked_at) SELECT ?,?,?,?,?,?,?,NULL WHERE (SELECT COUNT(*) FROM research_notebook_tokens WHERE owner_id = ? AND revoked_at IS NULL AND expires_at > ?) < 10').bind(id,principal.userId,sha256(raw),project,label,created,expires,principal.userId,created).run();
    if(result.meta.changes!==1)throw new HttpError(429,'Revoke an existing token before creating another. At most ten active tokens are allowed.');
    return {id,token:raw,project_id:project,scope:'research:append',expires_at:expires,label,warning:'Copy this token now. It is shown once and grants no editorial or publishing access.'};
  }
  async function revokeToken(principal:NotebookPrincipal,id:string){
    requirePrincipal(principal);if(principal.tokenId)throw new HttpError(403,'Use a signed-in session to revoke a token.');
    const result=await db.prepare('UPDATE research_notebook_tokens SET revoked_at = COALESCE(revoked_at,?) WHERE id = ? AND owner_id = ?').bind(clock().toISOString(),String(id),principal.userId).run();
    if(result.meta.changes!==1)throw new HttpError(404,'Token not found.');return {revoked:true,id};
  }
  async function append(principal:NotebookPrincipal,input:any){
    requirePrincipal(principal);
    keys(input,['bundle','idempotency_key','public_consent','usage_public_consent','expected_head'],['bundle','idempotency_key','public_consent']);
    if(input.public_consent!==true)throw new HttpError(400,'Explicit consent to publish the research artifacts and exact source bundle is required.');
    if(input.usage_public_consent!==undefined&&typeof input.usage_public_consent!=='boolean')throw new HttpError(400,'Usage consent must be an explicit boolean.');
    const key=input.idempotency_key;if(typeof key!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(key))throw new HttpError(400,'A stable idempotency key is required.');
    const project=notebookProject(input.bundle?.programme?.project_id),requestHash=digest(input);
    const prior=await db.prepare('SELECT * FROM research_notebook_receipts WHERE principal_id = ? AND project_id = ? AND idempotency_key = ?').bind(principal.userId,project,key).first<ReceiptRow>();
    if(prior){if(prior.request_hash!==requestHash)throw new HttpError(409,'This idempotency key already identifies different bytes.');return receiptValue(prior,true);}
    // Reject known exhausted or revoked callers before storing any R2 bytes.
    // The identical predicates are checked again inside transactional admission.
    const preflightTime=clock().toISOString(),preflightSince=new Date(clock().valueOf()-3600000).toISOString();
    if(principal.tokenId){const token=await db.prepare('SELECT id FROM research_notebook_tokens WHERE id = ? AND owner_id = ? AND project_id = ? AND revoked_at IS NULL AND expires_at > ?').bind(principal.tokenId,principal.userId,project,preflightTime).first();if(!token)throw new HttpError(401,'The notebook token was revoked, expired or outside this project.');}
    const recent=await db.prepare('SELECT COUNT(*) AS total FROM research_notebook_receipts WHERE principal_id = ? AND created_at > ?').bind(principal.userId,preflightSince).first<{total:number}>();
    if((recent?.total??0)>=NOTEBOOK_LIMITS.writesPerHour)throw new HttpError(429,'The notebook allows thirty new uploads per account per hour. Retry later with the same idempotency key.');
    const serialized=canonicalJSON(input.bundle),byteLength=Buffer.byteLength(serialized);
    if(byteLength>NOTEBOOK_LIMITS.bundleBytes)throw new HttpError(413,'The hosted notebook accepts bundles up to 2 MiB. Keep larger evidence locally or use the existing repository review route.');
    let checked:any;try{checked=validateBundle(input.bundle);}catch(error){throw new HttpError(400,error instanceof Error?error.message:'Invalid research bundle.');}
    if(input.bundle.checkpoints.length>NOTEBOOK_LIMITS.checkpoints||input.bundle.objects.length>NOTEBOOK_LIMITS.objects)throw new HttpError(413,'This bundle exceeds the hosted checkpoint or object bound.');
    const programme=await programmeFor(project);
    if(canonicalJSON(programme)!==canonicalJSON(input.bundle.programme))throw new HttpError(409,'The programme or exact source context changed. Reconcile the checkpoint with the published programme before submitting.');
    const headHash=input.bundle.head_checkpoint_sha256,head=checked.checkpoints.get(headHash),bundleHash=input.bundle.digest_sha256;
    const containsUsage=input.bundle.checkpoints.some((item:any)=>item.value.usage.some((usage:any)=>Object.entries(usage).some(([k,v])=>k!=='metering'&&v!==null)));
    if(containsUsage&&input.usage_public_consent!==true)throw new HttpError(400,'Token usage is private by default. Export without usage or separately consent to publishing it.');
    const expected=input.expected_head===undefined?head.parent_checkpoint_sha256:input.expected_head;
    if(expected!==null)safeHash(expected);
    const branchId=head.branch_id,branchKey=`${project}:${branchId}`,forkId=`${branchId}.fork-${headHash.slice(0,16)}`,forkKey=`${project}:${forkId}`;
    if(expected!==head.parent_checkpoint_sha256)throw new HttpError(409,'The expected head must be the exact checkpoint parent. Branch pointers cannot replace missing research ancestry.');
    // Every ancestor is in the validated portable bundle. Existing nodes must
    // have identical scope; a foreign parent cannot be smuggled across projects.
    for(const entry of input.bundle.checkpoints){
      const existing=await db.prepare('SELECT project_id,programme_id,source_support_sha256 FROM research_notebook_checkpoints WHERE sha256 = ?').bind(entry.sha256).first<any>();
      if(existing&&(existing.project_id!==project||existing.programme_id!==programme.programme_id||existing.source_support_sha256!==programme.source_support_sha256))throw new HttpError(409,'An ancestor belongs to a different research scope.');
    }
    const created=clock().toISOString(),since=new Date(clock().valueOf()-3600000).toISOString(),receiptId=crypto.randomUUID(),objectKey=`research-notebook/v1/${bundleHash}.json`;
    await bucket.put(objectKey,serialized,{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'},customMetadata:{sha256:bundleHash,project}});
    const admitted='EXISTS (SELECT 1 FROM research_notebook_receipts WHERE id = ?)';
    const tokenGuard=principal.tokenId?' AND EXISTS (SELECT 1 FROM research_notebook_tokens WHERE id = ? AND owner_id = ? AND project_id = ? AND revoked_at IS NULL AND expires_at > ?)':'';
    const admissionArgs:any[]=[receiptId,principal.userId,project,programme.programme_id,key,requestHash,headHash,bundleHash,branchId,head.parent_checkpoint_sha256,0,0,created,principal.userId,since,NOTEBOOK_LIMITS.writesPerHour];
    if(principal.tokenId)admissionArgs.push(principal.tokenId,principal.userId,project,created);
    const commands=[db.prepare(`INSERT INTO research_notebook_receipts(id,principal_id,project_id,programme_id,idempotency_key,request_hash,checkpoint_sha256,bundle_sha256,branch_id,parent_sha256,head_revision,forked,created_at) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM research_notebook_receipts WHERE principal_id = ? AND created_at > ?) < ?${tokenGuard} ON CONFLICT(principal_id,project_id,idempotency_key) DO NOTHING`).bind(...admissionArgs),
      db.prepare(`INSERT INTO research_notebook_bundles(sha256,project_id,programme_id,edition,source_support_sha256,head_checkpoint_sha256,object_key,byte_length,created_at,public_consent,usage_public_consent) SELECT ?,?,?,?,?,?,?,?,?,1,? WHERE ${admitted} ON CONFLICT(sha256) DO NOTHING`).bind(bundleHash,project,programme.programme_id,programme.edition,programme.source_support_sha256,headHash,objectKey,byteLength,created,input.usage_public_consent===true?1:0,receiptId)];
    for(const entry of [...input.bundle.checkpoints].reverse()){
      const cp=entry.value,preview=evidencePreview(cp,checked.objects);
      commands.push(db.prepare(`INSERT INTO research_notebook_checkpoints(sha256,project_id,programme_id,edition,source_support_sha256,parent_sha256,branch_id,bundle_sha256,created_at,checkpoint_json,summary,evidence_json) SELECT ?,?,?,?,?,?,?,?,?,?,?,? WHERE ${admitted} ON CONFLICT(sha256) DO NOTHING`).bind(entry.sha256,project,programme.programme_id,programme.edition,programme.source_support_sha256,cp.parent_checkpoint_sha256,cp.branch_id,bundleHash,created,canonicalJSON(cp),preview.summary,canonicalJSON(preview),receiptId));
    }
    commands.push(
      db.prepare(`INSERT INTO research_notebook_heads(id,project_id,programme_id,branch_id,head_sha256,revision,updated_at,owner_id) SELECT ?,?,?,?,?,0,?,? WHERE ${admitted} ON CONFLICT(id) DO NOTHING`).bind(branchKey,project,programme.programme_id,branchId,head.parent_checkpoint_sha256,created,principal.userId,receiptId),
      db.prepare(`UPDATE research_notebook_heads SET head_sha256 = ?,revision = revision+1,updated_at = ? WHERE id = ? AND owner_id = ? AND COALESCE(head_sha256,'') = ? AND ${admitted}`).bind(headHash,created,branchKey,principal.userId,expected??'',receiptId),
      db.prepare(`INSERT INTO research_notebook_heads(id,project_id,programme_id,branch_id,head_sha256,revision,updated_at,owner_id) SELECT ?,?,?,?,?,1,?,? WHERE ${admitted} AND NOT EXISTS(SELECT 1 FROM research_notebook_heads WHERE id = ? AND head_sha256 = ? AND owner_id = ?) ON CONFLICT(id) DO NOTHING`).bind(forkKey,project,programme.programme_id,forkId,headHash,created,principal.userId,receiptId,branchKey,headHash,principal.userId),
      db.prepare('UPDATE research_notebook_receipts SET branch_id = CASE WHEN EXISTS(SELECT 1 FROM research_notebook_heads WHERE id = ? AND head_sha256 = ? AND owner_id = ?) THEN ? ELSE ? END, forked = CASE WHEN EXISTS(SELECT 1 FROM research_notebook_heads WHERE id = ? AND head_sha256 = ? AND owner_id = ?) THEN 0 ELSE 1 END,head_revision = COALESCE((SELECT revision FROM research_notebook_heads WHERE id = ? AND head_sha256 = ? AND owner_id = ?),(SELECT revision FROM research_notebook_heads WHERE id = ?),0) WHERE id = ?').bind(branchKey,headHash,principal.userId,branchId,forkId,branchKey,headHash,principal.userId,branchKey,headHash,principal.userId,forkKey,receiptId)
    );
    await db.batch(commands);
    const stored=await db.prepare('SELECT * FROM research_notebook_receipts WHERE principal_id = ? AND project_id = ? AND idempotency_key = ?').bind(principal.userId,project,key).first<ReceiptRow>();
    if(!stored){if(principal.tokenId){const token=await db.prepare('SELECT id FROM research_notebook_tokens WHERE id = ? AND owner_id = ? AND project_id = ? AND revoked_at IS NULL AND expires_at > ?').bind(principal.tokenId,principal.userId,project,created).first();if(!token)throw new HttpError(401,'The notebook token was revoked, expired or outside this project.');}throw new HttpError(429,'The notebook allows thirty new uploads per account per hour. Retry later with the same idempotency key.');}
    if(stored.request_hash!==requestHash)throw new HttpError(409,'This idempotency key already identifies different bytes.');
    return receiptValue(stored,stored.id!==receiptId);
  }
  async function state(project:string){
    const programme=await programmeFor(notebookProject(project));
    // Imported ancestors are evidence, not additional authenticated submissions.
    // A history entry's download must select that exact submitted checkpoint as
    // its head, including when the ancestor was first seen inside a later run.
    const submitted='SELECT c.*,r.bundle_sha256 AS submitted_bundle_sha256,r.created_at AS submitted_at FROM research_notebook_checkpoints c JOIN research_notebook_receipts r ON r.id = (SELECT id FROM research_notebook_receipts WHERE checkpoint_sha256 = c.sha256 ORDER BY created_at ASC,id ASC LIMIT 1)';
    const [rows,oldRows,counts,stored,heads]=await Promise.all([
      db.prepare(`${submitted} WHERE c.project_id = ? AND c.source_support_sha256 = ? ORDER BY r.created_at DESC,c.sha256 DESC LIMIT 50`).bind(project,programme.source_support_sha256).all<any>(),
      db.prepare(`${submitted} WHERE c.project_id = ? AND c.source_support_sha256 <> ? ORDER BY r.created_at DESC,c.sha256 DESC LIMIT 20`).bind(project,programme.source_support_sha256).all<any>(),
      db.prepare('SELECT COUNT(*) AS total,SUM(CASE WHEN source_support_sha256 = ? THEN 1 ELSE 0 END) AS current FROM research_notebook_checkpoints c WHERE project_id = ? AND EXISTS(SELECT 1 FROM research_notebook_receipts r WHERE r.checkpoint_sha256 = c.sha256)').bind(programme.source_support_sha256,project).first<{total:number;current:number}>(),
      db.prepare('SELECT COUNT(*) AS total FROM research_notebook_checkpoints WHERE project_id = ?').bind(project).first<{total:number}>(),
      db.prepare('SELECT h.branch_id,h.head_sha256,h.revision,h.updated_at FROM research_notebook_heads h JOIN research_notebook_checkpoints c ON c.sha256 = h.head_sha256 WHERE h.project_id = ? AND c.source_support_sha256 = ? ORDER BY h.updated_at DESC LIMIT 50').bind(project,programme.source_support_sha256).all()
    ]);
    const present=(row:any)=>{const cp=JSON.parse(row.checkpoint_json),preview=row.evidence_json?JSON.parse(row.evidence_json):{summary:row.summary,unresolved_obligations:[],next_actions:[],assumptions:[],negative_attempt:null,evidence_preview_truncated:true};return {...preview,checkpoint_sha256:row.sha256,bundle_sha256:row.submitted_bundle_sha256,bundle_url:`${NOTEBOOK_ORIGIN}/api/research/v1/bundles/${row.submitted_bundle_sha256}`,parent_checkpoint_sha256:row.parent_sha256,branch_id:row.branch_id,run_id:cp.run_id,created_at:row.submitted_at,recorded_at:cp.created_at,step_count:cp.step_refs.length,checkpoint_quality:cp.checkpoint_quality,checkpoint_method:cp.checkpoint_method,stop_reason:cp.stop_reason,mathematical_authority:'exploration_only',source_support_sha256:row.source_support_sha256,edition:row.edition,stale_source:row.source_support_sha256!==programme.source_support_sha256};};
    const checkpoints=rows.results.map(present),historical=oldRows.results.map(present),objections=checkpoints.flatMap(c=>[...(c.unresolved_obligations??[]).map((statement:string)=>({kind:'unresolved_obligation',statement})),...(c.negative_attempt?[{kind:c.negative_attempt.failure_kind,statement:c.negative_attempt.observed_obstruction}]:[])].map(item=>({...item,checkpoint_sha256:c.checkpoint_sha256,bundle_url:c.bundle_url,source_support_sha256:c.source_support_sha256,edition:c.edition}))).slice(0,40);
    return {schema_version:'openmath-research-state/v1',project_id:project,programme_id:programme.programme_id,edition:programme.edition,source_support_sha256:programme.source_support_sha256,status:(counts?.current??0)>0?'ready_to_continue':'waiting_for_contributor',checkpoint_count:counts?.total??0,current_checkpoint_count:counts?.current??0,stale_checkpoint_count:(counts?.total??0)-(counts?.current??0),stored_checkpoint_count:stored?.total??0,imported_ancestral_checkpoint_count:(stored?.total??0)-(counts?.total??0),last_updated:[checkpoints[0]?.created_at,historical[0]?.created_at].filter(Boolean).sort().at(-1)??null,checkpoints,historical_checkpoints:historical,recent_objections:objections,events:checkpoints.map(c=>({type:'checkpoint_received',checkpoint_sha256:c.checkpoint_sha256,created_at:c.created_at,summary:c.summary,mathematical_authority:'exploration_only'})),heads:heads.results,frontier:programme.frontier,history_truncated:(counts?.current??0)>50,historical_history_truncated:((counts?.total??0)-(counts?.current??0))>20,notebook_url:`${NOTEBOOK_ORIGIN}/research-notebook?project=${project}`,capabilities:{public_read:true,authenticated_append:true,mathematical_acceptance:false,active_run_presence:false,automatic_research:false}};
  }
  async function bundle(hash:string){
    safeHash(hash);const row=await db.prepare('SELECT object_key,byte_length FROM research_notebook_bundles WHERE sha256 = ? AND public_consent = 1').bind(hash).first<{object_key:string;byte_length:number}>();
    if(!row)throw new HttpError(404,'Public research bundle not found.');
    const object=await bucket.get(row.object_key);if(!object)throw new HttpError(503,'The research bundle is temporarily unavailable.');
    const bytes=new Uint8Array(await object.arrayBuffer());if(bytes.length!==row.byte_length)throw new HttpError(503,'The stored research bundle failed its byte check.');
    let parsed:any;try{parsed=JSON.parse(new TextDecoder().decode(bytes));validateBundle(parsed);if(parsed.digest_sha256!==hash)throw Error('hash');}catch{throw new HttpError(503,'The stored research bundle failed its integrity check.');}
    return {bytes,value:parsed};
  }
  return {authenticateToken,listTokens,createToken,revokeToken,append,state,bundle,programme:programmeFor};
}
