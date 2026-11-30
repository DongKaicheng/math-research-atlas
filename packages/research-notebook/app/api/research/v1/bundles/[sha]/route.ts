import {researchNotebook,notebookPublicHeaders,notebookError} from '@/lib/research-notebook-server';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{sha:string}>}){try{const {sha}=await params;const result=await researchNotebook().bundle(sha);return new Response(result.bytes,{headers:{...notebookPublicHeaders,'Content-Type':'application/json; charset=utf-8','Content-Disposition':`attachment; filename="openmath-research-${sha.slice(0,16)}.json"`}});}catch(error){return notebookError(error,true);}}
