export class HttpError extends Error { constructor(public status:number,message:string){super(message);} }
export async function jsonBody(request:Request,limit=2100000):Promise<any>{
  if(!request.headers.get('content-type')?.toLowerCase().includes('application/json'))throw new HttpError(415,'Use application/json.');
  const reader=request.body?.getReader();if(!reader)throw new HttpError(400,'Request body is empty.');
  let size=0;const chunks:Uint8Array[]=[];
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw new HttpError(413,'Request is too large.');}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
  try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw new HttpError(400,'Invalid JSON.');}
}
export function checkOrigin(request:Request){
  const origin=request.headers.get('origin');
  if(origin&&origin!==new URL(request.url).origin)throw new HttpError(403,'Cross-origin writes are not permitted.');
}
export function failure(error:unknown){
  const status=error instanceof HttpError?error.status:400;
  const message=error instanceof Error?error.message:'Request could not be completed.';
  return Response.json({error:message},{status,headers:{'Cache-Control':'no-store'}});
}
