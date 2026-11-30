import readline from 'node:readline';
import { capabilities } from './runtime.mjs';
import { VERSION } from './protocol.mjs';

const tools=[
  {name:'research_get_programme',description:'Read the pinned programme, scope and actual runtime capabilities. This grants exploration authority only.',inputSchema:{type:'object',properties:{},additionalProperties:false}},
  {name:'research_get_context',description:'Read a bounded navigation overview of exact sources, recent argument summaries and unresolved obligations. Default at most 24 KiB. Full evidence and omitted hypotheses remain binding; retrieve exact relevant ranges before drawing a conclusion.',inputSchema:{type:'object',properties:{mode:{enum:['overview','full']},max_bytes:{type:'integer',minimum:1,maximum:25165824},recent_steps:{type:'integer',minimum:0,maximum:20}},additionalProperties:false}},
  {name:'research_get_source',description:'Read an exact hashed source in UTF-8 byte ranges, default 16 KiB. Returns the next byte offset and explicit omission metadata. Retrieve all hypotheses/dependencies relevant to a claim.',inputSchema:{type:'object',properties:{source_id:{type:'string'},offset:{type:'integer',minimum:0},max_bytes:{type:'integer',minimum:4,maximum:131072}},required:['source_id'],additionalProperties:false}},
  {name:'research_get_artifact',description:'Read an exact recovered argument or step record by SHA-256 in bounded UTF-8 byte ranges. Rejects objects outside the recovered programme.',inputSchema:{type:'object',properties:{sha256:{type:'string',pattern:'^[a-f0-9]{64}$'},offset:{type:'integer',minimum:0},max_bytes:{type:'integer',minimum:4,maximum:131072}},required:['sha256'],additionalProperties:false}},
  {name:'research_get_history',description:'Page through exact references for older arguments and objections omitted from the bounded overview. Retrieve full records by their hashes.',inputSchema:{type:'object',properties:{offset:{type:'integer',minimum:0},limit:{type:'integer',minimum:1,maximum:100}},additionalProperties:false}},
  {name:'research_record_step',description:'Save a source-bound explicit argument, partial result, objection or useful failed attempt immediately. Record only public-ready research prose, never secrets or hidden chain-of-thought. Stable idempotency keys make identical retries safe.',inputSchema:{type:'object',properties:{idempotency_key:{type:'string'},summary:{type:'string'},artifact:{type:'object',properties:{title:{type:'string'},media_type:{enum:['text/plain','text/markdown','application/json','text/x-tex']},text:{type:'string'}},required:['title','media_type','text'],additionalProperties:false},source_ids:{type:'array',items:{type:'string'}},used_artifact_sha256:{type:'array',items:{type:'string'}},assumptions:{type:'array',items:{type:'string'}},unresolved_obligations:{type:'array',items:{type:'string'}},next_actions:{type:'array',items:{type:'string'}},status:{enum:['open','candidate','blocked','superseded','withdrawn']},negative_attempt:{type:'object',properties:{scope:{type:'string'},attempt:{type:'string'},failure_kind:{enum:['not_solved','method_obstruction','counterexample_candidate','execution_failure']},observed_obstruction:{type:'string'},reopen_when:{type:'string'}},required:['scope','attempt','failure_kind','observed_obstruction','reopen_when'],additionalProperties:false}},required:['idempotency_key','summary','artifact','source_ids','assumptions','unresolved_obligations','next_actions','status'],additionalProperties:false}},
  {name:'research_checkpoint',description:'Mechanically persist a portable handoff using zero model calls. Completion of a run never means the mathematical target is solved.',inputSchema:{type:'object',properties:{stop_reason:{enum:['checkpoint','completed','budget_limit','user_stop','blocked','interrupted','execution_failure']},emergency:{type:'boolean'},interrupted_step:{type:['string','null']}},additionalProperties:false}},
  {name:'research_request_stop',description:'Stop the local command runner; preserve already durable arguments in an emergency checkpoint.',inputSchema:{type:'object',properties:{},additionalProperties:false}}
];
export async function serveMCP(workspace,{input=process.stdin,output=process.stdout}={}){
  const lines=readline.createInterface({input,crlfDelay:Infinity});
  const send=value=>output.write(JSON.stringify(value)+'\n');
  for await(const line of lines){let request;try{
    if(Buffer.byteLength(line)>3*1024*1024)throw new Error('MCP request too large');request=JSON.parse(line);if(!Object.hasOwn(request,'id'))continue;
    let result;
    if(request.method==='initialize')result={protocolVersion:['2024-11-05','2025-03-26','2025-06-18'].includes(request.params?.protocolVersion)?request.params.protocolVersion:'2025-03-26',capabilities:{tools:{listChanged:false}},serverInfo:{name:'openmath-research-agent',version:VERSION},instructions:'Use your current AI client to conduct bounded research. This server stores exact sources and durable arguments; it does not control your model subscription or confer proof acceptance. Read context, record meaningful deltas promptly, and checkpoint before stopping.'};
    else if(request.method==='ping')result={};
    else if(request.method==='tools/list')result={tools};
    else if(request.method==='tools/call'){
      const {name,arguments:args={}}=request.params??{};let value;
      try{
        if(name==='research_get_programme'){const state=await workspace.state();value={programme:state.programme,budget:state.budget,capabilities:capabilities()};}
        else if(name==='research_get_context')value=await workspace.context(args);
        else if(name==='research_get_source')value=await workspace.readSource(args);
        else if(name==='research_get_artifact')value=await workspace.readObject(args);
        else if(name==='research_get_history')value=await workspace.history(args);
        else if(name==='research_record_step')value=await workspace.recordStep(args);
        else if(name==='research_checkpoint')value=await workspace.checkpoint(args);
        else if(name==='research_request_stop')value=await workspace.requestStop();
        else throw new Error('Unknown research tool');
        result={content:[{type:'text',text:JSON.stringify(value)}]};
      }catch(error){result={isError:true,content:[{type:'text',text:error.message}]};}
    }else {send({jsonrpc:'2.0',id:request.id,error:{code:-32601,message:'Method not found'}});continue;}
    send({jsonrpc:'2.0',id:request.id,result});
  }catch(error){send({jsonrpc:'2.0',id:request?.id??null,error:{code:-32600,message:error.message}});}}
}
