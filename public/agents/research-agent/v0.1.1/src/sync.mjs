import { digest, invariant, safeURL, LIMITS } from './protocol.mjs';
import { validateBundle, fetchBounded, atomicJSON } from './runtime.mjs';

export const NOTEBOOK_ORIGIN='https://kaicheng-math-atlas.spectacularsheep.chatgpt.site';
function endpoint(origin,route){const root=safeURL(origin);invariant(root.pathname==='/'&&!root.search&&!root.hash,'Notebook origin must contain only an HTTPS origin');return new URL(route,root).href;}
export async function getNotebookState(project_id,{origin=NOTEBOOK_ORIGIN,fetchImpl=fetch}={}){
  const bytes=await fetchBounded(endpoint(origin,'/api/research/v1/state?project_id='+encodeURIComponent(project_id)),4*1024*1024,fetchImpl);return JSON.parse(bytes.toString('utf8'));
}
export async function downloadBundle(bundle_sha256,{origin=NOTEBOOK_ORIGIN,fetchImpl=fetch}={}){
  invariant(/^[a-f0-9]{64}$/.test(bundle_sha256),'Invalid shared bundle hash');const bytes=await fetchBounded(endpoint(origin,'/api/research/v1/bundles/'+bundle_sha256),Math.ceil(LIMITS.totalBytes*1.5)+4*1024*1024,fetchImpl);const body=JSON.parse(bytes.toString('utf8'));const bundle=body.bundle??body;validateBundle(bundle);invariant(bundle.digest_sha256===bundle_sha256,'Downloaded bundle hash does not match request');return bundle;
}
export async function syncWorkspace(workspace,{origin=NOTEBOOK_ORIGIN,token,public_consent=false,share_usage=false,usage_public_consent=false,fetchImpl=fetch,expected_head}={}){
  invariant(public_consent===true,'Public sharing requires explicit --public-consent; inspect the exported bundle first');
  invariant(typeof token==='string'&&token.length>=16,'Set OPENMATH_NOTEBOOK_TOKEN locally; never put the token in a bundle');
  const bundle=await workspace.exportBundle({share_usage});const validated=validateBundle(bundle);
  // Export may redact usage and rehash the entire checkpoint ancestry. Bind the
  // append to this exported head's exact parent, not a private local pointer or
  // the last sync receipt. Freshly resumed clients need no previous sync state.
  const publishedParent=validated.checkpoints.get(bundle.head_checkpoint_sha256).parent_checkpoint_sha256;
  invariant(expected_head===undefined||expected_head===publishedParent,'expected_head must match the exported checkpoint parent; no submission was sent');
  // The same immutable payload produces the same retry key. A timeout never advances a shared pointer.
  const idempotency_key='bundle-'+bundle.digest_sha256;
  const actualUsage=bundle.checkpoints.some(c=>c.value.usage.length>0);
  invariant(!actualUsage||usage_public_consent===true,'Sharing usage requires explicit --usage-public-consent');
  const payload={bundle,idempotency_key,public_consent:true,expected_head:publishedParent,...(actualUsage?{usage_public_consent:true}:{})};
  invariant(Buffer.byteLength(JSON.stringify(payload))<=2*1024*1024,'The hosted notebook accepts at most 2 MiB per upload. Your local bundle is preserved; use the existing reviewed GitHub contribution flow for larger evidence.');
  const response=await fetchImpl(endpoint(origin,'/api/research/v1/checkpoints'),{method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(payload)});
  if(!response.ok)throw new Error(`Notebook submission failed (${response.status}); local evidence is retained and no receipt is assumed`);
  const body=await response.json();const receipt=body.receipt??body;
  invariant(receipt&&typeof receipt.receipt_id==='string'&&receipt.receipt_id.length>0&&receipt.bundle_sha256===bundle.digest_sha256&&receipt.checkpoint_sha256===bundle.head_checkpoint_sha256&&receipt.project_id===bundle.programme.project_id&&receipt.programme_id===bundle.programme.programme_id,'Notebook returned an invalid or mismatched durable receipt');
  const saved={schema_version:'openmath-research-sync-receipt/v1',origin,bundle_sha256:bundle.digest_sha256,receipt};
  await workspace.lock(async()=>{
    const file=workspace.file('sync-receipts',digest(saved)+'.json');await atomicJSON(file,saved);
    await atomicJSON(workspace.file('last-sync.json'),saved);
  });
  return saved;
}
