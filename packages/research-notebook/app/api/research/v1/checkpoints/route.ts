import {jsonBody} from '@/lib/http';
import {ATLAS_ORIGIN,NOTEBOOK_LIMITS,notebookProject} from '@/lib/research-notebook';
import {researchNotebook,notebookWriter,notebookWriteHeaders,notebookError} from '@/lib/research-notebook-server';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{const input=await jsonBody(request,NOTEBOOK_LIMITS.bundleBytes+65536),project=notebookProject(input?.bundle?.programme?.project_id);const actor=await notebookWriter(request,project);return Response.json(await researchNotebook().append(actor,input),{status:201,headers:notebookWriteHeaders(request)});}catch(error){const response=notebookError(error);for(const [key,value] of Object.entries(notebookWriteHeaders(request)))response.headers.set(key,value);return response;}}
export async function OPTIONS(request:Request){const origin=request.headers.get('origin');if(origin!==ATLAS_ORIGIN)return new Response(null,{status:403});return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600','Vary':'Origin'}});}
