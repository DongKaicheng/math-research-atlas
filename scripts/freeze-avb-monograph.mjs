/** Freeze inspected source, complete reading HTML, PDF and source archive.
 * This records publication bytes, not a new canonical mathematical admission.
 */
import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import katex from 'katex';
import {marked} from 'marked';
import {normalizeAvbMath,avbMathMacros} from '../lib/avb-math.mjs';
import {avbMonographHash as hash,avbMonographFiles} from '../lib/avb-monograph.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const edition=process.argv[2];
if(!/^r9-\d{4}-\d{2}-\d{2}$/.test(edition??''))throw Error('Specify a new R9 reading-edition identifier.');
const directory=path.join(root,'content/adelic-riemann-roch/monographs',edition);
try{await access(path.join(directory,'manifest.json'));throw Error('A frozen reading edition cannot be replaced.');}catch(error){if(error.code!=='ENOENT')throw error;}
const P='/projects/adelic-riemann-roch',F=P+'/monograph/editions/'+edition,origin='https://openmath-atlas.org';
const chapters=JSON.parse(await readFile(path.join(directory,'chapters.json'),'utf8'));
const labels=JSON.parse(await readFile(path.join(directory,'labels.json'),'utf8'));
const report=JSON.parse(await readFile(path.join(directory,'render-report.json'),'utf8'));
if(report.unresolvedReferences.length||Object.values(report.retainedRawNotation).some(row=>Object.keys(row).length))throw Error('Unresolved mathematical rendering');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=x=>x.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&#39;',"'").replaceAll('&amp;','&');
const routes=[];let mathCount=0;
const normalizedMath=text=>normalizeAvbMath(decode(text)).replace(/\\(widehat|hat|overline|bar|widetilde|tilde)\s*\\(operatorname|mathbb|mathbf|mathcal|mathscr|mathrm)\s*(\{[^{}]*\}|[A-Za-z])/g,(_m,accent,font,arg)=>'\\'+accent+'{\\'+font+(arg.startsWith('{')?arg:'{'+arg+'}')+'}');
function mathChecked(body){
 return body.replace(/<span class="avb-math( display)?" data-display="(true|false)"(?: data-numbered-tex="([^"]*)")?>([\s\S]*?)<\/span>/g,(_all,display,flag,numbering,text)=>{
  const tex=normalizedMath(text),numbered=numbering?normalizedMath(numbering):null;
  katex.renderToString(tex,{displayMode:flag==='true',throwOnError:true,strict:'ignore',trust:false,maxExpand:1500,macros:{...avbMathMacros}});
  if(numbered)katex.renderToString(numbered,{displayMode:true,throwOnError:true,strict:'ignore',trust:false,maxExpand:1500,macros:{...avbMathMacros}});
  mathCount++;
  return `<span class="avb-math${display||''}" data-display="${flag}"${numbered?' data-numbered-tex="'+esc(numbered)+'"':''}>${esc(tex)}</span>`;
 });
}
function markdown(source){
 const expressions=[];
 source=source.replace(/\\\(([\s\S]*?)\\\)/g,(_all,tex)=>{const id=expressions.length;expressions.push(`<span class="avb-math" data-display="false">${esc(tex)}</span>`);return 'AVBR9MATH'+id+'END';});
 let result=marked.parse(source.replace(/^# [^\n]+\n/,''));
 expressions.forEach((text,index)=>{result=result.replaceAll('AVBR9MATH'+index+'END',text);});
 return mathChecked(result);
}
function shell(title,route,body){
 const feedback='/feedback/?'+new URLSearchParams({project:'adelic-riemann-roch',version:edition,page:origin+route});
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — Adelic Riemann–Roch</title><meta name="description" content="Complete statements and proofs from the restricted metric Riemann–Roch reading edition ${edition}."><link rel="canonical" href="${origin+route}"><link rel="stylesheet" href="${origin}/assets/katex.min.css"><link rel="stylesheet" href="${origin+F}/reading.css"><script defer src="${origin}/assets/avb-katex.min.js"></script><script type="module" src="${origin+F}/reader.mjs"></script></head><body><a class="skip" href="#main-content">Skip to the text</a><header class="book-bar"><a href="${origin+P}/">Adelic Arithmetic Riemann–Roch</a><span>R9 · ${edition}</span></header><nav class="book-nav" aria-label="Monograph navigation"><a href="${origin+F}/">Contents</a><a href="${origin+F}/AVB_Restricted_Theory.pdf">PDF</a><a href="${origin+F}/AVB_Restricted_Theory_Source.zip">LaTeX source</a><a href="${origin+F}/scope/">Scope</a><a href="${origin+P}/collaboration/">Collaborate</a></nav><main id="main-content"><article><h1>${esc(title)}</h1>${body}</article><footer><p>Source-reviewed reader edition. Canonical AVB records retain their existing status; <a href="${origin+P}/results/AVB-000218/">AVB-000218 remains OPEN</a>.</p><p><a href="${origin+feedback}">Discuss this exact edition and page</a> · <a href="${origin+F}/manifest.json">Edition manifest</a></p></footer></main></body></html>\n`;
}
async function page(relative,title,body){
 const destination=path.join(directory,'public',relative,'index.html');await mkdir(path.dirname(destination),{recursive:true});
 const route=F+'/'+(relative?relative+'/':'');
 const html=shell(title,route,body).replace(/\b(href|src)="(\/[^\"]*)"/g,(_m,attr,url)=>attr+'="'+origin+url+'"');
 await writeFile(destination,html);routes.push({route,title,path:path.posix.join('public',relative,'index.html')});
}
const parts=[['part:foundations','I. Models, metrics, and arithmetic direct images','01_models_and_towers'],['part:metric-rr','II. The metric Riemann–Roch theorem','05_structural_norms'],['part:determinants','III. Determinants and controlled adelic limits','09_determinants'],['part:secondary','IV. Secondary classes and analytic realizations','11_closed_secondary_algebra'],['part:comparisons','V. Finite comparisons and quotient descent','autonomy_kernel_lemmas']];
let toc='<p class="book-deck">Metrics, Determinants, and Controlled Completions<br>A restricted theory on arithmetic models</p><p>Read the complete definitions, statements and proofs. The higher comparison chapter retains its additional realization hypotheses.</p><ol class="book-contents">';
for(const chapter of chapters){
 const part=parts.find(item=>item[2]===chapter.slug);
 if(part)toc+=`</ol><h2 id="${part[0]}">${part[1]}</h2><ol class="book-contents">`;
 toc+=`<li><a href="${chapter.route}">${esc(chapter.number?chapter.number+'. ':'')}${esc(chapter.title)}</a></li>`;
}
toc+='</ol><p><a href="'+F+'/scope/">Mathematical scope and relation to the permanent records</a></p>';
await page('','Adelic Riemann–Roch',toc);
for(let index=0;index<chapters.length;index++){
 const chapter=chapters[index],previous=chapters[index-1],next=chapters[index+1];
 let body=mathChecked(await readFile(path.join(directory,chapter.html),'utf8'));
 // The visible chapter title lives in the shell; source heading anchors remain.
 body=body.replace(/<h1([^>]*)>[\s\S]*?<\/h1>/,'<div$1></div>');
 const chapterNav=`<nav class="chapter-nav" aria-label="Chapter navigation">${previous?`<a href="${previous.route}">← ${esc(previous.title)}</a>`:'<span></span>'}${next?`<a href="${next.route}">${esc(next.title)} →</a>`:''}</nav>`;
 body=`<p class="source-link"><a href="${F+'/source/'+chapter.source}">Exact chapter TeX</a></p>`+chapterNav+body+chapterNav;
 await page('chapters/'+chapter.slug,(chapter.number?chapter.number+'. ':'')+chapter.title,body);
}
await page('scope','Source and review scope',markdown(await readFile(path.join(directory,'review-scope.md'),'utf8'))+markdown(await readFile(path.join(directory,'relationship-to-permanent-records.md'),'utf8')));
// Position each formula so KaTeX's accessible, absolutely positioned MathML
// stays inside the same local scroll container as the visible mathematics.
await writeFile(path.join(directory,'public/reading.css'),`*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:1.5rem}body{margin:0;color:#202d36;background:#fbfaf7;font:19px/1.75 Georgia,serif}a{color:#19546a;text-underline-offset:.17em}article{overflow-wrap:anywhere}a:focus-visible,summary:focus-visible{outline:3px solid #ae792c;outline-offset:4px}.book-bar,.book-nav{max-width:1120px;margin:auto;padding:1.2rem 2rem;font:15px/1.5 system-ui}.book-bar{display:flex;justify-content:space-between;border-bottom:1px solid #d8dddb}.book-bar>a{font-weight:650;text-decoration:none}.book-bar>span{color:#647079}.book-nav{display:flex;gap:1.5rem;flex-wrap:wrap;padding-top:.9rem;padding-bottom:.9rem}main{max-width:920px;padding:2rem 2rem 4rem;margin:auto}h1,h2,h3{line-height:1.25;color:#173f4c;font-weight:600}h1{font-size:2.25rem;margin:.2rem 0 1.4rem}h2{font-size:1.65rem;margin-top:2.8rem}h3{font-size:1.3rem;margin-top:2rem}p{margin:1.1rem 0}.book-deck{font-size:1.3rem;color:#4c5c61}.source-link{font:14px/1.5 system-ui}.chapter-nav{display:flex;gap:1.5rem;justify-content:space-between;font:14px/1.5 system-ui;padding:1rem 0;border-block:1px solid #d8dddb;margin:1.5rem 0}.chapter-nav>a{max-width:48%}.book-contents{padding-left:1.25rem}.book-contents li{padding:.3rem 0}.theorem,.lemma,.proposition,.corollary,.definition,.problem{margin:2rem 0;padding:.6rem 1.2rem;border-left:3px solid #7f9fa4;background:#f0f3ef}.proof{margin:1.6rem 0}.avb-math.display,.katex-display{display:block;overflow-x:auto;overflow-y:hidden;max-width:100%;padding:.4rem 0}.avb-math{position:relative;overflow-wrap:anywhere}.avb-math.display>.katex-display{overflow:visible;max-width:none}.avb-math.display>.katex-display>.katex{width:max-content;min-width:100%}.avb-math.display .katex-display>.katex>.katex-html:has(>.tag){padding-right:4.5em}.katex{font-size:1.08em}table{display:block;max-width:100%;overflow-x:auto;border-collapse:collapse;font-size:17px}td,th{padding:.6rem 1rem;border-bottom:1px solid #d8dddb;vertical-align:top}footer{border-top:1px solid #cbd3d0;margin-top:3rem;padding-top:1rem;font:14px/1.7 system-ui;color:#53656b}.skip{position:absolute;left:-9999px}.skip:focus{position:static;display:block;padding:1rem}.math-reference{white-space:normal}code{font-size:.9em;overflow-wrap:anywhere}@media(max-width:620px){body{font-size:18px}.book-bar,.book-nav{padding-left:1.1rem;padding-right:1.1rem}.book-bar{display:block}.book-bar>span{display:block;margin-top:.3rem}.book-nav{gap:.65rem 1.2rem}main{padding:1.3rem 1.1rem 3rem}h1{font-size:1.9rem}h2{font-size:1.5rem}.theorem,.lemma,.proposition,.definition{padding:.4rem .7rem}.chapter-nav{flex-wrap:wrap}.chapter-nav>a{max-width:100%}}@media print{.book-nav,.chapter-nav,.skip{display:none}body{background:white;font-size:11pt}main{max-width:none;padding:0}.katex-display{overflow:visible}a{color:inherit;text-decoration:none}}\n`);
await writeFile(path.join(directory,'public/reader.mjs'),`const render=()=>{if(!window.katex)return;for(const el of document.querySelectorAll('.avb-math')){const tex=el.dataset.numberedTex||el.textContent;try{window.katex.render(tex,el,{displayMode:el.dataset.display==='true',throwOnError:true,strict:'ignore',trust:false,maxExpand:1500,macros:${JSON.stringify(avbMathMacros)}});if(el.dataset.display==='true'){el.tabIndex=0;el.setAttribute('role','region');el.setAttribute('aria-label','Mathematical formula; scroll horizontally if needed');}}catch(error){el.classList.add('math-error');console.error('Equation rendering failed',error);}}};if(window.katex)render();else window.addEventListener('load',render,{once:true});\n`);
const files=[];
for(const relative of await avbMonographFiles(directory)){const bytes=await readFile(path.join(directory,relative));files.push({path:relative,publicPath:relative.startsWith('public/')?relative.slice(7):relative,bytes:bytes.length,sha256:hash(bytes)});}
const manifest={schema:'avb-monograph-reading-edition/v1',project:'adelic-riemann-roch',edition,status:'source-reviewed-reader-edition',canonicalEdition:'v1.0.0',canonicalAdmission:false,originalTarget:{id:'AVB-000218',status:'OPEN'},fixedPath:F,publicationDate:'2026-12-03',title:'Adelic Riemann–Roch: Metrics, Determinants, and Controlled Completions',authors:[],counts:{sourceUnits:28,chapterSourceUnits:25,semanticLabels:529,proofEnvironments:148,pdfPages:192},reviewScope:'Source-reviewed restricted theory. Publication and rendering checks do not constitute canonical admission or independent peer review.',routes,files,rendering:{sourceExpressions:report.mathExpressions,checkedExpressions:mathCount,retainedRawNotation:0,unresolvedReferences:0,katexVersion:'0.16.22'}};
const manifestBytes=Buffer.from(JSON.stringify(manifest,null,2)+'\n');await writeFile(path.join(directory,'manifest.json'),manifestBytes);
const pointer={schema:'avb-monograph-pointer/v1',edition,manifestSHA256:hash(manifestBytes)};
await writeFile(path.join(root,'content/adelic-riemann-roch/monographs/current.json'),JSON.stringify(pointer,null,2)+'\n');
console.log(JSON.stringify({edition,files:files.length,pages:routes.length,mathCount,manifestSHA256:pointer.manifestSHA256}));
