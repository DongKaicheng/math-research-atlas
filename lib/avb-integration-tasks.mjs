import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {guidePath,localPath,guideEdition,localEdition,projectPath as P} from './avb-integration.mjs';

const tasks=[
  {id:'local-proper-recipient',sourceProject:'NA_ANALYTIC_ARAK',sourceEdition:localEdition,
   source:localPath+'/chapters/proper_projection_and_actual_return/',label:'r10pmp:proper-projection',
   title:'Audit the proper projection formula and its return locus',
   input:'A proper map in the source theorem, an admissible factor on the target, and the specified source current.',
   output:'Identify the target current module for the projection formula. Check whether the literal pushed curvature is an actual form and justify return to the arithmetic Chow ring on that locus.',
   deliverable:'A source-labelled verification, or a counterexample to a proposed weakening, identifying the first missing admissibility step.'},
  {id:'secondary-boundary-comparison',sourceProject:'AVB and NA_ANALYTIC_ARAK',sourceEdition:guideEdition,
   source:guidePath+'/',label:'secondary-kernel',title:'Compare the original secondary boundaries',
   input:'A common recipient, a specified finite list of representatives and both original boundary subgroups.',
   output:'Check descent of the prescribed map and compute the kernel in this domain, including any surviving closed class.',
   deliverable:'A verified inclusion of boundary subgroups or an explicit failure, with the map and both quotients written out.'},
  {id:'arithmetic-point-computation',sourceProject:'AVB and NA_ANALYTIC_ARAK',sourceEdition:guideEdition,
   source:guidePath+'/',label:'point-quotient',title:'Check the arithmetic-point calculation',
   input:'A rationally weighted finite list of lattice changes and one real archimedean metric coordinate over the rational field.',
   output:'Compute the global degree, its principal kernel and the effect of first taking one local arithmetic quotient.',
   deliverable:'A reproducible calculation with the finite valuation, archimedean factor, named frame and separate local and global relations.'},
];
export async function appendInterfaceTasks({root,origin,base,addTask,bindings}) {
  for(const task of tasks) {
    const target=task.source+'#'+task.label;
    const relative=(task.source+'index.html').slice(P.length+1);
    const bytes=await readFile(path.join(root,'public',P.slice(1),relative));
    const html=bytes.toString('utf8');
    if(!html.includes('id="'+task.label+'"'))throw Error('Missing task source anchor '+target);
    const digest=createHash('sha256').update(bytes).digest('hex');
    const file={path:relative,url:origin+P+'/'+relative,bytes:bytes.length,sha256:digest,role:'Edition-scoped reading source'};
    bindings.set(relative,file);
    let sourceFiles=[{url:file.url,sha256:digest,label:task.sourceProject+' · '+task.sourceEdition,locator:task.label}];
    if(task.sourceProject==='NA_ANALYTIC_ARAK'){
      const labels=JSON.parse(await readFile(path.join(root,'public',localPath.slice(1),'labels.json'),'utf8'));
      const entry=labels[task.label],texName=localPath.slice(P.length+1)+'/source/'+entry.source;
      const tex=await readFile(path.join(root,'public',P.slice(1),texName));
      const digest=createHash('sha256').update(tex).digest('hex');
      if (digest!==entry.sourceSHA256)throw Error('Local proof source hash differs from label index');
      const texFile={path:texName,url:origin+P+'/'+texName,bytes:tex.length,sha256:digest,role:'Local monograph proof source'};
      bindings.set(texName,texFile);sourceFiles.push({url:texFile.url,sha256:digest,label:'Local monograph chapter LaTeX',locator:task.label});
    }
    if(task.source===guidePath+'/'){
      const texName=guidePath.slice(P.length+1)+'/guide.tex';
      const tex=await readFile(path.join(root,'public',P.slice(1),texName));
      const texFile={path:texName,url:origin+P+'/'+texName,bytes:tex.length,sha256:createHash('sha256').update(tex).digest('hex'),role:'Common guide mathematical source'};
      bindings.set(texName,texFile);sourceFiles.push({url:texFile.url,sha256:texFile.sha256,label:'Complete LaTeX source',locator:task.label});
    }
    const statement=task.output;
    addTask({id:task.id,title:task.title,sourceId:task.label,permanentId:null,category:'interface',type:'Source-bound contribution',
      status:'Open contribution',sourceStatus:'Edition-scoped reading task',statement,sourceProject:task.sourceProject,sourceEdition:task.sourceEdition,
      sourceUrl:origin+target,currentSourceUrl:base+target,sourceRoute:task.source.slice(P.length),sourceAnchor:task.label,
      sourceFiles,scope:task.input,nextStep:task.deliverable,placements:[],
      exactSource:{label:'Contribution requested at '+task.sourceProject+' · '+task.label,text:task.input+' '+task.output+' '+task.deliverable}});
  }
}
