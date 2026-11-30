/** Reader-overview AVB QA. Derived from the corrected 25-check concepts verifier.
 * Four additional homepage checks; no route interception,
 * substituted responses, DOM/style injection, GitHub writes or publication.
 * Public mode requires the explicitly reviewed SHA and deployed commit.
 * Required after a build: AVB_SOURCE_ROOT, optionally AVB_QA_ORIGIN/OUTPUT.
 * AVB_QA_MODE=public requires AVB_EXPECTED_PRESENTATION_SHA256 and
 * AVB_DEPLOYMENT_COMMIT. Local results are never described as live evidence. */
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';

const MODE=process.env.AVB_QA_MODE||'local';
assert.ok(['local','public'].includes(MODE),'AVB_QA_MODE must be local or public');
const STATIC_ONLY=process.env.AVB_QA_STATIC_ONLY==='1';
assert.ok(!STATIC_ONLY||MODE==='local','Public QA cannot disable source-network checks');
const ORIGIN=(process.env.AVB_QA_ORIGIN||(MODE==='public'?'https://openmath-atlas.org':'http://127.0.0.1:8765')).replace(/\/$/,'');
assert.ok(MODE==='public'?ORIGIN==='https://openmath-atlas.org':['127.0.0.1','localhost','[::1]'].includes(new URL(ORIGIN).hostname),'Mode and QA origin disagree');
const ROOT=path.resolve(process.env.AVB_SOURCE_ROOT||path.join(import.meta.dirname,'../../repo'));
const OUTPUT=path.resolve(process.env.AVB_QA_OUTPUT||path.join(import.meta.dirname,'qa-reader'));
const P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const RAW='https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/';
const hash=b=>createHash('sha256').update(b).digest('hex');
const sourceDir=path.join(ROOT,'content/adelic-riemann-roch/presentation');
const pointer=JSON.parse(await readFile(path.join(sourceDir,'current.json')));
const sourceBytes=await readFile(path.join(sourceDir,pointer.revision+'.json')),approved=JSON.parse(sourceBytes);
const EXPECTED_SHA=process.env.AVB_EXPECTED_PRESENTATION_SHA256||hash(sourceBytes);
if(MODE==='public'){
 assert.match(process.env.AVB_EXPECTED_PRESENTATION_SHA256||'',/^[a-f0-9]{64}$/,'Public QA requires an explicit reviewed presentation SHA');
 assert.match(process.env.AVB_DEPLOYMENT_COMMIT||'',/^[a-f0-9]{40}$/,'Public QA requires the already deployed commit');
}
assert.equal(hash(sourceBytes),EXPECTED_SHA,'Expected presentation differs from the separate source checkout');
assert.equal(approved.revision,pointer.revision);assert.equal(approved.sourceEdition,'v1.0.0');
assert.equal(approved.concepts?.items.length,13,'Use the complete thirteen-object concept revision');
assert.ok(approved.readerOverview,'The reviewed reader overview is required');
assert.equal(approved.readerOverview.readingGuide.length,4);
assert.equal(approved.readerOverview.basicObjects.length,3);
assert.equal(approved.readerOverview.conjecture.symbols.length,7);
assert.equal(approved.readerOverview.diagram.routes.length,2);
const priorBytes=await readFile(path.join(sourceDir,'2026-11-30.2.json'));
assert.equal(hash(priorBytes),'e51edf8b627494b87c3a7c94b771a82300f3d2360a2a432406230a51154c567b','Legacy bookmark authority changed');
const prior=JSON.parse(priorBytes);
const OUTER_DETAILS=['all-concept-definitions','conjecture-requirements','complete-concept-maps','historical-background','principal-open-questions'];
const LEGACY_BOOKMARKS=[
 ...['significance','core-concepts','conceptual-map','main-theorems','history','open-questions','reading-paths'].map(id=>({id,kind:'section'})),
 ...prior.concepts.groups.map(group=>({id:'concept-group-'+group.id,kind:'concept-group',outer:'all-concept-definitions'})),
 ...prior.concepts.items.map(item=>({id:'concept-'+item.id,kind:'concept',outer:'all-concept-definitions'})),
 ...(prior.concepts.diagramPanels||[]).flatMap(panel=>[
  {id:'home-concept-'+panel.id,kind:'diagram',outer:'complete-concept-maps'},
  ...panel.relationIds.map(id=>({id:'home-concept-'+panel.id+'-relation-'+id,kind:'relation',outer:'complete-concept-maps'}))
 ]),
 ...prior.openQuestions.map(question=>({id:question.id,kind:'open-question',outer:'principal-open-questions'})),
 {id:'original-introduction',kind:'original-source'}
];
assert.equal(new Set(LEGACY_BOOKMARKS.map(row=>row.id)).size,LEGACY_BOOKMARKS.length,'Duplicate legacy bookmark expectation');
const HOME_HOOKS=[
 {id:'AVB-000218',container:'#general-conjecture .avb-target'},
 ...['mixed-cones','orientations','common-category','units','classical-bridge'].map(id=>({id:'INTERFACE-'+id.toUpperCase(),container:'#'+id}))
];
const manifestBytes=await readFile(path.join(ROOT,'public',F.slice(1),'manifest.json')),manifest=JSON.parse(manifestBytes);
assert.equal(hash(manifestBytes),'7fe9e8d610eb4d2b224b1ba18bab71dafee5b68e8ae0056ded05a6cab469715d');
assert.equal(approved.sourceManifestSHA256,hash(manifestBytes));
const files=new Map(manifest.files.map(f=>[f.path,f]));
const items=new Map(approved.concepts.items.map(item=>[item.id,item]));
const conceptPath=item=>P+'/concepts/'+item.slug+'/';
const SOURCE='sources/cp27_base_pullback_root_completion/index.html',PROOF='AVB-002426-proof-1';
const TEX='sources/determinant_rr_structure.tex';
const {normalizeAvbMath}=await import(pathToFileURL(path.join(ROOT,'lib/avb-math.mjs')).href);
const require=createRequire(import.meta.url);
const playwrightModule=process.env.AVB_PLAYWRIGHT_MODULE||require.resolve('playwright',{paths:[ROOT,process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES].filter(Boolean)});
const playwright=await import(pathToFileURL(playwrightModule).href);
const chromium=playwright.chromium||playwright.default?.chromium;
assert.ok(chromium,'Playwright Chromium export is unavailable');
const report={schema:'avb-reader-browser-qa/v1',mode:MODE,staticOnly:STATIC_ONLY,startedAt:new Date().toISOString(),origin:ORIGIN,
 deploymentCommit:process.env.AVB_DEPLOYMENT_COMMIT||null,expected:{revision:pointer.revision,presentationSHA256:EXPECTED_SHA,presentationBytes:sourceBytes.length,manifestSHA256:hash(manifestBytes),concepts:13,readingQuestions:4,basicObjects:3,symbolGroups:7,conjectureRoutes:2,homeCollaborationHooks:6,legacyBookmarkCount:LEGACY_BOOKMARKS.length,legacyPresentationSHA256:hash(priorBytes),retainedOriginalChecks:25,additionalReaderChecks:4},
 scope:MODE==='public'?'Actual public HTTPS and browser interactions; local checkout supplies expected assertions only. Deployment identity must be verified separately. No response interception, substituted bytes or DOM/style injection.':'Actual browser rendering and interactions against the local built website, with network requests recorded. Not a deployment or actual-public-site verification. No response interception, substituted bytes or DOM/style injection.',
 checks:[],notRun:[],screenshots:[],consoleErrors:[],pageErrors:[],network:{httpFailures:[],requestFailures:[],captureFailures:[]}};
let browser,config,activeName='initialization';
await mkdir(OUTPUT,{recursive:true});
const save=()=>writeFile(path.join(OUTPUT,'report.json'),JSON.stringify(report,null,2)+'\n');
async function check(name,fn,{critical=false,requiresSourceNetwork=false}={}){
 if(STATIC_ONLY&&requiresSourceNetwork){report.notRun.push({name,reason:'Explicit local static-only scope; actual Raw GitHub reader/download transport is not tested and is not counted as passed.'});await save();return;}
 activeName=name;const start=Date.now();
 try{const details=await fn();report.checks.push({name,passed:true,elapsedMs:Date.now()-start,...details});console.log('PASS '+name);}
 catch(error){report.checks.push({name,passed:false,elapsedMs:Date.now()-start,error:String(error),stack:error.stack});console.error('FAIL '+name+': '+error);if(critical){await save();throw error;}}
 await save();
}
function observe(page){
 const state={captured:new Map(),pending:[],requests:[]};
 page.on('console',msg=>{if(msg.type()==='error')report.consoleErrors.push({check:activeName,url:page.url(),message:msg.text()});});
 page.on('pageerror',error=>report.pageErrors.push({check:activeName,url:page.url(),error:String(error)}));
 page.on('requestfailed',request=>report.network.requestFailures.push({check:activeName,url:request.url(),resource:request.resourceType(),error:request.failure()?.errorText}));
 page.on('request',request=>{if(request.url().startsWith(RAW)){const headers=request.headers();state.requests.push({url:request.url(),type:request.resourceType(),sentCookie:!!headers.cookie,sentAuthorization:!!headers.authorization});}});
 page.on('response',response=>{
  const url=response.url();if(response.status()>=400)report.network.httpFailures.push({check:activeName,url,status:response.status()});
  if(!(url.startsWith(ORIGIN+F+'/reader-config.json')||url.startsWith(ORIGIN+'/assets/avb-presentation-')||url.startsWith(ORIGIN+'/assets/avb-collaboration-links-')||(url.startsWith(RAW)&&/\/(?:web-index|part-\d+)\.json\.gz(?:\?|$)/.test(url))))return;
  state.pending.push((async()=>{const bytes=await response.body();state.captured.set(url,{url,status:response.status(),bytes,sha256:hash(bytes)});})().catch(error=>report.network.captureFailures.push({check:activeName,url,error:String(error)})));
 });
 state.drain=async()=>{for(let n=-1;n!==state.pending.length;){n=state.pending.length;await Promise.all(state.pending);}};
 return state;
}
async function shot(page,name){const filename=name+'.png',dest=path.join(OUTPUT,filename);await page.screenshot({path:dest,fullPage:false});const bytes=await readFile(dest);report.screenshots.push({file:filename,url:page.url(),viewport:page.viewportSize(),bytes:bytes.length,sha256:hash(bytes)});}
async function withPage(fn,viewport={width:1440,height:1000}){
 const context=await browser.newContext({viewport,acceptDownloads:true}),page=await context.newPage(),state=observe(page);page.setDefaultTimeout(15000);
 try{return await fn(page,state,context);}catch(error){try{await shot(page,'failure-'+String(report.checks.length+1).padStart(2,'0'));}catch{}throw error;}
 finally{await state.drain();await context.close();}
}
async function mathReady(page){
 await page.waitForFunction(()=>[...document.querySelectorAll('.avb-math')].every(node=>node.querySelector('.katex')||node.classList.contains('avb-retained-tex')),null,{timeout:45000});
 await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('.katex-error').count(),0,'Math rendering error');
}
async function ready(page,{fixed=false,frozenSourcePath='index.html'}={}){
 await page.waitForFunction(({revision,fixed})=>document.querySelector('main.avb-page')&&(fixed||document.querySelector('main[data-avb-presentation="'+revision+'"]'))||[...document.querySelectorAll('h1')].some(e=>e.textContent==='The reading page could not be opened'),{revision:pointer.revision,fixed},{timeout:45000});
 assert.equal(await page.getByRole('heading',{name:'The reading page could not be opened',exact:true}).count(),0,'Verified reader failed');
 if(fixed){
  const expected=files.get(frozenSourcePath);assert.ok(expected,'Unknown frozen heading source');
  const bytes=await readFile(path.join(ROOT,'public',F.slice(1),frozenSourcePath));
  assert.equal(bytes.length,expected.bytes);assert.equal(hash(bytes),expected.sha256,'Frozen heading source differs from its manifest');
  const headings=await page.evaluate(raw=>[...new DOMParser().parseFromString(raw,'text/html').querySelectorAll('main h1')].map(node=>node.textContent.replace(/\s+/g,' ').trim()),bytes.toString('utf8'));
  const actual=await page.locator('main h1').evaluateAll(nodes=>nodes.map(node=>node.textContent.replace(/\s+/g,' ').trim()));
  assert.ok(headings.length>0,'Frozen source has no page heading');assert.deepEqual(actual,headings,'Fixed reader headings differ from the exact frozen source');
  (report.frozenHeadingChecks??=[]).push({url:page.url(),source:frozenSourcePath,sourceSHA256:expected.sha256,expected:headings,actual});
 }else assert.equal(await page.locator('main h1').count(),1);
 await mathReady(page);
}
async function go(page,route,options){const response=await page.goto(ORIGIN+route,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(response?.status(),200,'Page HTTP: '+route);await ready(page,options);return response;}
async function canonical(page,route){assert.equal(await page.locator('link[rel="canonical"]').count(),1);assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),config.origin+route);}
async function uniqueIDs(page){const bad=await page.locator('[id]').evaluateAll(nodes=>{const seen=new Set(),bad=[];for(const node of nodes){if(seen.has(node.id))bad.push(node.id);seen.add(node.id);}return bad;});assert.deepEqual(bad,[],'Duplicate fragment IDs');}
async function hrefs(locator){return locator.evaluateAll(nodes=>nodes.map(node=>{const url=new URL(node.getAttribute('href'),document.baseURI);return url.origin===location.origin?url.pathname+url.search+url.hash:url.href;}));}
function publishedSourceHref(value){const url=new URL(value,ORIGIN);if(url.pathname.startsWith(F+'/')){if(/\.(pdf|zip)$/i.test(url.pathname))return RAW+'downloads/'+url.pathname.split('/').pop();if(/\.(tex|json|dot)$/i.test(url.pathname))return F+'/download/?file='+encodeURIComponent(url.pathname.slice(F.length+1));}return url.origin===ORIGIN?url.pathname+url.search+url.hash:url.href;}
async function sourcePins(page,locator,rows){
 const anchors=await locator.locator('a[data-avb-edition]').evaluateAll(nodes=>nodes.map(node=>{const u=new URL(node.getAttribute('href'),document.baseURI);return u.origin===location.origin?u.pathname+u.search+u.hash:u.href;}));
 for(const row of rows)assert.ok(anchors.includes(publishedSourceHref(row.href)),'Missing edition-pinned source: '+row.href);
 return anchors;
}
async function geometry(page,{strictMath=true}={}){
 const actual=await page.evaluate(()=>{
  const visible=node=>node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden';
  const bounded=node=>{for(let p=node;p;p=p.parentElement){const style=getComputedStyle(p);if(/auto|scroll/.test(style.overflowX)&&p.clientWidth>0&&p.scrollWidth>p.clientWidth)return true;}return false;};
  const bad=[];for(const node of document.querySelectorAll('.avb-math'))if(visible(node)&&node.scrollWidth>node.clientWidth+2&&node.getBoundingClientRect().width>innerWidth&&!bounded(node))bad.push({text:node.textContent.slice(0,100),width:node.getBoundingClientRect().width});
  const tables=[...document.querySelectorAll('.avb-comparison-section table')].filter(visible).map(table=>({rows:table.rows.length,columns:table.rows[0]?.cells.length||0,width:table.getBoundingClientRect().width,scrollWidth:table.scrollWidth,bounded:bounded(table),stacked:table.dataset.avbStacked==='true'}));
  return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,mainTextLength:document.querySelector('main')?.innerText.length,retainedMath:document.querySelectorAll('.avb-retained-tex').length,unboundedMath:bad,tables};
 });
 assert.ok(actual.mainTextLength>200,'Substantive page text is absent');assert.ok(actual.documentWidth<=actual.viewport+2,'Page-wide horizontal overflow: '+JSON.stringify(actual));assert.deepEqual(actual.unboundedMath,[],'Unbounded equation overflow');
 if(strictMath)assert.equal(actual.retainedMath,0,'New exposition contains unrendered TeX');
 for(const table of actual.tables)assert.ok(table.width<=actual.viewport+2||table.bounded,'Unbounded comparison table');
 return actual;
}
async function atWidths(page,name,{capture=[390],strictMath=true,focus}={}){
 const measurements=[];for(const width of [1440,390,320]){await page.setViewportSize({width,height:width===1440?1000:844});await mathReady(page);measurements.push(await geometry(page,{strictMath}));if(capture.includes(width)){if(focus)await page.locator(focus).scrollIntoViewIfNeeded();await shot(page,name+'-'+width);}}
 return measurements;
}
async function nativeToggle(page,details){
 const before=await details.evaluate(e=>e.open),url=page.url(),summary=details.locator(':scope > summary');assert.equal(await summary.locator('a').count(),0,'Competing link in native summary');
 await summary.click();assert.equal(page.url(),url,'Disclosure changed route');assert.equal(await details.evaluate(e=>e.open),!before);
 await summary.click();assert.equal(page.url(),url);assert.equal(await details.evaluate(e=>e.open),before);
 return {id:await details.getAttribute('id'),routeUnchanged:true};
}
async function keyboardToggle(page,details){
 const summary=details.locator(':scope > summary'),url=page.url(),before=await details.evaluate(node=>node.open);
 assert.equal(await summary.locator('a,button,input').count(),0,'Native summary contains competing controls');
 const steps=[];
 for(const key of ['Enter','Space']){
  await summary.focus();assert.equal(await summary.evaluate(node=>document.activeElement===node),true);
  const previous=await details.evaluate(node=>node.open);await summary.press(key);
  await details.evaluate(node=>new Promise(resolve=>requestAnimationFrame(()=>resolve(node.open))));
  assert.equal(await details.evaluate(node=>node.open),!previous,'Keyboard did not toggle disclosure: '+key);
  assert.equal(page.url(),url,'Keyboard disclosure changed URL or hash');
  assert.equal(await summary.evaluate(node=>document.activeElement===node),true,'Disclosure lost keyboard focus');
  steps.push({key,open:!previous,urlUnchanged:true});
 }
 assert.equal(await details.evaluate(node=>node.open),before);
 return {id:await details.getAttribute('id'),steps};
}
const escaped=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mathHTML=tex=>'<span class="avb-math">'+escaped(tex)+'</span>';
function expectedHref(value,route=P+'/'){
 const url=new URL(value,ORIGIN+route);return url.origin===ORIGIN?url.pathname+url.search+url.hash:url.href;
}
async function mathSequence(locator){return locator.evaluateAll(nodes=>nodes.map(node=>(node.querySelector('annotation[encoding="application/x-tex"]')?.textContent||node.textContent).trim()));}
async function allClosed(page){
 const rows=[];
 for(const id of OUTER_DETAILS){const node=page.locator('[id="'+id+'"]');assert.equal(await node.count(),1);assert.equal(await node.evaluate(e=>e.tagName),'DETAILS');assert.equal(await node.evaluate(e=>e.open),false,'Long homepage disclosure is open by default: '+id);rows.push(id);}
 return rows;
}
async function freshHome(page){
 // Navigating between hashes may be a same-document navigation, which has no
 // Response. Reload only after removing the fragment, to observe genuine
 // default disclosure states without modifying the DOM or history in script.
 const response=await page.goto(ORIGIN+P+'/',{waitUntil:'domcontentloaded',timeout:45000});
 if(response)assert.equal(response.status(),200);else assert.equal((await page.reload({waitUntil:'domcontentloaded',timeout:45000}))?.status(),200);
 await ready(page);await allClosed(page);
}
async function firstConceptNode(page,id){
 await page.waitForFunction(id=>{
  const panel=document.getElementById(id),canvas=panel?.querySelector('.avb-concept-canvas'),node=panel?.querySelector('a.avb-concept-node');if(!canvas||!node)return false;
  const c=canvas.getBoundingClientRect(),n=node.getBoundingClientRect(),visible=Math.max(0,Math.min(c.right,n.right)-Math.max(c.left,n.left));
  return n.width>0&&visible>=Math.min(n.width*.75,c.width*.8)&&Math.max(0,n.left-c.left)<=Math.max(32,c.width*.25);
 },id,{timeout:10000});
 const actual=await page.locator('[id="'+id+'"] .avb-concept-canvas').evaluate(canvas=>{
  const node=canvas.querySelector('a.avb-concept-node'),c=canvas.getBoundingClientRect(),n=node.getBoundingClientRect();return {viewport:innerWidth,canvasWidth:c.width,nodeWidth:n.width,visibleWidth:Math.max(0,Math.min(c.right,n.right)-Math.max(c.left,n.left)),leadingBlank:Math.max(0,n.left-c.left),scrollLeft:canvas.scrollLeft,label:node.textContent.trim()};
 });
 assert.ok(actual.visibleWidth>=Math.min(actual.nodeWidth*.75,actual.canvasWidth*.8),'First concept node is mostly outside the mobile canvas');return actual;
}
async function stableAnchor(page,id){
 const locator=page.locator('[id="'+id+'"]');await locator.waitFor({state:'attached'});
 const settled=await page.evaluate(id=>new Promise((resolve,reject)=>{
  const target=document.getElementById(id),start=performance.now();let previousY,previousTop,stable=start;
  function sample(now){const top=target.getBoundingClientRect().top,y=scrollY;if(previousTop===undefined||Math.abs(previousTop-top)>.1||Math.abs(previousY-y)>.1)stable=now;previousTop=top;previousY=y;if(now-start>8000){reject(Error('Anchor did not settle: '+id));return;}if(now-start>=300&&now-stable>=250){resolve({waitMs:Math.round(now-start),stableMs:Math.round(now-stable)});return;}requestAnimationFrame(sample);}requestAnimationFrame(sample);
 }),id);
 const actual=await locator.evaluate(e=>({id:e.id,focused:document.activeElement?.id,top:e.getBoundingClientRect().top,height:innerHeight,open:e.tagName==='DETAILS'?e.open:null,text:(e.innerText.trim()||e.nextElementSibling?.innerText||e.parentElement?.innerText||'').slice(0,240)}));
 assert.equal(actual.focused,id,'Fragment did not receive keyboard focus');assert.ok(actual.top>=-2&&actual.top<actual.height,'Settled fragment outside viewport');return {...actual,...settled};
}
async function richContent(page,selector,html){
 const actual=await page.locator(selector).evaluate((section,html)=>{
  const expected=new DOMParser().parseFromString(html,'text/html').body;
  const flatten=root=>{const node=root.cloneNode(true);for(const math of node.querySelectorAll('.avb-math'))math.replaceWith(document.createTextNode(' [MATH] '));return node.textContent.replace(/\s+/g,' ').trim();};
  return {expected:flatten(expected),actual:flatten(section),expectedMath:[...expected.querySelectorAll('.avb-math')].map(e=>e.textContent),actualMath:[...section.querySelectorAll('.avb-math')].map(e=>e.querySelector('annotation[encoding="application/x-tex"]')?.textContent||e.textContent)};
 },html);
 assert.ok(actual.expected.length&&actual.actual.includes(actual.expected),'Incomplete source-authored prose in '+selector);
 assert.deepEqual(actual.actualMath.slice(0,actual.expectedMath.length).map(s=>s.trim()),actual.expectedMath.map(s=>normalizeAvbMath(s).trim()),'Formula sequence changed in '+selector);
 return {proseCharacters:actual.expected.length,formulas:actual.expectedMath.length};
}
async function bytesGet(context,url){const response=await context.request.get(url,{timeout:45000,headers:{'Cache-Control':'no-cache'}});assert.equal(response.status(),200,'Required response: '+url);return {url:response.url(),status:response.status(),bytes:await response.body()};}
function validateConfig(value){
 assert.equal(value.schema,'avb-reader-config/v1');assert.equal(value.edition,'v1.0.0');assert.equal(value.projectPath,P);assert.equal(value.fixedPath,F);assert.equal(value.origin,'https://openmath-atlas.org');assert.equal(value.base,'');assert.equal(value.rawBase,RAW);
 assert.equal(value.publicManifestSHA256,hash(manifestBytes));assert.equal(value.presentation.revision,pointer.revision);assert.equal(value.presentation.sha256,EXPECTED_SHA);assert.equal(value.presentation.bytes,sourceBytes.length);assert.equal(value.presentation.encoding,'gzip');
 assert.equal(path.basename(value.presentation.path),value.presentation.path);assert.match(value.presentation.transportSHA256,/^[a-f0-9]{64}$/);assert.ok(value.presentation.transportBytes>0);
}
function decodePresentation(bytes,meta){assert.equal(bytes.length,meta.transportBytes);assert.equal(hash(bytes),meta.transportSHA256);const decoded=gunzipSync(bytes);assert.equal(decoded.length,meta.bytes);assert.equal(hash(decoded),EXPECTED_SHA);assert.deepEqual(JSON.parse(decoded),approved);return decoded;}
async function identity(context){
 const response=await bytesGet(context,ORIGIN+F+'/reader-config.json');config=JSON.parse(response.bytes);validateConfig(config);
 const asset=await bytesGet(context,ORIGIN+'/assets/'+config.presentation.path);decodePresentation(asset.bytes,config.presentation);
 return {revision:pointer.revision,sourceSHA256:EXPECTED_SHA,transportSHA256:hash(asset.bytes),transportBytes:asset.bytes.length,concepts:approved.concepts.items.length,relations:approved.concepts.relations.length,panels:approved.concepts.diagramPanels?.length||0};
}
async function coldIdentity(state){
 await state.drain();const cfg=state.captured.get(ORIGIN+F+'/reader-config.json');assert.ok(cfg,'Cold reader config request absent');validateConfig(JSON.parse(cfg.bytes));
 const indexResponse=state.captured.get(RAW+config.index.path+'?sha256='+config.index.sha256);assert.ok(indexResponse,'Cold reader index did not come from network');assert.equal(indexResponse.sha256,config.index.sha256);assert.equal(indexResponse.bytes.length,config.index.bytes);
 const index=JSON.parse(gunzipSync(indexResponse.bytes)),file=index.files[SOURCE],declared=files.get(SOURCE);assert.equal(file.sha256,declared.sha256);assert.equal(file.bytes,declared.bytes);
 const chunk=index.chunks[file.chunk],chunkURL=RAW+chunk.path+'?sha256='+chunk.sha256,response=state.captured.get(chunkURL);assert.ok(response,'Cold reader chunk request absent');assert.equal(response.bytes.length,chunk.bytes);assert.equal(response.sha256,chunk.sha256);
 const unpacked=gunzipSync(response.bytes);assert.equal(unpacked.length,chunk.unpackedBytes);const entry=JSON.parse(unpacked).files.find(f=>f.path===file.path),bytes=Buffer.from(entry.data,'base64');assert.equal(bytes.length,file.bytes);assert.equal(hash(bytes),file.sha256);
 const current=state.captured.get(ORIGIN+'/assets/'+config.presentation.path);assert.ok(current,'Cold reader current presentation request absent');decodePresentation(current.bytes,config.presentation);
 assert.ok(state.requests.length>=2);assert.ok(state.requests.every(r=>!r.sentCookie&&!r.sentAuthorization));
 return {source:SOURCE,bytes:bytes.length,sha256:hash(bytes),chunkURL,chunkBytes:response.bytes.length,chunkSHA256:response.sha256,requests:state.requests};
}
async function launch(){
 const options={headless:true};let method='Playwright managed browser';
 if(process.env.AVB_CHROMIUM_EXECUTABLE){options.executablePath=process.env.AVB_CHROMIUM_EXECUTABLE;method='Explicit executable';}
 else if(!existsSync(chromium.executablePath())){
  const module=process.env.AVB_CHROMIUM_MODULE||require.resolve('@sparticuz/chromium',{paths:[path.join(import.meta.dirname,'browser-runtime'),ROOT]});
  const {default:bundled}=await import(pathToFileURL(module).href);options.executablePath=await bundled.executablePath();options.args=bundled.args;method='Packaged Chromium';
 }
 browser=await chromium.launch(options);report.browser={version:browser.version(),method,executablePath:options.executablePath||chromium.executablePath(),playwrightModule};
}

try{
 await launch();
 await check('Exact built presentation and original frozen manifest identities',()=>withPage((_page,_state,context)=>identity(context)),{critical:true});
 await check('Homepage starts with a reading guide and basic objects before the four theorem consequences',()=>withPage(async page=>{
  await freshHome(page);await canonical(page,P+'/');await uniqueIDs(page);const o=approved.readerOverview;
  const order=await page.evaluate(()=>{
   const selectors=['main h1','#reading-paths','#significance','#core-concepts','#general-conjecture','#conceptual-map','#main-theorems','#history','#open-questions'];
   return selectors.map(selector=>{const node=document.querySelector(selector);return {selector,exists:!!node,top:node?.getBoundingClientRect().top,priorToNext:!node?false:!selectors[selectors.indexOf(selector)+1]||!!(node.compareDocumentPosition(document.querySelector(selectors[selectors.indexOf(selector)+1]))&Node.DOCUMENT_POSITION_FOLLOWING)};});
  });assert.ok(order.every(row=>row.exists&&row.priorToNext),'Reading order differs from the reviewed overview');
  const closed=await allClosed(page),guide=page.locator('#reading-paths'),guideRows=guide.locator('.avb-reader-questions > section');assert.equal(await guideRows.count(),4);
  const questions=[];
  for(const [index,row] of o.readingGuide.entries()){
   const actual=guideRows.nth(index);assert.equal(await actual.locator('h3').innerText(),row.title);assert.ok((await actual.innerText()).includes(row.text));
   assert.deepEqual(await hrefs(actual.locator('a')),row.links.map(link=>expectedHref(link.href)));questions.push({title:row.title,links:row.links});
  }
  await richContent(page,'#reading-paths .avb-reader-key',o.readingKeyHtml);
  const objects=[];assert.equal(await page.locator('#core-concepts .avb-basic-objects > div').count(),3);
  for(const item of o.basicObjects){
   const selector='[id="'+item.id+'"]',node=page.locator(selector);assert.equal(await node.locator(':scope > dt').innerText(),item.title);
   objects.push({id:item.id,content:await richContent(page,selector+' > dd > p:first-child',item.html)});
   assert.ok((await hrefs(node.locator('a'))).includes(expectedHref(item.href)));
   if(item.qualificationHtml){const condition=node.locator('.avb-object-condition');assert.equal(await condition.evaluate(e=>e.open),false);await condition.locator('summary').click();await richContent(page,selector+' .avb-object-condition > p',item.qualificationHtml);await condition.locator('summary').click();}
  }
  const directory=page.locator('#all-concept-definitions');assert.equal(await directory.locator('.avb-concept-preview').count(),approved.concepts.items.length);await directory.locator(':scope > summary').click();
  const toggles=[];for(const item of approved.concepts.items){const node=page.locator('#concept-'+item.id);assert.ok((await node.locator(':scope > summary').innerText()).includes(item.title));toggles.push(await nativeToggle(page,node));await sourcePins(page,node,item.sourceLinks.slice(0,2));}
  await directory.locator(':scope > summary').click();assert.equal(await directory.evaluate(e=>e.open),false);
  assert.equal(await page.locator('#main-theorems .avb-overview-results > li').count(),4);
  const links=await hrefs(page.locator('#main-theorems a'));for(const result of approved.mainResults){assert.ok(links.includes(result.resultHref));assert.ok(links.includes(publishedSourceHref(result.statementHref)));}
  const widths=[];for(const width of [1440,390,320]){await page.setViewportSize({width,height:width===1440?1000:844});await freshHome(page);const front=await page.locator('main h1').evaluate(node=>({top:node.getBoundingClientRect().top,bottom:node.getBoundingClientRect().bottom,height:innerHeight,visibleWords:document.querySelector('main').innerText.trim().split(/\s+/).length}));assert.ok(front.top>=-2&&front.bottom<=front.height,'Page title is not fully visible on entry');widths.push({...await geometry(page),front});await shot(page,'reader-home-'+width);}
  return {order,closed,questions,objects,toggles,geometry:widths};
 }));
 await check('General conjecture, seven visible symbol groups and two routes match the exact approved exposition',()=>withPage(async page=>{
  await freshHome(page);const o=approved.readerOverview,c=o.conjecture,d=o.diagram;
  const target=page.locator('#general-conjecture .avb-target');assert.match(await target.innerText(),/AVB-000218 remains OPEN/);
  const formula=await richContent(page,'#general-conjecture .avb-target',c.ambientHtml+mathHTML(c.formulaLatex)+c.meaningHtml);
  assert.deepEqual(await mathSequence(target.locator(':scope > .avb-math')), [normalizeAvbMath(c.formulaLatex).trim()]);
  const symbolRows=page.locator('.avb-symbol-guide > div');assert.equal(await symbolRows.count(),7);const symbols=[];
  for(const [index,symbol] of c.symbols.entries()){
   const id='conjecture-symbol-'+(index+1),row=page.locator('#'+id);assert.equal(await row.isVisible(),true);assert.equal(await row.evaluate(node=>!!node.closest('details')),false,'Symbol explanation is hidden in a disclosure');
   assert.deepEqual(await mathSequence(row.locator('dt > .avb-math')),[normalizeAvbMath(symbol.symbolLatex).trim()]);assert.ok((await row.locator('dt').innerText()).includes(symbol.label));
   symbols.push({id,label:symbol.label,content:await richContent(page,'#'+id+' > dd',symbol.meaningHtml)});
  }
  // Independently constructed determinant norms must already be explained in
  // the visible direct-image symbol, as well as in the detailed requirements.
  assert.match(await page.locator('#conjecture-symbol-2 > dd').innerText(),/independent/i);
  const requirements=page.locator('#conjecture-requirements');assert.equal(await requirements.evaluate(e=>e.open),false);await requirements.locator('summary').click();
  const requirementRows=requirements.locator(':scope > div > section');assert.equal(await requirementRows.count(),c.requirementsDisclosure.items.length);const required=[];
  for(const [index,item] of c.requirementsDisclosure.items.entries()){assert.equal(await requirementRows.nth(index).locator('h3').innerText(),item.title);required.push(await richContent(page,'#conjecture-requirements > div > section:nth-of-type('+(index+1)+') > p',item.html));}
  assert.match(await requirementRows.first().innerText(),/formed from the actual integral model direct image/);assert.match(await requirementRows.first().innerText(),/before they are compared/);await requirements.locator('summary').click();
  const sources=await sourcePins(page,page.locator('#general-conjecture'),c.sourceLinks);
  const diagram=page.locator('.avb-conjecture-diagram');assert.equal(await diagram.count(),1);assert.equal(await diagram.locator('figcaption').innerText(),d.title);await richContent(page,'.avb-conjecture-fixed-data',d.fixedDataHtml);await richContent(page,'.avb-conjecture-diagram-scope',d.scopeHtml);
  const nodes=new Map(d.nodes.map(node=>[node.id,node])),routeRows=diagram.locator('.avb-conjecture-routes > section');assert.equal(await routeRows.count(),2);const routes=[];
  const nodeCheck=async(locator,id)=>{const expected=nodes.get(id);assert.equal(await locator.locator('.avb-conjecture-node-label').innerText(),expected.label);assert.deepEqual(await mathSequence(locator.locator('.avb-math')),[normalizeAvbMath(expected.symbolLatex).trim()]);return {id,label:expected.label,symbolLatex:expected.symbolLatex};};
  await nodeCheck(diagram.locator(':scope > .avb-conjecture-node'),'input');
  for(const [index,route] of d.routes.entries()){const row=routeRows.nth(index);assert.equal(await row.locator('h4').innerText(),route.title);assert.equal(await row.getAttribute('aria-label'),route.title);const expected=route.nodes.filter(id=>id!=='input'),actual=row.locator('.avb-conjecture-node');assert.equal(await actual.count(),expected.length);const checked=[];for(const [at,id] of expected.entries())checked.push(await nodeCheck(actual.nth(at),id));routes.push({id:route.id,title:route.title,nodes:checked});}
  assert.equal(await diagram.locator('.avb-conjecture-comparison .avb-status').innerText(),'OPEN');assert.equal(await diagram.locator('.avb-conjecture-comparison strong').innerText(),d.comparison.label);assert.deepEqual(await mathSequence(diagram.locator('.avb-conjecture-comparison .avb-math')),[normalizeAvbMath(d.comparison.symbolLatex).trim()]);
  const widths=[];for(const width of [1440,390,320]){await page.setViewportSize({width,height:width===1440?1000:844});await mathReady(page);const measurement=await geometry(page);await page.locator('#general-conjecture').scrollIntoViewIfNeeded();await shot(page,'reader-conjecture-'+width);await page.locator('.avb-symbol-guide').scrollIntoViewIfNeeded();await shot(page,'reader-symbols-'+width);await diagram.scrollIntoViewIfNeeded();await shot(page,'reader-two-routes-'+width);widths.push(measurement);}
  return {formula,symbols,requirements:required,sources,routes,geometry:widths};
 }));
 await check('Homepage native disclosures are keyboard accessible without URL or hash changes',()=>withPage(async page=>{
  const widths=[];
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width===1440?1000:844});await freshHome(page);const controls=[];
   for(const id of OUTER_DETAILS)controls.push(await keyboardToggle(page,page.locator('#'+id)));
   for(const item of approved.readerOverview.basicObjects.filter(item=>item.qualificationHtml))controls.push(await keyboardToggle(page,page.locator('#'+item.id+' .avb-object-condition')));
   for(const [outer,selector] of [['all-concept-definitions','.avb-concept-preview'],['complete-concept-maps','.avb-concept-map-disclosure']]){
    const box=page.locator('#'+outer),summary=box.locator(':scope > summary'),url=page.url();await summary.focus();await summary.press('Enter');assert.equal(await box.evaluate(node=>node.open),true);assert.equal(page.url(),url);
    const nested=box.locator(selector);assert.ok(await nested.count(),'Required nested native disclosures are absent');for(let i=0;i<await nested.count();i++)controls.push(await keyboardToggle(page,nested.nth(i)));
    await summary.focus();await summary.press('Enter');assert.equal(await box.evaluate(node=>node.open),false);assert.equal(page.url(),url);
   }
   widths.push({width,controls,geometry:await geometry(page)});
  }
  return {widths};
 }));
 await check('Previous concept overview bookmarks reveal their complete original targets',()=>withPage(async page=>{
  const checked=[];
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width===1440?1000:844});
   const rows=width===1440?LEGACY_BOOKMARKS:LEGACY_BOOKMARKS.filter(row=>['concept','relation','open-question'].includes(row.kind));
   for(const row of rows){
    await freshHome(page);const response=await page.goto(ORIGIN+P+'/#'+encodeURIComponent(row.id),{waitUntil:'domcontentloaded',timeout:45000});if(response)assert.equal(response.status(),200);await ready(page);
    assert.equal(decodeURIComponent(new URL(page.url()).hash.slice(1)),row.id);const position=await stableAnchor(page,row.id);
    const parents=await page.locator('[id="'+row.id+'"]').evaluate(node=>{const rows=[];for(let at=node;at;at=at.parentElement)if(at.tagName==='DETAILS')rows.push({id:at.id,open:at.open});return rows;});assert.ok(parents.every(row=>row.open),'Bookmark target remains inside a closed disclosure');if(row.outer)assert.ok(parents.some(parent=>parent.id===row.outer));
    if(row.kind==='concept'||row.kind==='relation'||row.kind==='original-source')assert.equal(position.open,true);
    checked.push({width,...row,position,parents});
   }
   if(width!==1440)await shot(page,'reader-legacy-bookmark-'+width);
  }
  return {priorRevision:prior.revision,priorSHA256:hash(priorBytes),expectedUnique:LEGACY_BOOKMARKS.length,checked};
 }));
 await check('Six contextual collaboration links stay beside their questions and the invitation follows the title and reading guide',()=>withPage(async page=>{
  await freshHome(page);const invitation=page.locator('.atlas-collaboration-invitation');assert.equal(await invitation.count(),1);
  const hooks=page.locator('main [data-avb-collaboration-problem]');assert.equal(await hooks.count(),6);assert.deepEqual((await hooks.evaluateAll(nodes=>nodes.map(node=>node.dataset.avbCollaborationProblem))).sort(),HOME_HOOKS.map(row=>row.id).sort());
  const placements=[];
  for(const row of HOME_HOOKS){
   const link=page.locator(row.container+' [data-avb-collaboration-problem="'+row.id+'"]');assert.equal(await link.count(),1,'Collaboration link detached from the intended question');
   const url=await link.evaluate(node=>new URL(node.getAttribute('href'),document.baseURI).href),actual=new URL(url);assert.equal(actual.origin,ORIGIN);assert.equal(actual.pathname,P+'/collaboration/');assert.equal(actual.searchParams.get('problem'),row.id);assert.equal(actual.hash,'#task-'+row.id.toLowerCase());
   if(row.id!=='AVB-000218')assert.equal(await link.evaluate(node=>node.closest('#principal-open-questions')?.tagName),'DETAILS');
   placements.push({...row,url});
  }
  const navLinks=await hrefs(page.locator('.avb-nav a'));assert.ok(navLinks.includes(P+'/collaboration/'));assert.deepEqual(await hrefs(invitation.locator('a')),[P+'/collaboration/']);
  const widths=[];
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width===1440?1000:844});await freshHome(page);
   const position=await invitation.evaluate(node=>{const heading=document.querySelector('main h1'),guide=document.getElementById('reading-paths'),rect=node.getBoundingClientRect();return {afterTitle:!!(heading.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING),afterGuide:!!(guide.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING),titleTop:heading.getBoundingClientRect().top,titleBottom:heading.getBoundingClientRect().bottom,guideBottom:guide.getBoundingClientRect().bottom,invitationTop:rect.top,height:innerHeight};});
   assert.equal(position.afterTitle,true);assert.equal(position.afterGuide,true);assert.ok(position.invitationTop>=position.guideBottom-2,'Collaboration banner visually precedes the reading guide');assert.ok(position.titleTop>=-2&&position.titleBottom<=position.height,'Collaboration content displaces the first title outside the entry viewport');
   await page.locator('#principal-open-questions > summary').click();assert.equal(await page.locator('#principal-open-questions').evaluate(node=>node.open),true);for(const row of HOME_HOOKS.slice(1))assert.equal(await page.locator(row.container+' [data-avb-collaboration-problem]').isVisible(),true);await page.locator('#mixed-cones').scrollIntoViewIfNeeded();
   // Opening the previously hidden questions can initiate new KaTeX font requests.
   // Complete actual font/layout and network work before screenshot and next viewport reload.
   // Keep all network failures in the report; do not suppress ERR_ABORTED or weaken assertions.
   await mathReady(page);await page.waitForLoadState('networkidle',{timeout:45000});
   await shot(page,'reader-collaboration-hooks-'+width);await mathReady(page);await page.waitForLoadState('networkidle',{timeout:45000});
   widths.push({width,position,geometry:await geometry(page)});
  }
  return {placements,widths};
 }));
 await check('Concept index contains every full definition and edition-pinned source',()=>withPage(async page=>{
  await go(page,P+'/concepts/');await canonical(page,P+'/concepts/');await uniqueIDs(page);const definitions=[];
  for(const item of approved.concepts.items){const node=page.locator('#concept-'+item.id);await node.locator('summary').click();assert.equal(await node.evaluate(e=>e.open),true);definitions.push({id:item.id,...await richContent(page,'#concept-'+item.id+' .avb-concept-preview-body',item.definitionHtml)});await sourcePins(page,node,item.sourceLinks.slice(0,2));await node.locator('summary').click();}
  return {definitions,geometry:await atWidths(page,'concept-index',{capture:[1440,390,320],focus:'#concept-directory'})};
 }));
 for(const [index,item] of approved.concepts.items.entries())await check('Complete concept page: '+item.id,()=>withPage(async page=>{
  await go(page,conceptPath(item));await canonical(page,conceptPath(item));await uniqueIDs(page);
  assert.ok((await page.locator('main h1').innerText()).includes(item.title));const fields={definition:'definitionHtml',purpose:'purposeHtml',structure:'structureHtml',operations:'operationsHtml',examples:'exampleHtml'},content={};
  for(const [section,field] of Object.entries(fields))content[section]=await richContent(page,'#'+section,item[field]);
  const pinned=await sourcePins(page,page.locator('#concept-sources'),item.sourceLinks);
  const resultLinks=await hrefs(page.locator('#results a'));for(const slug of item.resultSlugs)assert.ok(resultLinks.includes(P+'/theorems/'+slug+'/'));
  for(const id of item.guideIds){const guide=approved.researchMap.guides.find(g=>g.id===id);assert.ok(resultLinks.includes(P+'/map/'+guide.slug+'/'));}
  if(item.role==='open-target')assert.match(await page.locator('main').innerText(),/\bOPEN\b/);
  const capture=index===0||item.role==='open-target'?[1440,390,320]:[390];
  return {id:item.id,role:item.role,content,pinned,geometry:await atWidths(page,'concept-'+item.slug,{capture,focus:'#definition'})};
 }));
 await check('Concept diagrams link real objects and open their nearby numbered explanations',()=>withPage(async page=>{
  const initialMobile=[];
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});await go(page,P+'/concepts/');
   for(const panel of approved.concepts.diagramPanels||[]){const id='concept-'+panel.id;await page.locator('[id="'+id+'"] header').scrollIntoViewIfNeeded();initialMobile.push({surface:'index',panel:panel.id,...await firstConceptNode(page,id)});}
   await go(page,P+'/');const outer=page.locator('#complete-concept-maps'),outerURL=page.url();assert.equal(await outer.evaluate(node=>node.open),false);await outer.locator(':scope > summary').click();assert.equal(await outer.evaluate(node=>node.open),true);assert.equal(page.url(),outerURL);
   const disclosures=outer.locator('.avb-concept-map-disclosure');assert.equal(await disclosures.count(),approved.concepts.diagramPanels.length);
   for(let i=0;i<await disclosures.count();i++){
    const details=disclosures.nth(i),wasOpen=await details.evaluate(e=>e.open),url=page.url();if(!wasOpen)await details.locator(':scope > summary').click();assert.equal(page.url(),url);const id=await details.locator('.avb-concept-diagram').getAttribute('id');await details.locator('.avb-concept-diagram header').scrollIntoViewIfNeeded();initialMobile.push({surface:'home-toggle',...await firstConceptNode(page,id),panel:id,urlUnchanged:page.url()===url});if(!wasOpen)await details.locator(':scope > summary').click();assert.equal(page.url(),url);
   }
   await outer.locator(':scope > summary').click();assert.equal(await outer.evaluate(node=>node.open),false);assert.equal(page.url(),outerURL);
  }
  await go(page,P+'/concepts/');await page.setViewportSize({width:390,height:844});const panels=[];
  for(const panel of approved.concepts.diagramPanels||[]){
   const id='concept-'+panel.id,diagram=page.locator('[id="'+id+'"]');assert.equal(await diagram.count(),1);
   const nodeLinks=await hrefs(diagram.locator('svg a.avb-concept-node'));assert.deepEqual(nodeLinks,panel.conceptIds.map(id=>conceptPath(items.get(id))));const opened=[];
   for(const relationId of panel.relationIds){
    const relation=approved.concepts.relations.find(r=>r.id===relationId),target=id+'-relation-'+relationId,link=diagram.locator('svg a[href="#'+target+'"]');await link.click();await page.waitForURL(ORIGIN+P+'/concepts/#'+target);
    const position=await stableAnchor(page,target),record=page.locator('[id="'+target+'"]');assert.equal(await record.evaluate(e=>e.open),true);assert.ok((await record.innerText()).includes(relation.explanation));assert.equal(await record.evaluate(e=>e.closest('.avb-concept-diagram').id),id);await sourcePins(page,record,relation.sourceLinks);opened.push({id:relationId,kind:relation.kind,position});
   }
   await diagram.locator('header').scrollIntoViewIfNeeded();await shot(page,'concept-diagram-'+panel.id+'-390');panels.push({id:panel.id,nodeLinks,opened});
  }
  const first=approved.concepts.diagramPanels?.[0];assert.ok(first,'Concept diagrams are absent');const firstItem=items.get(first.conceptIds[0]);await page.locator('#concept-'+first.id+' svg a.avb-concept-node').first().click();await page.waitForURL(ORIGIN+conceptPath(firstItem));await ready(page);await canonical(page,conceptPath(firstItem));
  return {initialMobile,panels,nodeClickDestination:page.url(),geometry:await geometry(page)};
 }));
 await check('Comparison exposes all object-first sections and readable mathematical tables',()=>withPage(async page=>{
  await go(page,P+'/comparison/');await canonical(page,P+'/comparison/');await uniqueIDs(page);assert.equal(await page.locator('.avb-comparison-section').count(),approved.comparison.sections.length);assert.equal(await page.locator('#fixed-comparison-text').evaluate(e=>e.open),false);
  const sections=[];for(const section of approved.comparison.sections){const selector='[id="'+section.id+'"]',loc=page.locator(selector);assert.equal(await loc.evaluate(e=>!!e.closest('details')),false);assert.equal(await loc.locator(':scope > h2').innerText(),section.title);sections.push({id:section.id,content:await richContent(page,selector,(section.summaryHtml||'')+(section.bodyHtml||'')),links:await loc.locator('a').count(),tables:await loc.locator('table').count()});}
  const inline=await nativeToggle(page,page.locator('#fixed-comparison-text'));
  const firstTable=page.locator('.avb-comparison-section .avb-table-scroll').first();assert.ok(await firstTable.count(),'Object comparison table absent');
  const widths=[];for(const width of [1440,390,320]){await page.setViewportSize({width,height:width===1440?1000:844});await mathReady(page);widths.push(await geometry(page));await firstTable.scrollIntoViewIfNeeded();await shot(page,'comparison-table-'+width);}
  return {sections,inline,geometry:widths};
 }));
 await check('Every result and guide exposes its exact applicable concept backlinks',()=>withPage(async page=>{
  await page.setViewportSize({width:390,height:844});const checked=[];let clicked=false;
  for(const [kind,records] of [['result',approved.featuredResults],['guide',approved.researchMap.guides]])for(const record of records){
   const linked=approved.concepts.items.filter(item=>kind==='result'?item.resultSlugs.includes(record.slug):item.guideIds.includes(record.id));if(!linked.length)continue;
   const route=kind==='result'?P+'/theorems/'+record.slug+'/':P+'/map/'+record.slug+'/';await go(page,route);const backlinks=page.locator('.avb-concept-backlinks');assert.equal(await backlinks.count(),1);assert.deepEqual(await hrefs(backlinks.locator('a')),linked.map(conceptPath));checked.push({kind,id:record.id||record.slug,conceptIds:linked.map(item=>item.id),geometry:await geometry(page)});
   if(!clicked||kind==='guide'&&!checked.some(x=>x.clicked&&x.kind==='guide')){await backlinks.scrollIntoViewIfNeeded();await shot(page,'backlink-'+kind+'-390');await backlinks.locator('a').first().click();await page.waitForURL(ORIGIN+conceptPath(linked[0]));await ready(page);checked.at(-1).clicked=true;clicked=true;}
  }
  return {checked};
 }));
 await check('Existing plan and supplement disclosures still expand without navigation',()=>withPage(async page=>{
  const results=[];for(const route of ['/plan/','/supplement/']){await go(page,P+route);const groups=page.locator('.avb-inline-group');assert.ok(await groups.count());const toggles=[];for(let i=0;i<await groups.count();i++)toggles.push(await nativeToggle(page,groups.nth(i)));results.push({route,toggles,geometry:await atWidths(page,route.includes('plan')?'plan':'supplement',{capture:[]})});}return {results};
 }));
 await check('Fixed edition retains its original reading surface without a concept overlay',()=>withPage(async page=>{
  await go(page,F+'/',{fixed:true});await canonical(page,F+'/');assert.equal(await page.locator('[data-avb-presentation],.avb-concept-directory,.avb-concept-navigation,.avb-concept-backlinks,.avb-reader-guide,.avb-overview-target,.avb-symbol-guide').count(),0);assert.equal((await hrefs(page.locator('main a'))).filter(href=>href.includes('/concepts/')).length,0);
  return {geometry:await atWidths(page,'fixed-home',{capture:[390],strictMath:false}),title:await page.title()};
 }));
 await check('Cold fixed-edition proof reader does not load current concept navigation',()=>withPage(async(page,state)=>{
  await go(page,F+'/sources/cp27_base_pullback_root_completion/#'+PROOF,{fixed:true,frozenSourcePath:SOURCE});await canonical(page,F+'/sources/cp27_base_pullback_root_completion/');const anchor=await stableAnchor(page,PROOF);assert.match(anchor.text,/Proof/i);
  assert.equal(await page.locator('[data-avb-presentation],.avb-concept-navigation,.avb-concept-backlinks,.avb-reader-guide,.avb-overview-target,.avb-symbol-guide').count(),0);assert.equal((await hrefs(page.locator('.avb-nav a'))).filter(href=>href.includes('/concepts/')).length,0);
  await state.drain();assert.equal([...state.captured.keys()].filter(url=>url.startsWith(ORIGIN+'/assets/avb-presentation-')).length,0,'Fixed reader loaded current presentation data');
  return {anchor,geometry:await atWidths(page,'fixed-source',{capture:[],strictMath:false}),currentConceptOverlayAbsent:true};
 }),{requiresSourceNetwork:true});
 await check('Cold exact proof reader keeps original bytes and current concept navigation',()=>withPage(async(page,state)=>{
  await go(page,P+'/sources/cp27_base_pullback_root_completion/#'+PROOF);const delivery=await coldIdentity(state),anchor=await stableAnchor(page,PROOF);assert.match(anchor.text,/Proof/i);assert.ok((await hrefs(page.locator('.avb-nav a'))).includes(P+'/concepts/'));
  return {delivery,anchor,geometry:await atWidths(page,'cold-source',{capture:[390],strictMath:false,focus:'[id="'+PROOF+'"]'})};
 }),{requiresSourceNetwork:true});
 await check('Source Blob download and PDF/ZIP archives retain exact frozen identities',()=>withPage(async(page,_state,context)=>{
  await go(page,P+'/sources/determinant_rr_structure/');const expected=files.get(TEX),destination=F+'/download/?file='+encodeURIComponent(TEX),links=page.locator('a[href]'),all=await hrefs(links),at=all.indexOf(destination);assert.ok(at>=0,'Exact source download link missing');
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:45000}),links.nth(at).click()]);const filename=await download.path();assert.ok(filename);const downloaded=await readFile(filename);assert.equal(downloaded.length,expected.bytes);assert.equal(hash(downloaded),expected.sha256);assert.equal(download.suggestedFilename(),path.basename(TEX));
  const source={name:download.suggestedFilename(),bytes:downloaded.length,sha256:hash(downloaded)};
  await go(page,P+'/papers/');const pageLinks=await hrefs(page.locator('main a')),downloads=[];
  for(const name of ['AVB_Unified_Monograph.pdf','AVB_Monograph_Source.zip','AVB_Canonical_Mathematical_Source.zip']){const target=manifest.files.find(file=>path.basename(file.path)===name),url=RAW+'downloads/'+name;assert.ok(pageLinks.includes(url),'Missing actual archive link '+name);const response=await bytesGet(context,url);assert.equal(response.bytes.length,target.bytes);assert.equal(hash(response.bytes),target.sha256);downloads.push({name,url:response.url,bytes:response.bytes.length,sha256:hash(response.bytes)});}
  return {source,downloads};
 }),{requiresSourceNetwork:true});
 await check('No console, page, HTTP, request or response-capture failures',async()=>{assert.deepEqual(report.consoleErrors,[]);assert.deepEqual(report.pageErrors,[]);assert.deepEqual(report.network.httpFailures,[]);assert.deepEqual(report.network.requestFailures,[]);assert.deepEqual(report.network.captureFailures,[]);return {allErrorCountsZero:true};});
}catch(error){report.fatal=String(error);process.exitCode=1;}
finally{
 if(browser)await browser.close();report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(c=>c.passed).length;report.failed=report.checks.filter(c=>!c.passed).length;
 report.expectedCheckCount=approved.concepts.items.length+16;report.expectedExecutedCheckCount=report.expectedCheckCount-(STATIC_ONLY?3:0);
 if(!report.fatal&&(report.checks.length!==report.expectedExecutedCheckCount||report.notRun.length!==(STATIC_ONLY?3:0)))report.fatal='Incomplete execution: '+report.checks.length+' executed and '+report.notRun.length+' not run of '+report.expectedCheckCount;
 report.overall=!report.fatal&&report.failed===0?(STATIC_ONLY?'PASS_STATIC_ONLY':'PASS'):'FAIL';if(report.overall==='FAIL')process.exitCode=1;await save();console.log(JSON.stringify({overall:report.overall,mode:MODE,passed:report.passed,failed:report.failed,notRun:report.notRun.length,report:path.join(OUTPUT,'report.json')}));
}
