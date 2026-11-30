import {checkOrigin,jsonBody,HttpError} from '@/lib/http';
import {researchNotebook,notebookSession,notebookError} from '@/lib/research-notebook-server';
export const dynamic='force-dynamic';
export async function GET(){try{return Response.json(await researchNotebook().listTokens(await notebookSession()),{headers:{'Cache-Control':'no-store'}});}catch(error){return notebookError(error);}}
export async function POST(request:Request){try{checkOrigin(request);const actor=await notebookSession(),input=await jsonBody(request,4096);let value;if(input.action==='create'){const {action,...args}=input;value=await researchNotebook().createToken(actor,args);}else if(input.action==='revoke'&&Object.keys(input).every(k=>['action','id'].includes(k)))value=await researchNotebook().revokeToken(actor,input.id);else throw new HttpError(400,'Choose create or revoke.');return Response.json(value,{headers:{'Cache-Control':'no-store'}});}catch(error){return notebookError(error);}}
