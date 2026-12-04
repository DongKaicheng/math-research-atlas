import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {RESEARCH_PROJECTS,RESEARCH_TITLES,contextProjection,jsonBytes,sha256} from '../lib/research-programmes.mjs';
import {sourceSupportSha256,validateProgramme} from '../packages/research-agent/src/protocol.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const release=process.argv[2];
const reuseSelections=process.argv[3]==='--reuse-frozen-selections';
if(process.argv.length>3 && (!reuseSelections || process.argv.length!==4))throw Error('Unexpected freeze option');
if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+$/.test(release??'')) throw Error('Usage: node scripts/freeze-research-programmes.mjs YYYY-MM-DD-name');
const directory=path.join(root,'public/collaboration/releases',release);
try {await access(directory);throw Error('A research context release is immutable; select a new release.');} catch(error){if(error.code!=='ENOENT')throw error;}
const origin='https://openmath-atlas.org';
// A source-context release does not change the deployed runtime or notebook.
const previousRegistry=JSON.parse(await readFile(path.join(root,'content/research-programmes.json'),'utf8'));
if(previousRegistry.schema_version!=='openmath-research-registry/v1'||!previousRegistry.agent_version||!previousRegistry.notebook?.origin||!/^[A-Za-z0-9._-]+$/.test(previousRegistry.release??''))throw Error('The current research runtime and notebook configuration must be present before freezing sources.');
const notebook=previousRegistry.notebook.origin;
const prepared=[];
for(const project of RESEARCH_PROJECTS) {
  const inventory=JSON.parse(await readFile(path.join(root,'dist/projects',project,'collaboration/tasks.json'),'utf8'));
  if(inventory.project!==project)throw Error('Built source inventory mismatch');
  const context=contextProjection(inventory),contextBytes=jsonBytes(context);
  const previous=previousRegistry.projects?.[project];
  const previousSelection=previousRegistry.selection_releases?.[project]??previousRegistry.release;
  if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+$/.test(previousSelection))throw Error('Unsafe previous release selection: '+project);
  if(previous?.context_sha256===sha256(contextBytes)){
    // Exact reuse keeps other projects' checkpoint support hashes stable.
    const oldDirectory=path.join(root,'public/collaboration/releases',previousSelection,project);
    const bytes=await readFile(path.join(oldDirectory,'programme.json'));
    if(sha256(bytes)!==previous.sha256)throw Error('Previous research programme differs from its registry: '+project);
    const programme=JSON.parse(bytes);validateProgramme(programme);
    if(programme.project_id!==project||programme.programme_id!==previous.programme_id||programme.programme_id!==project+'-research'||programme.edition!==inventory.edition)throw Error('Previous research programme scope mismatch: '+project);
    // Earlier mixed selections may contain only the original programme. Its
    // bound context URL, rather than the selection directory, is authoritative.
    const contextSource=programme.source_refs.find(source=>source.id==='source-context');
    if(!contextSource||contextSource.sha256!==previous.context_sha256)throw Error('Previous research context binding differs from its registry: '+project);
    const oldContext=await readFile(path.join(root,'public',new URL(contextSource.url).pathname.slice(1)));
    if(sha256(oldContext)!==previous.context_sha256)throw Error('Previous research context differs from its registry: '+project);
    for(const source of programme.source_refs){
      const exact=await readFile(path.join(root,'public',new URL(source.url).pathname.slice(1)));
      if(exact.length!==source.byte_length||sha256(exact)!==source.sha256)throw Error('Previous research source differs: '+project+'/'+source.id);
    }
    prepared.push({project,programme,bytes,contextBytes:oldContext,copies:[],reused:true,previousSelection});
    continue;
  }
  const fixed=`${origin}/collaboration/releases/${release}/${project}/`;
  const sources=[{id:'source-context',url:fixed+'context.json',sha256:sha256(contextBytes),byte_length:contextBytes.length,media_type:'application/json'}];
  const priorTex=new Map();
  if(project==='adelic-riemann-roch' && previous){
    const previousPath=path.join(root,'public/collaboration/releases',previousSelection,project,'programme.json');
    const priorBytes=await readFile(previousPath);
    if(sha256(priorBytes)!==previous.sha256)throw Error('Previous research programme differs from its registry: '+project);
    const programme=JSON.parse(priorBytes);
    validateProgramme(programme);
    if(programme.project_id!==project||programme.programme_id!==previous.programme_id)throw Error('Previous research programme scope mismatch: '+project);
    for(const ref of programme.source_refs){
      if(ref.media_type==='text/x-tex')priorTex.set(ref.sha256,ref);
    }
  }
  const copies=[],mapping=[],seen=new Set();
  for(const source of inventory.sourceBindings.files.filter(s=>s.path.endsWith('.tex')&&s.bytes<=300000)) {
    if(seen.has(source.sha256))continue;
    if(source.path.startsWith('/')||source.path.split('/').includes('..'))throw Error('Unsafe fixed source path');
    const nestedSource=project==='adelic-riemann-roch' && (/^local-theory\/editions\/core-revision-02-2026-12-04\/source\/[a-zA-Z0-9_/-]+\.tex$/.test(source.path)||/^guide\/editions\/\d{4}-\d{2}-\d{2}\/guide\.tex$/.test(source.path));
    const folder=nestedSource?path.join(root,'public/projects',project):path.join(root,'public/projects',project,'editions',inventory.edition);
    const bytes=await readFile(path.join(folder,source.path));
    if(bytes.length!==source.bytes||sha256(bytes)!==source.sha256)throw Error('Source byte mismatch '+source.path);
    seen.add(source.sha256);
    const name=source.sha256+'.tex',id='source-'+source.sha256.slice(0,16);
    const prior=priorTex.get(source.sha256);
    if(prior){
      const url=new URL(prior.url);
      const priorPath=new RegExp('^/collaboration/releases/[a-z0-9-]+/'+project+'/sources/'+source.sha256+'\\.tex$');
      if(prior.id!==id||url.origin!==origin||url.search||url.hash||!priorPath.test(url.pathname))throw Error('Invalid frozen TeX source: '+id);
      const existing=await readFile(path.join(root,'public',url.pathname.slice(1)));
      if(existing.length!==prior.byte_length||!bytes.equals(existing))throw Error('Previous research source differs: '+project+'/'+id);
      sources.push(prior);
    }else{
      sources.push({id,url:fixed+'sources/'+name,sha256:source.sha256,byte_length:bytes.length,media_type:'text/x-tex'});
      copies.push({name,bytes});
    }
    mapping.push({id,original_path:source.path,original_url:source.url.replace(/^https:\/\/dongkaicheng\.github\.io\/math-research-atlas/,'https://openmath-atlas.org'),role:source.role,sha256:source.sha256});
  }
  const frontier=inventory.tasks.map(item=>({id:item.id,statement:item.statement||item.summary,status:'open',source_ids:['source-context',...sources.filter(s=>s.id!=='source-context'&&(item.sourceFiles??[]).some(f=>f.sha256===s.sha256)).map(s=>s.id)],source_status:item.sourceStatus??item.status,permanent_id:item.permanentId??null,source_entry_url:(item.sourceUrl??'').replace(/^https:\/\/dongkaicheng\.github\.io\/math-research-atlas/,'https://openmath-atlas.org')}));
  const programme={schema_version:'openmath-research-programme/v1',project_id:project,programme_id:project+'-research',edition:inventory.edition,title:RESEARCH_TITLES[project],objective:'Continue the published '+RESEARCH_TITLES[project]+' programme. Use its precise assumptions, known results and obstructions to select a useful next research step. Preserve unfinished work for the next participant.',source_refs:sources,source_support_sha256:'',frontier,notebook_url:notebook,source_mapping:mapping,presentation_revision:inventory.presentationRevision??null,context_release:release,omissions:[{description:'The complete mathematical corpus, bibliography and larger proof dependencies are not loaded by this starter context.',retrieval_pointer:`${origin}/projects/${project}/collaboration/tasks.json`,reason:'A finite research run needs selective recovery. The context file supplies exact source URLs, hashes, scope and known cases for every listed entry.',effect_on_claims:'Read every additional prerequisite needed for the selected argument. Missing hypotheses or evidence remain unresolved obligations; this context never certifies a proof.'}],authority:{source:'Existing fixed mathematical editions and exact cited sources.',exploration:'All runner output and shared notebook records are unreviewed exploration.',acceptance:'Existing exact-revision project review and publication process.',license:'The MIT licence applies to agent code only. Copied mathematical sources retain their existing terms.'}};
  programme.source_support_sha256=sourceSupportSha256(programme);validateProgramme(programme);
  prepared.push({project,programme,bytes:jsonBytes(programme),contextBytes,copies,reused:false});
}
for(const item of prepared){if(reuseSelections&&item.reused)continue;const dir=path.join(directory,item.project);await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'context.json'),item.contextBytes);if(item.copies.length)await mkdir(path.join(dir,'sources'));for(const f of item.copies)await writeFile(path.join(dir,'sources',f.name),f.bytes);await writeFile(path.join(dir,'programme.json'),item.bytes);}
await mkdir(directory,{recursive:true});
await writeFile(path.join(directory,'README.md'),`# Research programme selection ${release}

This directory selects immutable source-bound programmes. Its registry release may contain programmes with different original \`context_release\` values. When a project's exact context hash is unchanged, its existing programme and context bytes are reused without changing their source URLs, source-support hash or original context release. This keeps that project's existing checkpoints bound to the same sources. No duplicate source copies are created for reused programmes. When present, the registry’s \`selection_releases\` gives the original directory for each fully reused selection.

Changed contexts receive a new source-bound programme. Existing content-addressed AVB TeX sources keep their immutable URLs when their bytes match the fixed edition. All referenced bytes are verified before this selection is written. Mathematical editions, permanent identities and acceptance statuses retain their existing authority.

| Project | Selection | Original context release |
| --- | --- | --- |
${prepared.map(item=>`| ${item.project} | ${item.reused?'Exact immutable reuse':'New context'} | ${item.programme.context_release??'Recorded in the original programme'} |`).join('\n')}
`);
const registry={...previousRegistry,release,projects:Object.fromEntries(prepared.map(p=>[p.project,{programme_id:p.programme.programme_id,sha256:sha256(p.bytes),context_sha256:sha256(p.contextBytes)}]))};
delete registry.selection_releases;
if(reuseSelections){
  const selected=prepared.filter(item=>item.reused).map(item=>[item.project,item.previousSelection]);
  if(selected.length)registry.selection_releases=Object.fromEntries(selected);
}
await writeFile(path.join(root,'content/research-programmes.json'),jsonBytes(registry));
console.log(JSON.stringify({release,projects:prepared.map(p=>({project:p.project,reused:p.reused,context_release:p.programme.context_release,source_support_sha256:p.programme.source_support_sha256,source_bytes:p.programme.source_refs.reduce((n,s)=>n+s.byte_length,0)}))},null,2));
