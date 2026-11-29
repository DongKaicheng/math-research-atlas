/** Post-deployment actual-public-network QA. No interception, response mocks,
 * local server, DOM/style injection, substituted assets, or publication writes.
 * Run from the isolated QA branch only, after Pages succeeds for the approved commit. */
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';

const ORIGIN='https://openmath-atlas.org', P='/projects/adelic-riemann-roch', F=P+'/editions/v1.0.0';
const RAW='https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/';
const REVISION='2026-11-29.2';
const EXPECTED_SHA=process.env.AVB_EXPECTED_PRESENTATION_SHA256;
const COMMIT=process.env.AVB_DEPLOYMENT_COMMIT;
const OUTPUT=process.env.AVB_QA_OUTPUT;
const MODULE=process.env.AVB_PLAYWRIGHT_MODULE;
assert.match(EXPECTED_SHA||'', /^[0-9a-f]{64}$/, 'Set AVB_EXPECTED_PRESENTATION_SHA256 to the reviewed final .2 raw JSON hash.');
assert.match(COMMIT||'', /^[0-9a-f]{40}$/, 'Set AVB_DEPLOYMENT_COMMIT to the successfully deployed approved main commit.');
assert.ok(OUTPUT&&path.isAbsolute(OUTPUT), 'AVB_QA_OUTPUT must be absolute.');
assert.ok(MODULE&&path.isAbsolute(MODULE), 'AVB_PLAYWRIGHT_MODULE must be absolute.');
const {chromium}=await import(pathToFileURL(MODULE).href);
const EXPECTED={revision:REVISION,presentationSHA256:EXPECTED_SHA,presentationBytes:334758,presentationEncoding:'gzip',
 manifestSHA256:'7fe9e8d610eb4d2b224b1ba18bab71dafee5b68e8ae0056ded05a6cab469715d',
 indexSHA256:'3c47bb06578346c1b032a076e388411f3dfda1169841150238f448c28cf65aaf',indexBytes:246224,
 sourcePath:'sources/cp27_base_pullback_root_completion/index.html',sourceBytes:43822,
 sourceSHA256:'adf0b1e2eee8be1f04c067367d51315df04d69ce071dd62ce0a1e8bfb32459af'};
const SLUGS=['admissible-coefficients','full-local-riemann-roch','complete-output-categories','controlled-adelic-riemann-roch','common-realization','determinant-root-completion','global-root-sector','bounded-perfect-output','finite-test-reconstruction','integral-nilpotence','curve-potentials','normal-lift-window','determinant-interpolation'];
const DOWNLOADS=[
 {name:'AVB_Unified_Monograph.pdf',bytes:921245,sha256:'6fda2541271762a2f18b7a18752d32113de52cdb0aec6d3ca78590fdd85bcd0e'},
 {name:'AVB_Monograph_Source.zip',bytes:169498,sha256:'6321e9fb3b93e1e7e9f3e933d7741e5f7672701cb4f6fabadf3c924b7218c8dd'},
 {name:'AVB_Canonical_Mathematical_Source.zip',bytes:4557102,sha256:'8bee7614e42e1f8c548bf128babf7d9befc2ac9d4092258fac3f6c7ab515194e'}
];
const hash=b=>createHash('sha256').update(b).digest('hex');
const report={schema:'avb-logic-actual-live-qa/v1',startedAt:new Date().toISOString(),origin:ORIGIN,deploymentCommit:COMMIT,expected:EXPECTED,
 scope:'Actual public HTTPS and real browser interactions. Expected presentation is supplied explicitly. No local source substitution, route interception, mocks, DOM/style injection or publication mutation. Deployment commit is recorded as supplied; GitHub deployment identity is verified separately by the publisher.',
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
  if(!(url.startsWith(ORIGIN+F+'/reader-config.json')||url.startsWith(ORIGIN+'/assets/avb-presentation-')||(url.startsWith(RAW)&&/\/(?:web-index|part-\d+)\.json\.gz(?:\?|$)/.test(url))))return;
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
async function hrefs(locator){return locator.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));}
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
 assert.equal(c.presentation.revision,REVISION);assert.equal(c.presentation.path,'avb-presentation-'+REVISION+'.json.gz');assert.equal(c.presentation.encoding,EXPECTED.presentationEncoding);assert.equal(c.presentation.bytes,EXPECTED.presentationBytes);assert.equal(c.presentation.sha256,EXPECTED_SHA);assert.equal(c.presentation.sourceManifestSHA256,EXPECTED.manifestSHA256);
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
 presentation=JSON.parse(jsonBytes);assert.equal(presentation.revision,REVISION);assert.equal(presentation.sourceManifestSHA256,EXPECTED.manifestSHA256);
 assert.deepEqual(presentation.featuredResults.map(r=>r.slug),SLUGS);assert.equal(presentation.mainResults.length,4);assert.equal(presentation.logic.schema,'math-logic-map/v1');
 assert.equal(presentation.interactions.planGroups.length,11);assert.equal(presentation.interactions.supplementGroups.length,13);assert.equal(presentation.comparison.sections.length,5);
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

try{
 browser=await chromium.launch({headless:true});
 await check('final presentation raw-byte identity',()=>withPage(async(page,state,context)=>identity(context)),true);
 await check('homepage: four formal statements, definitions and result links',()=>withPage(async page=>{
  await go(page,P+'/');await canonical(page,P+'/');assert.equal(await page.locator('.avb-home-statement').count(),4);
  const rows=[];for(const r of presentation.mainResults){const block=page.locator('#theorem-'+r.key.toLowerCase());assert.ok((await block.locator('.avb-home-statement').innerText()).length>180);assert.ok(await block.locator('.avb-home-statement .avb-math').count()>0);assert.ok(await block.locator('.avb-home-statement .avb-definitions, .avb-home-statement dl').count()>0);assert.ok((await hrefs(block.locator('a'))).includes(r.resultHref));rows.push({key:r.key,resultHref:r.resultHref});}
  await shot(page,'01-home-desktop');const desktop=await geometry(page);await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('#theorem-a').scrollIntoViewIfNeeded();await shot(page,'02-home-mobile-theorem-a');return {rows,desktop,mobile};
 }));
 for(const slug of SLUGS)await check('independent theorem: '+slug,()=>withPage(async page=>{
  const r=presentation.featuredResults.find(r=>r.slug===slug),route=P+'/theorems/'+slug+'/';await go(page,route);await canonical(page,route);assert.equal(await page.locator('main h1').innerText(),r.title);
  for(const id of ['statement','hypotheses','proof','logical-context']){assert.equal(await page.locator('[id="'+id+'"]').count(),1);assert.ok(await page.locator('[id="'+id+'"]').isVisible());}
  assert.ok((await page.locator('#statement').innerText()).length>120);assert.ok((await page.locator('#hypotheses').innerText()).length>70);assert.ok(await page.locator('#statement .avb-math').count()>0);
  const proofHrefs=await hrefs(page.locator('#proof a'));for(const proof of r.proofLinks)assert.ok(proofHrefs.includes(proof.href)||proofHrefs.includes(proof.href.replace(F,P)),slug+': '+proof.href);
  assert.ok((await hrefs(page.locator('a[data-avb-edition]'))).includes(r.sourceHref),'Fixed exact source link retained');
  assert.ok(await page.locator('#logical-context svg .avb-logic-node').count()>0);assert.ok(await page.locator('#logical-context svg .avb-logic-gate').count()>0);
  const desktop=await geometry(page,{strictMath:true});await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page,{strictMath:true});
  if(['full-local-riemann-roch','finite-test-reconstruction'].includes(slug)){await page.locator('#statement').scrollIntoViewIfNeeded();await shot(page,'theorem-'+slug+'-mobile');}
  return {route,title:r.title,proofHrefs,graphNodes:await page.locator('#logical-context svg .avb-logic-node').count(),desktop,mobile};
 }));
 await check('results, canonical map and explicit OPEN target',()=>withPage(async page=>{
  const pages=[];
  for(const route of ['/results/','/map/','/conjectures/']){
   await page.setViewportSize({width:1440,height:1000});await go(page,P+route);await canonical(page,P+route);
   if(route==='/results/'){assert.equal(await page.locator('.avb-main-result').count(),4);assert.equal(await page.locator('.avb-featured-result').count(),9);const links=await hrefs(page.locator('main a'));for(const slug of SLUGS)assert.ok(links.includes(P+'/theorems/'+slug+'/'));}
   if(route==='/map/'){
    assert.equal(await page.locator('.avb-logic-node-record').count(),presentation.logic.nodes.length);assert.equal(await page.locator('.avb-logic-relation-record').count(),presentation.logic.relations.length);
    for(const v of presentation.logic.views)assert.equal(await page.locator('#logic-view-'+v.id).count(),1);
    assert.equal(await page.locator('#logic-view-complete [data-logic-alternative="finite-test-alternatives"]').count(),1);
   }
   if(route==='/conjectures/'){
    assert.equal((await page.locator('.avb-target .avb-status').innerText()).trim().toUpperCase(),'OPEN');
    for(const id of ['target-definitions','target-statement','target-conditions','target-significance'])assert.ok((await page.locator('#'+id).innerText()).length>60,id);
    const order=['target-statement','target-significance','target-definitions','target-conditions'];assert.deepEqual(await page.locator('.avb-target [id]').evaluateAll((nodes,ids)=>nodes.map(n=>n.id).filter(id=>ids.includes(id)),order),order,'Target reading order');
    const target=await page.locator('.avb-target').innerText();for(const id of ['AVB-000192','AVB-000216','AVB-000207','AVB-000208'])assert.ok(target.includes(id),id);
    assert.equal(await page.locator('.avb-questions>section').count(),5);assert.ok(await page.locator('#logic-view-target .kind-open-step').count()>0);
   }
   const desktop=await geometry(page);await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);pages.push({route,desktop,mobile});
   if(route==='/conjectures/'){await page.locator('#target-statement').scrollIntoViewIfNeeded();await shot(page,'target-mobile-statement');}
  }
  return {pages};
 }));
 for(const [route,key,expected] of [['/plan/','planGroups',11],['/supplement/','supplementGroups',13]])await check('native inline groups and preserved deep links: '+route,()=>withPage(async page=>{
  await go(page,P+route);await canonical(page,P+route);const groups=presentation.interactions[key];assert.equal(await page.locator('.avb-inline-group').count(),expected);const toggles=[];
  for(const g of groups){const details=page.locator('#'+g.id),summary=details.locator(':scope > summary');assert.equal(await summary.locator('a').count(),0);assert.equal(await details.evaluate(e=>e.open),false);const before=page.url();await summary.click();assert.equal(page.url(),before);assert.equal(await details.evaluate(e=>e.open),true);assert.ok((await details.locator('.avb-inline-body').innerText()).length>100);for(const id of g.sectionIds)assert.equal(await details.locator('[id="'+id+'"]').count(),1);await summary.click();assert.equal(page.url(),before);assert.equal(await details.evaluate(e=>e.open),false);toggles.push({id:g.id,urlUnchanged:true,expanded:true,closedAgain:true});}
  const legacy=[];for(const g of groups){const id=g.sectionIds[0];await go(page,P+route+'#'+id);legacy.push(await assertAnchor(page,id));assert.equal(await page.locator('#'+g.id).evaluate(e=>e.open),true);}
  await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('#'+groups[0].id).scrollIntoViewIfNeeded();await shot(page,route==='/plan/'?'plan-mobile-expanded':'supplement-mobile-expanded');
  return {groups:expected,toggles,oldDeepLinks:legacy,mobile};
 }));
 await check('five comparisons are readable without opening the archived comparison',()=>withPage(async page=>{
  await go(page,P+'/comparison/');await canonical(page,P+'/comparison/');assert.equal(await page.locator('.avb-comparison-section').count(),5);assert.equal(await page.locator('#fixed-comparison-text').evaluate(e=>e.open),false);
  const sections=[];for(const s of presentation.comparison.sections){const loc=page.locator('#'+s.id);assert.ok(await loc.isVisible());assert.equal(await loc.evaluate(e=>!!e.closest('details')),false);assert.ok((await loc.innerText()).length>250);assert.ok(await loc.locator('a[href]').count()>0);sections.push({id:s.id,title:await loc.locator('h2').innerText(),links:await loc.locator('a[href]').count()});}
  const desktop=await geometry(page);await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('#'+presentation.comparison.sections[0].id).scrollIntoViewIfNeeded();await shot(page,'comparison-mobile-visible');return {sections,desktop,mobile};
 }));
 await check('real SVG result click and relation click reveal their destinations',()=>withPage(async page=>{
  await go(page,P+'/results/');const node=presentation.logic.nodes.find(n=>n.href===P+'/theorems/admissible-coefficients/');assert.ok(node);const nodeLink=page.locator('#logic-view-results svg a[data-logic-node="'+node.id+'"]');assert.equal(await nodeLink.count(),1);const nodeHref=await nodeLink.getAttribute('href');await nodeLink.click();await page.waitForURL(ORIGIN+nodeHref);await ready(page);await canonical(page,nodeHref);assert.ok((await page.locator('#statement').innerText()).length>120);
  await go(page,P+'/results/');const relation=presentation.logic.relations.find(r=>r.id==='actual-closure');assert.ok(relation);const edge=page.locator('#logic-view-results svg a[data-logic-relation="'+relation.id+'"]');assert.equal(await edge.count(),1);const edgeHref=await edge.getAttribute('href');assert.equal(edgeHref,P+'/map/#logic-relation-'+relation.id);await edge.click();await page.waitForURL(ORIGIN+edgeHref);await ready(page);const target=await assertAnchor(page,'logic-relation-'+relation.id),record=page.locator('#logic-relation-'+relation.id);assert.equal(await record.evaluate(e=>e.open),true);
  const inputs=await record.locator('.avb-logic-inputs li:not(.avb-logic-and) a').allTextContents();assert.deepEqual(inputs,relation.from.map(id=>presentation.logic.nodes.find(n=>n.id===id).label));assert.deepEqual(await record.locator('.avb-logic-conditions li').allTextContents(),relation.conditions);assert.ok((await record.locator('.avb-logic-explanation').innerText()).length>20);await shot(page,'logic-relation-after-real-click');return {nodeHref,relationHref:edgeHref,inputs,conditions:relation.conditions,target};
 }));
 await check('fixed-edition homepage remains outside the current reading UI',()=>withPage(async page=>{
  await go(page,F+'/',{fixed:true});await canonical(page,F+'/');assert.equal(await page.locator('[data-avb-presentation], .avb-current, .avb-home-statement, [data-avb-logic-diagram]').count(),0);assert.ok((await page.locator('main').innerText()).length>1000);await shot(page,'fixed-edition-home');return {url:page.url(),title:await page.title(),currentUIAbsent:true};
 }));
 await check('cold actual source reader and exact proof bytes',()=>withPage(async(page,state)=>{
  const proof='AVB-002426-proof-1',route=P+'/sources/cp27_base_pullback_root_completion/';await go(page,route+'#'+proof);await canonical(page,route);const delivery=await coldDelivery(state),anchor=await assertAnchor(page,proof);assert.match(anchor.text,/Proof/i);const context=await page.locator('[id="'+proof+'"]').evaluate(e=>(e.closest('.proof')||e.nextElementSibling||e.parentElement).innerText);assert.match(context,/finite list of refinements/);await page.setViewportSize({width:390,height:844});await mathReady(page);const mobile=await geometry(page);await page.locator('[id="'+proof+'"]').scrollIntoViewIfNeeded();await shot(page,'cold-source-proof-mobile');return {url:page.url(),delivery,anchor,mobile};
 }));
 await check('live PDF and source archives retain original frozen bytes',()=>withPage(async(page,state,context)=>{
  await go(page,P+'/papers/');const links=await hrefs(page.locator('main a')),downloads=[];
  for(const d of DOWNLOADS){const url=RAW+'downloads/'+d.name;assert.ok(links.includes(url),'Published download link '+d.name);const r=await bytesGet(context,url),actual=hash(r.bytes);assert.equal(r.bytes.length,d.bytes);assert.equal(actual,d.sha256);downloads.push({name:d.name,url:r.url,status:r.status,bytes:r.bytes.length,sha256:actual});}
  return {downloads};
 }));
 await check('no uncaught browser execution errors',async()=>{assert.deepEqual(report.pageErrors,[]);return {pageErrors:report.pageErrors.length,consoleErrors:report.consoleErrors.length,httpFailures:report.network.httpFailures.length,requestFailures:report.network.requestFailures.length,networkDiagnostics:'All captured network and console diagnostics are retained. Main assertions fail independently on required response, content and hash failures.'};});
}catch(error){report.fatal=String(error);process.exitCode=1;}
finally{
 if(browser)await browser.close();report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(x=>x.passed).length;report.failed=report.checks.filter(x=>!x.passed).length;report.overall=!report.fatal&&report.failed===0?'PASS':'FAIL';if(report.overall!=='PASS')process.exitCode=1;await save();console.log(JSON.stringify({overall:report.overall,passed:report.passed,failed:report.failed,report:path.join(OUTPUT,'report.json')}));
}
