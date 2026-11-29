/** Actual public HTTPS verification. No route interception, response mocks,
 * local server, style injection, substituted publication, or site mutation.
 * Run only after the final Pages deployment has succeeded. */
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const browserModule=process.env.AVB_PLAYWRIGHT_MODULE;
if(!browserModule||!path.isAbsolute(browserModule))throw Error('An absolute task-local Playwright module is required.');
const {chromium}=await import(pathToFileURL(browserModule).href);

const EXPECTED={revision:'2026-11-29.1',presentationSHA256:'4ee7c4bd04f99d87edb8ee83bf0c7f67f9212cd5a606cce9e73b5268a4952daa',presentationBytes:34456,manifestSHA256:'7fe9e8d610eb4d2b224b1ba18bab71dafee5b68e8ae0056ded05a6cab469715d',webIndexSHA256:'3c47bb06578346c1b032a076e388411f3dfda1169841150238f448c28cf65aaf',webIndexBytes:246224,sourceHTMLSHA256:'adf0b1e2eee8be1f04c067367d51315df04d69ce071dd62ce0a1e8bfb32459af'};
const origin='https://openmath-atlas.org',P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const rawBase='https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/main/content/adelic-riemann-roch/releases/v1.0.0/';
const SOURCE='sources/cp27_base_pullback_root_completion/index.html',SOURCE_ROUTE=P+'/sources/cp27_base_pullback_root_completion/',PROOF='AVB-002426-proof-1';
const arg=name=>process.argv.find(v=>v.startsWith('--'+name+'='))?.slice(name.length+3);
const commit=arg('deployment-commit');if(commit&&!/^[0-9a-f]{40}$/.test(commit))throw Error('Invalid deployment commit');
const output=arg('output')||path.join(path.dirname(fileURLToPath(import.meta.url)),'live-'+EXPECTED.revision+'-'+new Date().toISOString().replace(/[:.]/g,'-'));
if(!path.isAbsolute(output))throw Error('Output must be absolute');
const hash=b=>createHash('sha256').update(b).digest('hex');
const report={schema:'avb-actual-live-qa/v1',startedAt:new Date().toISOString(),origin,expected:EXPECTED,deploymentCommit:commit,scope:'Actual public network and real browser interactions; no interception, mocks, local serving, style or content injection.',checks:[],screenshots:[],network:{rawRequests:[],httpFailures:[],requestFailures:[],captureFailures:[]},consoleErrors:[],pageErrors:[]};
let browser,presentation;
async function save(){await writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)+'\n');}
async function check(name,fn,critical=false){const start=Date.now();try{const result=await fn();report.checks.push({name,passed:true,elapsedMs:Date.now()-start,...result});console.log('PASS '+name);}catch(e){report.checks.push({name,passed:false,elapsedMs:Date.now()-start,error:String(e)});console.log('FAIL '+name+': '+e);await save();if(critical)throw e;}await save();}
function observe(page){
 const s={page,captured:new Map(),pending:[],requests:[]};
 page.on('console',m=>{if(m.type()==='error')report.consoleErrors.push({page:page.url(),text:m.text()});});
 page.on('pageerror',e=>report.pageErrors.push({page:page.url(),error:String(e)}));
 page.on('requestfailed',r=>report.network.requestFailures.push({url:r.url(),type:r.resourceType(),error:r.failure()?.errorText}));
 page.on('request',r=>{if(r.url().startsWith(rawBase)){const h=r.headers(),row={url:r.url(),type:r.resourceType(),sentCookie:!!h.cookie,sentAuthorization:!!h.authorization};s.requests.push(row);report.network.rawRequests.push(row);}});
 page.on('response',r=>{
  const url=r.url();if(r.status()>=400)report.network.httpFailures.push({url,status:r.status()});
  const pathname=new URL(url).pathname;
  if(!(pathname===F+'/reader-config.json'||/\/assets\/avb-presentation-[\d.-]+\.json$/.test(pathname)||(url.startsWith(rawBase)&&/\/(?:web-index|part-\d+)\.json\.gz(?:\?|$)/.test(url))))return;
  s.pending.push((async()=>{const bytes=await r.body();s.captured.set(url,{url,status:r.status(),bytes,sha256:hash(bytes)});})().catch(e=>report.network.captureFailures.push({url,error:String(e)})));
 });
 s.drain=async()=>{for(let n=-1;n!==s.pending.length;){n=s.pending.length;await Promise.all(s.pending);}};return s;
}
async function usingPage(fn,viewport={width:1440,height:1000}){const context=await browser.newContext({viewport,acceptDownloads:true});const page=await context.newPage(),s=observe(page);page.setDefaultTimeout(20000);try{return await fn(page,s);}finally{await s.drain();await context.close();}}
async function screenshot(page,name){const file=name+'.png';await page.screenshot({path:path.join(output,file),fullPage:false});report.screenshots.push(file);}
async function mathReady(page){await page.waitForFunction(()=>[...document.querySelectorAll('.avb-math')].every(n=>n.querySelector('.katex')||n.classList.contains('avb-retained-tex')),null,{timeout:45000});await page.evaluate(()=>document.fonts.ready);}
async function ready(page){
 await page.waitForFunction(rev=>[...document.querySelectorAll('h1')].some(h=>h.textContent==='The reading page could not be opened')||document.querySelector('main[data-avb-presentation="'+rev+'"]'),EXPECTED.revision,{timeout:45000});
 if(await page.getByRole('heading',{name:'The reading page could not be opened',exact:true}).count())throw Error(await page.locator('body').innerText());
 assert.equal(await page.locator('main[data-avb-presentation="'+EXPECTED.revision+'"]').count(),1);await mathReady(page);
 assert.equal(await page.locator('main h1').count(),1);assert.equal(await page.locator('.katex-error').count(),0);
}
async function go(page,route,fixed=false){const r=await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:45000});assert.equal(r?.status(),200,route+' HTTP status');if(fixed){await page.locator('main.avb-page').waitFor({state:'visible',timeout:45000});await mathReady(page);}else await ready(page);}
async function layout(page){const d=await page.evaluate(()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,title:document.title,h1:document.querySelector('main h1')?.innerText,mainTextLength:document.querySelector('main')?.innerText.length,linkCount:document.querySelectorAll('main a[href]').length,retainedMath:document.querySelectorAll('.avb-retained-tex').length}));assert.ok(d.mainTextLength>200);assert.ok(d.documentWidth<=d.viewport+2,'Page-wide overflow '+JSON.stringify(d));return d;}
async function clickTo(page,link,route){const href=await link.getAttribute('href');assert.equal(new URL(href,page.url()).href,origin+route);await Promise.all([page.waitForURL(u=>u.href===origin+route,{timeout:45000}),link.click()]);await ready(page);return href;}
async function anchor(page,id){
 await page.locator('[id="'+id+'"]').waitFor({state:'attached',timeout:45000});await page.waitForFunction(id=>document.activeElement?.id===id,id,{timeout:15000});
 await page.waitForFunction(id=>{const y=document.getElementById(id)?.getBoundingClientRect().top;return y>=0&&y<innerHeight;},id,{timeout:15000});
 // Observe the real smooth scroll until both the target and document stop moving.
 // No scroll commands, page modifications, or reduced-motion overrides are applied.
 const settled=await page.evaluate(id=>new Promise((resolve,reject)=>{
  const start=performance.now();let previousTop=NaN,previousY=NaN,stableSince=start;
  function sample(now){
   const target=document.getElementById(id);if(!target){reject(Error('Anchor disappeared: '+id));return;}
   const top=target.getBoundingClientRect().top,y=scrollY;
   if(!Number.isFinite(previousTop)||Math.abs(top-previousTop)>.1||Math.abs(y-previousY)>.1)stableSince=now;
   previousTop=top;previousY=y;
   if(now-start>8000){reject(Error('Anchor scroll did not settle: '+id));return;}
   if(now-start>=300&&now-stableSince>=250){resolve({settledWaitMs:Math.round(now-start),stableForMs:Math.round(now-stableSince)});return;}
   requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
 }),id);
 const d=await page.evaluate(id=>{const t=document.getElementById(id);let closed=0;for(let p=t;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.open)closed++;const top=t.getBoundingClientRect().top,scrollMarginTop=parseFloat(getComputedStyle(t).scrollMarginTop)||0,scrollPaddingTop=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0,maxScrollY=document.documentElement.scrollHeight-innerHeight,documentTop=top+scrollY,intendedY=Math.min(Math.max(documentTop-scrollMarginTop-scrollPaddingTop,0),maxScrollY);return {hash:location.hash,activeID:document.activeElement?.id,top:Math.round(top*100)/100,viewportHeight:innerHeight,scrollY,maxScrollY,scrollMarginTop,scrollPaddingTop,expectedTop:Math.round((documentTop-intendedY)*100)/100,closedDetailsAncestors:closed,context:(t.closest('.theorem,.proof')?.innerText||t.nextElementSibling?.innerText||t.parentElement?.innerText||'').slice(0,280)};},id);
 assert.equal(d.hash,'#'+id);assert.equal(d.activeID,id);assert.equal(d.closedDetailsAncestors,0);assert.ok(d.top>=0&&d.top<d.viewportHeight,'Settled anchor outside viewport');assert.ok(Math.abs(d.top-d.expectedTop)<=2,'Settled anchor missed its scroll margin: '+JSON.stringify(d));return {...d,...settled};
}
function configCheck(c){assert.equal(c.schema,'avb-reader-config/v1');assert.equal(c.edition,'v1.0.0');assert.equal(c.projectPath,P);assert.equal(c.fixedPath,F);assert.equal(c.base,'');assert.equal(c.origin,origin);assert.equal(c.rawBase,rawBase);assert.equal(c.publicManifestSHA256,EXPECTED.manifestSHA256);assert.equal(c.index.path,'web-index.json.gz');assert.equal(c.index.sha256,EXPECTED.webIndexSHA256);assert.equal(c.index.bytes,EXPECTED.webIndexBytes);assert.equal(c.presentation.revision,EXPECTED.revision);assert.equal(c.presentation.sha256,EXPECTED.presentationSHA256);assert.equal(c.presentation.bytes,EXPECTED.presentationBytes);}
async function metadata(page,s){
 const config=await page.evaluate(async p=>{const r=await fetch(p,{credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('Configuration HTTP '+r.status);return r.json();},F+'/reader-config.json');configCheck(config);
 presentation=await page.evaluate(async p=>{const r=await fetch(p,{credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('Presentation HTTP '+r.status);return r.json();},'/assets/'+config.presentation.path);
 await s.drain();const actual=s.captured.get(origin+'/assets/'+config.presentation.path);assert.ok(actual);assert.equal(actual.status,200);assert.equal(actual.sha256,EXPECTED.presentationSHA256);assert.equal(actual.bytes.length,EXPECTED.presentationBytes);assert.equal(presentation.revision,EXPECTED.revision);assert.equal(presentation.sourceManifestSHA256,EXPECTED.manifestSHA256);
 return {presentationSHA256:actual.sha256,presentationBytes:actual.bytes.length,sourceManifestSHA256:presentation.sourceManifestSHA256};
}
async function delivery(s,file){
 // Only responses requested by the actual production reader are used here.
 await s.drain();const r=s.captured.get(origin+F+'/reader-config.json');assert.ok(r,'Reader configuration observed');assert.equal(r.status,200);const c=JSON.parse(r.bytes);configCheck(c);
 const iz=s.captured.get(rawBase+c.index.path+'?sha256='+c.index.sha256);assert.ok(iz,'Real compressed index observed');assert.equal(iz.status,200);assert.equal(iz.bytes.length,EXPECTED.webIndexBytes);assert.equal(iz.sha256,EXPECTED.webIndexSHA256);
 const index=JSON.parse(gunzipSync(iz.bytes));assert.equal(index.schema,'avb-web-index/v1');assert.equal(index.publicManifestSHA256,EXPECTED.manifestSHA256);const item=index.files[file];assert.ok(item);const chunk=index.chunks[item.chunk];assert.ok(chunk);
 const url=rawBase+chunk.path+'?sha256='+chunk.sha256,packed=s.captured.get(url);assert.ok(packed,'Actual source chunk observed');assert.ok(s.requests.some(r=>r.url===url&&r.type==='fetch'));assert.equal(packed.status,200);assert.equal(packed.bytes.length,chunk.bytes);assert.equal(packed.sha256,chunk.sha256);
 const raw=gunzipSync(packed.bytes);assert.equal(raw.length,chunk.unpackedBytes);const source=JSON.parse(raw).files.find(f=>f.path===item.path);assert.ok(source);const bytes=Buffer.from(source.data,'base64');assert.equal(bytes.length,item.bytes);assert.equal(source.sha256,item.sha256);assert.equal(hash(bytes),item.sha256);
 const p=s.captured.get(origin+'/assets/'+c.presentation.path);assert.ok(p);assert.equal(p.sha256,EXPECTED.presentationSHA256);assert.equal(p.bytes.length,EXPECTED.presentationBytes);assert.ok(s.requests.every(r=>!r.sentCookie&&!r.sentAuthorization));if(file===SOURCE)assert.equal(item.sha256,EXPECTED.sourceHTMLSHA256);
 return {file,sourceSHA256:item.sha256,sourceBytes:item.bytes,indexSHA256:iz.sha256,chunk:chunk.path,chunkSHA256:packed.sha256,chunkBytes:packed.bytes.length,presentationSHA256:p.sha256};
}
async function locators(page){const tags=await page.locator('.avb-source-body a[href^="https://stacks.math.columbia.edu/tag/"]').evaluateAll(a=>a.map(n=>n.getAttribute('href').split('/').pop()));assert.deepEqual(tags,['032W','0334','035S','033C','0B91','0B54']);assert.ok(!/Tags\s*,\s*,\s*\]/.test(await page.locator('.avb-source-body').innerText()));return tags;}
async function equationCheck(page){await page.waitForFunction(()=>document.querySelectorAll('.katex-display .tag').length===12,null,{timeout:30000});const rows=await page.evaluate(()=>[...document.querySelectorAll('.katex-display')].filter(e=>e.querySelector('.tag')).map(e=>{const t=e.querySelector('.tag'),r=t.getBoundingClientRect(),d=e.getBoundingClientRect(),h=e.querySelector('.katex-html');const b=[...h.children].filter(n=>!n.classList.contains('tag')).map(n=>n.getBoundingClientRect()).filter(n=>n.width>0);return {tag:t.innerText,overlap:b.some(v=>v.left<r.right&&v.right>r.left&&v.top<r.bottom&&v.bottom>r.top),numberVisible:r.left>=d.left-.5&&r.right<=d.right+.5,formulaStartAccessible:Math.min(...b.map(v=>v.left))>=d.left-1,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth};}));assert.deepEqual(rows.map(r=>r.tag),Array.from({length:12},(_,i)=>'(BP'+(i+1)+')'));for(const r of rows){assert.equal(r.overlap,false,r.tag);assert.equal(r.numberVisible,true,r.tag);assert.equal(r.formulaStartAccessible,true,r.tag);}return rows;}

try{
 await mkdir(output,{recursive:true});console.log('QA output '+output);
 browser=await chromium.launch({headless:true});
 await check('live presentation identity and project home',()=>usingPage(async(page,s)=>{await go(page,P+'/');const m=await metadata(page,s);assert.equal(await page.locator('main h1').innerText(),presentation.homepage.title);assert.equal(await page.locator('.avb-main-result').count(),4);assert.equal(await page.locator('.avb-history>li').count(),presentation.history.items.length);assert.equal(await page.locator('.avb-questions>section').count(),5);assert.equal((await page.locator('.avb-target .avb-status').textContent()).trim().toUpperCase(),'OPEN');await screenshot(page,'01-home-desktop');return {...m,...await layout(page)};}),true);
 for(const [name,route,title] of [['main results',P+'/results/','Main theorems and constructions'],['open questions',P+'/conjectures/','Toward a common adelic Riemann–Roch theory'],['long-term plan',P+'/plan/',null],['classical comparison',P+'/comparison/',null],['supplementary theories',P+'/supplement/',null],['papers and source links',P+'/papers/','Read the complete mathematical arguments']])await check(name,()=>usingPage(async page=>{
  await go(page,route);if(title)assert.equal(await page.locator('main h1').innerText(),title);const details={};
  if(route.endsWith('/results/')){assert.equal(await page.locator('.avb-main-result').count(),4);for(const r of presentation.mainResults)assert.equal(await page.locator('#theorem-'+r.key.toLowerCase()+' .avb-proof-actions a').first().getAttribute('href'),r.statementHref);}
  if(route.endsWith('/conjectures/')){assert.equal(await page.locator('.avb-questions>section').count(),5);assert.equal((await page.locator('.avb-target .avb-status').textContent()).trim().toUpperCase(),'OPEN');}
  if(route.endsWith('/plan/')){assert.equal(await page.locator('.avb-plan-intro').count(),1);details.prioritySections=await page.locator('.avb-programme-problem').count();assert.equal(details.prioritySections,9);}
  if(route.endsWith('/comparison/')){details.comparisonTables=await page.locator('.avb-table-scroll').count();assert.ok(details.comparisonTables>0);}
  if(route.endsWith('/supplement/'))assert.equal(await page.locator('.avb-topic-grid>section').count(),4);
  if(route.endsWith('/papers/')){assert.equal(await page.locator('.avb-paper-row').count(),3);details.pdfHref=await page.getByRole('link',{name:'Download PDF',exact:true}).getAttribute('href');details.sourceHref=await page.getByRole('link',{name:'LaTeX source',exact:true}).getAttribute('href');assert.equal(details.pdfHref,rawBase+'downloads/AVB_Unified_Monograph.pdf');assert.equal(details.sourceHref,rawBase+'downloads/AVB_Monograph_Source.zip');}
  return {url:page.url(),...await layout(page),...details};
 }));
 await check('actual Theorem A click and complete monograph statement',()=>usingPage(async(page,s)=>{await go(page,P+'/results/');const link=page.locator('#theorem-a .avb-proof-actions a').first();await link.scrollIntoViewIfNeeded();await screenshot(page,'02-theorem-a-progress');const clickedHref=await clickTo(page,link,P+'/papers/monograph/3/#A:main');const focused=await anchor(page,'A:main');assert.match(focused.context,/Theorem 3\.3/);const verified=await delivery(s,'papers/monograph/3/index.html');await screenshot(page,'03-theorem-a-statement');return {clickedHref,anchor:focused,delivery:verified,...await layout(page)};}));
 await check('actual source-proof link and complete base-pullback argument',()=>usingPage(async(page,s)=>{await go(page,P+'/results/AVB-002426/');const recordDelivery=await delivery(s,'results/AVB-002426/index.html');const link=page.locator('#proof .avb-proof-links a[href="'+SOURCE_ROUTE+'#'+PROOF+'"]');const clickedHref=await clickTo(page,link,SOURCE_ROUTE+'#'+PROOF);const focused=await anchor(page,PROOF);assert.match(focused.context,/Proof\.\s*For a finite list of refinements/);const verified=await delivery(s,SOURCE),restoredLocators=await locators(page);await screenshot(page,'04-source-proof-desktop');return {clickedHref,anchor:focused,recordDelivery,delivery:verified,restoredLocators,...await layout(page)};}));
 await check('390px contents and proof clicks with all twelve equation numbers',()=>usingPage(async(page,s)=>{
  await go(page,SOURCE_ROUTE);const verified=await delivery(s,SOURCE),toc=page.locator('.avb-mobile-toc');await toc.waitFor({state:'visible'});assert.equal(await toc.getAttribute('open'),null);await toc.locator('summary').click();assert.equal(await toc.evaluate(n=>n.open),true);
  const links=await toc.locator('a').evaluateAll(nodes=>nodes.map(n=>({label:n.textContent,href:n.getAttribute('href')})));for(const id of ['cp27bp:actual-model-system-and-root-norm','cp27bp:continuous-root-completion','cp27bp:full-finite-potential-family','cp27bp:finite-coherence-and-extension-boundary',PROOF])assert.ok(links.some(a=>a.href==='#'+id),id);await screenshot(page,'05-source-mobile-contents');
  const statement='cp27bp:actual-model-system-and-root-norm';await toc.locator('a[href="#'+statement+'"]').click();const statementAnchor=await anchor(page,statement);await toc.locator('a.avb-toc-proof[href="#'+PROOF+'"]').click();const proofAnchor=await anchor(page,PROOF);assert.match(proofAnchor.context,/Proof\.\s*For a finite list of refinements/);
  const restoredLocators=await locators(page),equations=await equationCheck(page),metrics=await layout(page);await page.setViewportSize({width:390,height:1000});await page.locator('.katex-display').filter({has:page.locator('.tag',{hasText:'(BP3)'})}).first().scrollIntoViewIfNeeded();await screenshot(page,'06-source-mobile-equations');return {...metrics,contentsLinkCount:links.length,proofLinkCount:links.filter(a=>a.label==='Proof').length,statementAnchor,proofAnchor,restoredLocators,equations,delivery:verified};
 },{width:390,height:844}));
 await check('390px comparison table labels and page width',()=>usingPage(async page=>{await go(page,P+'/comparison/');const tables=page.locator('table[data-avb-stacked]');assert.ok(await tables.count()>0);const labels=await tables.first().locator('td[data-label]').evaluateAll(cells=>cells.slice(0,4).map(n=>({label:n.dataset.label,display:getComputedStyle(n).display,before:getComputedStyle(n,'::before').content})));assert.ok(labels.every(n=>n.label&&n.display==='block'&&n.before!=='none'));await screenshot(page,'07-comparison-mobile');return {...await layout(page),tableLabels:labels};},{width:390,height:844}));
 await check('fixed v1.0.0 home retains the original presentation',()=>usingPage(async page=>{await go(page,F+'/',true);assert.equal(await page.locator('main[data-avb-presentation]').count(),0);assert.equal(await page.locator('main.avb-current').count(),0);assert.equal(await page.locator('link[href*="avb-presentation.css"],link[href*="avb-equations.css"]').count(),0);assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),origin+F+'/');await screenshot(page,'08-fixed-edition-home');return {url:page.url(),presentationMarker:false,...await layout(page)};}));
}catch(e){report.fatal=String(e);}finally{
 if(browser)await browser.close();report.browserClosed=true;report.finishedAt=new Date().toISOString();const nonAborted=report.network.requestFailures.filter(r=>!String(r.error).includes('ERR_ABORTED'));
 report.summary={checks:report.checks.length,passedChecks:report.checks.filter(c=>c.passed).length,failedChecks:report.checks.filter(c=>!c.passed).length,consoleErrors:report.consoleErrors.length,pageErrors:report.pageErrors.length,httpFailures:report.network.httpFailures.length,nonAbortedRequestFailures:nonAborted.length,captureFailures:report.network.captureFailures.length,observedRawRequests:report.network.rawRequests.length};report.passed=!report.fatal&&report.checks.length===12&&report.checks.every(c=>c.passed)&&!report.consoleErrors.length&&!report.pageErrors.length&&!report.network.httpFailures.length&&!nonAborted.length&&!report.network.captureFailures.length;await mkdir(output,{recursive:true});await save();console.log(JSON.stringify({passed:report.passed,report:path.join(output,'report.json'),...report.summary,...(report.fatal?{fatal:report.fatal}:{})}));process.exitCode=report.passed?0:1;
}
