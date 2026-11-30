import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {RESEARCH_PROJECTS,RESEARCH_TITLES,contextProjection,jsonBytes,sha256} from '../lib/research-programmes.mjs';
import {sourceSupportSha256,validateProgramme} from '../packages/research-agent/src/protocol.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const release=process.argv[2];
if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+$/.test(release??'')) throw Error('Usage: node scripts/freeze-research-programmes.mjs YYYY-MM-DD-name');
const directory=path.join(root,'public/collaboration/releases',release);
try {await access(directory);throw Error('A research context release is immutable; select a new release.');} catch(error){if(error.code!=='ENOENT')throw error;}
const origin='https://openmath-atlas.org';
const notebook='https://kaicheng-math-atlas.spectacularsheep.chatgpt.site';
const prepared=[];
for(const project of RESEARCH_PROJECTS) {
  const inventory=JSON.parse(await readFile(path.join(root,'dist/projects',project,'collaboration/tasks.json'),'utf8'));
  if(inventory.project!==project)throw Error('Built source inventory mismatch');
  const context=contextProjection(inventory),contextBytes=jsonBytes(context);
  const fixed=`${origin}/collaboration/releases/${release}/${project}/`;
  const sources=[{id:'source-context',url:fixed+'context.json',sha256:sha256(contextBytes),byte_length:contextBytes.length,media_type:'application/json'}];
  const copies=[],mapping=[],seen=new Set();
  for(const source of inventory.sourceBindings.files.filter(s=>s.path.endsWith('.tex')&&s.bytes<=300000)) {
    if(seen.has(source.sha256))continue;
    if(source.path.startsWith('/')||source.path.split('/').includes('..'))throw Error('Unsafe fixed source path');
    const bytes=await readFile(path.join(root,'public/projects',project,'editions',inventory.edition,source.path));
    if(bytes.length!==source.bytes||sha256(bytes)!==source.sha256)throw Error('Source byte mismatch '+source.path);
    seen.add(source.sha256);
    const name=source.sha256+'.tex',id='source-'+source.sha256.slice(0,16);
    sources.push({id,url:fixed+'sources/'+name,sha256:source.sha256,byte_length:bytes.length,media_type:'text/x-tex'});
    copies.push({name,bytes});
    mapping.push({id,original_path:source.path,original_url:source.url.replace(/^https:\/\/dongkaicheng\.github\.io\/math-research-atlas/,'https://openmath-atlas.org'),role:source.role,sha256:source.sha256});
  }
  const frontier=inventory.tasks.map(item=>({id:item.id,statement:item.statement||item.summary,status:'open',source_ids:['source-context',...sources.filter(s=>s.id!=='source-context'&&(item.sourceFiles??[]).some(f=>f.sha256===s.sha256)).map(s=>s.id)],source_status:item.sourceStatus??item.status,permanent_id:item.permanentId??null,source_entry_url:(item.sourceUrl??'').replace(/^https:\/\/dongkaicheng\.github\.io\/math-research-atlas/,'https://openmath-atlas.org')}));
  const programme={schema_version:'openmath-research-programme/v1',project_id:project,programme_id:project+'-research',edition:inventory.edition,title:RESEARCH_TITLES[project],objective:'Continue the published '+RESEARCH_TITLES[project]+' programme. Use its precise assumptions, known results and obstructions to select a useful next research step. Preserve unfinished work for the next participant.',source_refs:sources,source_support_sha256:'',frontier,notebook_url:notebook,source_mapping:mapping,presentation_revision:inventory.presentationRevision??null,context_release:release,omissions:[{description:'The complete mathematical corpus, bibliography and larger proof dependencies are not loaded by this starter context.',retrieval_pointer:`${origin}/projects/${project}/collaboration/tasks.json`,reason:'A finite research run needs selective recovery. The context file supplies exact source URLs, hashes, scope and known cases for every listed entry.',effect_on_claims:'Read every additional prerequisite needed for the selected argument. Missing hypotheses or evidence remain unresolved obligations; this context never certifies a proof.'}],authority:{source:'Existing fixed mathematical editions and exact cited sources.',exploration:'All runner output and shared notebook records are unreviewed exploration.',acceptance:'Existing exact-revision project review and publication process.',license:'The MIT licence applies to agent code only. Copied mathematical sources retain their existing terms.'}};
  programme.source_support_sha256=sourceSupportSha256(programme);validateProgramme(programme);
  prepared.push({project,programme,bytes:jsonBytes(programme),contextBytes,copies});
}
for(const item of prepared){const dir=path.join(directory,item.project);await mkdir(path.join(dir,'sources'),{recursive:true});await writeFile(path.join(dir,'context.json'),item.contextBytes);for(const f of item.copies)await writeFile(path.join(dir,'sources',f.name),f.bytes);await writeFile(path.join(dir,'programme.json'),item.bytes);}
const registry={schema_version:'openmath-research-registry/v1',release,agent_version:'0.1.0',notebook:{status:'deployment_pending',origin:notebook,workspace_url:notebook+'/research-notebook',api_base:notebook+'/api/research/v1'},projects:Object.fromEntries(prepared.map(p=>[p.project,{programme_id:p.programme.programme_id,sha256:sha256(p.bytes),context_sha256:sha256(p.contextBytes)}]))};
await writeFile(path.join(root,'content/research-programmes.json'),jsonBytes(registry));
console.log(JSON.stringify({release,projects:prepared.map(p=>({project:p.project,source_support_sha256:p.programme.source_support_sha256,source_bytes:p.programme.source_refs.reduce((n,s)=>n+s.byte_length,0)}))},null,2));
