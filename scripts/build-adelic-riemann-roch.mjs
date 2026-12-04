import {buildSharedEditions} from './build-avb-integration.mjs';
import {loadSharedReading,guideEdition} from '../lib/avb-integration.mjs';
import {readFile,writeFile,mkdir,readdir,cp,access} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {marked} from 'marked';
import katex from 'katex';
import {deliverAvbEdition} from './deliver-avb-edition.mjs';
import {normalizeAvbMath,avbMathMacros} from '../lib/avb-math.mjs';
import {loadAvbPresentation} from '../lib/avb-presentation.mjs';
import {avbPresentationMetadata} from '../assets/avb-presentation.mjs';
import {avbFeaturedRoutes,renderAvbFeaturedPage} from '../lib/avb-featured-pages.mjs';
import {avbGuideRoutes,renderAvbGuidePage} from '../lib/avb-guide-pages.mjs';
import {avbGuideMetadata} from '../assets/avb-guides.mjs';
import {avbConceptRoutes,renderAvbConceptPage} from '../lib/avb-concept-pages.mjs';
import {avbConceptMetadata} from '../assets/avb-concepts.mjs';
import {projectAvbHTML} from '../assets/avb-delivery-utils.mjs';
import {renderAvbLogic} from '../assets/avb-logic.mjs';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {createAdelicRiemannRochCollaborationLinks} from '../assets/adelic-riemann-roch-collaboration-links.mjs';
import {buildAvbMonograph} from './build-avb-monograph.mjs';
import {avbR9Routes,avbR9Metadata,renderAvbR9Page} from '../lib/avb-r9-pages.mjs';

const P='/projects/adelic-riemann-roch';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sha=b=>createHash('sha256').update(b).digest('hex');
const filename=p=>p.replace(/^\//,'')+(p.endsWith('/')?'index.html':'');
const exists=async p=>{try{await access(p);return true;}catch{return false;}};
const decode=s=>s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&#39;',"'").replaceAll('&amp;','&');
export const supportLabels={grounded_selected_proof:'Supported by the selected proof',grounded_declaration:'Grounded declaration',grounded_definition_admission:'Admitted definition',blocked_in_saved_support:'Blocked in the saved support check',context_or_no_support_request:'Context / no support request'};
function mathHTML(tex,display){
  return katex.renderToString(normalizeAvbMath(tex),{displayMode:display,throwOnError:false,trust:false,strict:'ignore',maxExpand:1500,macros:avbMathMacros});
}
function markdown(text){
  text=text.replace(/^# [^\n]+\n/,'');
  const math=[];
  const protect=(tex,display)=>{const token='AVBMATHTOKEN'+math.length+'END';math.push({token,html:mathHTML(tex,display)});return token;};
  text=text.replace(/\$\$([\s\S]*?)\$\$/g,(_,t)=>protect(t,true)).replace(/\\\[([\s\S]*?)\\\]/g,(_,t)=>protect(t,true)).replace(/\\\(([\s\S]*?)\\\)/g,(_,t)=>protect(t,false)).replace(/(?<!\\)\$([^\n$]+?)(?<!\\)\$/g,(_,t)=>protect(t,false));
  let result=marked.parse(text,{gfm:true});
  const headingIds=new Map();
  result=result.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g,(_all,n,label)=>{
    const stem=decode(label.replace(/<[^>]*>/g,'')).toLowerCase().replace(/avbmathtoken\d+end/g,'math').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'section';
    const count=(headingIds.get(stem)||0)+1;headingIds.set(stem,count);return '<h'+n+' id="'+stem+(count>1?'-'+count:'')+'">'+label+'</h'+n+'>';
  });
  for(const m of math)result=result.replaceAll(m.token,m.html);
  // Do not create a second authority: these are links into the recorded corpus.
  let inLink=false;
  result=result.split(/(<[^>]+>)/).map(token=>{
    if(/^<a\s/.test(token))inLink=true;
    else if(/^<\/a\b/.test(token))inLink=false;
    else if(!token.startsWith('<')&&!inLink)token=token.replace(/\b(AVB-\d{6})\b/g,'<a class="avb-id" href="'+P+'/results/$1/">$1</a>');
    return token;
  }).join('');
  return result;
}
function preparedMath(body){
  return body.replace(/<span class="avb-math( display)?" data-display="(true|false)">([\s\S]*?)<\/span>/g,(_all,_cl,d,tex)=>mathHTML(decode(tex),d==='true'));
}
async function walk(dir){
  let out=[];for(const e of await readdir(dir,{withFileTypes:true})){const f=path.join(dir,e.name);out.push(...(e.isDirectory()?await walk(f):[f]));}return out;
}

/** A read-only, source-bound publication. No mathematical admission occurs. */
export async function buildAdelicRiemannRoch({root,output,base,origin,repository,loadPage}){
  const pointer=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/current.json'),'utf8'));
  if(pointer.project!=='adelic-riemann-roch'||!/^v\d+\.\d+\.\d+$/.test(pointer.revision))throw Error('Invalid AVB edition');
  const edition=pointer.revision,F=P+'/editions/'+edition;
  const data=path.join(root,'content/adelic-riemann-roch/releases',edition),fixed=path.join(root,'public',F.slice(1));
  const read=async n=>JSON.parse(await readFile(path.join(data,n+'.json'),'utf8'));
  const records=await read('records'),sources=await read('sources'),volumes=await read('volumes'),contexts=await read('contexts'),chapters=await read('monograph'),manuscripts=await read('manuscripts');
  const recordMap=new Map(records.map(r=>[r.id,r]));
  const sourceMap=new Map(sources.map(s=>[s.path,s]));
  if(records.length!==2929||sources.length!==724||manuscripts.length!==31||new Set(records.map(r=>r.id)).size!==2929)throw Error('AVB full-corpus inventory changed');
  if(recordMap.get('AVB-000218').kind!=='conjecture')throw Error('Original AVB conjecture must remain open');
  const routes=[],searchIndex=[],indexableRoutes=[];
  const fixedManifest=path.join(fixed,'manifest.json');

  if(process.env.AVB_FREEZE_EDITION==='1'||process.env.AVB_PREVIEW_EDITION==='1'){
    if(base||origin!=='https://openmath-atlas.org')throw Error('Freeze AVB at its actual production origin');
    if(await exists(fixedManifest)&&!JSON.parse(await readFile(fixedManifest,'utf8')).draft)throw Error('Cannot rewrite an existing AVB frozen edition');
    const pending=[];
    const chapterLinks=chapters.map(c=>`<li><a href="${P}/papers/monograph/${esc(c.slug)}/">${esc(c.number)}. ${esc(c.title.replaceAll('--','–'))}</a></li>`).join('');
    const projectNav=[['','Overview'],['map/','Theory map'],['results/','Results'],['comparison/','Comparison'],['plan/','Research plan'],['papers/','Papers']];
    const status=r=>r.kind==='conjecture'||r.kind==='problem'||r.kind==='question'?'Open question':supportLabels[r.canonical_support_status]||r.canonical_support_status;
    const recordList=rows=>`<ul class="avb-result-list">${rows.map(r=>`<li data-search="${esc([r.id,r.title,r.label,r.kind,status(r),r.volume].join(' ').toLowerCase())}"><a href="${P}/results/${r.id}/"><span class="avb-record-id">${r.id}</span><strong>${esc(r.title)}</strong></a><span class="avb-status ${r.kind==='conjecture'?'open':''}">${esc(status(r))}</span></li>`).join('')}</ul>`;
    const actions=`<div class="avb-actions"><a class="button button-dark" href="${P}/papers/monograph/">Read the monograph</a><a class="button button-outline" href="${P}/results/">Browse all results</a><a href="${F}/papers/AVB_Unified_Monograph.pdf">Download PDF · 103 pages</a></div>`;
    const texContext=s=>'<div class="avb-context-text">'+esc(s).replace(/\n\n/g,'</div><div class="avb-context-text">').replace(/\$([^$]+)\$/g,(_m,t)=>'<span class="avb-math" data-display="false">'+t+'</span>')+'</div>';
    const toc=body=>[...body.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)].map(m=>`<li class="toc-level-${m[1]}"><a href="#${esc(m[2])}">${m[3].replace(/<[^>]+>/g,'')}</a></li>`).join('');
    const feedback=(route,id='')=>'/feedback/?'+new URLSearchParams({project:'adelic-riemann-roch',edition,...(id?{entry:id}:{}),page:origin+P+route});
    async function page(route,title,description,body,{math=false,noindex=false,section='Research edition',recordId=''}={}){
      if(math)body=preparedMath(body);
      if(/^\/papers\/monograph\/[^/]+\/$/.test(route)&&route!=='/papers/monograph/references/')body=body.replace(/<h1([^>]*)>[\s\S]*?<\/h1>/,'<div$1></div>');
      const links=toc(body);
      const content=`<main id="main-content" class="wrap avb-page"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">OpenMath</a><span>/</span><a href="/research/">Research</a><span>/</span><a href="${P}/">AVB</a></nav><div class="avb-project-bar"><a class="avb-project-name" href="${P}/">Adelic Arithmetic Riemann–Roch</a><span class="avb-edition">Research edition ${edition}</span></div><nav class="avb-nav" aria-label="AVB project navigation">${projectNav.map(([r,t])=>`<a ${route==='/'+r?'aria-current="page"':''} href="${P}/${r}">${t}</a>`).join('')}<a href="${P}/search/">Search</a></nav><div class="avb-reading-layout"><article class="avb-article"><header class="avb-heading"><p class="eyebrow">${esc(section)}</p><h1>${esc(title)}</h1><p class="avb-deck">${esc(description)}</p></header>${body}<footer class="avb-reading-footer"><p><a href="${feedback(route,recordId)}">Discuss or report an issue on this page</a> · <a href="${F+route}" data-avb-edition>Fixed edition ${edition}</a> · <a href="${P}/edition/">Sources and review scope</a></p><p>This publication preserves the recorded mathematical authority. Public availability and editorial review do not constitute a new proof admission.</p></footer></article><aside class="avb-sidebar" aria-label="Reading navigation">${links?'<h2>On this page</h2><ul>'+links+'</ul>':''}<h2>Read by theory</h2><ul>${volumes.map(v=>`<li><a href="${P}/results/volumes/${v.id.toLowerCase()}/">${esc(v.english_title)}</a></li>`).join('')}</ul><h2>Research boundaries</h2><ul><li><a href="${P}/results/AVB-000218/">Original open target</a></li><li><a href="${P}/supplement/">Additional valuable theories</a></li><li><a href="${P}/manuscripts/">Later source-reviewed manuscripts</a></li><li><a href="${P}/conjectures/">Open questions and obstructions</a></li></ul></aside></div></main>`;
      let document=loadPage(title+' — AVB',description,content,F+route,`<link rel="stylesheet" href="/assets/adelic-riemann-roch.css">${noindex?'<meta name="robots" content="noindex,follow">':''}`,`<script defer src="/assets/avb-katex.min.js"></script><script type="module" src="/assets/adelic-riemann-roch.js"></script>`);
      // All mathematical links in a frozen edition remain pinned to it.
      document=document.replace(/\b(href|src)="([^"]*)"/g,(_m,a,u)=>a+'="'+(u.startsWith(P+'/')&&!u.startsWith(P+'/editions/')?F+u.slice(P.length):u)+'"');
      const dest=path.join(fixed,filename(route));await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,document);
      pending.push({route,title,description,noindex,sha256:sha(document)});
    }
    const text=async f=>await readFile(path.join(data,f),'utf8');
    await page('/','Adelic Arithmetic Riemann–Roch','Actual norms, full secondary comparisons, complete direct images and controlled adelic realizations.',actions+markdown(await text('project_overview.md')),{math:true});
    await page('/papers/','Papers and complete mathematical sources','A continuous monograph, a long-term research programme and a source-complete reference corpus.',`<section><h2>The unified monograph</h2><p><em>Adelic Arithmetic Riemann–Roch: A Unified Development.</em> Fifteen chapters and three appendices, organized around four principal theorem families. The 103-page PDF is the exact reviewed manuscript.</p>${actions}<p><a href="${F}/papers/AVB_Monograph_Source.zip">Complete monograph LaTeX</a> · <a href="${F}/papers/AVB_Canonical_Mathematical_Source.zip">724 canonical mathematical TeX files</a></p></section><section><h2>Long-term research programme</h2><p>Precise problems, dependencies, acceptance criteria and failure branches for routes C and E.</p><p><a href="${P}/papers/programme/">Read the full programme</a></p></section><section><h2>Beyond the monograph</h2><p><a href="${P}/supplement/">Additional mathematical theories</a> · <a href="${P}/manuscripts/">31 later source-reviewed manuscripts</a> · <a href="${P}/sources/">Complete canonical chapter directory</a></p></section>`);
    await page('/papers/monograph/','Adelic Arithmetic Riemann–Roch: A Unified Development','A continuous reading edition of the reviewed monograph; the original conjecture remains open.',`<p><a class="button button-dark" href="${F}/papers/AVB_Unified_Monograph.pdf">Read the 103-page PDF</a> <a href="${F}/papers/AVB_Monograph_Source.zip">LaTeX source</a></p><p>The main theorem families concern actual normed coefficients, full local Riemann–Roch comparisons, complete integral outputs, and controlled adelic realization. Assembly theorems retain their source assumptions and do not receive new permanent AVB identities.</p><ol class="avb-book-toc">${chapterLinks}</ol><p><a href="${P}/papers/monograph/references/">Monograph bibliography</a></p>`);
    for(let i=0;i<chapters.length;i++){
      const c=chapters[i],previous=chapters[i-1],next=chapters[i+1];
      const nav=`<nav class="avb-chapter-nav" aria-label="Chapter navigation">${previous?`<a href="${P}/papers/monograph/${previous.slug}/">← ${esc(previous.number)}. ${esc(previous.title)}</a>`:'<span></span>'}${next?`<a href="${P}/papers/monograph/${next.slug}/">${esc(next.number)}. ${esc(next.title)} →</a>`:''}</nav>`;
      await page('/papers/monograph/'+c.slug+'/',c.number+'. '+c.title.replaceAll('--','–'),'Unified monograph · source-bound exposition and proofs.',nav+await text('monograph/'+c.slug+'.html')+nav,{math:true,section:'Monograph'});
    }
    await page('/papers/monograph/references/','Monograph bibliography','References used in the exact unified manuscript.',await text('monograph/references.html'),{math:true});
    const programme=markdown(await text('programme.md'));
    await page('/plan/','Long-term research plan','Join the positive theory through concrete coefficient relations and common realization; then test an operation-closed adelic domain.',`<p><a href="${P}/papers/programme/">Cite the complete research programme</a> · <a href="${P}/map/">View its logical dependencies</a></p>`+programme,{math:true});
    await page('/papers/programme/','A research programme for adelic arithmetic Riemann–Roch','Problems, precise milestones and alternative routes beyond the established sectors.',programme,{math:true,section:'Research programme'});
    const comparison=markdown(await text('classical_comparison.md'));
    await page('/comparison/','Comparison with classical Riemann–Roch theories','A statement-by-statement comparison with GRR, arithmetic Riemann–Roch and Gillet–Soulé’s non-Archimedean direct images.',comparison,{math:true});
    await page('/supplement/','Additional mathematical theories','Substantial results retained in the complete corpus but not developed at comparable length in the monograph.',markdown(await text('omitted_results.md')),{math:true});
    await page('/map/','The theory and its missing interfaces','Established constructions, conditional interfaces, open comparisons and disproved implications remain distinct.',`<p>These are the source-reviewed logical maps of the unified monograph. Solid arrows retain the full hypotheses of the cited families; dashed gold arrows require additional control; dotted blue arrows are open; a red barred arrow denotes a specifically disproved implication.</p>${[['core_theory','Four principal theorem families','Actual coefficients and full local comparisons feed the finite-sector common realization. Complete output tools are a distinct branch, not an assertion that every full class vanishes.'],['outputs_and_limits','Complete outputs and their limits','Summable unscaled positive integral costs force eventual vanishing of retained test cones. The root-norm sector is a separate construction, not a fractional perfect-complex category.'],['route_to_target','The remaining route to AVB-000218','Mixed coefficient realization, overlap descent, full secondary control and coherent units remain genuine mathematical interfaces.']].map(([file,title,desc])=>`<section><h2>${title}</h2><p>${desc}</p><div class="avb-diagram"><img src="${F}/figures/${file}.svg" alt="${esc(desc)}" loading="lazy"></div><p><a href="${F}/figures/${file}.svg">Open scalable diagram</a> · <a href="${F}/figures/${file}.pdf">PDF</a></p></section>`).join('')}<h2>Detailed explanations</h2><p><a href="${P}/papers/monograph/appendix-c/">Logical-map appendix</a> · <a href="${P}/plan/">Problems and milestone criteria</a> · <a href="${P}/results/">Recorded direct dependencies of every permanent object</a></p>`);
    const filter=`<label class="avb-search-label" for="avb-filter">Filter by permanent number, title, source label, status or volume</label><input id="avb-filter" type="search" placeholder="For example: AVB-000218, Green, Postnikov, Quillen" autocomplete="off"><p id="avb-filter-count" role="status"></p>`;
    const totals=`<p>The corpus contains <strong>2,929 permanent mathematical objects</strong> in <strong>724 canonical TeX files</strong>, with 2,104 recorded proofs and 2,211 review records. These counts include definitions, contexts, open questions and auxiliary results; they are not counts of newly proved theorems. The present publication is a read-only projection of the last fully admitted WORKING02 baseline.</p>`;
    await page('/results/','Complete result directory','Every permanent AVB identity, grouped by mathematical subject and linked to its exact source.',totals+`<div class="avb-volume-grid">${volumes.map(v=>`<a href="${P}/results/volumes/${v.id.toLowerCase()}/"><strong>${esc(v.english_title)}</strong><span>${v.statistics.canonical_objects} objects</span></a>`).join('')}</div><p><a href="${P}/supplement/">Read the additional substantive results</a> · <a href="${P}/sources/">Browse canonical source chapters</a></p>`+filter+recordList(records));
    await page('/results/catalogue/','Complete permanent-object catalogue','Search all 2,929 original AVB objects without changing their authority or status.',totals+filter+recordList(records),{noindex:true});
    await page('/search/','Search the AVB project','Search all permanent objects by identifier, title, source label and status.',filter+recordList(records),{noindex:true});
    for(const v of volumes)await page('/results/volumes/'+v.id.toLowerCase()+'/',v.english_title,'A thematic reading order; the original statements and support records remain authoritative.',filter+recordList(records.filter(r=>r.volume===v.id)));
    const open=records.filter(r=>['question','problem','conjecture'].includes(r.kind));
    await page('/conjectures/','Open questions and mathematical obstacles','Original questions remain distinct from failed strengthenings, conditional reductions and blocked proof support.',`<p>The original target <a href="${P}/results/AVB-000218/">AVB-000218</a> remains open. The <a href="${P}/plan/">research programme</a> identifies the minimal interfaces between the established positive theories. A blocked support record is not automatically a counterexample or a refutation of its statement.</p><p>For the distinction between method failures and false strengthenings, read Chapters <a href="${P}/papers/monograph/9/">9</a>, <a href="${P}/papers/monograph/10/">10</a>, <a href="${P}/papers/monograph/12/">12</a> and <a href="${P}/papers/monograph/15/">15</a>, and the <a href="${P}/supplement/">supplementary theories</a>.</p>`+filter+recordList(open));
    for(const r of records){
      const s=sourceMap.get(r.source.path);if(!s)throw Error('Missing source for '+r.id);
      const proofLinks=r.proofs.map(q=>`<li><a href="${P}/sources/${path.basename(q.source.path,'.tex')}/#${q.id.replaceAll(':','-')}">${esc(q.id)} — complete argument in its source chapter</a>${q.active?'':' (inactive recorded proof)'}<span class="avb-small">Source lines ${q.source.start_line}–${q.source.end_line}; revision <code>${q.revision}</code>.</span></li>`).join('');
      const deps=r.support_dependencies.map(id=>`<a href="${P}/results/${id}/">${id}</a>`).join(', ');
      const refs=r.statement_references.filter(id=>!r.support_dependencies.includes(id)).map(id=>`<a href="${P}/results/${id}/">${id}</a>`).join(', ');
      const reviews=r.reviews.map(v=>`<li><strong>${esc(v.verdict||'Recorded review')}</strong> · ${esc(v.date?.slice(0,10)||'')} · ${v.reviewer_kind==='agent'?'AI source review':'Recorded source review'}${v.independent?' by a nonauthor':''}<p>${esc(v.summary)}</p></li>`).join('');
      const body=`<div class="avb-record-meta"><span>${esc(r.kind)}</span><span class="avb-status">${esc(status(r))}</span><span>${esc(r.lifecycle)}</span></div><p><strong>Permanent identity:</strong> ${r.id} · <code>${esc(r.label)}</code></p><section id="statement"><h2>Statement</h2>${await text('statements/'+r.id+'.html')}</section><section id="context"><h2>Standing hypotheses and context</h2>${r.context_keys.map(k=>contexts[k]?`<details><summary>${esc(k)}</summary>${texContext(contexts[k].text)}</details>`:'').join('')||'<p>No additional context key is recorded for this object.</p>'}</section><section id="proof"><h2>Proof and exact source</h2><p><a href="${P}/sources/${s.slug}/#${esc(r.label)}">Read the complete mathematical chapter</a> · <a href="${F}/sources/${path.basename(r.source.path)}">Download its TeX source</a></p>${proofLinks?'<ul class="avb-proof-links">'+proofLinks+'</ul>':'<p>No separate proof unit is recorded for this object. Read its exact context and mathematical kind before drawing any conclusion about its status.</p>'}<p class="avb-small">${esc(r.source.path)}, lines ${r.source.start_line}–${r.source.end_line}. Exact source SHA-256: <code>${r.source_sha256}</code>.</p></section><section id="dependencies"><h2>Recorded dependencies</h2><p>${deps||'No direct support dependency is recorded.'}</p>${refs?'<h3>Other statement references</h3><p>'+refs+'</p>':''}<p class="avb-small">Support dependencies and statement mentions have different meanings. A linked premise retains its own hypotheses and status.</p></section><section id="reviews"><h2>Recorded review scope</h2><p>Canonical support status: <code>${esc(r.canonical_support_status)}</code>. This public reading page does not recertify the complete historical proof ancestry.</p>${reviews?'<details><summary>'+r.reviews.length+' recorded review'+(r.reviews.length===1?'':'s')+'</summary><ul>'+reviews+'</ul></details>':'<p>No review record is attached to this object in the exported snapshot.</p>'}</section>`;
      await page('/results/'+r.id+'/',r.id+' · '+r.title,'Exact statement, hypotheses, proof source and recorded support status.',body,{recordId:r.id,section:'Permanent mathematical record'});
    }
    await page('/sources/','Canonical mathematical sources','All 724 chapters from the last fully admitted baseline, with complete proofs and exact downloadable TeX.',`<p>Chapter pages retain the complete mathematical text, including local definitions, proof details, qualifications and open problems. Permanent identifiers replace potentially ambiguous local theorem numbering in this reading projection. The exact TeX downloads are unchanged.</p><ul class="avb-source-list">${sources.map(s=>`<li><a href="${P}/sources/${s.slug}/">${esc(s.title)}</a><span class="avb-small">${esc(s.path)} · ${s.objects.length} permanent objects</span></li>`).join('')}</ul>`);
    for(const s of sources){
      const ids=s.objects.map(id=>`<a href="${P}/results/${id}/">${id}</a>`).join(' · ');
      await page('/sources/'+s.slug+'/',s.title,'Complete mathematical source chapter from WORKING02.',`<p><a href="${F}/sources/${path.basename(s.path)}">Exact TeX source</a> · <a href="${P}/sources/">All chapters</a></p><details><summary>Permanent objects and source identity</summary><p>${ids||'No permanent object in this file.'}</p><p class="avb-small">SHA-256 <code>${s.sha256}</code>.</p></details><div class="avb-source-body">${await text('sources/'+s.slug+'.html')}</div>${s.slug==='references'?await text('supplementary_bibliography.html'):''}`,{section:'Canonical source'});
    }
    await page('/manuscripts/','Later source-reviewed manuscripts','Thirty-one saved mathematical manuscripts beyond the last fully admitted baseline; their admission remains separate.',`<div class="avb-boundary"><strong>Source review is not canonical admission.</strong> These later texts have preserved nonauthor source-review evidence. The original interrupted maintenance and pending-admission state are not converted into a new accepted baseline by publication. They retain manuscript codes, not newly assigned canonical IDs.</div><ul class="avb-source-list">${manuscripts.map(m=>`<li><a href="${P}/manuscripts/${m.slug}/">${m.code} · ${esc(m.title)}</a><span class="avb-small">${esc(m.admission_status)} · ${m.review_count} source-review record(s)</span></li>`).join('')}</ul>`);
    for(const m of manuscripts)await page('/manuscripts/'+m.slug+'/',m.code+' · '+m.title,'Source-reviewed manuscript; not admitted to the WORKING02 canonical baseline.',`<div class="avb-boundary">Status: ${esc(m.admission_status)}. This text is presented as a later manuscript, with its assumptions and source-review limitations retained.</div><p><a href="${F}/manuscripts/${m.source_file}">Exact TeX source</a> · <a href="${P}/manuscripts/">Manuscript directory</a></p><p class="avb-small">Source SHA-256: <code>${m.sha256}</code>.</p>${await text('manuscripts/'+m.slug+'.html')}`,{section:'Later source-reviewed manuscript'});
    await page('/edition/','Edition, source authority and review scope','A complete public mathematical reading projection, with no mutation of the source authority.',markdown(await text('edition.md')),{math:true});
    await page('/versions/','Publication history','Public editions and the original mathematical baseline have separate identities.',`<h2>Initial public edition ${edition}</h2><p>Published as a unified research reading edition dated 29 November 2026. The underlying fully admitted mathematical baseline remains CP34 WORKING02; the original conjecture remains open.</p><p><a href="${F}/" data-avb-edition>Read fixed edition ${edition}</a> · <a href="${F}/manifest.json">Exact public manifest</a> · <a href="${P}/edition/">Source authority and review scope</a></p>`);
    for(const name of ['records','contexts','sources','volumes','manuscripts','monograph']){
      await mkdir(path.join(fixed,'data'),{recursive:true});await cp(path.join(data,name+'.json'),path.join(fixed,'data',name+'.json'));
    }
    const inventory=[];
    for(const f of await walk(fixed)){if(f===fixedManifest)continue;const b=await readFile(f);inventory.push({path:path.relative(fixed,f).split(path.sep).join('/'),bytes:b.length,sha256:sha(b)});}
    const manifest={schema:'avb-public-edition/v1',project:'adelic-riemann-roch',edition,draft:process.env.AVB_FREEZE_EDITION!=='1',publishedSourceDate:'2026-11-29',publication:{origin,basePath:'',fixedPath:F},baselineSnapshot:'c534b03b2b78937509923ea3f3930873756fd9ebc780fff868d7e9509424237e',counts:{canonicalObjects:2929,canonicalSources:724,recordedProofs:2104,recordedReviews:2211,laterSourceReviewedManuscripts:31},originalTarget:{id:'AVB-000218',status:'open'},routes:pending,files:inventory};
    await writeFile(fixedManifest,JSON.stringify(manifest,null,2)+'\n');
    await writeFile(path.join(data,'manifest.json'),JSON.stringify({schema:'avb-source-edition/v1',project:manifest.project,edition,baselineSnapshot:manifest.baselineSnapshot,publicManifestSHA256:sha(await readFile(fixedManifest)),counts:manifest.counts},null,2)+'\n');
  }
  if(!await exists(fixedManifest))throw Error('AVB edition has not been frozen');
  const manifest=JSON.parse(await readFile(fixedManifest,'utf8'));
  const presentation=await loadAvbPresentation(root,manifest);
  const collaborationLinks=process.env.AVB_FULL_PREVIEW==='1'?{...createAdelicRiemannRochCollaborationLinks(await loadAdelicRiemannRochCollaboration({root,base,origin})),sourceManifestSHA256:presentation.data.sourceManifestSHA256}:undefined;
  const htmlRoutes=new Set(manifest.routes.map(r=>r.route));
  const allRoutes=manifest.routes.map(r=>F+r.route);
  await cp(fixed,path.join(output,F.slice(1)),{recursive:true});
  for(const item of manifest.routes){
    const raw=await readFile(path.join(fixed,filename(item.route)),'utf8');
    if(sha(raw)!==item.sha256)throw Error('AVB frozen page hash mismatch: '+item.route);
    let page=raw.replace(/<a\b[^>]*>/g,tag=>tag.includes('data-avb-edition')?tag:tag.replace(/href="([^"]*)"/,(_m,u)=>{
      const suffix=u.startsWith(F)?u.slice(F.length):null;
      return 'href="'+(suffix!==null&&htmlRoutes.has(suffix.split(/[?#]/)[0])?P+suffix:u)+'"';
    }));
    page=page.replaceAll(manifest.publication.origin+F+item.route,origin+P+item.route);
    page=page.replace(/\b(href|src)="(\/[^\"]*)"/g,(_m,a,u)=>a+'="'+base+u+'"');
    if(process.env.AVB_FULL_PREVIEW==='1')page=projectAvbHTML(raw,{projectPath:P,fixedPath:F,base,origin,current:true,presentation:presentation.data,sourceSHA256:item.sha256,logicRenderer:renderAvbLogic,collaborationLinks,rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+edition+'/'});
    const dest=path.join(output,filename(P+item.route));await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,page);
    routes.push(P+item.route);if(!item.noindex)indexableRoutes.push(P+item.route);
    // The full record directory has its own search. Keep the atlas-wide
    // index lean while retaining every permanent identity and source title.
    const metadata=avbPresentationMetadata(item.route,presentation.data)||item;
    if(!item.noindex&&!item.route.startsWith('/sources/'))searchIndex.push({title:metadata.title,summary:metadata.description,keywords:['AVB'],link:base+P+item.route,category:'research',project:'adelic-riemann-roch'});
  }
  routes.push(...allRoutes);
  for(const route of avbFeaturedRoutes(presentation.data)){
    const metadata=avbPresentationMetadata(route,presentation.data);
    routes.push(P+route);indexableRoutes.push(P+route);
    searchIndex.push({title:metadata.title,summary:metadata.description,keywords:['AVB','theorem'],link:base+P+route,category:'research',project:'adelic-riemann-roch'});
  }
  for(const route of avbGuideRoutes(presentation.data)){
    const metadata=avbGuideMetadata(route,presentation.data);
    routes.push(P+route);indexableRoutes.push(P+route);
    searchIndex.push({title:metadata.title,summary:metadata.description,keywords:['AVB','research map','research guide'],link:base+P+route,category:'research',project:'adelic-riemann-roch'});
  }
  const conceptRoutes=avbConceptRoutes(presentation.data);
  for(const route of conceptRoutes){
    const metadata=avbConceptMetadata(route,presentation.data);
    routes.push(P+route);indexableRoutes.push(P+route);
    searchIndex.push({title:metadata.title,summary:metadata.description,keywords:['AVB','concept','definition'],link:base+P+route,category:'research',project:'adelic-riemann-roch'});
  }
  if(process.env.AVB_FULL_PREVIEW==='1'&&presentation.data.featuredResults?.length){
    const template=await readFile(path.join(fixed,'results/index.html'),'utf8');
    for(const result of presentation.data.featuredResults){
      const target=path.join(output,filename(P+'/theorems/'+result.slug+'/'));
      await mkdir(path.dirname(target),{recursive:true});
      await writeFile(target,renderAvbFeaturedPage(template,{result,presentation:presentation.data,projectPath:P,fixedPath:F,base,origin,sourceSHA256:sha(template),collaborationLinks,rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+edition+'/'}));
    }
  }
  if(process.env.AVB_FULL_PREVIEW==='1'&&presentation.data.researchMap?.guides.length){
    const template=await readFile(path.join(fixed,'map/index.html'),'utf8');
    for(const guide of presentation.data.researchMap.guides){
      const target=path.join(output,filename(P+'/map/'+guide.slug+'/'));
      await mkdir(path.dirname(target),{recursive:true});
      await writeFile(target,renderAvbGuidePage(template,{guide,presentation:presentation.data,projectPath:P,fixedPath:F,base,origin,sourceSHA256:sha(template),collaborationLinks,rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+edition+'/'}));
    }
  }
  if(process.env.AVB_FULL_PREVIEW==='1'&&conceptRoutes.length){
    const template=await readFile(path.join(fixed,'map/index.html'),'utf8');
    for(const route of conceptRoutes){
      const target=path.join(output,filename(P+route));
      await mkdir(path.dirname(target),{recursive:true});
      await writeFile(target,renderAvbConceptPage(template,{route,presentation:presentation.data,projectPath:P,fixedPath:F,base,origin,sourceSHA256:sha(template),collaborationLinks,rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+edition+'/'}));
    }
  }
  if(conceptRoutes.length)await cp(path.join(root,'assets/avb-concepts.mjs'),path.join(output,'assets/avb-concepts.mjs'));
  await cp(path.join(root,'node_modules/katex/dist/katex.min.js'),path.join(output,'assets/avb-katex.min.js'));
  await cp(path.join(root,'lib/avb-math.mjs'),path.join(output,'assets/avb-math.mjs'));
  if(process.env.AVB_FULL_PREVIEW!=='1')await deliverAvbEdition({root,output,base,origin,manifest});
  if(presentation.data.readerEdition){
    const monograph=await buildAvbMonograph({root,output,base});
 const sections=await loadSharedReading(root);
    routes.push(...monograph.routes);indexableRoutes.push(...monograph.indexableRoutes);searchIndex.push(...monograph.searchIndex);
    if(process.env.AVB_FULL_PREVIEW==='1'){
      const sourceRoutes={'/':'/','/theory/':'/map/','/results/':'/results/','/conjecture/':'/conjectures/','/monograph/':'/papers/'};
      for(const route of avbR9Routes){
        const sourceRoute=sourceRoutes[route],source=manifest.routes.find(item=>item.route===sourceRoute);
        if(!source)throw Error('Missing frozen AVB preview shell: '+sourceRoute);
        const raw=await readFile(path.join(fixed,filename(sourceRoute)),'utf8');
        if(sha(raw)!==source.sha256)throw Error('AVB frozen preview shell hash mismatch: '+sourceRoute);
        const legacy=projectAvbHTML(raw,{projectPath:P,fixedPath:F,base,origin,current:true,presentation:presentation.data,sourceSHA256:source.sha256,logicRenderer:renderAvbLogic,collaborationLinks,rawBase:'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/'+edition+'/'});
        const page=renderAvbR9Page(legacy,{route,base,origin,sections,feedbackVersion:guideEdition,links:monograph.book.links,monographEdition:monograph.book.manifest.edition,...(route==='/'?{legacyOverviewHTML:legacy}:route==='/results/'?{legacyResultsHTML:legacy}:{})});
        const target=path.join(output,filename(P+route));await mkdir(path.dirname(target),{recursive:true});await writeFile(target,page);
      }
    }
    const shared = await buildSharedEditions({root,output,base,origin,loadPage,book:monograph.book,sections,records});
    routes.push(...shared.routes);indexableRoutes.push(...shared.indexableRoutes);searchIndex.push(...shared.searchIndex);
    for(const route of avbR9Routes){
      const metadata=avbR9Metadata(route);
      if(!routes.includes(P+route))routes.push(P+route);
      if(!indexableRoutes.includes(P+route))indexableRoutes.push(P+route);
      const previous=searchIndex.findIndex(item=>item.link===base+P+route);
      if(previous>=0)searchIndex.splice(previous,1);
      searchIndex.push({title:metadata.title,summary:metadata.description,keywords:['AVB','R9','adelic Riemann–Roch'],link:base+P+route,category:'research',project:'adelic-riemann-roch'});
    }
  }
  return {routes,indexableRoutes,searchIndex,recordCount:records.length};
}
