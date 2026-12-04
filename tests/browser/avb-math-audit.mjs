/**
 * Read-only, sharded Chromium rendering audit for AVB.
 * Uses the built route inventory, not a hand-picked list of examples.
 * JSONL observations are not mathematical proof or manual visual acceptance.
 * Examples:
 *   AVB_AUDIT_SCOPE=current AVB_AUDIT_WIDTHS=390 AVB_AUDIT_JS=on node tests/browser/avb-math-audit.mjs
 *   AVB_AUDIT_SCOPE=all AVB_AUDIT_SHARD=0/32 node tests/browser/avb-math-audit.mjs
 * Use AVB_AUDIT_ORIGIN for the actual public origin and leave
 * AVB_AUDIT_CANDIDATE unset for production TLS validation.
 */
import {readdir,mkdir,writeFile,appendFile,readFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const E=process.env, ROOT=path.resolve(E.AVB_SOURCE_ROOT||'.');
const DIST=path.resolve(E.AVB_AUDIT_DIST||path.join(ROOT,'dist'));
const OUT=path.resolve(E.AVB_AUDIT_OUTPUT||path.join(ROOT,'.avb-math-audit'));
const P='/projects/adelic-riemann-roch', ORIGIN=new URL(E.AVB_AUDIT_ORIGIN||'https://openmath-atlas.org').origin;
const scope=E.AVB_AUDIT_SCOPE||'all', widths=(E.AVB_AUDIT_WIDTHS||'1440,768,390,320').split(',').map(Number);
const modes=(E.AVB_AUDIT_JS||'on,off').split(','), [part,total]=(E.AVB_AUDIT_SHARD||'0/1').split('/').map(Number);
assert.ok(['current','history','all'].includes(scope));
assert.ok(widths.length&&widths.every(w=>Number.isInteger(w)&&w>=320));
assert.ok(modes.length&&modes.every(m=>['on','off'].includes(m)));
assert.ok(Number.isInteger(part)&&Number.isInteger(total)&&part>=0&&part<total);
const sha=s=>createHash('sha256').update(s).digest('hex');
const routeFile=route=>route.slice(1)+'index.html';
const currentRoute=route=>[
 P+'/',P+'/theory/',P+'/conjecture/',P+'/monograph/',P+'/collaboration/',P+'/results/',
 P+'/search/',P+'/theory/search/',P+'/applications/'
].includes(route)||route.startsWith(P+'/theory/')||
 route.startsWith(P+'/local-theory/')||route.startsWith(P+'/monograph/editions/')||
 route.startsWith(P+'/guide/')||route.startsWith(P+'/collaboration/');
async function walk(dir){
 const out=[];
 for(const item of await readdir(dir,{withFileTypes:true})){
  const f=path.join(dir,item.name);
  if(item.isDirectory())out.push(...await walk(f));
  else if(item.name==='index.html')out.push('/'+path.relative(DIST,path.dirname(f)).split(path.sep).join('/')+'/');
 }
 return out;
}
const all=(await walk(path.join(DIST,P.slice(1)))).sort();
const inventory=all.filter(r=>scope==='all'||(scope==='current')===currentRoute(r));
const selected=inventory.filter((_,i)=>i%total===part);
const reportOnly=E.AVB_AUDIT_REPORT_ONLY==='1';
await mkdir(OUT,{recursive:true});
const ledger=path.join(OUT,'formula-observations.jsonl');
await writeFile(ledger,'');
const report={schema:'avb-math-audit/v1',sourceCommit:E.AVB_SOURCE_REF||null,origin:ORIGIN,
 candidate:E.AVB_AUDIT_CANDIDATE==='1',scope,widths,modes,shard:{part,total},reportOnly,
 inventorySize:all.length,scopeRouteCount:inventory.length,selectedRoutes:selected,
 expectedPageObservations:selected.length*widths.length*modes.length,
 pageObservations:[],formulaObservations:0,issueObservations:0,issueTypes:{},screenshots:[],
 startedAt:new Date().toISOString(),manualVisualReview:'NOT_PERFORMED',
 authoritativeTexReview:'NOT_PERFORMED'};
const save=()=>writeFile(path.join(OUT,'summary.json'),JSON.stringify(report,null,2)+'\n');
await save();
const module=E.AVB_PLAYWRIGHT_MODULE?await import(pathToFileURL(E.AVB_PLAYWRIGHT_MODULE).href):await import('playwright');
const browser=await module.chromium.launch({headless:true});
const screenshotTypes=new Set();
const addIssue=(issues,type,detail={})=>issues.push({type,...detail});

async function inspect(page){
 return page.evaluate(()=>{
  const root=document.querySelector('main')||document.body;
  const selector='.avb-math,.katex-display,.katex,math';
  const nodes=[...root.querySelectorAll(selector)].filter(n=>!n.parentElement?.closest(selector));
  const visible=n=>{
   if(!n||!n.getClientRects().length)return false;
   const s=getComputedStyle(n),b=n.getBoundingClientRect();
   return s.visibility!=='hidden'&&s.display!=='none'&&b.width>0&&b.height>0;
  };
  const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
  const sourceFor=n=>{
   const card=n.closest('details.avb-source-result');
   return card?.querySelector('p > a[href]')?.href||root.querySelector('.source-link a[href]')?.href||location.href.split('#')[0];
  };
  const anchorFor=n=>{
   const card=n.closest('details.avb-source-result');
   if(card?.id)return card.id;
   const parent=n.closest('[id]');if(parent&&parent!==root)return parent.id;
   const ids=[...root.querySelectorAll('[id]')].filter(x=>x!==n&&(x.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING));
   return ids.at(-1)?.id||null;
  };
  const commands=/\\(?:frac|dfrac|tfrac|mathcal|mathbf|mathbb|operatorname|begin|end|widehat|overline|rightarrow|xrightarrow|sum|int|otimes|oplus|alpha|beta|gamma)\b/;
  const formulas=nodes.map((n,index)=>{
   const ann=n.querySelector('annotation[encoding="application/x-tex"]');
   const raw=n.getAttribute('data-numbered-tex');
   const math=n.matches('math')?n:n.querySelector('math');
   const html=n.querySelector('.katex-html');
   const displayed=visible(n), rect=n.getBoundingClientRect(), issues=[];
   const tex=raw??ann?.textContent??(!math&&!html?n.textContent:null);
   // Native MathML text excludes the source annotation, which is not visible.
   const visual=html?.textContent??(math?[...math.querySelectorAll('mi,mn,mo,mtext,ms')].map(x=>x.textContent).join(' '):n.textContent);
   if(n.matches('.math-error,.avb-retained-tex,.katex-error,[data-avb-math-state="error"]')||
      n.querySelector('.math-error,.avb-retained-tex,.katex-error,merror'))issues.push('renderer-error');
   if(!math&&!html&&commands.test(visual||''))issues.push('raw-tex');
   if(!math&&!html&&n.matches('.avb-math'))issues.push('unrendered-formula');
   if(math&&math.namespaceURI!=='http://www.w3.org/1998/Math/MathML')issues.push('invalid-mathml-namespace');
   if(math&&!math.querySelector('mi,mn,mo,mtext,ms,mspace,mglyph,mtable')&&!math.querySelector('mrow'))issues.push('empty-mathml');
   if((tex||'').includes('\uFFFD')||(visual||'').includes('\uFFFD'))issues.push('replacement-character');
   if(/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(tex||''))issues.push('control-character-in-tex');
   if(raw!==null&&ann&&raw!==ann.textContent)issues.push('numbered-source-changed');
   if(raw!==null&&math&&!ann)issues.push('missing-tex-annotation');
   if(n.querySelectorAll('.katex-html').length>1||n.querySelectorAll('math').length>1)issues.push('possible-duplicate-formula');
   const hidden=n.querySelector('.katex-mathml');
   if(html&&visible(html)&&hidden&&visible(hidden)){
    const h=hidden.getBoundingClientRect(),s=getComputedStyle(hidden);
    if(h.width>2&&h.height>2&&s.clip==='auto'&&s.clipPath==='none')issues.push('both-render-layers-visible');
   }
   const tag=n.querySelector('.katex-html > .tag');
   if(tag&&visible(tag)){
    const b=tag.getBoundingClientRect();
    if([...n.querySelectorAll('.katex-html > .base')].filter(visible).some(base=>overlap(b,base.getBoundingClientRect())))issues.push('equation-number-overlap');
   }
   if(displayed&&(n.matches('.avb-math.display,.katex-display,math[display="block"]')||n.closest('.avb-atlas-equation,.block-equation'))){
    const candidate=[n,...n.querySelectorAll('.katex-display'),n.closest('.avb-atlas-equation,.block-equation')].filter(Boolean);
    if(rect.right>innerWidth+2&&!candidate.some(x=>/auto|scroll/.test(getComputedStyle(x).overflowX)))issues.push('display-outside-viewport');
   }
   return {index,anchor:anchorFor(n),sourceURL:sourceFor(n),tex,visual:visual||'',rendered:!!(math||html),
      display:n.matches('.avb-math.display,.katex-display,math[display="block"]')||!!n.closest('.avb-atlas-equation,.block-equation'),
      visible:displayed,number:tag?.textContent||null,issues,
      width:rect.width,scrollWidth:n.scrollWidth,clientWidth:n.clientWidth,
      renderedHTML:n.outerHTML,sourceKind:raw!==null?'numbered-web-input':ann?'tex-annotation':'web-projection',
      fidelity:'SOURCE_LATEX_COMPARISON_PENDING'};
  });
  const stray=[];const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const n=walker.currentNode,p=n.parentElement;
   if(!p||p.closest('script,style,pre,code,textarea,annotation,.katex,.avb-math,math')||!visible(p))continue;
   if(commands.test(n.textContent)||n.textContent.includes('\uFFFD')){
    stray.push({type:n.textContent.includes('\uFFFD')?'visible-replacement-character':'visible-tex-outside-formula',anchor:anchorFor(p),text:n.textContent.trim(),sourceURL:sourceFor(p)});
   }
  }
  const nojs=!!root.querySelector('article')||root.querySelectorAll('p,section').length>3;
  return {formulas,stray,documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,
      fontsStatus:document.fonts?.status||null,readingContent:nojs,
      dynamic:[...root.querySelectorAll('details.avb-source-result')].map(d=>({id:d.id||null,loaded:d.querySelector('[data-avb-statement]')?.dataset.loaded||null,
       errors:d.querySelector('[data-avb-statement]')?.dataset.avbMathErrors||null,sourceURL:d.querySelector('p > a[href]')?.href||null})),
      title:document.title,finalURL:location.href};
 });
}

async function auditRoute(context,route,width,mode){
 const page=await context.newPage(), issues=[], requests=[], runtime=[], dynamicFailures=[];
 page.on('pageerror',error=>runtime.push(String(error)));
 page.on('requestfailed',request=>{if(['document','script','stylesheet','font'].includes(request.resourceType()))requests.push({url:request.url(),error:request.failure()?.errorText});});
 page.on('response',response=>{if(response.status()>=400&&['document','script','stylesheet','font'].includes(response.request().resourceType()))requests.push({url:response.url(),status:response.status()});});
 let data={formulas:[],stray:[],dynamic:[]};
 try{
  const response=await page.goto(ORIGIN+route,{waitUntil:'load',timeout:60000});
  if(!response||response.status()>=400)throw Error('HTTP '+response?.status());
  if(mode==='on'){
   // Historical routes may replace the bootstrap shell with verified source.
   if(!await page.locator('main').count()){
    await page.waitForSelector('main',{timeout:45000});
   }
   await page.evaluate(async()=>{await document.fonts.ready;});
   const cards=page.locator('details.avb-source-result');
   for(let i=0,n=await cards.count();i<n;i++){
    const card=cards.nth(i);
    try{
     // Open containing disclosures first. Click the actual summary, rather
     // than injecting a replacement theorem or modifying its math.
     await card.evaluate(el=>{let p=el.parentElement?.closest('details');while(p){p.open=true;p=p.parentElement?.closest('details');}});
     if(!await card.evaluate(el=>el.open))await card.locator(':scope > summary').click({timeout:10000});
     await card.locator('[data-avb-statement][data-loaded="true"]').waitFor({timeout:20000});
    }catch(error){dynamicFailures.push({index:i,sourceURL:await card.locator('p > a[href]').first().getAttribute('href').catch(()=>null),error:String(error)});}
   }
  }
  // Open static disclosure content for the layout scan without adding or
  // replacing any mathematical bytes. No-JS tests remain JS-disabled.
  const disclosures=page.locator('main details:not([open]):not(.avb-source-result)');
  if(mode==='on')await disclosures.evaluateAll(ds=>{for(const d of ds)d.open=true;});
  await page.evaluate(async()=>{await document.fonts.ready;});
  data=await inspect(page);
  if(data.documentWidth>width+2)addIssue(issues,'page-horizontal-overflow',{actual:data.documentWidth});
  if(!data.readingContent)addIssue(issues,'reading-content-unavailable');
  for(const row of data.stray)addIssue(issues,row.type,row);
  for(const row of dynamicFailures)addIssue(issues,'dynamic-statement-unavailable',row);
  for(const row of data.dynamic)if(Number(row.errors)>0)addIssue(issues,'dynamic-statement-render-failure',row);
 }catch(error){addIssue(issues,'page-read-failure',{error:String(error)});}
 for(const row of requests)addIssue(issues,'asset-request-failure',row);
 for(const error of runtime)addIssue(issues,'browser-error',{error});
 for(const row of data.formulas){
  report.formulaObservations++;
  for(const type of row.issues)addIssue(issues,type,{formulaIndex:row.index,anchor:row.anchor,sourceURL:row.sourceURL});
  // Keep the source and actual rendered output for the entire scan; record
  // the source URL rather than claiming that an annotation is original TeX.
  await appendFile(ledger,JSON.stringify({route,width,js:mode,...row})+'\n');
 }
 for(const issue of issues){
  report.issueObservations++;
  report.issueTypes[issue.type]=(report.issueTypes[issue.type]||0)+1;
  if(screenshotTypes.has(issue.type))continue;
  screenshotTypes.add(issue.type);
  const file=issue.type.replace(/[^a-z0-9-]/g,'-')+'-'+width+'-'+mode+'.png';
  try{
   if(Number.isInteger(issue.formulaIndex)){
    await page.evaluate(index=>{
     const selector='.avb-math,.katex-display,.katex,math';
     const root=document.querySelector('main')||document.body;
     const nodes=[...root.querySelectorAll(selector)].filter(n=>!n.parentElement?.closest(selector));
     nodes[index]?.scrollIntoView({block:'center'});
    },issue.formulaIndex);
   }
   await page.screenshot({path:path.join(OUT,file),animations:'disabled'});
   report.screenshots.push({type:issue.type,route,width,js:mode,file,sha256:sha(await readFile(path.join(OUT,file)))});
  }catch(error){report.screenshots.push({type:issue.type,route,width,js:mode,error:String(error)});}
 }
 report.pageObservations.push({route,width,js:mode,finalURL:data.finalURL||page.url(),title:data.title||null,
  formulaCount:data.formulas.length,visibleFormulas:data.formulas.filter(x=>x.visible).length,
  dynamicStatements:data.dynamic,issueCount:issues.length,issues});
 await page.close();await save();
 console.log(JSON.stringify({route,width,js:mode,formulas:data.formulas.length,issues:issues.length}));
}

try{
 for(const width of widths)for(const mode of modes){
  const context=await browser.newContext({viewport:{width,height:900},javaScriptEnabled:mode==='on',
   ignoreHTTPSErrors:report.candidate,serviceWorkers:'block',reducedMotion:'reduce'});
  // This audit is read-only and never submits collaboration or notebook forms.
  await context.route('**/*',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
  try{for(const route of selected)await auditRoute(context,route,width,mode);}finally{await context.close();}
 }
}finally{
 await browser.close();
 report.finishedAt=new Date().toISOString();
 report.complete=report.pageObservations.length===report.expectedPageObservations;
 report.passed=report.complete&&report.issueObservations===0;
 await save();
 if(!report.complete||(!report.passed&&!reportOnly))process.exitCode=1;
}
