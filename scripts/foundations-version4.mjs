import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cp, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {project, coverageRoute, collaborationRoute, escape, link, foundationsShell, foundationsSearchForm, foundationsFeedback} from './foundations-layout.mjs';
import {packFoundationsReading} from './foundations-v4-transport.mjs';
import {presentationResource,restoreMathPresentation} from './foundations-math-delivery.mjs';
import {closureGroup, coverageGroups, groupLabels, statusLabels} from './foundations-tag-register.mjs';

const root = project + 'editions/version-4/';
const mapRoute = project + 'proof-map/';
const pdf = 'Foundations-Version-4.pdf';
const source = 'Foundations-Version-4-LaTeX.zip';
const htmlBook = 'Foundations-Version-4-HTML.zip';
const comparisonReport = 'Foundations-V4-Mathematical-Changes.md';
const tagList = 'Foundations-V4-CP037-1021-Tags.csv';
const previousLedger = 'cb8f8fc44c9b497a3e8487bcc9723e3b45f3451e57f68fedab4baf332d2e7bcf';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const number = n => n.toLocaleString('en-US');
const check = (ok, message) => { if (!ok) throw Error('Foundations version 4: '+message); };
const fixedBook = (row,id) => root+'book/'+row.locator.split('#')[0]+'#proof-'+id;
const fixedStatement = row => root+'book/'+row.locator;
const history = ['/versions/1/','/editions/version-2/','/editions/version-3/'];
function earlier(url) {
  return history.map((route,i)=>link(url(project+route.slice(1)),'Version '+(i+1))).join(' · ');
}

export async function loadVersion4(directory,pointer) {
  check(pointer.edition==='version-4' && pointer.project==='foundations' && pointer.revision===4,'current pointer');
  const folder=path.join(directory,'releases','version-4');
  const raw=await readFile(path.join(folder,'edition.json'));
  const manifest=JSON.parse(raw);
  check(hash(raw)===pointer.editionManifestSha256 && manifest.edition===pointer.edition,'edition digest');
  const [previousRaw,changesRaw,pageRaw]=await Promise.all(['previous.json','proof-changes.json','pdf-page-map.json'].map(file=>readFile(path.join(folder,file))));
  check(hash(previousRaw)===manifest.previousPointerSha256 && hash(changesRaw)===manifest.proofChangesSha256 && hash(pageRaw)===manifest.pageMapSha256,'bound inputs');
  const changes=JSON.parse(changesRaw), previous=JSON.parse(previousRaw), pageMap=JSON.parse(pageRaw);
  check(previous.edition==='version-3' && changes.ledgerSha256===manifest.ledgerSha256 && manifest.baseLedgerSha256===previousLedger,'mathematical ancestry');
  const entries=Object.entries(changes.entries);
  check(entries.length===manifest.acceptanceChanges && entries.filter(([,r])=>r.proofChanged).length===manifest.changedProofs,'proof totals');
  for(const [id,row] of entries){
    check(/^NAG-\d{6}$/.test(id) && /^D\d{2}$/.test(row.event) && /^[a-f\d]{64}$/.test(row.statementSha256) && /^[a-f\d]{64}$/.test(row.proofSha256),'selected statement or proof for '+id);
    check(/^chapters\/[\w-]+\.html#book-[\w.:%*-]+$/.test(row.locator),'statement location for '+id);
    check(Number.isInteger(pageMap[id]) && pageMap[id]>=1 && pageMap[id]<=manifest.pdfPages,'PDF proof for '+id);
  }
  for(const item of manifest.downloads){
    const bytes=await readFile(path.join(folder,item.file));
    check([pdf,source,htmlBook].includes(item.file) && bytes.length===item.bytes && hash(bytes)===item.sha256,'download '+item.file);
  }
  for(const f of [comparisonReport,tagList]){
    check(hash(await readFile(path.join(folder,f)))===manifest.supportingFiles[f],'release comparison '+f);
  }
  for(const [id,note] of Object.entries(manifest.editorialNotes??{})){
    if(!note.frozenReadingSha256)continue;
    check(note.frozenReadingSha256===changes.entries[id]?.statementSha256 &&
      /^[a-f\d]{64}$/.test(note.editionReadingSha256) && /^[a-f\d]{64}$/.test(note.nativePassageSha256),'edition reading provenance '+id);
  }
  return {folder,root,raw,manifest,pointer,previous,entries:changes.entries,pageMap};
}

const changesText = m => 'The edition records '+number(m.acceptanceChanges)+' proof decisions on previously registered statements. It adopts '+number(m.acceptanceChanges-m.changedProofs)+' existing arguments and supplies, completes or rebinds '+number(m.changedProofs)+' proofs.';
const links = url => [link(url(root+'book/index.html'),'Read the monograph'),link(url(root+pdf),'English PDF'),link(url(coverageRoute),'Tag index'),link(url(mapRoute),'Proof map'),link(url(collaborationRoute),'Collaboration')].join(' · ');

export function version4Home({book,title,url,canonical,description,redirect,brand}){
  const m=book.manifest;
  const schema=JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:title,url:canonical(project),description});
  return foundationsShell(project,title,'<header class="foundation-hero" id="main-content"><h1>Non-Archimedean Foundations</h1><p class="page-lead">An English reference on valued fields, Berkovich spaces, formal models and tropical methods in non-Archimedean geometry.</p><p>'+link(url(root),'Version 4 · Mature Proof Closure Edition')+'</p><p class="page-actions">'+links(url)+'</p>'+foundationsSearchForm({id:'foundations-query',url})+'</header><div class="home-information"><section id="motivation"><span id="questions"></span><h2>Structure of the book</h2><p>The opening chapters construct analytic spaces from Banach and affinoid algebras. Formal models and reduction link these spaces to algebraic geometry. For curves, skeleta carry the metric and the slope formula. The later chapters develop tropical charts, differential forms and currents, plurisubharmonic functions, metrics and intersection products.</p><p>'+link(url(project+'contents/'),'Chapters and appendices')+'</p></section><section id="results"><h2>Proofs in the fourth edition</h2><p>'+changesText(m)+' The '+number(m.counts.tags)+' permanent Tags include '+number(m.counts.accepted)+' accepted results, '+number(m.counts.pending)+' proofs awaiting review and '+number(m.counts.other)+' records in other states.</p><p>'+link(url(root+'proof-changes.json'),'Changes for each permanent Tag')+' · '+link(url(root+source),'Complete LaTeX source')+'</p></section><section id="ai-disclosure"><span id="feedback"></span><h2>Review and contributions</h2><p>AI assisted the writing and checking of the mathematics. Acceptance records the project’s own review. Reader contributions can identify an incorrect hypothesis, supply a missing inference or give an independent reading of an argument.</p><p>'+link(url(collaborationRoute+'#open'),'Open proof obligations')+' · '+foundationsFeedback(project,'version-4',null,url)+'</p></section></div><footer class="foundation-editions" id="editions"><span id="programme"></span>'+earlier(url)+' · '+link(url(project+'acknowledgements/'),'Acknowledgements')+'</footer>',{url,canonical:canonical(project),description,layout:'foundations-home',currentNavigation:true,extra:'<meta property="og:site_name" content="'+escape(brand)+'"><script type="application/ld+json">'+schema+'</script>'+redirect});
}

function tagRows(rows){
  return '<ul class="tag-register-list">'+rows.map(row=>'<li data-tag-status="'+escape(row.status)+'"><a href="'+escape(row.link)+'"><span class="tag-id">'+row.id+'</span><span>'+escape(row.title)+'</span></a></li>').join('')+'</ul>';
}
function projected(native,book){
  const byId=new Map(native.rows.map(r=>[r.id,r]));
  const old=new Map(native.rows.map(r=>[r.id,r.status]));
  for(const [id,change] of Object.entries(book.entries)){
    const row=byId.get(id);
    check(row?.status==='pending','unregistered or duplicate whole admission '+id);
    Object.assign(row,{status:'closed',coverage:statusLabels.closed,summary:'Accepted in Version 4 · '+change.event,title:change.title});
  }
  const count=status=>native.rows.filter(row=>row.status===status).length;
  const {tags,accepted,pending,other}=book.manifest.counts;
  check(byId.size===native.rows.length && byId.size===tags && count('closed')===accepted && count('pending')===pending && tags-accepted-pending===other,'reconciled registry');
  for(const [id,row] of Object.entries(book.entries)){
    for(const d of row.dependencies){
      if(/^NAG-\d{6}$/.test(d.provider))check(byId.get(d.provider)?.status==='closed','unresolved whole provider '+d.provider+' for '+id);
    }
  }
  return {byId,old};
}

function countsFor(rows){
  return Object.fromEntries(coverageGroups.map(g=>[g,rows.filter(r=>closureGroup(r.status)===g).length]));
}
function editionComparison(m){
  const totals=m.counts,delta=m.acceptanceChanges;
  return '<section id="edition-coverage"><h2>Changes since Version 3</h2><p>'+changesText(m)+'</p><table class="coverage-table"><thead><tr><th>Register</th><th>Version 3</th><th>Version 4</th></tr></thead><tbody>'+[['Permanent Tags',totals.tags,totals.tags],['Accepted',totals.accepted-delta,totals.accepted],['Proofs awaiting review',totals.pending+delta,totals.pending],['Other states',totals.other,totals.other]].map(([k,a,b])=>'<tr><th>'+k+'</th><td data-label="Version 3">'+number(a)+'</td><td data-label="Version 4">'+number(b)+'</td></tr>').join('')+'</tbody></table></section>';
}
function refs(row,url){
  return row.references.map(r=>'<li>'+ (r.url && /^https?:\/\//.test(r.url) ? link(r.url,r.title||r.provider) : escape(r.title||r.provider))+(r.locator?' · '+escape(r.locator):'')+'</li>').join('');
}
function deps(row,url){
  return row.dependencies.map(d=>{
    const id=d.provider;
    if(/^NAG-\d{6}$/.test(id))return '<li>'+link(url('/r/'+id+'/'),id)+'</li>';
    const parent=id.match(/^CLAUSE:(NAG-\d{6}):/);
    return '<li>'+escape(id)+(parent?' · '+link(url('/r/'+parent[1]+'/'),'Parent statement and scope'):'')+'</li>';
  }).join('');
}
// These clauses have different hypotheses. The older reading projected the
// prime as plain TeX in one display and dropped it in the duplicate passage.
function renderPrimedClauses(html){
  return html
    .replace(/GJR v3, Proposition 7\.6\(1(?:\\prime)?\),\(3\),\(3(?:\\prime)?\)\./g,'GJR v3, Proposition 7.6(1′),(3),(3′).')
    .replace(/the global assertion GJR v3, Proposition 7\.6\(2(?:\\prime)?\)\./g,'the global assertion GJR v3, Proposition 7.6(2′).');
}
function editorialNote(note){
  return note?'<aside class="edition-note"><p><strong>Editorial note.</strong> '+escape(note.text)+'</p></aside>':'';
}
function fragmentLinks(html,row,url){
  const chapter=new URL(root+'book/'+row.locator.split('#')[0],'https://foundations.invalid');
  return html.replace(/\b(href|src)="([^"]+)"/g,(whole,attr,href)=>{
    if(/^[a-z]+:/i.test(href)||href.startsWith('//'))return whole;
    const resolved=new URL(href.replaceAll('&amp;','&'),chapter);
    return attr+'="'+escape(url(resolved.pathname)+resolved.search+resolved.hash)+'"';
  });
}

export async function emitVersion4({book,native,output,url,origin}){
  const {byId}=projected(native,book);
  const counts=book.manifest.counts;
  const editionDirectory=path.join(output,root);
  await mkdir(editionDirectory,{recursive:true});
  for(const file of [pdf,source,htmlBook,'edition.json','proof-changes.json','pdf-page-map.json',comparisonReport,tagList]){
    await cp(path.join(book.folder,file),path.join(editionDirectory,file));
  }
  const temp=await mkdtemp(path.join(tmpdir(),'foundations-v4-passages-'));
  let fragments;
  try {
    const passages=path.join(temp,'passages.json');
    execFileSync('python3',[fileURLToPath(new URL('./foundations-v4-book.py',import.meta.url)),path.join(book.folder,htmlBook),path.join(book.folder,'proof-changes.json'),path.join(editionDirectory,'book'),passages]);
    fragments=JSON.parse(await readFile(passages));
  } finally { await rm(temp,{recursive:true,force:true}); }

  const file=route=>path.join(output,route,'index.html');
  async function save(route,title,body,layout='coverage-page',extra=''){
    const destination=file(route);
    await mkdir(path.dirname(destination),{recursive:true});
    await writeFile(destination,foundationsShell(route,title,body,{url,canonical:origin+route,layout,currentNavigation:true,extra}));
  }
  // Restore references lost in the inherited presentation of the signed TeX.
  // Patch only current readers; immutable edition directories are separate.
  const restorations=JSON.parse(await readFile(new URL('./foundations-v4-reference-restorations.json',import.meta.url)));
  const restorationPages=new Map();
  for(const repair of restorations){
    for(const route of ['/r/'+repair.id+'/',project+'chapters/'+repair.chapter+'/']){
      if(!restorationPages.has(route))restorationPages.set(route,[]);
      restorationPages.get(route).push(repair);
    }
  }
  for(const [route,repairs] of restorationPages){
    let page=await readFile(file(route),'utf8');
    for(const repair of repairs){
      check(page.split(repair.find).length===2,'inherited reference '+repair.id+' at '+route);
      const replacement=repair.replace.replace(/https:\/\/openmath-atlas\.org(\/r\/NAG-\d{6}\/)/g,(_,target)=>escape(url(target)));
      page=page.replace(repair.find,()=>replacement);
    }
    await writeFile(file(route),page);
  }
  const chapters=[...native.coverage.chapters.values()];
  const byChapter=new Map(chapters.map(ch=>[ch.slug,ch.tags.map(row=>byId.get(row.id))]));
  const detail=slug=>coverageRoute+'chapters/'+slug+'/';
  const cell=(n,key,href)=>'<td data-label="'+escape(groupLabels[key]??'Tags')+'" data-count="'+key+'">'+(n && href?link(url(href),n):n)+'</td>';
  const rowTotal=(title,list,slug)=>{
    const groups=countsFor(list);
    return '<tr'+(slug?' id="chapter-'+slug+'"':'')+'><th scope="row">'+(slug?link(url(detail(slug)),title):escape(title))+'</th>'+
      cell(list.length,'tags',slug && detail(slug))+coverageGroups.map(g=>cell(groups[g],g,slug && detail(slug)+'#tags-'+g)).join('')+'</tr>';
  };
  const table='<section id="chapter-counts"><span id="manuscript-obligations"></span><h2>By chapter</h2><table class="coverage-table"><thead><tr><th>Chapter or supplement</th><th>Tags</th>'+coverageGroups.map(g=>'<th>'+escape(groupLabels[g])+'</th>').join('')+'</tr></thead><tbody>'+
    chapters.map(c=>rowTotal(c.title,byChapter.get(c.slug),c.slug)).join('')+'</tbody><tfoot>'+rowTotal('Total',native.rows)+'</tfoot></table></section>';
  const previousCoverage=await readFile(file(coverageRoute),'utf8');
  const originalScope=previousCoverage.match(/<section id="original-scope">[\s\S]*?<\/section>/)?.[0]??'';
  const inheritedNotes=['proof-access','reader33'].map(id=>{
    const pattern=new RegExp('<(?:section|details) id="'+id+'">[\\s\\S]*?<\\/(?:section|details)>');
    return previousCoverage.match(pattern)?.[0]??'';
  }).join('');
  const historical=previousCoverage.match(/<details class="historical-register"[^>]*>[\s\S]*?<\/details>/)?.[0]??'';
  await save(coverageRoute,'Tag index','<header class="page-intro"><h1>Tag index</h1><p>Browse '+number(counts.tags)+' permanent NAG Tags by chapter and proof status.</p>'+foundationsSearchForm({url})+'</header>'+editionComparison(book.manifest)+
    '<section id="accepted-result-counts"><h2>Proof coverage</h2><p>'+number(counts.accepted)+' whole results have accepted proofs. '+link(url(collaborationRoute+'#pending'),number(counts.pending)+' proofs await review')+'.</p><p>'+link(url(mapRoute),'Proof map')+' · '+link(url(project+'editions/sealed-1174/coverage/'),'Original scopes and access notes at seal 1174')+'</p></section>'+table+'<section aria-label="Historical coverage"><h2>Historical scope and access notes</h2><p>The following entries describe seal 1174 and earlier source audits. The Version 4 totals appear above.</p>'+originalScope+historical+inheritedNotes+'</section>');

  for(const ch of chapters){
    const rows=byChapter.get(ch.slug),droute=detail(ch.slug);
    const groups=coverageGroups.map(g=>{
      const group=rows.filter(row=>closureGroup(row.status)===g).map(row=>({...row,link:url(row.link)}));
      return '<section id="tags-'+g+'"><h2>'+groupLabels[g]+' ('+group.length+')</h2>'+tagRows(group)+'</section>';
    }).join('');
    await save(droute,ch.title+' · Tags','<header class="page-intro"><p>'+link(url(coverageRoute),'Tag index')+'</p><h1>'+escape(ch.title)+'</h1><p id="tag-inventory">'+link(url(ch.route),'Read the chapter')+' · '+rows.length+' Tags</p></header><span id="manuscript-findings"></span><span id="untagged-statements"></span>'+groups,'chapter-tags-page');
  }

  const extra='<link rel="stylesheet" href="'+escape(url('/assets/katex.min.css'))+'">';
  for(const [id,change] of Object.entries(book.entries)){
    const route='/r/'+id+'/',proof=fixedBook(change,id),p=book.pageMap[id];
    const fragment=fragmentLinks(fragments[id],change,url);
    const references=refs(change,url),dependencies=deps(change,url);
    const note=book.manifest.editorialNotes?.[id];
    const title=id+' · '+change.title;
    let previous=await readFile(file(route),'utf8');
    const packed=presentationResource(previous);
    if(packed)previous=restoreMathPresentation(previous,await readFile(path.join(output,packed)));
    const sourcePassage=previous.match(/<article\b[^>]*>[\s\S]+?<\/article>/)?.[0] ?? '';
    const reserved=new Set(['tag-statement','foundations-exact-proof','closure','citation',...Array.from(fragment.matchAll(/\bid="([^"]+)"/g),m=>m[1])]);
    const historicalPassage=sourcePassage.replace(/(\bid="|\bhref="#)([^"]+)"/g,(match,prefix,id)=>reserved.has(id)?prefix+'v3-'+id+'"':match);
    const oldAnchors=historicalPassage?'<details class="historical-register"><summary>Earlier statement and argument in Version 3</summary>'+historicalPassage+'</details>':'';
    const body='<header class="page-intro"><p>'+link(url(detail(change.chapter)),'Chapter '+change.chapter+' · Tag index')+'</p><h1>'+escape(change.title)+'</h1><p class="tag-status">'+id+' · Accepted in Version 4</p><nav class="tag-actions page-actions" aria-label="Reading links">'+link(url(fixedStatement(change)),'Original statement in the chapter')+link(url(proof),'Accepted proof in the chapter')+link(url(root+pdf+'#page='+p),'Proof in the PDF, p. '+p)+link(url(mapRoute+'#'+id),'Proof map')+'</nav></header>'+
      '<article class="book-text tag-text" id="tag-statement">'+editorialNote(note)+'<div id="foundations-exact-proof">'+fragment+'</div></article><section id="closure"><h2>Proof dependencies</h2>'+(dependencies?'<ul>'+dependencies+'</ul>':'<p>The selected argument uses no additional registered internal result.</p>')+
      (references?'<h3>References</h3><ul>'+references+'</ul>':'')+'</section>'+oldAnchors+'<section id="citation"><h2>Citation</h2><p>Non-Archimedean Foundations, Version 4, '+id+'. '+link(url(root),'Edition record')+'</p>'+foundationsFeedback(route,'version-4',id,url)+'</section>';
    await save(route,title,['NAG-901426','NAG-901428'].includes(id)?renderPrimedClauses(body):body,'tag-page v4-record',extra);
  }
  // Inherited stable Tags retain their checked historical proof locators. Their
  // feedback now targets the edition displayed at the canonical permalink.
  for(const row of native.rows){
    if(book.entries[row.id])continue;
    const route='/r/'+row.id+'/';
    let html=await readFile(file(route),'utf8');
    const note=book.manifest.editorialNotes?.[row.id];
    if(note){
      check(row.status==='pending' && Number.isInteger(note.pdfPage),'pending editorial note '+row.id);
      const statementLink=/<a [^>]*>Statement in the English PDF[^<]*<\/a>/;
      check(statementLink.test(html) && html.includes('id="tag-statement">'),'pending Tag reading links '+row.id);
      html=html.replace(statementLink,link(url(root+pdf+'#page='+note.pdfPage),'Statement and editorial note in the PDF, p. '+note.pdfPage));
      html=html.replace('id="tag-statement">','id="tag-statement">'+editorialNote(note));
    }
    await writeFile(file(route),html.replaceAll('version=version-3','version=version-4'));
  }
  for(const route of [project+'contents/',project+'guide/',project+'reader/']){
    let html=await readFile(file(route),'utf8');
    html=html.replace(/<p class="reader-download">[\s\S]*?<\/p>/g,match=>
      match.includes('indexed English PDF')?'<p class="reader-download">'+link(url(root+pdf),'Download the Version 4 English PDF')+' · '+link(url(root+'book/index.html'),'Read Version 4 online')+' · '+link(url(project+'reading-companion/'),'Version 3 reading companion')+'</p>':match);
    await writeFile(file(route),html.replaceAll('version=version-3','version=version-4'));
  }
  const idsByChapter=new Map();
  for(const [id,r] of Object.entries(book.entries)){
    if(!idsByChapter.has(r.chapter))idsByChapter.set(r.chapter,[]);
    idsByChapter.get(r.chapter).push(id);
  }
  // The existing chapter paths carry stable labels used in earlier citations.
  // Keep these labels and the original mathematical passages, and attach the
  // selected fourth-edition proof at the corresponding labelled location.
  for(const [slug,ids] of idsByChapter){
    const route=project+'chapters/'+slug+'/';
    let html=await readFile(file(route),'utf8');
    if(slug==='19')html=renderPrimedClauses(html);
    const set=new Set(ids);
    for(const [id,note] of Object.entries(book.manifest.editorialNotes??{})){
      if(note.chapter!==slug)continue;
      const marker='id="'+note.anchor+'"';
      const start=html.indexOf(marker), end=html.indexOf('</p>',start);
      check(start>=0 && end>start,'editorial note chapter anchor '+id);
      html=html.slice(0,end+4)+editorialNote(note)+html.slice(end+4);
      if(note.readingCorrection){
        const after=html.slice(end+4);
        check(after.includes(note.readingCorrection.from),'original chapter reading '+id);
        html=html.slice(0,end+4)+after.replace(note.readingCorrection.from,note.readingCorrection.to);
      }
    }
    html=html.replace(/(<a\b[^>]*href="[^"]*\/r\/(NAG-\d{6})\/(?:#[^"]*)?"[^>]*>[^<]*<\/a>\s*)<small class="book-tag-status[^"]*">[^<]*<\/small>/g,(full,prefix,id)=>
      set.has(id)?prefix+'<small class="book-tag-status">Accepted in Version 4</small>':full);
    const binding=new Map();
    for(const id of ids){
      const anchor=book.entries[id].locator.split('#book-'+slug+'--')[1];
      if(!binding.has(anchor))binding.set(anchor,[]);
      binding.get(anchor).push(id);
    }
    html=html.replace(/(<[a-zA-Z][\w:-]*\b[^>]*?\sid="([^"]+)"[^>]*>)/g,(tag,anchor)=>{
      const group=binding.get(anchor);
      if(!group)return tag;
      return group.map(id=>'<a class="v4-chapter-proof" href="'+escape(url(fixedBook(book.entries[id],id)))+'">'+id+' · Version 4 proof</a>').join(' ')+tag;
    });
    const ch=chapters.find(c=>c.slug===slug);
    const states=countsFor(byChapter.get(slug));
    html=html.replace(/<p class="chapter-coverage">[\s\S]*?<\/p>/,'<p class="chapter-coverage">'+states.closed+' accepted · '+states.pending+' awaiting review · '+link(url(detail(slug)),'Chapter coverage')+'</p>');
    html=html.replace('</h1>','</h1><p class="page-actions">'+link(url(root+'book/chapters/'+slug+'.html'),'Read '+(ch?.title??'this chapter')+' with all Version 4 proofs')+'</p>');
    await writeFile(file(route),html.replaceAll('version=version-3','version=version-4'));
  }
  const bySlug=chapters.map(c=>{
    const rows=byChapter.get(c.slug).filter(r=>r.status==='closed');
    if(!rows.length)return '';
    return '<section id="chapter-'+c.slug+'"><h2>'+escape(c.title)+'</h2><ul class="coverage-list">'+rows.map(r=>{
      const change=book.entries[r.id];
      const proof=change?fixedBook(change,r.id):r.link+'#foundations-exact-proof';
      const resources=change?deps(change,url):'';
      return '<li id="'+r.id+'">'+link(url(r.link),r.id+' · '+r.title)+' · '+link(url(proof),change?'Version 4 proof':'Inherited proof record')+
        (resources?'<details><summary>Direct prerequisites</summary><ul>'+resources+'</ul></details>':'')+'</li>';
    }).join('')+'</ul></section>';
  }).join('');
  await save(mapRoute,'Proof map','<header class="page-intro"><h1>Proof map</h1><p>The selected proof for each of the '+number(counts.accepted)+' accepted results is listed by chapter. For the inherited graph, the seal 1174 map records the available edges and the seven results with limited graph export.</p><p>'+
    link(url(project+'editions/sealed-1174/logic/'),'Inherited proof graph and access notes')+' · '+link(url(root+'proof-changes.json'),'Version 4 proof bindings and direct dependencies')+'</p></header>'+bySlug,'coverage-page v4-map');
  const benefits='<p>'+changesText(book.manifest)+'</p><p>The pending queue contains '+number(counts.pending)+' proofs. Permanent Tags and earlier edition citations remain available.</p>';
  const list=book.manifest.downloads.map(d=>'<li>'+link(url(root+d.file),d.file)+' · '+number(d.bytes)+' bytes <code>'+d.sha256+'</code></li>').join('');
  await save(root,'Version 4 · Mature Proof Closure Edition','<header class="page-intro"><h1>Version 4</h1><p class="page-lead">Mature Proof Closure Edition</p></header>'+benefits+'<p>'+links(url)+'</p><h2>English monograph and source</h2><ul>'+list+'</ul><h2>Edition record</h2><p>'+link(url(root+comparisonReport),'Mathematical changes since Version 3')+' · '+link(url(root+tagList),'All newly accepted NAG Tags (CSV)')+' · '+link(url(root+'edition.json'),'Edition manifest')+' · '+link(url(root+'proof-changes.json'),'Accepted Tag changes')+' · '+link(url(root+'pdf-page-map.json'),'PDF proof pages')+'</p><h2>Previous editions</h2><p>'+earlier(url)+'</p>','coverage-page v4-edition');
  await save(project+'versions/4/','Version 4','<header class="page-intro"><h1>Version 4</h1><p>'+link(url(root),'Mature Proof Closure Edition')+'</p></header>'+benefits);
  // Preserve the verified, complete, same-origin edition and one-based PDF
  // pages inside the existing Pages size budget. Historical edition routes
  // retain their original files.
  if(url('/')==='/'){
    for(const row of native.rows){
      const fallback=book.pageMap[row.id]?root+pdf+'#page='+book.pageMap[row.id]:root+pdf;
      await packFoundationsReading({output,route:row.link,url,fallBack:fallback});
    }
    for(const c of chapters){
      if(c.native)await packFoundationsReading({output,route:c.route,url,fallBack:root+pdf});
    }
    for(const c of book.manifest.readerReceipt.chapters){
      await packFoundationsReading({output,route:root+'book/chapters/'+c.slug+'.html',url,fallBack:root+pdf});
    }
  }
  return [root,project+'versions/4/',mapRoute];
}
