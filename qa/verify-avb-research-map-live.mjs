/** Post-deployment actual-public-network QA. No interception, response mocks,
 * local server, DOM/style injection, substituted assets, or publication writes.
 * Run from the isolated QA branch only, after Pages succeeds for the approved commit. */
import assert from 'node:assert/strict';
import {mkdir, writeFile, readFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';

const ORIGIN='https://openmath-atlas.org', P='/projects/adelic-riemann-roch', F=P+'/editions/v1.0.0';
const RAW='https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/';
const REVISION='2026-11-30.1';
const SOURCE_ROOT=process.env.AVB_SOURCE_ROOT;
const EXPECTED_SHA=process.env.AVB_EXPECTED_PRESENTATION_SHA256;
const COMMIT=process.env.AVB_DEPLOYMENT_COMMIT;
const OUTPUT=process.env.AVB_QA_OUTPUT;
const MODULE=process.env.AVB_PLAYWRIGHT_MODULE;
assert.match(EXPECTED_SHA||'', /^[0-9a-f]{64}$/, 'Set AVB_EXPECTED_PRESENTATION_SHA256 to the reviewed final research-map raw JSON hash.');
assert.match(COMMIT||'', /^[0-9a-f]{40}$/, 'Set AVB_DEPLOYMENT_COMMIT to the successfully deployed approved main commit.');
assert.ok(OUTPUT&&path.isAbsolute(OUTPUT), 'AVB_QA_OUTPUT must be absolute.');
assert.ok(MODULE&&path.isAbsolute(MODULE), 'AVB_PLAYWRIGHT_MODULE must be absolute.');
assert.ok(SOURCE_ROOT&&path.isAbsolute(SOURCE_ROOT),'AVB_SOURCE_ROOT must point to the separate read-only checkout of the deployed commit.');
const sourceDirectory=path.join(SOURCE_ROOT,'content/adelic-riemann-roch/presentation');
const pointer=JSON.parse(await readFile(path.join(sourceDirectory,'current.json')));
assert.equal(pointer.schema,'avb-presentation-pointer/v1');assert.equal(pointer.revision,REVISION);
const approvedBytes=await readFile(path.join(sourceDirectory,pointer.revision+'.json'));
const approved=JSON.parse(approvedBytes);
assert.equal(createHash('sha256').update(approvedBytes).digest('hex'),EXPECTED_SHA,'Reviewed checkout and explicit presentation SHA differ.');
assert.equal(approved.revision,REVISION);assert.equal(approved.sourceEdition,'v1.0.0');
const {chromium}=await import(pathToFileURL(MODULE).href);
const EXPECTED={revision:REVISION,presentationSHA256:EXPECTED_SHA,presentationBytes:approvedBytes.length,presentationEncoding:'gzip',
 manifestSHA256:'7fe9e8d610eb4d2b224b1ba18bab71dafee5b68e8ae0056ded05a6cab469715d',
 indexSHA256:'3c47bb06578346c1b032a076e388411f3dfda1169841150238f448c28cf65aaf',indexBytes:246224,
 sourcePath:'sources/cp27_base_pullback_root_completion/index.html',sourceBytes:43822,
 sourceSHA256:'adf0b1e2eee8be1f04c067367d51315df04d69ce071dd62ce0a1e8bfb32459af'};
const SLUGS=approved.featuredResults.map(r=>r.slug);
const GUIDE_IDS=['coefficients','local-secondary','complete-outputs','adelic-realization','root-sector','common-category'];
assert.equal(SLUGS.length,13);assert.deepEqual(approved.researchMap.guides.map(g=>g.id),GUIDE_IDS);
assert.equal(approved.researchMap.guides.reduce((n,g)=>n+g.panels.length,0),15);
const nodes=new Map(approved.logic.nodes.map(n=>[n.id,n])),relations=new Map(approved.logic.relations.map(r=>[r.id,r])),sources=new Map(approved.logic.sources.map(s=>[s.id,s]));
const DOWNLOADS=[
 {name:'AVB_Unified_Monograph.pdf',bytes:921245,sha256:'6fda2541271762a2f18b7a18752d32113de52cdb0aec6d3ca78590fdd85bcd0e'},
 {name:'AVB_Monograph_Source.zip',bytes:169498,sha256:'6321e9fb3b93e1e7e9f3e933d7741e5f7672701cb4f6fabadf3c924b7218c8dd'},
 {name:'AVB_Canonical_Mathematical_Source.zip',bytes:4557102,sha256:'8bee7614e42e1f8c548bf128babf7d9befc2ac9d4092258fac3f6c7ab515194e'}
];
const hash=b=>createHash('sha256').update(b).digest('hex');
const report={schema:'avb-research-map-actual-live-qa/v1',startedAt:new Date().toISOString(),origin:ORIGIN,deploymentCommit:COMMIT,expected:EXPECTED,
 scope:'Actual public HTTPS and real browser interactions. Expected presentation SHA is supplied explicitly and checked against a separate checkout of the deployed commit. That local JSON supplies assertions only; browser responses always come from public HTTPS. No local source substitution, route interception, mocks, DOM/style injection or publication mutation. Deployment commit is recorded as supplied; GitHub deployment identity is verified separately by the publisher.',
 checks:[],screenshots:[],consoleErrors:[],pageErrors:[],network:{httpFailures:[],requestFailures:[],captureFailures:[]}};
let browser,presentation,config,activeName='initialization';
await mkdir(OUTPUT,{recursive:true});
const save=()=>writeFile(path.join(OUTPUT,'report.json'),JSON.stringify(report,null,2)+'\n');
async function check(name,fn,critical=false){
 activeName=name;const start=Date.now();
 try{const details=await fn();report.checks.push({name,passed:true,elapsedMs:Date.now()-start,...details});console.log('PASS '+name);}
 catch(error){report.checks.push({name,passed:false,elapsedMs:Date.now()-start,error:String(error),stack:error.stack});console.error('FAIL '+name+': '+error);await save();if(critical)throw error;}
 await save();
}
function observe(page){
 const state={captured:new Map(),pending:[],requests:[]};
 page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push({check:activeName,url:page.url(),text:m.text()});});
 page.on('pageerror',e=>report.pageErrors.push({check:activeName,url:page.url(),error:String(e)}));
 page.on('requestfailed',r=>report.network.requestFailures.push({check:activeName,url:r.url(),error:r.failure()?.errorText}));
 page.on('request',r=>{if(r.url().startsWith(RAW)){const h=r.headers();state.requests.push({url:r.url(),type:r.resourceType(),sentCookie:!!h.cookie,sentAuthorization:!!h.authorization});}});
 page.on('response',r=>{
  const url=r.url();if(r.status()>=400)report.network.httpFailures.push({check:activeName,url,status:r.status()});
  if(!(url.startsWith(ORIGIN+F+'/reader-config.json')||url.startsWith(ORIGIN+'/assets/avb-presentation-')||url.startsWith(ORIGIN+'/assets/avb-collaboration-links-')||(url.startsWith(RAW)&&/\/(?:web-index|part-\d+)\.json\.gz(?:\?|$)/.test(url))))return;
  state.pending.push((async()=>{const bytes=await r.body();state.captured.set(url,{url,status:r.status(),bytes,sha256:hash(bytes)});})().catch(e=>report.network.captureFailures.push({check:activeName,url,error:String(e)})));
 });
 state.drain=async()=>{for(let n=-1;n!==state.pending.length;){n=state.pending.length;await Promise.all(state.pending);}};
 return state;
}
async function withPage(fn,viewport={width:1440,height:1000}){
 const context=await browser.newContext({viewport,acceptDownloads:true});
 const page=await context.newPage(),state=observe(page);page.setDefaultTimeout(20000);
 try{return await fn(page,state,context);}catch(error){
  try{await shot(page,'failure-'+String(report.checks.length+1).padStart(2,'0'));}catch{}
  throw error;
 }finally{await state.drain();await context.close();}
}
async function shot(page,name){const file=name+'.png';await page.screenshot({path:path.join(OUTPUT,file),fullPage:false});report.screenshots.push({file,url:page.url(),viewport:page.viewportSize()});}
async function mathReady(page){
 await page.waitForFunction(()=>[...document.querySelectorAll('.avb-math')].every(n=>n.querySelector('.katex')||n.classList.contains('avb-retained-tex')),null,{timeout:45000});
 await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('.katex-error').count(),0,'KaTeX error');
}
async function ready(page,{fixed=false}={}){
 await page.waitForFunction(({revision,fixed})=>document.querySelector('main.avb-page')&&(fixed||document.querySelector('main[data-avb-presentation="'+revision+'"]'))||[...document.querySelectorAll('h1')].some(x=>x.textContent==='The reading page could not be opened'),{revision:REVISION,fixed},{timeout:45000});
 assert.equal(await page.getByRole('heading',{name:'The reading page could not be opened',exact:true}).count(),0,'Production reader error');
 assert.equal(await page.locator('main h1').count(),1);await mathReady(page);
 if(!fixed)assert.equal(await page.locator('main[data-avb-presentation="'+REVISION+'"]').count(),1);
}
async function go(page,route,options){const r=await page.goto(ORIGIN+route,{waitUntil:'domcontentloaded',timeout:45000});if(r)assert.equal(r.status(),200,route+' HTTP');await ready(page,options);}
async function canonical(page,route){assert.equal(await page.locator('link[rel="canonical"]').count(),1);assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),ORIGIN+route);}
async function geometry(page,{strictMath=false}={}){
 const result=await page.evaluate(()=>{
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  const math=[...document.querySelectorAll('.avb-math')].filter(visible);
  const bad=[];
  for(const e of math){const r=e.getBoundingClientRect();if(r.width===0)continue;
   if(e.scrollWidth>e.clientWidth+2){let bounded=false;for(let a=e;a;a=a.parentElement){const s=getComputedStyle(a);if(/auto|scroll/.test(s.overflowX)&&a.clientWidth>0&&a.scrollWidth>a.clientWidth){bounded=true;break;}}if(!bounded&&r.width>innerWidth)bad.push({text:e.textContent.slice(0,80),width:r.width,scrollWidth:e.scrollWidth});}
  }
  return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,mathSpans:math.length,retainedMath:document.querySelectorAll('.avb-retained-tex').length,unboundedMath:bad,mainTextLength:document.querySelector('main')?.innerText.length};
 });
 assert.ok(result.mainTextLength>200);assert.ok(result.documentWidth<=result.viewport+2,'Page-wide overflow: '+JSON.stringify(result));assert.deepEqual(result.unboundedMath,[],'Unbounded formula overflow');
 if(strictMath)assert.equal(result.retainedMath,0,'Unrendered formula in new mathematical presentation');return result;
}
async function hrefs(locator){return locator.evaluateAll(nodes=>nodes.map(n=>{const u=new URL(n.getAttribute('href'),document.baseURI);return u.origin===location.origin?u.pathname+u.search+u.hash:u.href;}));}
async function targetHref(locator){return (await hrefs(locator))[0];}
function publishedSourceHref(value){const u=new URL(value,ORIGIN);if(u.pathname.startsWith(F+'/')){if(/\.(?:pdf|zip)$/i.test(u.pathname))return RAW+'downloads/'+u.pathname.split('/').pop();if(/\.(?:tex|json|dot)$/i.test(u.pathname))return F+'/download/?file='+encodeURIComponent(u.pathname.slice(F.length+1));}return u.origin===ORIGIN?u.pathname+u.search+u.hash:u.href;}
async function assertAnchor(page,id){
 await page.waitForFunction(id=>{const t=document.getElementById(id);if(!t||document.activeElement?.id!==id)return false;for(let a=t;a;a=a.parentElement)if(a.tagName==='DETAILS'&&!a.open)return false;const r=t.getBoundingClientRect();return r.top>=-2&&r.top<innerHeight;},id,{timeout:20000});
 // Observe native smooth scrolling; do not change motion settings, scroll,
 // focus or page contents to make the production anchor appear correct.
 const settled=await page.evaluate(id=>new Promise((resolve,reject)=>{
  const start=performance.now();let previousTop=NaN,previousY=NaN,stableSince=start;
  function sample(now){const t=document.getElementById(id);if(!t){reject(Error('Anchor disappeared: '+id));return;}const top=t.getBoundingClientRect().top,y=scrollY;
   if(!Number.isFinite(previousTop)||Math.abs(top-previousTop)>.1||Math.abs(y-previousY)>.1)stableSince=now;
   previousTop=top;previousY=y;
   if(now-start>8000){reject(Error('Native anchor scroll did not settle: '+id));return;}
   if(now-start>=300&&now-stableSince>=250){resolve({settledWaitMs:Math.round(now-start),stableForMs:Math.round(now-stableSince)});return;}
   requestAnimationFrame(sample);
  }requestAnimationFrame(sample);
 }),id);
 assert.equal(decodeURIComponent(new URL(page.url()).hash.slice(1)),id);
 const actual=await page.locator('[id="'+id+'"]').evaluate(e=>({id:e.id,focused:document.activeElement?.id,top:e.getBoundingClientRect().top,viewportHeight:innerHeight,text:(e.innerText.trim()||(e.nextElementSibling?.innerText)||e.parentElement?.innerText||'').slice(0,250)}));
 assert.equal(actual.focused,id);assert.ok(actual.top>=-2&&actual.top<actual.viewportHeight,'Settled anchor outside viewport');return {...actual,...settled};
}
function validateConfig(c){
 assert.equal(c.schema,'avb-reader-config/v1');assert.equal(c.edition,'v1.0.0');assert.equal(c.projectPath,P);assert.equal(c.fixedPath,F);assert.equal(c.origin,ORIGIN);assert.equal(c.base,'');assert.equal(c.rawBase,RAW);
 assert.equal(c.publicManifestSHA256,EXPECTED.manifestSHA256);assert.equal(c.index.path,'web-index.json.gz');assert.equal(c.index.sha256,EXPECTED.indexSHA256);assert.equal(c.index.bytes,EXPECTED.indexBytes);
 assert.equal(c.presentation.revision,REVISION);assert.equal(path.basename(c.presentation.path),c.presentation.path,'Presentation asset must be a basename');assert.ok(c.presentation.path.endsWith('.json.gz'));assert.equal(c.presentation.encoding,EXPECTED.presentationEncoding);assert.equal(c.presentation.bytes,EXPECTED.presentationBytes);assert.equal(c.presentation.sha256,EXPECTED_SHA);assert.equal(c.presentation.sourceManifestSHA256,EXPECTED.manifestSHA256);
 assert.ok(c.collaboration,'Current reader collaboration map is required');assert.equal(path.basename(c.collaboration.path),c.collaboration.path);assert.match(c.collaboration.sha256||'',/^[0-9a-f]{64}$/);assert.ok(Number.isSafeInteger(c.collaboration.bytes)&&c.collaboration.bytes>0);
 assert.ok(Number.isSafeInteger(c.presentation.transportBytes)&&c.presentation.transportBytes>0,'Gzip transport length must be declared');assert.match(c.presentation.transportSHA256||'',/^[0-9a-f]{64}$/,'Gzip transport SHA-256 must be declared');
}
function decodePresentation(payload,meta){
 assert.equal(meta.encoding,'gzip');assert.equal(payload.length,meta.transportBytes,'Compressed presentation length');assert.equal(hash(payload),meta.transportSHA256,'Compressed presentation SHA-256');
 const raw=gunzipSync(payload);assert.equal(raw.length,meta.bytes,'Raw presentation length');assert.equal(raw.length,EXPECTED.presentationBytes);assert.equal(hash(raw),meta.sha256,'Raw presentation SHA-256');assert.equal(hash(raw),EXPECTED_SHA);return raw;
}
async function bytesGet(context,url){const r=await context.request.get(url,{timeout:45000,headers:{'Cache-Control':'no-cache'}});assert.equal(r.status(),200,url+' HTTP');return {url:r.url(),status:r.status(),bytes:await r.body()};}
async function identity(context){
 const c=await bytesGet(context,ORIGIN+F+'/reader-config.json');config=JSON.parse(c.bytes);validateConfig(config);
 const p=await bytesGet(context,ORIGIN+'/assets/'+config.presentation.path),jsonBytes=decodePresentation(p.bytes,config.presentation);
 presentation=JSON.parse(jsonBytes);assert.deepEqual(presentation,approved,'Live presentation differs from reviewed checkout');assert.equal(presentation.revision,REVISION);assert.equal(presentation.sourceManifestSHA256,EXPECTED.manifestSHA256);
 assert.deepEqual(presentation.featuredResults.map(r=>r.slug),SLUGS);assert.equal(presentation.mainResults.length,4);assert.equal(presentation.logic.schema,'math-logic-map/v1');
 assert.equal(presentation.interactions.planGroups.length,11);assert.equal(presentation.interactions.supplementGroups.length,13);assert.equal(presentation.comparison.sections.length,5);assert.deepEqual(presentation.researchMap.guides.map(g=>g.id),GUIDE_IDS);assert.equal(presentation.researchMap.guides.reduce((n,g)=>n+g.panels.length,0),15);
 return {configURL:c.url,presentationURL:p.url,presentationEncoding:config.presentation.encoding,presentationTransportSHA256:hash(p.bytes),presentationTransportBytes:p.bytes.length,presentationSHA256:hash(jsonBytes),presentationBytes:jsonBytes.length,sourceManifestSHA256:presentation.sourceManifestSHA256};
}
async function coldDelivery(state){
 await state.drain();const cr=state.captured.get(ORIGIN+F+'/reader-config.json');assert.ok(cr,'Cold production reader requested config');assert.equal(cr.status,200);const c=JSON.parse(cr.bytes);validateConfig(c);
 const iz=state.captured.get(RAW+c.index.path+'?sha256='+c.index.sha256);assert.ok(iz,'Cold production reader requested compressed index');assert.equal(iz.status,200);assert.equal(iz.bytes.length,EXPECTED.indexBytes);assert.equal(iz.sha256,EXPECTED.indexSHA256);
 const index=JSON.parse(gunzipSync(iz.bytes));assert.equal(index.publicManifestSHA256,EXPECTED.manifestSHA256);const item=index.files[EXPECTED.sourcePath];assert.ok(item);assert.equal(item.bytes,EXPECTED.sourceBytes);assert.equal(item.sha256,EXPECTED.sourceSHA256);
 const chunk=index.chunks[item.chunk],url=RAW+chunk.path+'?sha256='+chunk.sha256,packed=state.captured.get(url);assert.ok(packed,'Cold source payload came from production network');assert.equal(packed.status,200);assert.equal(packed.bytes.length,chunk.bytes);assert.equal(packed.sha256,chunk.sha256);
 const raw=gunzipSync(packed.bytes);assert.equal(raw.length,chunk.unpackedBytes);const file=JSON.parse(raw).files.find(f=>f.path===item.path);assert.ok(file);const bytes=Buffer.from(file.data,'base64');assert.equal(bytes.length,item.bytes);assert.equal(file.sha256,item.sha256);assert.equal(hash(bytes),EXPECTED.sourceSHA256);
 const pr=state.captured.get(ORIGIN+'/assets/'+c.presentation.path);assert.ok(pr,'Cold production reader requested current presentation');assert.equal(pr.status,200);const decodedPresentation=decodePresentation(pr.bytes,c.presentation);const coldPresentation=JSON.parse(decodedPresentation);assert.equal(coldPresentation.revision,REVISION);assert.equal(coldPresentation.sourceManifestSHA256,EXPECTED.manifestSHA256);
 assert.ok(state.requests.some(r=>r.url===url&&r.type==='fetch'));assert.ok(state.requests.every(r=>!r.sentCookie&&!r.sentAuthorization));
 return {source:EXPECTED.sourcePath,sourceSHA256:hash(bytes),sourceBytes:bytes.length,indexSHA256:iz.sha256,chunkURL:url,chunkSHA256:packed.sha256,chunkBytes:packed.bytes.length,presentationEncoding:c.presentation.encoding,presentationTransportSHA256:pr.sha256,presentationTransportBytes:pr.bytes.length,presentationSHA256:hash(decodedPresentation),presentationBytes:decodedPresentation.length,actualPublicRequests:state.requests};
}

async function uniqueIDs(page){
 const duplicate=await page.locator('[id]').evaluateAll(list=>{const seen=new Set(),bad=[];for(const n of list){if(seen.has(n.id))bad.push(n.id);seen.add(n.id);}return bad;});
 assert.deepEqual(duplicate,[],'Duplicate public fragment IDs');
}
async function nativeToggle(page,details,{initial=false}={}){
 assert.equal(await details.evaluate(e=>e.open),initial);const summary=details.locator(':scope > summary');
 assert.equal(await summary.locator('a').count(),0,'Native summary contains a competing link');
 const url=page.url();await summary.click();assert.equal(page.url(),url);assert.equal(await details.evaluate(e=>e.open),!initial);
 await summary.click();assert.equal(page.url(),url);assert.equal(await details.evaluate(e=>e.open),initial);
 return {id:await details.getAttribute('id'),urlUnchanged:true,toggled:true};
}
function exactSourceHref(value){
 // Evidence links are edition-pinned even when an old source record used the
 // current route. Result-page node links remain current and are checked separately.
 const pinned=value.startsWith(P+'/')&&!value.startsWith(F+'/')?F+value.slice(P.length):value;
 return publishedSourceHref(pinned);
}
async function recordScope(record,r){
 const inputs=(await record.locator('.avb-logic-inputs li:not(.avb-logic-and) a:not(.atlas-collaboration-link)').allTextContents()).map(s=>s.trim());
 assert.deepEqual(inputs,r.from.map(id=>nodes.get(id).label),r.id+' complete joint inputs');
 assert.equal(await record.locator('.avb-logic-and').count(),Math.max(0,r.from.length-1),r.id+' AND count');
 assert.deepEqual(await record.locator('.avb-logic-conditions li').allTextContents(),r.conditions,r.id+' additional hypotheses');
 assert.equal((await record.locator('.avb-logic-flow-conclusion > a:not(.atlas-collaboration-link)').textContent()).trim(),nodes.get(r.to).label);
 assert.equal((await record.locator('.avb-logic-explanation').textContent()).trim(),r.explanation);
 assert.ok((await record.getAttribute('class')).split(/\s+/).includes('kind-'+r.kind));
 const evidence=record.locator('.avb-logic-evidence a:not(.atlas-collaboration-link)'),actual=await hrefs(evidence);
 for(const expected of [r.href,...(r.sourceIds||[]).map(id=>sources.get(id).href)].filter(Boolean))assert.ok(actual.includes(exactSourceHref(expected)),r.id+' exact evidence '+expected);
 const pinned=await evidence.evaluateAll(list=>list.map(a=>({href:new URL(a.getAttribute('href'),document.baseURI).pathname,pinned:a.hasAttribute('data-avb-edition')})));
 for(const x of pinned)if(x.href.startsWith(F+'/'))assert.equal(x.pinned,true,'Fixed source lost edition marker: '+x.href);
 if(r.kind==='open-step'&&r.href)assert.ok((await evidence.allTextContents()).some(t=>t.includes('Open problem and proposed route in its source')),'Open route mislabeled as complete proof');
 return {id:r.id,kind:r.kind,inputs:r.from,conditions:r.conditions,evidence:actual};
}
async function diagramScope(view,relationIds,{records=false}={}){
 const selected=relationIds.map(id=>relations.get(id)),expectedNodes=[...new Set(selected.flatMap(r=>[...r.from,r.to]))].sort();
 assert.deepEqual((await view.locator('svg [data-logic-node]').evaluateAll(list=>list.map(n=>n.dataset.logicNode))).sort(),expectedNodes);
 assert.deepEqual((await view.locator('svg [data-logic-relation]').evaluateAll(list=>list.map(n=>n.dataset.logicRelation))).sort(),[...relationIds].sort());
 for(const r of selected){
  assert.equal(await view.locator('svg path[data-relation="'+r.id+'"]').count(),r.from.length+1,r.id+' premise/conclusion connectors');
  assert.ok((await view.locator('svg [data-logic-relation="'+r.id+'"]').getAttribute('class')).includes('kind-'+r.kind));
  for(const id of [...r.from,r.to])assert.ok((await view.locator('svg [data-logic-node="'+id+'"]').getAttribute('class')).includes('status-'+nodes.get(id).status));
 }
 const alternatives=approved.logic.alternatives.filter(a=>a.relations.every(id=>relationIds.includes(id)));
 assert.deepEqual((await view.locator('svg [data-logic-alternative]').evaluateAll(list=>list.map(n=>n.dataset.logicAlternative))).sort(),alternatives.map(a=>a.id).sort());
 for(const a of alternatives)assert.equal(await view.locator('svg path[data-alternative="'+a.id+'"]').count(),1);
 const scopes=[];if(records)for(const r of selected)scopes.push(await recordScope(view.locator('[id="logic-relation-'+r.id+'"]'),r));
 return {nodes:expectedNodes,relations:relationIds,alternatives:alternatives.map(a=>a.id),scopes};
}
async function readableAuto(view){
 await view.locator('.avb-logic-tools:not([hidden])').waitFor({state:'visible'});
 const actual=await view.locator('svg').evaluate(svg=>{
  const ctm=svg.getScreenCTM(),scale=ctm?Math.hypot(ctm.a,ctm.b):0;
  const label=svg.querySelector('.avb-logic-svg-label');
  return {scale,effectiveNodeFont:label?parseFloat(getComputedStyle(label).fontSize)*scale:null,width:svg.getBoundingClientRect().width,canvasWidth:svg.closest('.avb-logic-canvas').clientWidth};
 });
 assert.ok(actual.scale>=.7999,'Automatic diagram scale below readable floor: '+JSON.stringify(actual));
 assert.ok(actual.effectiveNodeFont>=12.79,'Node label is below expected readable size: '+JSON.stringify(actual));
 return actual;
}
async function menu(page){
 const menu=page.locator('details.avb-global-menu');assert.equal(await menu.count(),1);
 await page.waitForFunction(()=>document.querySelector('.avb-global-menu')?.dataset.avbMenuReady==='true');
 assert.equal(await menu.evaluate(e=>e.open),false,'Cold mobile Menu starts closed');
 const before=page.url();await menu.locator(':scope > summary').click();assert.equal(await menu.evaluate(e=>e.open),true);assert.equal(page.url(),before);
 assert.ok(await menu.locator('nav').isVisible());await geometry(page);
 await menu.locator(':scope > summary').click();assert.equal(await menu.evaluate(e=>e.open),false);assert.equal(page.url(),before);
 return {closedInitially:true,opened:true,closedAgain:true,urlUnchanged:true};
}
async function collaborationDelivery(state,page){
 await state.drain();const coldConfig=JSON.parse(state.captured.get(ORIGIN+F+'/reader-config.json').bytes);assert.deepEqual(coldConfig.collaboration,config.collaboration,'Cold and direct config collaboration identity');const meta=coldConfig.collaboration;assert.ok(meta,'Current reader config includes collaboration navigation');
 assert.match(meta.path,/^avb-collaboration-links-[0-9a-f]{16}\.json$/);assert.match(meta.sha256,/^[0-9a-f]{64}$/);assert.ok(Number.isSafeInteger(meta.bytes)&&meta.bytes>0);
 const url=ORIGIN+'/assets/'+meta.path,captured=state.captured.get(url);assert.ok(captured,'Cold reader fetched actual collaboration link map');
 assert.equal(captured.status,200);assert.equal(captured.bytes.length,meta.bytes);assert.equal(captured.sha256,meta.sha256);
 const data=JSON.parse(captured.bytes);assert.equal(data.schema,'avb-collaboration-links/v1');assert.equal(data.project,'adelic-riemann-roch');assert.equal(data.edition,'v1.0.0');
 assert.equal(data.presentationRevision,REVISION);assert.equal(data.sourceManifestSHA256,EXPECTED.manifestSHA256);assert.equal(data.currentBase,P);assert.ok(data.tasks.length>0);
 const nav=await hrefs(page.locator('.avb-nav a'));assert.ok(nav.includes(P+'/collaboration/'),'Current cold reader retains Collaborate navigation');
 const route=new URL(page.url()).pathname.slice(P.length),expected=data.tasks.filter(t=>(t.placements||[]).some(p=>p.route===route));
 for(const task of expected)assert.ok(await page.locator('[data-avb-collaboration-problem="'+task.id+'"]').count()>0,'Missing current source collaboration action '+task.id);
 return {url,status:captured.status,bytes:captured.bytes.length,sha256:captured.sha256,revision:data.presentationRevision,tasks:data.tasks.length,currentNavigation:true,applicableTasks:expected.map(t=>t.id)};
}

try{
 browser=await chromium.launch({headless:true});
 await check('reviewed checkout and actual live presentation identity',()=>withPage(async(page,state,context)=>identity(context)),true);
 await check('homepage: four formal statements and exact result destinations',()=>withPage(async page=>{
  await go(page,P+'/');await canonical(page,P+'/');await uniqueIDs(page);assert.equal(await page.locator('.avb-home-statement').count(),4);
  const rows=[];for(const r of presentation.mainResults){const block=page.locator('#theorem-'+r.key.toLowerCase());assert.ok((await block.locator('.avb-home-statement').innerText()).length>180);assert.ok(await block.locator('.avb-home-statement .avb-math').count()>0);assert.ok(await block.locator('.avb-home-statement .avb-definitions, .avb-home-statement dl').count()>0);assert.ok((await hrefs(block.locator('a'))).includes(r.resultHref));rows.push({key:r.key,resultHref:r.resultHref});}
  await shot(page,'01-home-desktop');const desktop=await geometry(page);await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('#theorem-a').scrollIntoViewIfNeeded();await shot(page,'02-home-mobile-theorem-a');return {rows,desktop,mobile};
 }));
 for(const slug of SLUGS)await check('independent theorem: '+slug,()=>withPage(async page=>{
  const r=presentation.featuredResults.find(r=>r.slug===slug),route=P+'/theorems/'+slug+'/';await go(page,route);await canonical(page,route);await uniqueIDs(page);assert.equal(await page.locator('main h1').innerText(),r.title);
  for(const id of ['statement','hypotheses','proof','logical-context']){assert.equal(await page.locator('[id="'+id+'"]').count(),1);assert.ok(await page.locator('[id="'+id+'"]').isVisible());}
  assert.ok((await page.locator('#statement').innerText()).length>120);assert.ok((await page.locator('#hypotheses').innerText()).length>70);assert.ok(await page.locator('#statement .avb-math').count()>0);
  const proofHrefs=await hrefs(page.locator('#proof a'));for(const proof of r.proofLinks)assert.ok(proofHrefs.includes(publishedSourceHref(proof.href))||proofHrefs.includes(proof.href.replace(F,P)),slug+': '+proof.href);
  assert.ok((await hrefs(page.locator('a[data-avb-edition]'))).includes(publishedSourceHref(r.sourceHref)),'Fixed exact source link retained');
  assert.ok(await page.locator('#logical-context svg .avb-logic-node').count()>0);assert.ok(await page.locator('#logical-context svg .avb-logic-gate').count()>0);
  const desktop=await geometry(page,{strictMath:true});await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page,{strictMath:true});
  if(['full-local-riemann-roch','finite-test-reconstruction'].includes(slug)){await page.locator('#statement').scrollIntoViewIfNeeded();await shot(page,'theorem-'+slug+'-mobile');}
  return {route,title:r.title,proofHrefs,graphNodes:await page.locator('#logical-context svg .avb-logic-node').count(),desktop,mobile};
 }));
 await check('results lead with Theorem A and the target remains explicitly OPEN',()=>withPage(async page=>{
  const pages=[];for(const route of ['/results/','/conjectures/']){
   await page.setViewportSize({width:1440,height:1000});await go(page,P+route);await canonical(page,P+route);await uniqueIDs(page);
   if(route==='/results/'){
    assert.equal(await page.locator('.avb-main-result').count(),4);assert.equal(await page.locator('.avb-featured-result').count(),9);
    const links=await hrefs(page.locator('main a'));for(const slug of SLUGS)assert.ok(links.includes(P+'/theorems/'+slug+'/'));
    assert.equal(await page.evaluate(()=>!!(document.getElementById('theorem-a').compareDocumentPosition(document.querySelector('[data-avb-logic-diagram]'))&Node.DOCUMENT_POSITION_FOLLOWING)),true,'Theorem A precedes the first diagram');
    await page.locator('#theorem-a').scrollIntoViewIfNeeded();await shot(page,'results-theorem-before-diagram');
   }else{
    assert.equal((await page.locator('.avb-target .avb-status').innerText()).trim().toUpperCase(),'OPEN');
    for(const id of ['target-definitions','target-statement','target-conditions','target-significance'])assert.ok((await page.locator('#'+id).innerText()).length>60,id);
    const order=['target-statement','target-significance','target-definitions','target-conditions'];assert.deepEqual(await page.locator('.avb-target [id]').evaluateAll((nodes,ids)=>nodes.map(n=>n.id).filter(id=>ids.includes(id)),order),order);
    const target=await page.locator('.avb-target').innerText();for(const id of ['AVB-000192','AVB-000216','AVB-000207','AVB-000208'])assert.ok(target.includes(id),id);
    assert.equal(await page.locator('.avb-questions>section').count(),5);assert.ok(await page.locator('#logic-view-target .kind-open-step').count()>0);
    assert.ok((await hrefs(page.locator('main a'))).includes(P+'/map/common-category/'));
   }
   const desktop=await geometry(page);await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);pages.push({route,desktop,mobile});
   if(route==='/conjectures/'){await page.locator('#target-statement').scrollIntoViewIfNeeded();await shot(page,'target-mobile-statement');}
  }return {pages};
 }));
 await check('research map: principal first, complete graph on demand, exact AND and OR',()=>withPage(async page=>{
  await go(page,P+'/map/');await canonical(page,P+'/map/');await uniqueIDs(page);
  assert.equal(await page.locator('main h1').innerText(),'Research map');
  assert.equal(await page.locator('#overview-principal').evaluate(e=>e.open),true);
  assert.equal(await page.locator('#overview-complete').evaluate(e=>e.open),false);
  assert.equal(await page.locator('#record-index').evaluate(e=>e.open),false);
  assert.equal(await page.locator('.avb-guide-preview').count(),6);
  const principal=await diagramScope(page.locator('#logic-view-principal'),presentation.researchMap.principalRelationIds);
  assert.equal(principal.nodes.length,23);assert.equal(principal.relations.length,10);
  const toggles=[];for(const g of presentation.researchMap.guides)toggles.push(await nativeToggle(page,page.locator('#guide-'+g.id)));
  await page.locator('#overview-principal > summary').scrollIntoViewIfNeeded();await shot(page,'map-principal-desktop');const desktop=await geometry(page);
  const before=page.url();await page.locator('#overview-complete > summary').click();assert.equal(page.url(),before);
  const complete=await diagramScope(page.locator('#logic-view-complete'),presentation.logic.relations.map(r=>r.id));assert.equal(complete.nodes.length,51);assert.equal(complete.relations.length,30);
  assert.deepEqual(complete.alternatives,['finite-test-alternatives']);
  await page.locator('#record-index > summary').click();assert.equal(page.url(),before);
  assert.equal(await page.locator('.avb-logic-node-record').count(),51);assert.equal(await page.locator('#logical-relations ~ .avb-logic-relation-record').count(),30);
  const scopes=[];for(const r of presentation.logic.relations)scopes.push(await recordScope(page.locator('#logic-relation-'+r.id),r));
  await page.setViewportSize({width:390,height:844});const mobile=await geometry(page);
  await page.locator('#overview-complete > summary').click();await page.locator('#record-index > summary').click();
  const readable=await readableAuto(page.locator('#logic-view-principal'));await page.locator('#total-logic').scrollIntoViewIfNeeded();await shot(page,'map-principal-mobile');
  return {principal,complete,scopes,toggles,desktop,mobile,readable};
 }));
 for(const g of approved.researchMap.guides)await check('focused guide and all proof panels: '+g.id,()=>withPage(async page=>{
  const route=P+'/map/'+g.slug+'/';await go(page,route);await canonical(page,route);await uniqueIDs(page);
  assert.equal(await page.locator('main h1').innerText(),g.title);assert.equal(await page.locator('main [data-avb-guide]').getAttribute('data-avb-guide'),g.id);
  const mobileMenu=await menu(page);
  for(const id of ['conclusion','starting-point','proof-route','remaining-interface','guide-sources'])assert.equal(await page.locator('[id="'+id+'"]').count(),1);
  assert.ok((await page.locator('#conclusion').innerText()).length>150);
  const sourceHrefs=await hrefs(page.locator('#guide-sources a[data-avb-edition]'));for(const source of g.sourceLinks)assert.ok(sourceHrefs.includes(exactSourceHref(source.href)),g.id+': source pin '+source.href);
  assert.equal(await page.locator('.avb-sidebar .avb-guide-navigation [aria-current="page"]').count(),1);
  const nav=await hrefs(page.locator('.avb-sidebar .avb-guide-navigation a'));for(const other of approved.researchMap.guides)assert.ok(nav.includes(P+'/map/'+other.slug+'/'));
  assert.equal(await page.locator('.avb-guide-proof-panel').count(),g.panels.length);
  const panelRows=[];for(const [i,p]of g.panels.entries()){
   const panel=page.locator('#step-'+p.id);assert.equal(await panel.evaluate(e=>e.open),i===0);
   if(i>0){const url=page.url();await panel.locator(':scope > summary').click();assert.equal(page.url(),url);}
   const view=panel.locator('.avb-logic-view');const scope=await diagramScope(view,p.relationIds,{records:true}),readable=await readableAuto(view);
   const rid=p.relationIds[0],gate=view.locator('svg [data-logic-relation="'+rid+'"]'),destination=await targetHref(gate);
   assert.equal(destination,route+'#logic-relation-'+rid);await gate.click();await page.waitForURL(ORIGIN+destination);const anchor=await assertAnchor(page,'logic-relation-'+rid);
   assert.equal(await page.locator('#logic-relation-'+rid).evaluate(e=>e.open),true);
   const mobile=await geometry(page,{strictMath:true});panelRows.push({id:p.id,...scope,readable,destination,anchor,mobile});
   if(i===0)await shot(page,'guide-'+g.id+'-mobile-argument');
  }
  if(g.id==='common-category'){
   assert.equal(await page.locator('#conclusion h2').innerText(),'The open target and established inputs');
   assert.equal(await page.locator('#proof-route > header h2').innerText(),'Follow the proposed research route');
   const navText=await page.locator('.avb-sidebar > ul').textContent();assert.match(navText,/Target and starting points/);assert.match(navText,/Proposed route/);
   const text=await page.locator('#conclusion').innerText();assert.match(text,/remains to be constructed/);assert.match(text,/AVB-000218 remains OPEN/);
   assert.ok(await page.locator('svg [data-logic-node="AVB-000218"].status-open').count()>0);
  }
  await page.setViewportSize({width:1440,height:1000});await mathReady(page);const desktop=await geometry(page,{strictMath:true});await page.locator('#conclusion').scrollIntoViewIfNeeded();await shot(page,'guide-'+g.id+'-desktop-conclusion');
  return {route,title:g.title,sourceHrefs,mobileMenu,panels:panelRows,desktop};
 },{width:390,height:844}));
 await check('existing map source-register fragments reveal and focus their targets',()=>withPage(async page=>{
  const anchors=['logic-node-AVB-000218','logic-relation-actual-closure','logic-view-results','logic-alternative-finite-test-alternatives'],rows=[];
  for(const id of anchors){await go(page,P+'/map/#'+id);await canonical(page,P+'/map/');rows.push(await assertAnchor(page,id));assert.equal(await page.locator('#record-index').evaluate(e=>e.open),true);}
  await shot(page,'map-old-fragment-focused');return {anchors:rows};
 },{width:390,height:844}));
 for(const [route,key,expected]of [['/plan/','planGroups',11],['/supplement/','supplementGroups',13]])await check('native inline groups and preserved deep links: '+route,()=>withPage(async page=>{
  await go(page,P+route);await canonical(page,P+route);const groups=presentation.interactions[key];assert.equal(await page.locator('.avb-inline-group').count(),expected);const toggles=[];
  for(const g of groups){const details=page.locator('#'+g.id);toggles.push(await nativeToggle(page,details));const before=page.url();await details.locator(':scope > summary').click();assert.equal(page.url(),before);assert.ok((await details.locator('.avb-inline-body').innerText()).length>100);for(const id of g.sectionIds)assert.equal(await details.locator('[id="'+id+'"]').count(),1);await details.locator(':scope > summary').click();}
  const legacy=[];for(const g of groups){const id=g.sectionIds[0];await go(page,P+route+'#'+id);legacy.push(await assertAnchor(page,id));assert.equal(await page.locator('#'+g.id).evaluate(e=>e.open),true);}
  await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('#'+groups.at(-1).id).scrollIntoViewIfNeeded();await shot(page,route==='/plan/'?'plan-mobile-expanded':'supplement-mobile-expanded');
  return {groups:expected,toggles,oldDeepLinks:legacy,mobile};
 }));
 await check('five comparison sections are visible before the archived comparison',()=>withPage(async page=>{
  await go(page,P+'/comparison/');await canonical(page,P+'/comparison/');assert.equal(await page.locator('.avb-comparison-section').count(),5);assert.equal(await page.locator('#fixed-comparison-text').evaluate(e=>e.open),false);
  const sections=[];for(const s of presentation.comparison.sections){const loc=page.locator('#'+s.id);assert.ok(await loc.isVisible());assert.equal(await loc.evaluate(e=>!!e.closest('details')),false);assert.ok((await loc.innerText()).length>250);assert.ok(await loc.locator('a[href]').count()>0);sections.push({id:s.id,title:await loc.locator('h2').innerText(),links:await loc.locator('a[href]').count()});}
  const desktop=await geometry(page);await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('#'+presentation.comparison.sections[0].id).scrollIntoViewIfNeeded();await shot(page,'comparison-mobile-visible');return {sections,desktop,mobile};
 }));
 await check('real SVG result and cross-page relation navigation',()=>withPage(async page=>{
  await go(page,P+'/results/');const node=presentation.logic.nodes.find(n=>n.href===P+'/theorems/admissible-coefficients/');assert.ok(node);
  const nodeLink=page.locator('#logic-view-results svg a[data-logic-node="'+node.id+'"]'),nodeHref=await targetHref(nodeLink);assert.equal(nodeHref,node.href);await nodeLink.click();await page.waitForURL(ORIGIN+nodeHref);await ready(page);await canonical(page,nodeHref);assert.ok((await page.locator('#statement').innerText()).length>120);
  await go(page,P+'/results/');const relation=relations.get('actual-closure'),edge=page.locator('#logic-view-results svg a[data-logic-relation="'+relation.id+'"]'),edgeHref=await targetHref(edge);assert.equal(edgeHref,P+'/map/#logic-relation-'+relation.id);
  await edge.click();await page.waitForURL(ORIGIN+edgeHref);await ready(page);const target=await assertAnchor(page,'logic-relation-'+relation.id),record=page.locator('#logic-relation-'+relation.id);assert.equal(await record.evaluate(e=>e.open),true);
  const scope=await recordScope(record,relation);await shot(page,'logic-relation-after-real-click');return {nodeHref,relationHref:edgeHref,scope,target};
 }));
 await check('fixed-edition homepage has no current guide or collaboration UI',()=>withPage(async page=>{
  await go(page,F+'/',{fixed:true});await canonical(page,F+'/');assert.equal(await page.locator('[data-avb-presentation], .avb-current, .avb-home-statement, [data-avb-logic-diagram], [data-avb-collaboration-problem], .avb-guide-navigation, .avb-global-menu').count(),0);
  assert.ok((await page.locator('main').innerText()).length>1000);await shot(page,'fixed-edition-home');return {url:page.url(),title:await page.title(),currentUIAbsent:true};
 }));
 await check('cold public source reader: exact proof bytes and collaboration navigation',()=>withPage(async(page,state)=>{
  const proof='AVB-002426-proof-1',route=P+'/sources/cp27_base_pullback_root_completion/';await go(page,route+'#'+proof);await canonical(page,route);
  const delivery=await coldDelivery(state),collaboration=await collaborationDelivery(state,page),anchor=await assertAnchor(page,proof);assert.match(anchor.text,/Proof/i);
  const context=await page.locator('[id="'+proof+'"]').evaluate(e=>(e.closest('.proof')||e.nextElementSibling||e.parentElement).innerText);assert.match(context,/finite list of refinements/);
  await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('[id="'+proof+'"]').scrollIntoViewIfNeeded();await shot(page,'cold-source-proof-mobile');return {url:page.url(),delivery,collaboration,anchor,mobile};
 }));
 await check('actual public PDF and source archives retain original frozen bytes',()=>withPage(async(page,state,context)=>{
  await go(page,P+'/papers/');const links=await hrefs(page.locator('main a')),downloads=[];
  for(const d of DOWNLOADS){const url=RAW+'downloads/'+d.name;assert.ok(links.includes(url),'Published download link '+d.name);const r=await bytesGet(context,url),actual=hash(r.bytes);assert.equal(r.bytes.length,d.bytes);assert.equal(actual,d.sha256);downloads.push({name:d.name,url:r.url,status:r.status,bytes:r.bytes.length,sha256:actual});}
  return {downloads};
 }));
 await check('no uncaught browser or required-public-response errors',async()=>{
  assert.deepEqual(report.pageErrors,[]);
  const requiredHTTP=report.network.httpFailures.filter(r=>r.url.startsWith(ORIGIN+P)||r.url.startsWith(ORIGIN+'/assets/avb-')||r.url.startsWith(RAW));assert.deepEqual(requiredHTTP,[]);
  assert.deepEqual(report.network.captureFailures,[]);
  return {pageErrors:report.pageErrors.length,consoleErrors:report.consoleErrors.length,httpFailures:report.network.httpFailures.length,requestFailures:report.network.requestFailures.length,diagnostics:'Every console error, HTTP failure and failed request is retained. Required responses, hashes and uncaught page exceptions are hard failures; unrelated cancellations remain visible diagnostics.'};
 });
}catch(error){report.fatal=String(error);process.exitCode=1;}
finally{
 if(browser)await browser.close();report.expectedCheckCount=32;if(!report.fatal&&report.checks.length!==report.expectedCheckCount)report.fatal='Incomplete QA execution: '+report.checks.length+' of '+report.expectedCheckCount+' checks';report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(x=>x.passed).length;report.failed=report.checks.filter(x=>!x.passed).length;report.overall=!report.fatal&&report.failed===0?'PASS':'FAIL';if(report.overall!=='PASS')process.exitCode=1;await save();console.log(JSON.stringify({overall:report.overall,passed:report.passed,failed:report.failed,report:path.join(OUTPUT,'report.json')}));
}
