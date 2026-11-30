/** Actual Chromium QA for the formula-led AVB reading presentation.
 * Reads the exact candidate checkout for expectations, then exercises the
 * served site. No request interception, substituted responses, injected
 * styles, content mutation, publication or repository writes are used.
 */
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';

const env=process.env;
const OUTPUT=path.resolve(env.AVB_QA_OUTPUT||path.join(import.meta.dirname,'evidence'));
const ROOT=path.resolve(env.AVB_SOURCE_ROOT||'.');
const MODE=env.AVB_QA_MODE||'candidate';
const ORIGIN=(env.AVB_QA_ORIGIN||'http://127.0.0.1:8765').replace(/\/$/,'');
const P='/projects/adelic-riemann-roch';
const WIDTHS=[1440,390,320];
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const report={schema:'avb-formula-browser-qa/v1',startedAt:new Date().toISOString(),mode:MODE,origin:ORIGIN,
  sourceCommit:env.AVB_SOURCE_REF||null,sourceRoot:ROOT,expectedPresentationSHA256:env.AVB_EXPECTED_PRESENTATION_SHA256||null,
  scope:'Actual browser rendering, native keyboard/pointer interactions and HTTP bytes. The source checkout provides expectations only. No interception or DOM/style substitution.',
  checks:[],screenshots:[],previewLogs:[],formulaScrollAudit:[],pageErrors:[],consoleErrors:[],httpFailures:[],requestFailures:[],captureFailures:[]};
let browser,approved,revision,normalize,active='initialization';
const previewed=new Set();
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
  page.on('console',message=>{if(message.type()==='error')report.consoleErrors.push({check:active,url:page.url(),message:message.text()});});
  page.on('response',response=>{if(response.status()>=400)report.httpFailures.push({check:active,url:response.url(),status:response.status()});});
  page.on('requestfailed',request=>report.requestFailures.push({check:active,url:request.url(),resource:request.resourceType(),error:request.failure()?.errorText}));
}
async function shot(page,name,{fullPage=false}={}){
  const filename=name.replace(/[^a-zA-Z0-9._-]/g,'-')+'.png';
  const dest=path.join(OUTPUT,filename);
  await page.screenshot({path:dest,fullPage,animations:'disabled'});
  const bytes=await readFile(dest);
  report.screenshots.push({file:filename,url:page.url(),viewport:page.viewportSize(),fullPage,bytes:bytes.length,sha256:sha(bytes)});
}
async function logOverviewPreview(page,name){
  if(previewed.has(name)||!['overview-1440','overview-390'].includes(name))return;
  previewed.add(name);
  const maximum=150*1024;let bytes,quality;
  for(quality of [60,45,30,20]){
    bytes=await page.screenshot({type:'jpeg',quality,fullPage:false,animations:'disabled'});
    if(bytes.length<=maximum)break;
  }
  assert.ok(bytes.length<=maximum,'Viewport JPEG exceeds the hard 150 KiB preview limit');
  const filename=name+'-preview.jpg';await writeFile(path.join(OUTPUT,filename),bytes);
  report.previewLogs.push({file:filename,bytes:bytes.length,quality,sha256:sha(bytes),url:page.url(),viewport:page.viewportSize()});
  console.log('AVB_SCREENSHOT_BEGIN:'+filename);
  const encoded=bytes.toString('base64');
  for(let at=0;at<encoded.length;at+=6000)console.log(encoded.slice(at,at+6000));
  console.log('AVB_SCREENSHOT_END:'+filename);
}
async function withPage(fn,width=390,previewName){
  const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},deviceScaleFactor:1});
  const page=await context.newPage();page.setDefaultTimeout(15000);observe(page);
  try{return await fn(page,context);}
  catch(error){try{await shot(page,'failure-'+String(report.checks.length+1).padStart(2,'0'));if(previewName)await logOverviewPreview(page,previewName);}catch(capture){report.captureFailures.push({check:active,error:String(capture)});}throw error;}
  finally{await context.close();}
}
async function mathReady(page){
  await page.waitForFunction(()=>[...document.querySelectorAll('.avb-math')].every(node=>node.querySelector('.katex')||node.classList.contains('avb-retained-tex')),null,{timeout:45000});
  await page.evaluate(async()=>{
    document.body.getBoundingClientRect();
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  assert.equal(await page.locator('.katex-error').count(),0,'KaTeX error element');
  assert.equal(await page.locator('.avb-formula-preview .avb-retained-tex').count(),0,'A new formula was retained as unrendered TeX');
}
async function settle(page){await mathReady(page);await page.waitForLoadState('networkidle',{timeout:45000});}
async function ready(page){
  await page.waitForFunction(()=>document.querySelector('main[data-avb-presentation]')||[...document.querySelectorAll('h1')].some(node=>node.textContent==='The reading page could not be opened'),null,{timeout:45000});
  assert.equal(await page.getByRole('heading',{name:'The reading page could not be opened',exact:true}).count(),0,'Verified reader failed');
  assert.equal(await page.locator('main[data-avb-presentation]').getAttribute('data-avb-presentation'),revision,'Wrong presentation revision');
  assert.equal(await page.locator('body.avb-formula-reading').count(),1,'Formula reading opt-in absent');
  await settle(page);
}
async function go(page,route){
  const response=await page.goto(ORIGIN+P+route,{waitUntil:'domcontentloaded',timeout:45000});
  if(response)assert.equal(response.status(),200,'Page HTTP status: '+route);
  else assert.equal((await page.reload({waitUntil:'domcontentloaded',timeout:45000}))?.status(),200);
  await ready(page);
}
const idSelector=id=>'[id='+JSON.stringify(id)+']';
async function geometry(page){
  const result=await page.evaluate(()=>{
    const visible=node=>node.getClientRects().length>0&&getComputedStyle(node).visibility!=='hidden';
    const math=[...document.querySelectorAll('.avb-formula-preview > .avb-math')].filter(visible).map(node=>{
      const box=node.getBoundingClientRect(),style=getComputedStyle(node),katex=node.querySelector('.katex');
      return {id:node.closest('details')?.id,width:box.width,left:box.left,right:box.right,clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,
        overflowX:style.overflowX,mathFont:katex?parseFloat(getComputedStyle(katex).fontSize):null,tabindex:node.getAttribute('tabindex')};
    });
    const openBodies=[...document.querySelectorAll('.avb-formula-disclosure[open] > .avb-formula-details')].filter(visible).map(node=>({id:node.parentElement.id,font:parseFloat(getComputedStyle(node).fontSize),width:node.getBoundingClientRect().width}));
    const titles=[...document.querySelectorAll('.avb-formula-disclosure > summary')].filter(visible).map(node=>({id:node.parentElement.id,height:node.getBoundingClientRect().height}));
    const ids=[...document.querySelectorAll('[id]')].map(node=>node.id),seen=new Set(),duplicates=ids.filter(id=>seen.has(id)||!seen.add(id));
    return {viewport:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
      articleFont:parseFloat(getComputedStyle(document.querySelector('.avb-article')).fontSize),math,openBodies,titles,duplicates,
      retainedSourceTeX:document.querySelectorAll('.avb-retained-tex').length};
  });
  assert.ok(result.documentWidth<=result.viewport+2,'Page-wide horizontal overflow: '+JSON.stringify(result));
  assert.ok(result.articleFont>=18,'Main reading font is smaller than 18px');
  assert.deepEqual(result.duplicates,[],'Duplicate fragment IDs');
  for(const row of result.math){
    assert.ok(row.mathFont>=20,'Formula font below 20px: '+JSON.stringify(row));
    assert.ok(row.left>=-2&&row.right<=result.viewport+2,'Formula container escapes the page: '+JSON.stringify(row));
    if(row.scrollWidth>row.clientWidth+2)assert.match(row.overflowX,/auto|scroll/,'Wide formula lacks local horizontal scrolling');
  }
  for(const row of result.openBodies)assert.ok(row.font>=18,'Expanded reading font below 18px: '+row.id);
  for(const row of result.titles)assert.ok(row.height>=44,'Disclosure target below 44px: '+row.id);
  return result;
}
function expectedRows(route){
  const f=approved.formulaReader;
  if(route==='/')return [
    {id:'conjecture-formula',tex:f.conjecture.formulaLatex},
    ...[...f.definitions,...f.constructions].map(row=>({id:'concept-'+row.conceptId,tex:row.formulaLatex})),
    ...approved.mainResults.map(row=>{const slug=row.resultHref.split('/').filter(Boolean).at(-1);return {id:'overview-theorem-'+row.key.toLowerCase(),tex:f.results.find(entry=>entry.slug===slug).formulaLatex};})
  ];
  if(route==='/results/')return f.results.map(row=>({id:'result-'+row.slug,tex:row.formulaLatex}));
  if(route==='/comparison/')return f.comparisons.map(row=>({id:row.id,tex:row.formulaLatex}));
  return f.plan.map(row=>({id:row.id,tex:row.formulaLatex}));
}
async function checkDefaultFormulas(page,route){
  const rows=expectedRows(route),actual=page.locator('.avb-formula-disclosure');
  assert.equal(await actual.count(),rows.length,'Wrong formula disclosure count');
  for(const row of rows){
    const details=page.locator(idSelector(row.id)),summary=details.locator(':scope > summary');
    assert.equal(await details.evaluate(node=>node.tagName),'DETAILS');
    assert.equal(await details.evaluate(node=>node.open),false,'Formula body open by default: '+row.id);
    // The summary may also contain inline formulas in its scope qualification.
    // Bind the source comparison to its single direct display-formula preview.
    const preview=summary.locator(':scope > .avb-formula-preview');
    assert.equal(await preview.count(),1,'Missing or ambiguous formula preview: '+row.id);
    const formula=preview.locator(':scope > .avb-math.display');
    assert.equal(await formula.count(),1,'Missing or ambiguous display formula: '+row.id);
    assert.equal(await formula.locator(':scope > .katex-display > .katex').count(),1,'Missing rendered display formula: '+row.id);
    assert.equal(await formula.isVisible(),true,'Summary formula is hidden: '+row.id);
    const annotation=formula.locator('annotation[encoding="application/x-tex"]');
    assert.equal(await annotation.count(),1,'Missing or ambiguous display-formula annotation: '+row.id);
    const tex=await annotation.textContent();
    assert.equal(tex.trim(),normalize(row.tex).trim(),'Displayed formula differs from the exact source presentation: '+row.id);
    assert.equal(await details.locator(':scope > .avb-formula-details').isVisible(),false,'Detail body is not collapsed: '+row.id);
  }
  return rows.map(row=>row.id);
}
async function checkConjecturePosition(page){
  const position=await page.evaluate(()=>{
    const article=document.querySelector('.avb-article'),section=article.querySelector(':scope > section'),target=document.getElementById('general-conjecture');
    const formula=target.querySelector(':scope > #conjecture-formula > summary > .avb-formula-preview'),box=formula.getBoundingClientRect(),definitions=document.getElementById('core-concepts');
    return {firstSection:section?.id,formulaTop:box.top,formulaBottom:box.bottom,viewportHeight:innerHeight,viewportWidth:innerWidth,
      beforeDefinitions:!!(target.compareDocumentPosition(definitions)&Node.DOCUMENT_POSITION_FOLLOWING),
      formulaInSummary:formula.parentElement.tagName==='SUMMARY',status:target.querySelector('.avb-formula-status')?.textContent.trim(),
      pageScrollY:scrollY,titleTop:article.querySelector('h1').getBoundingClientRect().top};
  });
  assert.equal(position.firstSection,'general-conjecture','The conjecture is not the first overview section');
  assert.equal(position.beforeDefinitions,true);assert.equal(position.formulaInSummary,true);assert.equal(position.status,'OPEN');
  assert.equal(position.pageScrollY,0,'Default screenshot was not taken at the top of the page');
  if(position.viewportWidth>=390)assert.ok(position.formulaTop<position.viewportHeight&&position.formulaBottom>0,'The main formula does not enter the initial viewport');
  return position;
}
// Layout dimensions can remain positive inside a closed native disclosure.
// Its first direct summary is visible; the remainder is unavailable for focus.
function formulaVisibilityState(node,index){
  const ancestors=[];
  for(let parent=node.parentElement;parent;parent=parent.parentElement){
    if(parent.tagName!=='DETAILS')continue;
    const summary=[...parent.children].find(child=>child.tagName==='SUMMARY');
    ancestors.push({id:parent.id||null,open:parent.open,inSummary:!!summary?.contains(node)});
  }
  const box=node.getBoundingClientRect(),style=getComputedStyle(node),active=document.activeElement;
  return {index,clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,scrollLeft:node.scrollLeft,
    rect:{left:box.left,top:box.top,width:box.width,height:box.height},display:style.display,visibility:style.visibility,
    tex:(node.querySelector('annotation[encoding="application/x-tex"]')?.textContent||node.textContent).trim().slice(0,180),
    ancestors,blockedByClosedDetails:ancestors.some(parent=>!parent.open&&!parent.inSummary),
    focused:active===node,activeElement:active?{tag:active.tagName,id:active.id,class:active.getAttribute('class')}:null,
    tabindex:node.getAttribute('tabindex'),role:node.getAttribute('role')};
}
async function keyboardRows(page,route,label){
  const results=[];let scrollExample,expandedShot=false;
  for(const {id} of expectedRows(route)){
    const details=page.locator(idSelector(id)),summary=details.locator(':scope > summary'),url=page.url();
    await summary.focus();await summary.press('Enter');
    assert.equal(await details.evaluate(node=>node.open),true,'Enter failed to expand '+id);
    await mathReady(page);
    const focus=await summary.evaluate(node=>({active:document.activeElement===node,visible:node.matches(':focus-visible'),outline:getComputedStyle(node).outlineStyle,width:parseFloat(getComputedStyle(node).outlineWidth)}));
    assert.equal(focus.active,true,'Expansion lost keyboard focus');assert.equal(focus.visible,true,'Keyboard focus is not visible');assert.notEqual(focus.outline,'none');assert.ok(focus.width>=2);
    const layout=await geometry(page);
    if(!expandedShot){await summary.scrollIntoViewIfNeeded();await shot(page,label+'-expanded');expandedShot=true;}
    if(!scrollExample){
      const formulas=details.locator('.avb-math.display'),candidates=[];
      for(let index=0;index<await formulas.count();index++){
        const formula=formulas.nth(index),state=await formula.evaluate(formulaVisibilityState,index);
        if(state.clientWidth<=0||state.scrollWidth<=state.clientWidth+2)continue;
        state.nativeVisible=await formula.isVisible();
        state.eligible=state.nativeVisible&&!state.blockedByClosedDetails;
        candidates.push(state);
      }
      if(candidates.length)report.formulaScrollAudit.push({check:active,route,width:page.viewportSize().width,disclosure:id,candidates});
      const selected=candidates.find(candidate=>candidate.eligible);
      if(selected){
        const formula=formulas.nth(selected.index);
        await formula.scrollIntoViewIfNeeded();
        const visibleState=await formula.evaluate(formulaVisibilityState,selected.index),diagnostic=JSON.stringify({disclosure:id,...visibleState});
        assert.equal(await formula.isVisible(),true,'Selected formula is not natively visible: '+diagnostic);
        assert.equal(visibleState.blockedByClosedDetails,false,'Selected formula is inside a closed native disclosure: '+diagnostic);
        assert.notEqual(visibleState.tabindex,null,'Wide formula has no keyboard focus target: '+diagnostic);
        assert.ok(Number(visibleState.tabindex)>=0,'Wide formula is not keyboard focusable: '+diagnostic);
        await formula.focus();
        const focusState=await formula.evaluate(formulaVisibilityState,selected.index);
        assert.equal(focusState.focused,true,'Visible wide formula refused keyboard focus: '+JSON.stringify({disclosure:id,...focusState}));
        const before=await formula.evaluate(node=>node.scrollLeft);await formula.press('ArrowRight');
        try{
          await page.waitForFunction(({id,index,before})=>document.getElementById(id).querySelectorAll('.avb-math.display')[index].scrollLeft>before,{id,index:selected.index,before},{timeout:4000});
        }catch(error){throw new Error('ArrowRight did not scroll the visible formula: '+JSON.stringify({disclosure:id,...await formula.evaluate(formulaVisibilityState,selected.index)}),{cause:error});}
        scrollExample={id,...await formula.evaluate(formulaVisibilityState,selected.index)};
        await shot(page,label+'-formula-scroll');
      }
    }
    await summary.focus();await summary.press('Space');
    assert.equal(await details.evaluate(node=>node.open),false,'Space failed to close '+id);
    assert.equal(page.url(),url,'Disclosure activation navigated away');
    results.push({id,focus,expandedDocumentWidth:layout.documentWidth});
  }
  await settle(page);
  if(page.viewportSize().width<=390)assert.ok(scrollExample,'No long formula was exercised with keyboard horizontal scrolling');
  return {rows:results,scrollExample:scrollExample||null};
}
async function openGraph(page,route,label){
  if(route==='/comparison/')return null;
  let details,graph;
  if(route==='/'){details=page.locator('#complete-concept-maps');graph=details.locator('.avb-concept-canvas').first();}
  else if(route==='/results/'){details=page.locator('#overview-principal');graph=details.locator('.avb-logic-canvas').first();}
  else{details=page.locator('#programme-logic');graph=details.locator('.avb-logic-canvas').first();}
  assert.equal(await details.evaluate(node=>node.open),false,'Graph disclosure should start closed');
  await details.locator(':scope > summary').click();await settle(page);
  assert.equal(await details.evaluate(node=>node.open),true);assert.equal(await graph.isVisible(),true);
  const metrics=await graph.evaluate(node=>{const svg=node.querySelector('svg'),box=node.getBoundingClientRect();return {width:box.width,height:box.height,scrollWidth:node.scrollWidth,overflowX:getComputedStyle(node).overflowX,svgWidth:svg?.getBoundingClientRect().width,nodes:svg?.querySelectorAll('a').length};});
  assert.ok(metrics.width>0&&metrics.height>0&&metrics.svgWidth>0&&metrics.nodes>0,'The expanded graph is empty');
  if(metrics.scrollWidth>metrics.width+2)assert.match(metrics.overflowX,/auto|scroll/);
  await graph.scrollIntoViewIfNeeded();await shot(page,label+'-graph');await geometry(page);
  return metrics;
}

try{
  assert.ok(['candidate','public'].includes(MODE),'AVB_QA_MODE must be candidate or public');
  assert.ok(env.AVB_SOURCE_ROOT,'Explicit AVB_SOURCE_ROOT is required');
  assert.match(env.AVB_SOURCE_REF||'',/^[a-f0-9]{40}$/,'Use the exact 40-character candidate/deployed source SHA');
  assert.match(env.AVB_EXPECTED_PRESENTATION_SHA256||'',/^[a-f0-9]{64}$/,'Use the exact reviewed presentation SHA-256');
  assert.ok(MODE==='public'?ORIGIN==='https://openmath-atlas.org':['localhost','127.0.0.1','[::1]'].includes(new URL(ORIGIN).hostname),'Mode and origin disagree');
  assert.ok(env.AVB_PLAYWRIGHT_MODULE,'Provide the pinned Playwright module location');
  const dir=path.join(ROOT,'content/adelic-riemann-roch/presentation');
  const pointer=JSON.parse(await readFile(path.join(dir,'current.json'),'utf8'));
  const sourceBytes=await readFile(path.join(dir,pointer.revision+'.json'));
  assert.equal(sha(sourceBytes),env.AVB_EXPECTED_PRESENTATION_SHA256,'Reviewed source bytes do not match the supplied identity');
  approved=JSON.parse(sourceBytes);revision=pointer.revision;
  assert.equal(approved.revision,revision);assert.ok(approved.formulaReader,'Formula reader data absent');
  normalize=(await import(pathToFileURL(path.join(ROOT,'lib/avb-math.mjs')).href)).normalizeAvbMath;
  const module=await import(pathToFileURL(path.resolve(env.AVB_PLAYWRIGHT_MODULE)).href);
  const chromium=module.chromium||module.default?.chromium;assert.ok(chromium);
  browser=await chromium.launch({headless:true});
  report.browserVersion=browser.version();report.expectedRevision=revision;

  await check('Exact served presentation and implementation identities',()=>withPage(async(_page,context)=>{
    const get=async relative=>{const response=await context.request.get(ORIGIN+relative,{timeout:45000});assert.equal(response.status(),200,relative);return response.body();};
    const config=JSON.parse((await get(P+'/editions/v1.0.0/reader-config.json')).toString('utf8'));
    assert.equal(config.presentation.revision,revision);assert.equal(config.presentation.sha256,sha(sourceBytes));
    const packed=await get('/assets/'+config.presentation.path);
    assert.equal(sha(packed),config.presentation.transportSHA256,'Presentation gzip transport identity changed');
    const delivered=config.presentation.encoding==='gzip'?gunzipSync(packed):packed;
    assert.equal(sha(delivered),sha(sourceBytes),'Actual presentation bytes differ from the reviewed source');
    assert.equal(config.publicManifestSHA256,approved.sourceManifestSHA256);
    const assets=[];
    for(const name of ['avb-presentation.css','adelic-riemann-roch.js','avb-presentation.mjs','avb-formula-reader.mjs','avb-concepts.mjs','avb-guides.mjs']){
      const actual=await get('/assets/'+name),expected=await readFile(path.join(ROOT,'assets',name));
      assert.equal(sha(actual),sha(expected),'Served asset differs from exact source checkout: '+name);
      assets.push({name,sha256:sha(actual),bytes:actual.length});
    }
    return {revision,presentationSHA256:sha(delivered),transportSHA256:sha(packed),assets};
  }),{critical:true});

  for(const width of WIDTHS)for(const route of ['/','/results/','/comparison/','/plan/']){
    const label=(route==='/'?'overview':route.replaceAll('/',''))+'-'+width;
    await check(label+' formulas, typography, native disclosures and retained graphs',()=>withPage(async page=>{
      await go(page,route);
      await shot(page,label+'-default');
      if(route==='/')await logOverviewPreview(page,label);
      if(width===390)await shot(page,label+'-default-full',{fullPage:true});
      const formulaIDs=await checkDefaultFormulas(page,route),initialGeometry=await geometry(page);
      const conjecture=route==='/'?await checkConjecturePosition(page):null;
      const keyboard=await keyboardRows(page,route,label),graph=await openGraph(page,route,label);
      await settle(page);
      return {formulaIDs,initialGeometry,conjecture,keyboard,graph};
    },width,route==='/'?label:undefined));
  }

  await check('Every result links to the intended comparison; each distinct target opens',()=>withPage(async page=>{
    const links=[],clicked=new Set();
    for(const row of approved.formulaReader.results){
      await go(page,'/results/');
      const details=page.locator(idSelector('result-'+row.slug));await details.locator(':scope > summary').click();await settle(page);
      const expected=new URL(row.comparisonHref||P+'/comparison/#compare-riemann-roch-targets',ORIGIN);
      const anchor=details.locator('.avb-formula-links a').filter({hasText:'Comparison with existing theories'});
      assert.equal(await anchor.count(),1);const actual=new URL(await anchor.getAttribute('href'),page.url());
      assert.equal(actual.pathname+actual.hash,expected.pathname+expected.hash);links.push({slug:row.slug,destination:actual.href});
      if(clicked.has(actual.hash))continue;
      await anchor.click();await page.waitForURL(actual.href);await ready(page);
      const target=page.locator(idSelector(decodeURIComponent(actual.hash.slice(1))));
      assert.equal(await target.evaluate(node=>node.tagName),'DETAILS');assert.equal(await target.evaluate(node=>node.open),true,'Comparison fragment did not open its formula details');
      assert.equal(await target.locator(':scope > .avb-formula-details').isVisible(),true);
      await geometry(page);await target.locator(':scope > summary').scrollIntoViewIfNeeded();
      await shot(page,'comparison-link-'+actual.hash.slice(1)+'-390');clicked.add(actual.hash);await settle(page);
    }
    return {links,clickedTargets:[...clicked]};
  }));

  await check('Merged concepts/map URLs preserve known anchors, queries and unknown source fragments',()=>withPage(async page=>{
    const concept='concept-'+approved.formulaReader.definitions[0].conceptId,node='logic-node-'+approved.logic.nodes[0].id;
    const cases=[
      {from:'/concepts/?qa=alias',to:'/?qa=alias#core-concepts',id:'core-concepts'},
      {from:'/concepts/?qa=alias#'+concept,to:'/?qa=alias#'+concept,id:concept,open:true},
      {from:'/map/?qa=alias',to:'/results/?qa=alias#theorem-routes',id:'theorem-routes'},
      {from:'/map/?qa=alias#'+node,to:'/results/?qa=alias#'+node,id:node},
      {from:'/map/?qa=alias#original-monograph-diagrams',to:'/map/?qa=alias#original-monograph-diagrams',id:'original-monograph-diagrams',open:true}
    ],results=[];
    for(const row of cases){
      const response=await page.goto(ORIGIN+P+row.from,{waitUntil:'domcontentloaded',timeout:45000});
      if(response)assert.equal(response.status(),200);
      await page.waitForURL(ORIGIN+P+row.to,{timeout:45000});await ready(page);
      const target=page.locator(idSelector(row.id));assert.equal(await target.count(),1);assert.equal(await target.isVisible(),true);
      const state=await target.evaluate(node=>{const parents=[];for(let p=node;p;p=p.parentElement)if(p.tagName==='DETAILS')parents.push({id:p.id,open:p.open});const box=node.getBoundingClientRect();return {parents,top:box.top,bottom:box.bottom};});
      assert.ok(state.parents.every(parent=>parent.open),'Hash did not reveal a closed ancestor');
      if(row.open)assert.equal(await target.evaluate(node=>node.open),true);
      await shot(page,'alias-'+row.id+'-390');await settle(page);results.push({...row,actual:page.url(),state});
    }
    return results;
  }));

  await check('No JavaScript, console, HTTP, request or evidence capture failures',async()=>{
    assert.deepEqual(report.pageErrors,[]);assert.deepEqual(report.consoleErrors,[]);assert.deepEqual(report.httpFailures,[]);
    assert.deepEqual(report.requestFailures,[]);assert.deepEqual(report.captureFailures,[]);return {allErrorCountsZero:true};
  });
}catch(error){report.fatal=String(error);report.fatalStack=error.stack;process.exitCode=1;}
finally{
  if(browser)await browser.close();
  report.finishedAt=new Date().toISOString();report.passed=report.checks.filter(row=>row.passed).length;report.failed=report.checks.filter(row=>!row.passed).length;
  report.expectedCheckCount=16;
  if(!report.fatal&&report.checks.length!==report.expectedCheckCount)report.fatal='Incomplete QA: '+report.checks.length+' of '+report.expectedCheckCount+' required checks ran';
  report.overall=!report.fatal&&report.failed===0?'PASS':'FAIL';
  if(report.overall==='FAIL')process.exitCode=1;
  await save();console.log(JSON.stringify({overall:report.overall,mode:MODE,passed:report.passed,failed:report.failed,report:path.join(OUTPUT,'report.json')}));
}
