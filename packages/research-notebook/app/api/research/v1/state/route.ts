import {researchNotebook,notebookPublicHeaders,notebookError} from '@/lib/research-notebook-server';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{return Response.json(await researchNotebook().state(new URL(request.url).searchParams.get('project_id')??''),{headers:notebookPublicHeaders});}catch(error){return notebookError(error,true);}}
