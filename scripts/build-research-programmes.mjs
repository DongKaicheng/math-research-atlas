import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {loadResearchProgrammeRelease,contextProjection,jsonBytes,sha256} from '../lib/research-programmes.mjs';
import {validateProgramme} from '../packages/research-agent/src/protocol.mjs';

function contextDifferences(expected,actual,location='$',differences=[]) {
  if(differences.length>=8||Object.is(expected,actual))return differences;
  if(Array.isArray(expected)&&Array.isArray(actual)){
    for(let i=0;i<Math.max(expected.length,actual.length)&&differences.length<8;i++)contextDifferences(expected[i],actual[i],location+'['+i+']',differences);
  }else if(expected&&actual&&typeof expected==='object'&&typeof actual==='object'&&!Array.isArray(expected)&&!Array.isArray(actual)){
    for(const key of new Set([...Object.keys(expected),...Object.keys(actual)])){
      contextDifferences(expected[key],actual[key],location+'.'+key,differences);
      if(differences.length>=8)break;
    }
  }else{
    const short=value=>{const text=JSON.stringify(value)??'undefined';return text.length>180?text.slice(0,177)+'...':text;};
    differences.push(location+': expected '+short(expected)+'; actual '+short(actual));
  }
  return differences;
}

export async function buildResearchProgrammes({root,output,base='',foundationsProgramme}) {
  const {registry,programmes}=await loadResearchProgrammeRelease(root);
  const agentPath=base+'/agents/research-agent/v'+registry.agent_version+'/';
  const directory={schema_version:'openmath-research-directory/v1',release:registry.release,agent:{version:registry.agent_version,package_url:agentPath+'openmath-research-agent.zip',readme_url:agentPath+'README.md',manifest_url:agentPath+'manifest.json',source_url:'https://github.com/DongKaicheng/math-research-atlas/tree/main/packages/research-agent'},notebook:registry.notebook,programmes:[]};
  for(const {entry,programme,bytes} of programmes) {
    validateProgramme(programme);
    const target=path.join(output,'projects',programme.project_id,'collaboration');
    const current=JSON.parse(await readFile(path.join(target,'tasks.json'),'utf8'));
    const currentContext=contextProjection(current),currentHash=sha256(jsonBytes(currentContext));
    if(currentHash!==entry.context_sha256){
      let detail;
      try{
        const bound=programme.source_refs.find(source=>source.id==='source-context');
        if(!bound||bound.sha256!==entry.context_sha256)throw Error('The programme has no matching frozen context binding');
        const expectedBytes=await readFile(path.join(root,'public',new URL(bound.url).pathname.slice(1)));
        if(sha256(expectedBytes)!==entry.context_sha256)throw Error('Frozen context bytes differ from the registry');
        const differences=contextDifferences(JSON.parse(expectedBytes),currentContext);
        detail=differences.length?differences.join('\n'):'Serialized context differs without a semantic field difference; check object key order.';
      }catch(error){detail='Unable to compare frozen context: '+error.message;}
      throw Error('Research context changed. Review and freeze a new context release for '+programme.project_id+'\nExpected context SHA-256: '+entry.context_sha256+'\nActual context SHA-256: '+currentHash+'\nFirst context differences (at most 8):\n'+detail);
    }
    for(const source of programme.source_refs){const local=path.join(output,new URL(source.url).pathname.slice(1));const data=await readFile(local);if(data.length!==source.byte_length||sha256(data)!==source.sha256)throw Error('Research context source differs: '+source.id);}
    await writeFile(path.join(target,'programme.json'),bytes);
    const state={schema_version:'openmath-research-state/v1',project_id:programme.project_id,programme_id:programme.programme_id,edition:programme.edition,source_support_sha256:programme.source_support_sha256,status:'live_state_not_loaded',publication_state:'exploration_only',state_url:registry.notebook.api_base+'/state?project_id='+encodeURIComponent(programme.project_id),notebook_url:registry.notebook.workspace_url+'?project='+encodeURIComponent(programme.project_id),transport:registry.notebook.status,checkpoint_count:null,last_updated:null,checkpoints:[],events:[],frontier:programme.frontier};
    await writeFile(path.join(target,'research-state.json'),jsonBytes(state));
    directory.programmes.push({project_id:programme.project_id,programme_id:programme.programme_id,title:programme.title,edition:programme.edition,source_support_sha256:programme.source_support_sha256,manifest_url:base+'/projects/'+programme.project_id+'/collaboration/programme.json',state_url:base+'/projects/'+programme.project_id+'/collaboration/research-state.json'});
  }
  if(foundationsProgramme) directory.programmes.push(foundationsProgramme);
  await writeFile(path.join(output,'collaboration/research-programmes.json'),jsonBytes(directory));
  return directory;
}
