/** Layout only: source-bound reading graph -> reproducible checked-in coordinates. */
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {avbLogicSelectedView,avbLogicGeometrySpec} from '../assets/avb-logic.mjs';
import {avbResearchViews} from '../assets/avb-guides.mjs';
import {avbLogicLayouts} from '../assets/avb-logic-layouts.mjs';
const root=path.resolve(import.meta.dirname,'..'),hash=x=>createHash('sha256').update(x).digest('hex');
const cachePath='assets/avb-logic-layouts.mjs';
const rendererPaths=['assets/avb-logic.mjs','assets/avb-guides.mjs','scripts/render-avb-logic.mjs'];
const rounded=x=>Math.round(x*100)/100;
function views(data){return [...data.logic.views,...avbResearchViews(data),...data.featuredResults.map(r=>avbLogicSelectedView(data.logic,{nodeIds:r.graphNodeIds}))].filter((v,i,all)=>all.findIndex(x=>x.id===v.id)===i);}
async function binding(root,data){
 const generators=await Promise.all(rendererPaths.map(async p=>[p,hash(await readFile(path.join(root,p)))]));
 return {logicSHA256:hash(JSON.stringify(data.logic)),viewSHA256:hash(JSON.stringify(views(data))),generatorSHA256:hash(JSON.stringify(generators))};
}
export async function validateAvbLogicLayouts(root,data){
 if(!data.researchMap)return;
 const expected=await binding(root,data);
 if(avbLogicLayouts.schema!=='avb-logic-layouts/v1')throw Error('Invalid AVB diagram coordinate schema');
 for(const [key,value]of Object.entries(expected))if(avbLogicLayouts[key]!==value)throw Error('Stale AVB diagram binding '+key+'; run node scripts/render-avb-logic.mjs');
 if(hash(JSON.stringify(avbLogicLayouts.entries))!==avbLogicLayouts.geometrySHA256)throw Error('Changed AVB diagram geometry');
 const selected=views(data);
 if(JSON.stringify(Object.keys(avbLogicLayouts.entries).sort())!==JSON.stringify(selected.map(v=>v.id).sort()))throw Error('AVB diagram view coverage differs');
 for(const view of selected){const entry=avbLogicLayouts.entries[view.id];if(!(entry.width>0&&entry.height>0)||entry.positions.length!==view.nodeIds.length+view.relationIds.length+(data.logic.alternatives||[]).filter(a=>a.relations.every(id=>view.relationIds.includes(id))).length)throw Error('Invalid AVB diagram geometry '+view.id);}
}
function render(data,view){
 const nodes=view.nodeIds.map(id=>data.logic.nodes.find(n=>n.id===id)),relations=view.relationIds.map(id=>data.logic.relations.find(r=>r.id===id)),alternatives=(data.logic.alternatives||[]).filter(a=>a.relations.every(id=>view.relationIds.includes(id)));
 const {vertices,edges}=avbLogicGeometrySpec(nodes,relations,alternatives),ids=new Map(vertices.map((v,i)=>[v.key,'v'+i]));
 const dot=['digraph G {','graph [rankdir=TB, nodesep=0.35, ranksep=0.42, pad=0.16, margin=0, splines=spline, outputorder=edgesfirst, bgcolor=transparent];','node [shape=box, fixedsize=true, label="", margin=0];','edge [arrowsize=0.6];',...vertices.map(v=>`${ids.get(v.key)} [width=${v.width/72},height=${v.height/72}];`),...edges.map(([a,b])=>`${ids.get(a)} -> ${ids.get(b)};`),'}'].join('\n');
 const run=spawnSync('dot',['-Tjson'],{input:dot,encoding:'utf8',maxBuffer:16*1024*1024});
 if(run.status!==0)throw Error('Graphviz failed: '+run.stderr);
 const geometry=JSON.parse(run.stdout),bounds=geometry.bb.split(',').map(Number),objects=new Map(geometry.objects.map(o=>[o.name,o])),pad=18,width=rounded(bounds[2]+2*pad),height=rounded(bounds[3]+2*pad);
 const point=([x,y])=>[rounded(x+pad),rounded(bounds[3]-y+pad)];
 const positions=vertices.map(v=>{const o=objects.get(ids.get(v.key)),[x,y]=point(o.pos.split(',').map(Number));return [rounded(x-v.width/2),rounded(y-v.height/2)];});
 const byEdge=new Map(geometry.edges.map(e=>[geometry.objects[e.tail].name+'|'+geometry.objects[e.head].name,e]));
 const paths=edges.map(([a,b])=>{const e=byEdge.get(ids.get(a)+'|'+ids.get(b)),points=e._draw_.find(d=>d.op==='b')?.points;if(!points?.length)throw Error('Missing Graphviz edge path');const p=points.map(point);return 'M'+p[0].join(',')+' C'+p.slice(1).map(x=>x.join(',')).join(' ');});
 return {width,height,positions,paths};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const pointer=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/presentation/current.json'))),file=`content/adelic-riemann-roch/presentation/${pointer.revision}.json`;
 // The explicit input allows source preparation before the current pointer moves.
 const input=process.argv.find(a=>a.startsWith('--input='))?.slice(8)||file;
 const data=JSON.parse(await readFile(path.resolve(root,input)));
 if(process.argv.includes('--check')){await validateAvbLogicLayouts(root,data);console.log('AVB diagram inputs, view coverage and geometry verified.');}
 else{const entries=Object.fromEntries(views(data).map(v=>[v.id,render(data,v)])),result={schema:'avb-logic-layouts/v1',...await binding(root,data),geometrySHA256:hash(JSON.stringify(entries)),entries};await writeFile(path.join(root,cachePath),'// Generated by scripts/render-avb-logic.mjs; coordinates only.\nexport const avbLogicLayouts = '+JSON.stringify(result)+';\n');console.log(`Rendered ${Object.keys(entries).length} AVB logical views.`);}
}
