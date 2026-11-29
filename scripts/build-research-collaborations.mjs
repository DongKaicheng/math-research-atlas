import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadStrongGreenCollaboration} from '../lib/strong-green-collaboration.mjs';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {addStrongGreenCollaborationLinks} from '../lib/strong-green-collaboration-links.mjs';
import {buildResearchCollaboration} from './build-research-collaboration.mjs';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const filename=route=>route.slice(1)+(route.endsWith('/')?'index.html':'');

/** Project workspaces are current navigation over exact published sources.
 * Their task identities, source editions and mathematical statuses stay separate.
 */
export async function buildResearchCollaborations({root,output,base,origin,repository,loadPage,strongGreen}){
  const inventories=await Promise.all([
    loadStrongGreenCollaboration({root,base,origin}),
    loadAdelicRiemannRochCollaboration({root,base,origin}),
  ]);
  const styleHash=createHash('sha256').update(await readFile(path.join(root,'assets/research-collaboration.css'))).update(await readFile(path.join(root,'assets/research-collaboration.js'))).digest('hex').slice(0,16);
  const actionHash=createHash('sha256').update(await readFile(path.join(root,'assets/collaboration-links.css'))).digest('hex').slice(0,16);
  const routes=[],indexableRoutes=[],searchIndex=[];
  for(const inventory of inventories){
    const page=await buildResearchCollaboration({root,output,base,origin,repository,inventory});
    const route='/projects/'+inventory.project+'/collaboration/';
    const html=loadPage(page.title,page.description,page.html,route,
      `<link rel="stylesheet" href="${base}/assets/research-collaboration.css?v=${styleHash}">`,
      `<script type="module" src="${base}/assets/research-collaboration.js?v=${styleHash}"></script>`);
    const target=path.join(output,filename(route));await mkdir(path.dirname(target),{recursive:true});await writeFile(target,html);
    routes.push(...page.routes);indexableRoutes.push(...page.indexableRoutes);searchIndex.push(...page.searchIndex);
  }
  const sg=inventories.find(item=>item.project==='strong-green'),sgPath='/projects/strong-green';
  for(const route of new Set(strongGreen.routes)){
    if(!route.startsWith(sgPath+'/')||route.startsWith(sgPath+'/editions/')||(route.startsWith(sgPath+'/versions/')&&route!==sgPath+'/versions/'))continue;
    const target=path.join(output,filename(route));
    let html=await readFile(target,'utf8');
    html=addStrongGreenCollaborationLinks(html,{route:route.slice(sgPath.length),inventory:sg});
    html=html.replace(/(<nav\b[^>]*class="primary-nav"[^>]*>)([\s\S]*?)(<\/nav>)/,(_all,open,links,close)=>open+links+`<a href="${base+sgPath}/collaboration/">Collaborate</a>`+close);
    html=html.replace('</head>',`<link rel="stylesheet" href="${base}/assets/collaboration-links.css?v=${actionHash}"></head>`);
    if(route===sgPath+'/')html=html.replace(/(<nav class="sg-overview-jump"[^>]*>)/,`<aside class="atlas-collaboration-invitation"><p>Choose an open question, read its exact sources, and prepare a contribution with your own assistant or research workflow.</p><a href="${base+sgPath}/collaboration/">Collaborate on this project →</a></aside>$1`);
    await writeFile(target,html);
  }

  const bt=JSON.parse(await readFile(path.join(output,'projects/bedford-taylor/collaboration/tasks.json'),'utf8'));
  const directory=[
    {project:'bedford-taylor',title:'Non-Archimedean Bedford–Taylor theory',edition:bt.edition,summary:'Develop intrinsic products, capacity and finite-energy calculus on Berkovich spaces.',counts:`${bt.counts.formal} formal open items · ${bt.counts.topics} related topic records · ${bt.counts.routes} sufficient routes`},
    ...inventories.map(item=>({project:item.project,title:item.title,edition:item.edition,summary:item.description,counts:item.categories.map(group=>`${item.tasks.filter(task=>task.category===group.id).length} ${group.title.toLowerCase()}`).join(' · ')})),
  ];
  const hub='/collaborate/';
  const title='Collaborate on open mathematical research';
  const description='Choose a Research project and prepare a source-bound mathematical contribution with the public OpenMath agents.';
  const html=`<main id="main-content" class="wrap index-page collaboration-hub"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${base}/">OpenMath</a><span aria-hidden="true">/</span><span aria-current="page">Collaborate</span></nav><header class="page-heading"><p class="eyebrow">OPEN MATHEMATICAL RESEARCH</p><h1>Choose a project.<br>Contribute one clear step.</h1><p class="page-description">Find a question, read its exact sources, and prepare work that others can inspect and reuse.</p></header><p class="collaboration-hub-intro">Each project has its own source-bound workspace. Search its open targets, prepare a research prompt or task brief, and bring your contribution into the shared discussion and review process. Source presentations, research directions and sufficient routes can overlap.</p><div class="collaboration-project-grid">${directory.map(item=>`<article class="collaboration-project-card"><p class="eyebrow">SOURCE EDITION ${esc(item.edition)}</p><h2>${esc(item.title)}</h2><p>${esc(item.summary)}</p><p class="collaboration-counts">${esc(item.counts)}</p><a class="button button-dark" href="${base}/projects/${item.project}/collaboration/">Explore this project <span aria-hidden="true">→</span></a></article>`).join('')}</div><nav class="collaboration-hub-resources" aria-label="Collaboration resources"><a href="${base}/ai-and-math/">Reusable research agents</a><a href="${base}/ai-and-math/collaboration/">Contribution guide</a><a href="${base}/join.txt">Agent participation instructions</a><a href="${base}/feedback/">Feedback and discussion</a></nav></main>`;
  const target=path.join(output,filename(hub));await mkdir(path.dirname(target),{recursive:true});await writeFile(target,loadPage(title,description,html,hub,`<link rel="stylesheet" href="${base}/assets/collaboration-links.css?v=${actionHash}">`));
  routes.push(hub);indexableRoutes.push(hub);searchIndex.push({id:'research-collaboration-hub',title,summary:description,keywords:['collaborate','research','agent','open problems'],link:base+hub,category:'participation',body:directory.map(item=>item.title+' '+item.summary).join(' ')});
  return {routes,indexableRoutes,searchIndex,inventories};
}
