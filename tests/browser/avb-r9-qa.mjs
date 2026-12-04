/** Actual Chromium checks of the exact candidate dist tree.
 * The CI runner alone maps the canonical hostname to its local HTTPS server.
 * HTML, CSS, JavaScript and mathematical sources are served unchanged. There
 * is no request interception, DOM/style substitution, deployment, account
 * change, research submission or notebook write. Native local downloads are
 * inspected as preparation-only artifacts.
 */
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {lookup} from 'node:dns/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const env=process.env;
const ROOT=path.resolve(env.AVB_SOURCE_ROOT||'.');
const DIST=path.join(ROOT,'dist');
const OUTPUT=path.resolve(env.AVB_QA_OUTPUT||path.join(import.meta.dirname,'evidence'));
const ORIGIN=env.AVB_QA_ORIGIN||'https://openmath-atlas.org';
const P='/projects/adelic-riemann-roch';
const WIDTHS=[1440,390,320];
const BOOK_WIDTHS=[1440,390];
const FORMULA_WIDTHS=[320,390,768,1440];
const ROUTES=['/','/theory/','/conjecture/','/monograph/'];
const NAV=['Overview','Theory','Conjecture','Monographs','Collaborate'];
const NAV_ROUTES=['/','/theory/','/conjecture/','/monograph/','/collaboration/'];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const fileFor=route=>route.replace(/^\//,'')+(route.endsWith('/')?'index.html':'');
const idSelector=id=>'[id='+JSON.stringify(id)+']';
const compact=value=>String(value).replace(/\s+/g,'');
const report={schema:'avb-r9-browser-qa/v1',startedAt:new Date().toISOString(),origin:ORIGIN,
  sourceCommit:env.AVB_SOURCE_REF||null,sourceRoot:ROOT,playwrightVersion:'1.56.1',
  scope:'Exact candidate bytes on runner-local HTTPS; actual Chromium, native interactions and local downloads. Software/rendering evidence only; no mathematical admission.',
  checks:[],screenshots:[],downloads:[],bracketAudit:[],referenceAudit:[],equationTagAudit:[],equationScrollAudit:[],
  pageErrors:[],consoleErrors:[],httpFailures:[],requestFailures:[],externalReads:[],candidateIdentityFailures:[],mutationRequests:[],captureFailures:[]};
let browser,book,chapters,bookPages,labels,collaboration,active='initialization';
const responseAudits=[];
await mkdir(OUTPUT,{recursive:true});
const save=()=>writeFile(path.join(OUTPUT,'report.json'),JSON.stringify(report,null,2)+'\n');

async function check(name,fn,{critical=false}={}){
  active=name;const started=Date.now();
  try{const details=await fn();report.checks.push({name,passed:true,elapsedMs:Date.now()-started,details});console.log('PASS '+name);}
  catch(error){report.checks.push({name,passed:false,elapsedMs:Date.now()-started,error:String(error),stack:error.stack});console.error('FAIL '+name+': '+error);if(critical){await save();throw error;}}
  await save();
}

function observe(page){
  page.on('pageerror',error=>report.pageErrors.push({check:active,url:page.url(),error:String(error)}));
  page.on('console',message=>{if(message.type()==='error')report.consoleErrors.push({check:active,url:page.url(),sourceURL:message.location().url||null,message:message.text()});});
  page.on('request',request=>{
    if(!['GET','HEAD','OPTIONS'].includes(request.method()))report.mutationRequests.push({check:active,url:request.url(),method:request.method()});
  });
  page.on('response',response=>{
    const observedCheck=active;
    responseAudits.push((async()=>{
      const url=response.url(),sameOrigin=url.startsWith(ORIGIN+'/');
      if(sameOrigin){
        const headers=await response.allHeaders();
        if(headers['x-avb-qa-source']!==env.AVB_SOURCE_REF)report.candidateIdentityFailures.push({check:observedCheck,url,header:headers['x-avb-qa-source']||null});
        if(response.status()>=400)report.httpFailures.push({check:observedCheck,url,status:response.status()});
      }else if(/^https?:/.test(url)){
        report.externalReads.push({check:observedCheck,url,status:response.status(),resource:response.request().resourceType()});
        if(['document','stylesheet','script','font','image'].includes(response.request().resourceType()))report.candidateIdentityFailures.push({check:observedCheck,url,reason:'A visual resource was loaded outside the candidate origin'});
      }
    })());
  });
  page.on('requestfailed',request=>report.requestFailures.push({check:active,url:request.url(),resource:request.resourceType(),error:request.failure()?.errorText}));
}

async function shot(page,name,{fullPage=false}={}){
  const file=name.replace(/[^a-zA-Z0-9._-]/g,'-')+'.png';
  await page.screenshot({path:path.join(OUTPUT,file),fullPage,animations:'disabled'});
  const bytes=await readFile(path.join(OUTPUT,file));
  report.screenshots.push({file,url:page.url(),viewport:page.viewportSize(),fullPage,bytes:bytes.length,sha256:sha(bytes)});
}

async function withPage(fn,width=390,javaScriptEnabled=true){
  // Ignore only the ephemeral runner's self-signed TLS certificate in this context.
  const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},javaScriptEnabled,deviceScaleFactor:1,ignoreHTTPSErrors:true,acceptDownloads:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const auditStart=responseAudits.length;
  const page=await context.newPage();page.setDefaultTimeout(15000);observe(page);
  try{return await fn(page,context);}
  catch(error){try{
    // Keep normal failure pages complete; very long chapters retain a focused
    // viewport capture after geometry has scrolled to the offending element.
    const height=await page.evaluate(()=>document.documentElement.scrollHeight);
    await shot(page,'failure-'+String(report.checks.length+1).padStart(2,'0'),{fullPage:height<=12000});
  }catch(capture){report.captureFailures.push({check:active,error:String(capture)});}throw error;}
  finally{await Promise.all(responseAudits.slice(auditStart));await context.close();}
}

async function settle(page,{waitForNetworkIdle=true}={}){
  await page.waitForFunction(()=>[...document.querySelectorAll('.avb-math')].every(node=>node.querySelector('math')||node.classList.contains('avb-retained-tex')||node.classList.contains('math-error')),null,{timeout:45000});
  await page.evaluate(async()=>{document.body.getBoundingClientRect();await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
  if(waitForNetworkIdle)await page.waitForLoadState('networkidle',{timeout:45000});
}

async function go(page,route,{kind='r9'}={}){
  const response=await page.goto(ORIGIN+route,{waitUntil:'domcontentloaded',timeout:60000});
  assert.equal(response?.status(),200,'Page HTTP status: '+route);
  assert.equal((await response.allHeaders())['x-avb-qa-source'],env.AVB_SOURCE_REF,'Page came from outside the candidate server');
  if(kind==='r9'){
    await page.waitForSelector('main[data-avb-reading-edition]');
    assert.equal(await page.locator('main').getAttribute('data-avb-reading-edition'),book.edition);
  }else if(kind==='collaboration'){
    await page.waitForFunction(()=>{
      const download=document.querySelector('[data-continuation-download]');
      return document.querySelector('[data-research-task-select]')&&!document.querySelector('[data-research-workbench]').hidden&&
        document.querySelector('[data-research-continuation]')?.dataset.initialized==='true'&&download&&!download.disabled;
    });
  }else await page.waitForSelector('main article');
  // The collaboration workbench signals that its inventory and controls are ready.
  await settle(page,{waitForNetworkIdle:kind!=='collaboration'});
  assert.equal(await page.locator('.katex-error,.math-error').count(),0,'Rendered mathematics contains an error');
}

async function geometry(page,{bookPage=false}={}){
  const result=await page.evaluate(bookPage=>{
    const article=document.querySelector(bookPage?'main article':'.avb-r9-article')||document.querySelector('main');
    const visible=node=>node.getClientRects().length>0&&getComputedStyle(node).visibility!=='hidden'&&![...function*(n){for(;n;n=n.parentElement)yield n;}(node)].some(n=>n.tagName==='DETAILS'&&!n.open&&!n.querySelector(':scope > summary')?.contains(node));
    const allIDs=[...document.querySelectorAll('[id]')].map(n=>n.id),seen=new Set();
    const duplicateIDs=allIDs.filter(id=>seen.has(id)||!seen.add(id));
    const formulas=[...document.querySelectorAll(bookPage?'.avb-math.display':'.avb-r9-article > :not(.avb-r9-legacy) .katex-display,.avb-atlas-equation')].filter(visible).map(node=>{
      const box=node.getBoundingClientRect(),focus=node.closest('[tabindex]');return {left:box.left,right:box.right,width:box.width,clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,overflowX:getComputedStyle(node).overflowX,tabindex:focus?.getAttribute('tabindex')??null};
    });
    // Diagnose genuine page overflow without mistaking a locally scrollable
    // formula or table's offscreen descendants for a page-wide defect.
    const selectorFor=node=>{
      const steps=[];
      for(let current=node;current&&current!==document.documentElement;current=current.parentElement){
        if(current.id){steps.unshift('#'+CSS.escape(current.id));break;}
        const siblings=[...current.parentElement.children].filter(n=>n.tagName===current.tagName);
        steps.unshift(current.tagName.toLowerCase()+':nth-of-type('+(siblings.indexOf(current)+1)+')');
      }
      return steps.join(' > ');
    };
    const boxFor=node=>{
      const box=node.getBoundingClientRect(),style=getComputedStyle(node);
      return {selector:selectorFor(node),tag:node.tagName,className:node.getAttribute('class'),left:box.left,right:box.right,width:box.width,clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,overflowX:style.overflowX,whiteSpace:style.whiteSpace};
    };
    // Hidden MathML is preserved for assistive technology and recorded
    // separately; the intentionally offscreen skip link is not a visual leak.
    const overflowElements=document.documentElement.scrollWidth>innerWidth+2?[...document.querySelectorAll('body *')].filter(node=>visible(node)&&!node.closest('.katex-mathml,.skip')).map(node=>{
      const box=node.getBoundingClientRect();
      if(box.right<=innerWidth+2&&box.left>=-2)return null;
      const ancestors=[];let containedByScrollContainer=false,containedByClippingAncestor=false;
      for(let parent=node.parentElement;parent&&parent!==document.body;parent=parent.parentElement){
        const ancestor=boxFor(parent);
        if(ancestors.length<6)ancestors.push(ancestor);
        if(/auto|scroll/.test(ancestor.overflowX))containedByScrollContainer=true;
        if(/hidden|clip/.test(ancestor.overflowX))containedByClippingAncestor=true;
      }
      return {...boxFor(node),containedByScrollContainer,containedByClippingAncestor,ancestors,text:(node.textContent||'').trim().slice(0,180)};
    }).filter(Boolean).sort((a,b)=>Number(a.containedByScrollContainer||a.containedByClippingAncestor)-Number(b.containedByScrollContainer||b.containedByClippingAncestor)||b.right-a.right).slice(0,20):[];
    const mathmlOverflow=document.documentElement.scrollWidth>innerWidth+2?[...document.querySelectorAll('.katex-mathml')].map(node=>{
      const box=node.getBoundingClientRect();if(box.right<=innerWidth+2&&box.left>=-2)return null;
      const style=getComputedStyle(node),parent=node.offsetParent;
      return {...boxFor(node),position:style.position,clip:style.clip,offsetParent:parent?{...boxFor(parent),position:getComputedStyle(parent).position}:null,tex:node.querySelector('annotation[encoding="application/x-tex"]')?.textContent.slice(0,220)||''};
    }).filter(Boolean):[];
    return {viewport:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,articleFont:parseFloat(getComputedStyle(article).fontSize),duplicateIDs,formulas,overflowElements,mathmlOverflow};
  },bookPage);
  const primaryOverflow=result.overflowElements.find(row=>!row.containedByScrollContainer&&!row.containedByClippingAncestor);
  if(result.documentWidth>result.viewport+2&&primaryOverflow)await page.locator(primaryOverflow.selector).scrollIntoViewIfNeeded();
  assert.ok(result.documentWidth<=result.viewport+2,'Page-wide horizontal overflow: '+JSON.stringify(result));
  assert.ok(result.articleFont>=(bookPage?18:16),'Reading font is too small');
  assert.deepEqual(result.duplicateIDs,[],'Duplicate fragment IDs');
  for(const formula of result.formulas){
    assert.ok(formula.left>=-2&&formula.right<=result.viewport+2,'Formula container escapes the viewport');
    if(formula.scrollWidth>formula.clientWidth+2){
      assert.match(formula.overflowX,/auto|scroll/,'Long formula has no local horizontal scroll');
      assert.ok(formula.tabindex!==null&&Number(formula.tabindex)>=0,'Long formula cannot receive keyboard focus');
    }
  }
  return result;
}

async function verifyNavigation(page,route){
  const nav=page.locator('.avb-r9-nav');assert.equal(await nav.count(),1);
  assert.deepEqual(await nav.locator('a').allTextContents(),NAV);
  const destinations=await nav.locator('a').evaluateAll(nodes=>nodes.map(n=>new URL(n.href).pathname));
  assert.deepEqual(destinations,NAV_ROUTES.map(r=>P+r));
  const current=nav.locator('[aria-current="page"]');assert.equal(await current.count(),1);
  assert.equal(new URL(await current.getAttribute('href'),page.url()).pathname,P+route);
  return destinations;
}

async function downloadJSON(page,button,file){
  const waiting=page.waitForEvent('download');await button.click();const download=await waiting;
  assert.match(download.url(),/^blob:/,'A preparation download used a remote submission endpoint');
  assert.equal(await download.failure(),null,'Download failed');
  const destination=path.join(OUTPUT,'downloads',file);await mkdir(path.dirname(destination),{recursive:true});
  await download.saveAs(destination);const bytes=await readFile(destination);
  report.downloads.push({file:path.relative(OUTPUT,destination),bytes:bytes.length,sha256:sha(bytes),suggestedName:download.suggestedFilename()});
  return JSON.parse(bytes);
}

function sourceBracketDisplays(tex){
  const expressions=[];
  for(const match of tex.matchAll(/\\\[([\s\S]*?)\\\]|\\begin\{(equation\*?|align\*?|gather\*?|multline\*?|displaymath\*?)\}([\s\S]*?)\\end\{\2\}/g)){
    const body=(match[1]??match[3]).trim();if(body.startsWith('['))expressions.push(body);
  }
  return expressions;
}

async function numberedDisplayCheck(page,chapter){
  const displays=page.locator('.avb-math.display');
  const rows=await displays.evaluateAll(nodes=>nodes.map((node,index)=>{
    const html=node.querySelector('.katex-display > .katex > .katex-html');
    const tag=html?.querySelector(':scope > .tag');if(!tag)return null;
    const bases=[...html.querySelectorAll(':scope > .base')].map(base=>base.getBoundingClientRect());
    const tagBox=tag.getBoundingClientRect();
    return {index,number:tag.textContent.replace(/[\s\u200B]+/g,''),baseCount:bases.length,bodyLeft:Math.min(...bases.map(box=>box.left)),bodyRight:Math.max(...bases.map(box=>box.right)),tagLeft:tagBox.left,tagRight:tagBox.right};
  }).filter(Boolean));
  report.equationTagAudit.push({chapter:chapter.slug,width:page.viewportSize().width,count:rows.length,details:rows});
  for(const row of rows){
    if(!row.baseCount||row.bodyRight>row.tagLeft-2)await displays.nth(row.index).scrollIntoViewIfNeeded();
    assert.ok(row.baseCount>0,'A numbered display has no direct formula base: '+JSON.stringify(row));
    assert.ok(row.bodyRight<=row.tagLeft-2,'Equation content overlaps its number: '+JSON.stringify(row));
  }
  if(chapter.slug==='06_calibration'&&page.viewportSize().width===390){
    const row=rows.find(row=>row.number==='(7.5)');assert.ok(row,'The reference display (7.5) was not exercised');
    const formula=displays.nth(row.index);await formula.scrollIntoViewIfNeeded();
    const scrollState=await formula.evaluate(node=>{
      const candidates=[node,...node.querySelectorAll('.katex-display')];
      const index=candidates.findIndex(candidate=>candidate.scrollWidth>candidate.clientWidth+2&&/auto|scroll/.test(getComputedStyle(candidate).overflowX));
      const scroller=candidates[index];
      return scroller?{index,scrollLeft:scroller.scrollLeft,clientWidth:scroller.clientWidth,scrollWidth:scroller.scrollWidth,tabIndex:scroller.tabIndex}:null;
    });
    assert.ok(scrollState,'The long reference equation (7.5) has no local horizontal scroller');
    assert.equal(scrollState.scrollLeft,0,'Reference equation (7.5) did not start at the left edge');
    assert.ok(scrollState.tabIndex>=0,'The actual formula scroller cannot receive keyboard focus');
    const scroller=scrollState.index===0?formula:formula.locator('.katex-display').nth(scrollState.index-1);
    await shot(page,'book-numbered-7-5-390-left');
    await scroller.hover();await page.mouse.wheel(scrollState.scrollWidth+100,0);
    const handle=await scroller.elementHandle();
    await page.waitForFunction(node=>node.scrollLeft>=node.scrollWidth-node.clientWidth-2,handle);
    const end=await formula.evaluate(node=>{
      const candidates=[node,...node.querySelectorAll('.katex-display')];
      const scroller=candidates.find(candidate=>candidate.scrollWidth>candidate.clientWidth+2&&/auto|scroll/.test(getComputedStyle(candidate).overflowX));
      const box=scroller.getBoundingClientRect(),html=node.querySelector('.katex-display > .katex > .katex-html'),tag=html.querySelector(':scope > .tag').getBoundingClientRect();
      const bases=[...html.querySelectorAll(':scope > .base')].map(base=>base.getBoundingClientRect());
      return {scrollLeft:scroller.scrollLeft,left:box.left,right:box.right,tagLeft:tag.left,tagRight:tag.right,bodyRight:Math.max(...bases.map(base=>base.right))};
    });
    assert.ok(end.tagLeft>=end.left-2&&end.tagRight<=end.right+2,'The equation number cannot be reached by local scrolling');
    assert.ok(end.bodyRight>=end.left-2&&end.bodyRight<=end.right+2,'The equation ending cannot be reached by local scrolling');
    await shot(page,'book-numbered-7-5-390-right');
    await page.mouse.wheel(-scrollState.scrollWidth-100,0);await page.waitForFunction(node=>node.scrollLeft<=1,handle);await handle.dispose();
    report.equationScrollAudit.push({chapter:chapter.slug,width:390,number:'(7.5)',nativeWheel:true,start:scrollState,end});
  }
  return rows.length;
}

async function bracketCheck(page,chapter,source){
  const expected=sourceBracketDisplays(source),details=[];
  const displays=page.locator('.avb-math.display');
  const rows=await displays.evaluateAll(nodes=>nodes.map((node,index)=>({index,tex:node.querySelector('annotation[encoding="application/x-tex"]')?.textContent||'',visual:node.querySelector('.katex-html')?.textContent||''})).filter(row=>row.tex.trim().startsWith('[')));
  assert.equal(rows.length,expected.length,'A leading bracketed term was lost or added in '+chapter.slug);
  for(const row of rows){
    assert.ok(row.visual.trim().startsWith('['),'The visible first bracket is absent: '+row.tex);
    const formula=displays.nth(row.index);await formula.scrollIntoViewIfNeeded();
    const geometry=await formula.evaluate(node=>{
      const visual=node.querySelector('.katex-html'),walk=document.createTreeWalker(visual,NodeFilter.SHOW_TEXT);let first;
      while(walk.nextNode()){if(walk.currentNode.textContent.trim()){first=walk.currentNode;break;}}
      const range=document.createRange();range.setStart(first,first.textContent.search(/\S/));range.setEnd(first,first.textContent.search(/\S/)+1);
      const box=node.getBoundingClientRect(),glyph=range.getBoundingClientRect();
      const firstTerm=range.cloneRange();let closing=first;
      while(closing&&!closing.textContent.includes(']'))closing=walk.nextNode();
      if(closing)firstTerm.setEnd(closing,closing.textContent.indexOf(']')+1);
      const termBox=firstTerm.getBoundingClientRect();
      // KaTeX's vlist-s includes U+200B for subscript layout. It is not a
      // mathematical glyph, and JavaScript's \s does not remove it.
      return {scrollLeft:node.scrollLeft,left:box.left,right:box.right,firstGlyph:first.textContent.trim()[0],firstLeft:glyph.left,firstRight:glyph.right,firstTermLeft:termBox.left,firstTermRight:termBox.right,visual:visual.textContent.replace(/[\s\u200B]+/g,'').slice(0,120)};
    });
    assert.equal(geometry.firstGlyph,'[');assert.equal(geometry.scrollLeft,0,'A bracket display did not start at its initial horizontal position');
    assert.ok(geometry.firstLeft>=geometry.left-2&&geometry.firstRight<=geometry.right+2,'The opening bracket is clipped before horizontal scrolling: '+JSON.stringify(geometry));
    const tex=compact(row.tex);
    if(chapter.slug==='00_introduction'&&tex.startsWith('[I_h(R)]')){
      assert.ok(geometry.visual.startsWith('[Ih(R)]'),'The full initial intersection-line class is missing');
      assert.ok(geometry.firstTermLeft>=geometry.left-2&&geometry.firstTermRight<=geometry.right+2,'The initial [I_h(R)] term is not fully visible');
      await shot(page,'book-leading-intersection-class-'+page.viewportSize().width);
    }
    if(chapter.slug==='06_calibration'&&tex.startsWith('[x^r]')){
      assert.ok(tex.startsWith('[x^r]N_i'),'The coefficient-extraction first term was changed');
      assert.ok(geometry.visual.startsWith('[xr]Ni'),'The visible coefficient-extraction first term is missing');
      assert.ok(geometry.firstTermLeft>=geometry.left-2&&geometry.firstTermRight<=geometry.right+2,'The initial [x^r] term is not fully visible');
      await shot(page,'book-leading-coefficient-term-'+page.viewportSize().width);
    }
    details.push({tex:row.tex.slice(0,200),geometry});
  }
  if(chapter.slug==='00_introduction')assert.ok(rows.some(row=>compact(row.tex).startsWith('[I_h(R)]')),'Missing reference formula [I_h(R)]');
  if(chapter.slug==='06_calibration')assert.ok(rows.some(row=>compact(row.tex).startsWith('[x^r]N_i')),'Missing reference formula [x^r]N_i');
  report.bracketAudit.push({chapter:chapter.slug,width:page.viewportSize().width,sourceCount:expected.length,renderedCount:rows.length,details});
  return rows.length;
}

try{
  assert.equal(ORIGIN,'https://openmath-atlas.org','Only the runner-mapped canonical candidate origin is allowed');
  assert.ok(env.AVB_SOURCE_ROOT,'Explicit AVB_SOURCE_ROOT is required');
  assert.match(env.AVB_SOURCE_REF||'',/^[a-f0-9]{40}$/);
  assert.ok(env.AVB_PLAYWRIGHT_MODULE,'Provide the pinned Playwright module');
  assert.equal((await lookup('openmath-atlas.org')).address,'127.0.0.1','The canonical hostname does not resolve to this runner');
  const monographRoot=path.join(ROOT,'content/adelic-riemann-roch/monographs');
  const pointer=JSON.parse(await readFile(path.join(monographRoot,'current.json'),'utf8'));
  const directory=path.join(monographRoot,pointer.edition),manifestBytes=await readFile(path.join(directory,'manifest.json'));
  assert.equal(sha(manifestBytes),pointer.manifestSHA256,'Source monograph pointer is stale');
  book=JSON.parse(manifestBytes);assert.equal(book.canonicalAdmission,false);assert.deepEqual(book.originalTarget,{id:'AVB-000218',status:'OPEN'});
  chapters=JSON.parse(await readFile(path.join(directory,'chapters.json'),'utf8'));assert.equal(chapters.length,28);
  labels=JSON.parse(await readFile(path.join(directory,'labels.json'),'utf8'));
  bookPages=book.routes.map(row=>chapters.find(chapter=>chapter.route===row.route)||{route:row.route,slug:row.route===book.fixedPath+'/'?'contents':'scope',labels:Object.entries(labels).filter(([,label])=>label.href.split('#')[0]===row.route).map(([label])=>label),source:null});
  assert.equal(bookPages.length,30,'Every frozen book reading route must be exercised');
  collaboration=JSON.parse(await readFile(path.join(DIST,fileFor(P+'/collaboration/tasks.json')),'utf8'));
  assert.equal(collaboration.tasks.length,35,'Expected 32 preserved entries and three edition-bound contributions');
  const readerBinding=collaboration.sourceBindings.readerEdition;
  assert.ok(readerBinding,'The collaboration serializer lost the R9 reading context');
  assert.equal(readerBinding.edition,book.edition);assert.equal(readerBinding.status,'source-reviewed-reader-edition');assert.equal(readerBinding.manifestSHA256,pointer.manifestSHA256);assert.equal(readerBinding.canonicalAdmission,false);
  assert.equal(readerBinding.manifestURL,ORIGIN+book.fixedPath+'/manifest.json');assert.equal(readerBinding.readingURL,ORIGIN+book.fixedPath+'/');assert.equal(readerBinding.scopeURL,ORIGIN+book.fixedPath+'/scope/');
  assert.equal(readerBinding.PDFURL,ORIGIN+book.fixedPath+'/AVB_Restricted_Theory.pdf');assert.equal(readerBinding.sourceURL,ORIGIN+book.fixedPath+'/AVB_Restricted_Theory_Source.zip');
  report.monographEdition=book.edition;report.monographManifestSHA256=pointer.manifestSHA256;
  // Candidate identity, delayed inventory, inline keyboard scrolling, statement numbering, and final audit.
  const singleChecks=5;
  report.expectedCheckCount=singleChecks+WIDTHS.length*ROUTES.length+WIDTHS.length+2+2+BOOK_WIDTHS.length*bookPages.length+FORMULA_WIDTHS.length*2;
  const module=await import(pathToFileURL(path.resolve(env.AVB_PLAYWRIGHT_MODULE)).href);
  const chromium=module.chromium||module.default?.chromium;assert.ok(chromium);
  browser=await chromium.launch({headless:true,args:['--no-proxy-server']});report.browserVersion=browser.version();

  await check('Local candidate identity and exact served bytes',()=>withPage(async(_page,context)=>{
    const health=await context.request.get(ORIGIN+'/__avb_r9_qa_origin');assert.equal(health.status(),200);
    assert.deepEqual(await health.json(),{source:env.AVB_SOURCE_REF,candidateOnly:true});
    const paths=[...ROUTES.map(route=>P+route),P+'/results/',P+'/collaboration/tasks.json',book.fixedPath+'/manifest.json',book.fixedPath+'/reading.css',book.fixedPath+'/reader.mjs',book.fixedPath+'/AVB_Restricted_Theory.pdf',book.fixedPath+'/AVB_Restricted_Theory_Source.zip',...['avb-r9.css','avb-theory-atlas.css','avb-theory-atlas.js','avb-results-overview.css','avb-results-gallery.css','avb-theory-index.css','avb-r9-navigation.mjs','avb-delivery-utils.mjs','adelic-riemann-roch.js','research-collaboration.js','research-continuation.js'].map(name=>'/assets/'+name)];
    const identities=[];
    for(const route of paths){
      const response=await context.request.get(ORIGIN+route,{timeout:60000});assert.equal(response.status(),200,route);
      assert.equal(response.headers()['x-avb-qa-source'],env.AVB_SOURCE_REF,'A source resource came from the public site');
      const actual=await response.body(),expected=await readFile(path.join(DIST,fileFor(route)));
      assert.equal(sha(actual),sha(expected),'Server changed candidate bytes: '+route);
      if([P+'/',P+'/theory/'].includes(route)){
        assert.match(actual.toString('utf8'),/<math(?:\s|>)/,'The primary mathematics must be present in the delivered HTML: '+route);
      }
      identities.push({route,sha256:sha(actual),bytes:actual.length});
    }
    return identities;
  }),{critical:true});

  for(const width of WIDTHS)for(const route of ROUTES){
    const name=(route==='/'?'overview':route.replaceAll('/',''))+'-'+width;
    await check(name+' navigation, first screen and readable layout',()=>withPage(async page=>{
      await go(page,P+route);await shot(page,name+'-top');
      if(width===390||route==='/'&&width===1440)await shot(page,name+'-full',{fullPage:true});
      const navigation=await verifyNavigation(page,route),layout=await geometry(page);
      assert.equal(await page.locator('.avb-r9-article > header h1').count(),1);
      for(const selector of ['#legacy-overview','#legacy-results'])if(await page.locator(selector).count())assert.equal(await page.locator(selector).evaluate(node=>node.open),false,'Historical material is expanded in the default overview');
      if(route==='/'){
        assert.ok(await page.getByRole('heading',{name:'Analytic Arakelov Geometry and Adelic Riemann–Roch',exact:true}).isVisible());
        assert.ok(await page.locator('#shared-results').isVisible());
        const concepts=page.locator('#project-concepts');
        assert.ok(await concepts.isVisible()&&await concepts.locator('dt a[href]').count()>=6);
        assert.ok(await page.locator('#literature a[href^="https://"]').count()>=4);
        assert.equal(await page.locator('.avb-layer-map').count(),0);
        const jump=page.locator('.avb-synopsis-nav a[href="#project-concepts"]');
        await jump.focus();await page.keyboard.press('Enter');
        assert.ok(page.url().endsWith('#project-concepts'));
      }
      if(route==='/theory/'){
        const layers=page.locator('.avb-layer-map a');
        assert.equal(await layers.count(),6);
        const first=layers.first();
        await first.focus();await page.keyboard.press('Enter');
        assert.ok(page.url().endsWith('#layer-analytic-calculus'));
        const glossary=page.locator('#glossary');
        await glossary.locator('summary').focus();await page.keyboard.press('Enter');
        const entry=glossary.locator('a[href="#def-green-object"]');
        await entry.focus();await page.keyboard.press('Enter');
        assert.ok(await page.locator('#def-green-object dt').isVisible());
        assert.ok(await page.locator('#def-green-object math').count()>0);
        assert.equal(await page.locator('#source-results-index a[href*="#statement-"]').count(),314);
        for(const source of ['NA','R9','guide']){
          const volume=page.locator('#book-'+source);
          assert.ok(await volume.isVisible());
          assert.ok(await volume.locator('.avb-atlas-topics a').count()>1,'Missing topic routes for '+source);
        }
      }
      const feedback=page.locator('.avb-r9-reading-footer a').filter({hasText:'Discuss or report'});
      const query=new URL(await feedback.getAttribute('href'),page.url()).searchParams;
      assert.equal(query.get('project'),'adelic-riemann-roch');assert.equal(query.get('version'),'2026-12-04');assert.equal(query.get('page'),ORIGIN+P+route);
      return {navigation,layout};
    },width));
  }

  for(const width of FORMULA_WIDTHS)for(const javaScriptEnabled of [false,true]){
    await check('Mathematical alphabets and current monograph chapters, '+width+'px, JavaScript '+(javaScriptEnabled?'on':'off'),()=>withPage(async page=>{
      const overview=await page.goto(ORIGIN+P+'/');
      assert.equal(overview.status(),200);
      await page.evaluate(()=>document.fonts.ready);
      const calligraphic=await page.locator('main math').evaluateAll(nodes=>{
        const formula=nodes.find(node=>node.querySelector('annotation')?.textContent==='\\mathcal E(X)');
        if(!formula)return false;
        const glyph=formula.closest('.katex')?.querySelector('.katex-html .mathcal');
        const readable=element=>!!element && element.getBoundingClientRect().width>0 && getComputedStyle(element).visibility==='visible';
        if(glyph?.textContent==='E' && readable(glyph))return true;
        return [...formula.querySelectorAll('mi')].some(letter=>readable(letter) &&
          (letter.textContent==='ℰ' || (letter.textContent==='E' &&
          getComputedStyle(letter).fontFamily.includes('KaTeX_Caligraphic') &&
          document.fonts.check('16px KaTeX_Caligraphic','E'))));
      });
      assert.ok(calligraphic,'The geometric current space must show a calligraphic E');

      for(const [route,expectedFormulas] of [
        ['/monograph/read/chapters/00_introduction/',119],
        ['/local-theory/read/chapters/calibrated_classes_and_flat_secondary_terms/',121],
      ]){
        const response=await page.goto(ORIGIN+P+route);
        assert.equal(response.status(),200,route);
        const result=await page.locator('main').evaluate(main=>({
          formulas:main.querySelectorAll('math').length,
          errors:main.querySelectorAll('merror,.math-error,.katex-error,.avb-retained-tex').length,
          raw:[...main.querySelectorAll('.avb-math')].filter(node=>!node.querySelector('math')).length,
          overflow:document.documentElement.scrollWidth-innerWidth,
        }));
        assert.equal(result.formulas,expectedFormulas,route);
        assert.equal(result.errors,0,route);
        assert.equal(result.raw,0,route);
        assert.ok(result.overflow<=2,'Page-wide horizontal overflow: '+route+' '+result.overflow);
      }
    },width,javaScriptEnabled));
  }

  await check('Long inline homotopy formula scrolls with the keyboard at 320px',()=>withPage(async page=>{
    const response=await page.goto(ORIGIN+P+'/local-theory/read/chapters/common_geometric_recipient/');
    assert.equal(response.status(),200);
    await page.evaluate(()=>document.fonts.ready);
    const formula=page.locator('.avb-inline-equation').filter({hasText:'α−N'});
    assert.equal(await formula.count(),1);
    await formula.focus();
    await page.keyboard.press('ArrowRight');
    // With page scripts disabled Chromium may suspend page-side animation-frame
    // polling. Observe the native key event from the automation process.
    let position;
    for (let attempt=0;attempt<40;attempt++){
      position=await formula.evaluate(node=>({focused:document.activeElement===node,offset:node.scrollLeft,
        client:node.clientWidth,content:node.scrollWidth}));
      if(position.focused && position.offset>0)break;
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    assert.ok(position.focused && position.offset>0,'The focused equation did not scroll: '+JSON.stringify(position));
    const layout=await formula.evaluate(node=>{
      node.scrollLeft=node.scrollWidth;
      return {end:node.scrollLeft,range:node.scrollWidth-node.clientWidth,pageWidth:document.documentElement.scrollWidth};
    });
    assert.ok(layout.range>0 && Math.abs(layout.end-layout.range)<=1);
    assert.ok(layout.pageWidth<=322);
    return layout;
  },320,false));

  await check('Equation numbers and original annotations in an expanded R9 statement',()=>withPage(async page=>{
    await go(page,P+'/theory/arithmetic-point-lattices/',{kind:'topic'});
    const box=page.locator(idSelector('statement-point:quotient'));
    await box.locator('summary').click();
    const host=box.locator('[data-avb-statement]');
    await host.locator('math').first().waitFor({state:'attached'});
    const chapter=await readFile(path.join(DIST,fileFor(book.fixedPath+'/chapters/16_weight_one_examples/')),'utf8');
    const reference=await page.evaluate(markup=>{
      const chapter=new DOMParser().parseFromString(markup,'text/html');
      const statement=chapter.getElementById('point:quotient').closest('.proposition,.theorem');
      return [...statement.querySelectorAll('[data-numbered-tex]')].map(node=>node.dataset.numberedTex);
    },chapter);
    assert.deepEqual(reference.map(tex=>tex.match(/\\tag\{([^}]+)\}/)?.[1]),['18.4','18.5','18.6']);
    const rendered=await host.locator('math').evaluateAll(nodes=>nodes.map(formula=>{
      const annotation=formula.querySelector('annotation')?.textContent||'';
      const visual=formula.closest('.katex')?.querySelector('.katex-html .tag');
      const tagNodes=visual?[visual]:[...formula.querySelectorAll('mtd,mtext')];
      const tags=tagNodes.filter(node=>node.getBoundingClientRect().width>0)
        .map(node=>node.textContent.replace(/[\s\u200b]+/g,''));
      return {annotation,tags};
    }));
    for(const tex of reference){
      const number=tex.match(/\\tag\{([^}]+)\}/)[1];
      const row=rendered.find(({annotation})=>annotation===tex);
      assert.ok(row?.tags.includes('('+number+')'),'Source and displayed number for R9 equation '+number);
    }
  }));

  for(const width of WIDTHS)await check('Independent theory diagrams and source reading-'+width,()=>withPage(async page=>{
    for(const slug of ['proper-projection-and-return','finite-grid-completion','point-and-regulator']){
      await go(page,P+'/theory/'+slug+'/',{kind:'topic'});
      await verifyNavigation(page,'/theory/');await geometry(page);
      const graph=page.locator('#proof-diagram .avb-proof-svg:visible');
      assert.equal(await graph.count(),1);
      assert.ok(await graph.locator('a[href]').count()>=3);
      assert.ok(await graph.locator('.edges path title').count()>=2);
      assert.ok(await page.locator('.avb-atlas-equation math').first().isVisible());
      const inference=page.locator('#proof-diagram details');
      await inference.locator('summary').focus();await page.keyboard.press('Enter');
      assert.ok(await inference.locator('ol li').first().isVisible());
      if(slug!=='point-and-regulator'){
        const source=page.locator('.avb-source-result').first();
        await source.locator('summary').focus();await page.keyboard.press('Enter');
        await source.locator('[data-avb-statement][data-loaded="true"]').waitFor();
        assert.equal(await source.locator('.katex-error,.math-error').count(),0);
      }
      await graph.scrollIntoViewIfNeeded();await shot(page,slug+'-diagram-'+width);
    }
  },width));

  await check('Selecting a source after a delayed collaboration inventory',()=>withPage(async page=>{
    const task=collaboration.tasks[0];
    const inventoryPath=P+'/collaboration/tasks.json';
    let releaseInventory;
    const wait=new Promise(resolve=>{releaseInventory=resolve;});
    await page.route(url=>url.pathname===inventoryPath,async route=>{await wait;await route.fallback();});
    const pending=page.waitForRequest(request=>new URL(request.url()).pathname===inventoryPath);
    const action=page.locator('[data-continuation-source="'+task.id+'"]');
    try{
      await page.goto(ORIGIN+P+'/collaboration/',{waitUntil:'domcontentloaded'});
      await pending;
      assert.equal(await action.isVisible(),false);
      const card=page.locator('[data-research-task="'+task.id+'"]');
      assert.ok(await card.getByRole('link',{name:'Read in context'}).isVisible());
      assert.equal(await card.locator('a[download]').count(),1);
      assert.equal(await card.locator('a').filter({hasText:'Discuss this source'}).count(),1);
    }finally{releaseInventory();}
    await action.waitFor({state:'visible'});
    await action.click();
    assert.equal(await page.locator('[data-continuation-focus]').inputValue(),task.id);
    assert.equal(new URL(page.url()).searchParams.get('problem'),task.id);
  }));
  for(const width of [1440,390])await check('Previous result fragments and diagrams-'+width,()=>withPage(async page=>{
    await page.goto(ORIGIN+P+'/results/?qa=root',{waitUntil:'domcontentloaded'});
    await page.waitForURL(ORIGIN+P+'/theory/?qa=root');
    await page.goto(ORIGIN+P+'/results/?qa=proper#local-results',{waitUntil:'domcontentloaded'});
    await page.waitForURL(ORIGIN+P+'/theory/proper-projection-and-return/?qa=proper');
    await go(page,P+'/results/#theorem-routes');
    const target=page.locator('#theorem-routes');assert.equal(await target.count(),1);assert.equal(await target.isVisible(),true);
    await page.waitForFunction(()=>document.getElementById('legacy-results')?.open===true);
    const ancestors=await target.evaluate(node=>{const rows=[];for(let n=node;n;n=n.parentElement)if(n.tagName==='DETAILS')rows.push({id:n.id,open:n.open});return rows;});
    assert.ok(ancestors.every(row=>row.open),'A legacy fragment is hidden inside a closed disclosure');
    const bounds=await target.boundingBox();assert.ok(bounds.y>=-30&&bounds.y<page.viewportSize().height,'Legacy fragment did not scroll into view');
    const graph=page.locator('#overview-principal');assert.equal(await graph.count(),1);
    if(!await graph.evaluate(node=>node.open))await graph.locator(':scope > summary').click();
    await settle(page);const canvas=graph.locator('.avb-logic-canvas').first();assert.equal(await canvas.isVisible(),true);
    assert.ok(await canvas.locator('svg a').count()>0,'Retained graph has no mathematical links');
    await canvas.scrollIntoViewIfNeeded();await shot(page,'legacy-theorem-routes-'+width);await geometry(page);
    await page.goto(ORIGIN+P+'/map/?qa=legacy#theorem-routes',{waitUntil:'domcontentloaded'});
    await page.waitForURL(ORIGIN+P+'/results/?qa=legacy#theorem-routes');await settle(page);
    assert.equal(await page.locator('#legacy-results').evaluate(node=>node.open),true,'Map alias did not reveal the retained result context');
    return {ancestors,graphLinks:await page.locator('#overview-principal svg a').count(),alias:page.url()};
  },width));

  for(const width of [1440,390])await check('All 35 collaboration entries prepare local briefs and run settings-'+width,async()=>{
    const checked=[];
    for(const [index,task] of collaboration.tasks.entries()){
      // Exercise each source entry as an independent user visit. Each visit
      // performs two native clicks/downloads, rather than an artificial burst
      // of 64 downloads that trips Chromium's per-frame download limiter.
      await withPage(async page=>{
        await go(page,P+'/collaboration/',{kind:'collaboration'});await verifyNavigation(page,'/collaboration/');
        await page.waitForFunction(()=>document.getElementById('research-collaboration-data')?.textContent.length>0);
        const actual=await page.locator('#research-collaboration-data').evaluate(node=>JSON.parse(node.textContent));
        assert.deepEqual(actual.tasks,collaboration.tasks);assert.equal(await page.locator('[data-research-task]').count(),35);
        const tools=page.locator('details.continuation-brief-tools');await tools.locator(':scope > summary').click();
        await page.waitForFunction(()=>!document.querySelector('[data-continuation-download]').disabled,null,{timeout:45000});
        await page.locator('[data-continuation-calls]').fill('1');await page.locator('[data-continuation-minutes]').fill('1');await page.locator('[data-continuation-tokens]').selectOption('4000');
        await page.locator('[data-research-task-select]').selectOption(task.id);
        await page.locator('[data-research-kind]').selectOption('source-audit');
        const focus='Browser QA only: inspect the stated hypotheses without submitting research.';
        await page.locator('[data-research-focus]').fill(focus);
        const prompt=await page.locator('[data-research-prompt]').inputValue();
        for(const text of ['Entry: '+task.id,'Source edition: '+(task.sourceEdition||collaboration.edition),task.sourceUrl,focus])assert.ok(prompt.includes(text),'Prompt lost source context: '+task.id);
        const slug=task.id.replace(/[^A-Za-z0-9._-]/g,'-');
        const brief=await downloadJSON(page,page.locator('[data-research-download]'),width+'/'+slug+'-brief.json');
        assert.equal(brief.schema,'openmath-project-task-brief/v1');assert.equal(brief.preparationOnly,true);assert.deepEqual(brief.task,task);assert.equal(brief.edition,collaboration.edition);assert.equal(brief.contribution.boundedFocus,focus);assert.deepEqual(brief.sourceBindings,collaboration.sourceBindings,'The downloaded brief lost source or R9 reading bindings');
        await page.locator('[data-continuation-focus]').selectOption(task.id);
        const settings=await downloadJSON(page,page.locator('[data-continuation-download]'),width+'/'+slug+'-run-config.json');
        assert.equal(settings.schema_version,'openmath-research-run-config/v1');assert.equal(settings.project_id,'adelic-riemann-roch');assert.equal(settings.focus_source_id,task.id);assert.equal(settings.adapter_file,null);assert.equal(settings.checkpoint_file,null);
        assert.deepEqual(settings.budget,{max_calls:1,max_seconds:60,token_budget:4000,budget_mode:'advisory'});
        assert.equal(settings.programme_url,ORIGIN+P+'/collaboration/programme.json');
        if(index===0){
          await page.locator('[data-continuation-form]').scrollIntoViewIfNeeded();await shot(page,'collaboration-local-settings-'+width);
          await page.locator('[data-research-workbench]').scrollIntoViewIfNeeded();await shot(page,'collaboration-source-brief-'+width);
        }
        assert.match(await page.locator('[data-continuation-status]').textContent(),/nothing has been uploaded/);
        assert.equal(report.mutationRequests.length,0,'Preparing settings sent a mutation request');
      },width);
      checked.push(task.id);
    }
    assert.deepEqual(checked,collaboration.tasks.map(task=>task.id));
    return {taskCount:checked.length,entries:checked,sourceEdition:collaboration.edition,downloadsOnly:true};
  });

  for(const width of BOOK_WIDTHS)for(const chapter of bookPages)await check('Complete monograph mathematics '+chapter.slug+'-'+width,()=>withPage(async page=>{
    await go(page,chapter.route,{kind:'book'});
    const original=await readFile(path.join(DIST,fileFor(chapter.route)),'utf8');
    const count=[...original.matchAll(/class="avb-math(?: display)?"/g)].length;
    assert.equal(await page.locator('.avb-math').count(),count);assert.equal(await page.locator('.avb-math > .katex,.avb-math > .katex-display').count(),count,'A book expression was not actually rendered');
    assert.equal(await page.locator('.avb-retained-tex,.math-error,.katex-error,.source-reference').count(),0,'The book contains a failed rendering or unresolved reference');
    const layout=await geometry(page,{bookPage:true});
    const numberedDisplays=await numberedDisplayCheck(page,chapter);
    for(const label of chapter.labels)assert.equal(await page.locator(idSelector(label)).count(),1,'Missing semantic source anchor: '+label);
    const references=await page.locator('a.math-reference').evaluateAll(nodes=>nodes.map(node=>({href:node.href,text:node.textContent.trim()})));
    for(const reference of references){
      const key=decodeURIComponent(new URL(reference.href).hash.slice(1));assert.ok(labels[key],'A reference targets an unrecorded label');
      assert.equal(new URL(reference.href).pathname+new URL(reference.href).hash,labels[key].href);
      if(reference.text.startsWith('('))assert.equal(reference.text,'('+labels[key].number+')','Equation-reference parentheses or number were lost');
    }
    report.referenceAudit.push({chapter:chapter.slug,width,references:references.length,parenthesized:references.filter(row=>row.text.startsWith('(')).length});
    const source=chapter.source?await readFile(path.join(directory,'source',chapter.source),'utf8'):'';
    const brackets=await bracketCheck(page,chapter,source);
    if(['00_introduction','06_calibration','09_determinants','15_polynomial_completion','22_weight_one_model_realization'].includes(chapter.slug)){
      await page.keyboard.press('Control+Home');await shot(page,'book-'+chapter.slug+'-'+width);
    }
    if(width===390&&['scope','references'].includes(chapter.slug)){
      await page.keyboard.press('Control+Home');const height=await page.evaluate(()=>document.documentElement.scrollHeight);
      await shot(page,'book-'+chapter.slug+'-390-review',{fullPage:height<=12000});
    }
    return {mathematicalExpressions:count,semanticLabels:chapter.labels.length,references:references.length,leadingBracketDisplays:brackets,numberedDisplays,layout};
  },width));

  await check('No candidate substitution, rendering failure or public write',async()=>{
    await Promise.all(responseAudits);
    assert.deepEqual(report.pageErrors,[]);assert.deepEqual(report.candidateIdentityFailures,[]);assert.deepEqual(report.httpFailures.filter(row=>new URL(row.url).pathname!=='/favicon.ico'),[]);assert.deepEqual(report.mutationRequests,[]);assert.deepEqual(report.captureFailures,[]);
    // A separately hosted read-only research-state service is not a visual
    // candidate asset. Its availability is recorded without submitting to it.
    const candidateFailures=report.requestFailures.filter(row=>row.url.startsWith(ORIGIN+'/')&&!/net::ERR_ABORTED/.test(row.error||''));
    assert.deepEqual(candidateFailures,[],'Candidate requests failed');
    const renderingConsole=report.consoleErrors.filter(row=>{
      if(row.sourceURL&&new URL(row.sourceURL,ORIGIN).pathname==='/favicon.ico')return false;
      const external=row.sourceURL&&/^https?:/.test(row.sourceURL)&&!row.sourceURL.startsWith(ORIGIN+'/');
      return !(external&&/Failed to load resource|Failed to fetch/.test(row.message));
    });
    assert.deepEqual(renderingConsole,[],'Unexpected browser console error');
    assert.ok(report.referenceAudit.some(row=>row.parenthesized>0),'No parenthesized equation reference was exercised');
    assert.ok(report.equationTagAudit.some(row=>row.count>0),'No equation number was checked against its formula');
    assert.equal(report.equationScrollAudit.length,1,'The reference equation was not checked at both scroll positions');
    return {candidateErrors:0,publicWriteRequests:0,externalReadCount:report.externalReads.length,bookPages:bookPages.length,chapterSourceUnits:chapters.length,widths:WIDTHS};
  });
}catch(error){report.fatal=String(error);report.fatalStack=error.stack;process.exitCode=1;}
finally{
  if(browser)await browser.close();
  report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(row=>row.passed).length;report.failed=report.checks.filter(row=>!row.passed).length;
  if(!report.fatal&&report.checks.length!==report.expectedCheckCount)report.fatal='Incomplete QA: '+report.checks.length+' of '+report.expectedCheckCount+' required checks ran';
  report.overall=!report.fatal&&report.failed===0?'PASS':'FAIL';if(report.overall==='FAIL')process.exitCode=1;
  await save();console.log(JSON.stringify({overall:report.overall,passed:report.passed,failed:report.failed,report:path.join(OUTPUT,'report.json')}));
}
