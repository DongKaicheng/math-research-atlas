import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '@/app/chatgpt-auth';
import {HttpError,checkOrigin} from './http';
import {createResearchNotebook,loadPublishedResearchProgramme,ATLAS_ORIGIN,NOTEBOOK_ORIGIN,type NotebookPrincipal} from './research-notebook';

export function researchNotebook(){
  if(!env.DB||!env.BUCKET)throw new HttpError(503,'Research notebook storage is temporarily unavailable.');
  return createResearchNotebook({db:env.DB,bucket:env.BUCKET,loadProgramme:loadPublishedResearchProgramme});
}
export async function notebookSession():Promise<NotebookPrincipal>{
  const user=await getChatGPTUser();if(!user)throw new HttpError(401,'Sign in with ChatGPT to contribute or manage a notebook token.');
  return {userId:user.userId};
}
export async function notebookWriter(request:Request,project:string):Promise<NotebookPrincipal>{
  const authorization=request.headers.get('authorization');
  if(authorization){
    const origin=request.headers.get('origin');
    if(origin&&![ATLAS_ORIGIN,NOTEBOOK_ORIGIN,new URL(request.url).origin].includes(origin))throw new HttpError(403,'This origin is not permitted to write to the notebook.');
    const match=/^Bearer (omrn_[A-Za-z0-9_-]{43})$/.exec(authorization);
    if(!match)throw new HttpError(401,'A project-scoped notebook bearer token is required.');
    return researchNotebook().authenticateToken(match[1],project);
  }
  checkOrigin(request);return notebookSession();
}
export const notebookPublicHeaders={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export function notebookError(error:unknown,publicRead=false){
  const status=error instanceof HttpError?error.status:500;
  const message=error instanceof HttpError?error.message:'The research notebook could not complete this request.';
  return Response.json({error:message},{status,headers:publicRead?notebookPublicHeaders:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
export function notebookWriteHeaders(request:Request){
  const origin=request.headers.get('origin');return {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(origin===ATLAS_ORIGIN?{'Access-Control-Allow-Origin':origin,'Vary':'Origin'}:{})};
}
