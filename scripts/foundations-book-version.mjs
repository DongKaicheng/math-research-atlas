import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readFile,readdir,lstat} from 'node:fs/promises';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {presentationResource,restoreMathPresentation} from './foundations-math-delivery.mjs';
import {collaborationRoute,escape,foundationsShell,foundationsFeedback,link} from './foundations-layout.mjs';
import {companionRoute,emitReadingCompanion,indexedDownloadRoute} from './foundations-reading-companion.mjs';

const project='/projects/foundations/';
const versionRoot=project+'editions/version-3/';
// Bind the existing, page-specific correction link to the current reading.
// The marker lets the archived whole-page hash recover its exact source bytes.
export function projectBookFeedback(page,route,book,url,restoreSource=false){
  if (route===project+'chapters/appendix-a/') {
    const heading = '<h2 id="subject-index">Subject index</h2>';
    const locatorNote = '<p data-edition-navigation="version-3">Page numbers refer to the version 3 PDF. Open the '+link(url(companionRoute+'#subjects'),'subject index with direct PDF links')+'.</p>';
    page = restoreSource ? page.replace(heading+locatorNote,heading) : page.replace(heading,heading+locatorNote);
    page = page.replace(/<ul class="book-index">[\s\S]*?<\/ul>/, list => {
      if (restoreSource) return list.replace(/ data-earlier-page="(\d+)">(\d+)<\/a>/g, '>$1</a>');
      const index = JSON.parse(readFileSync(new URL('../content/reading-companions/foundations-v3.json',import.meta.url),'utf8'));
      const rows = index.subjects.flatMap(([,locations])=>locations);
      let i=0;
      const result=list.replace(/(<a href="[^"]*?\/chapters\/([^/]+)\/#([^"]+)")(>)(\d+)<\/a>/g, (_,prefix,slug,id,close,old)=>{
        const loc=rows[i++];
        if (!loc || loc[0]!==slug || loc[1]!==id || !loc[3]) throw Error('Unbound version 3 subject index target '+slug+'#'+id);
        return prefix+' data-earlier-page="'+old+'">'+loc[2]+'</a>';
      });
      if(i!==rows.length)throw Error('Incomplete version 3 chapter index');
      return result;
    });
  }
  const entry=route.match(/^\/r\/(NAG-\d{6})\/$/)?.[1];
  // Current navigation is a reversible presentation layer. Version 3 chapter
  // receipts cover the original complete pages including their header.
  const navigation='<a href="'+escape(url(collaborationRoute))+'">Collaboration</a>';
  if(restoreSource)page=page.replace(navigation,'');
  else page=page.replace(/(<nav class="foundation-nav"[^>]*>[\s\S]*?)(<\/nav>)/,
    (_,links,close)=>links+navigation+close);
  if(!entry && !/^\/projects\/foundations\/chapters\/(?:\d+|appendix-[a-i])\/$/.test(route))return page;
  const historical=book.manifest.proofSeal;
  const source=foundationsFeedback(route,historical,entry,url);
  const reading=foundationsFeedback(route,book.pointer.edition,entry,url)
    .replace('<a ', '<a data-feedback-source-edition="'+escape(historical)+'" ');
  return restoreSource ? page.replace(reading,()=>source) : page.replace(source,()=>reading);
}
export const bookDownloads=['Foundations-Active-English-Reader.pdf','Foundations-Active-English-Reader-HTML.zip'];
export const oldArchive='Foundations-v2-public-snapshot.zip';
export function assetPath(file){
  if(file!==oldArchive && !bookDownloads.includes(file))throw Error('Unknown Foundations download '+file);
  return 'content/foundations/releases/version-'+(file===oldArchive?'2':'3')+'/'+file;
}
export function bookDownload(book,file,url=p=>p){
  const commit=book.manifest.delivery?.commit;
  return commit?'https://raw.githubusercontent.com/DongKaicheng/math-research-atlas/'+commit+'/'+assetPath(file):
    url(project+'editions/version-'+(file===oldArchive?'2':'3')+'/'+file);
}
export async function readingUnits(dir){
  const catalogue=JSON.parse(gunzipSync(await readFile(path.join(dir,'native/index.json.gz')))).catalogue;
  return catalogue.filter(unit=>unit.route!==project+'reader/title/').map(({route})=>{
    const name=route.split('/').at(-2);
    const slug=route.startsWith(project+'reader/') && !name.startsWith('part-')?'front-'+name:name;
    return {slug,route};
  });
}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const assert=(ok,msg)=>{if(!ok)throw Error('Foundations formal edition: '+msg);};

async function pathsUnder(directory,sub=''){
  const out=[];
  for(const entry of await readdir(path.join(directory,sub),{withFileTypes:true})){
    const name=sub?sub+'/'+entry.name:entry.name;
    if(entry.isDirectory())out.push(...await pathsUnder(directory,name));
    else {assert(entry.isFile(),'unexpected non-file '+name);out.push(name);}
  }
  return out.sort();
}

export async function sourceRecords(dir){
  const files=(await readdir(dir,{withFileTypes:true})).filter(e=>e.isFile()&&e.name!=='current.json').map(e=>e.name);
  files.push(...(await pathsUnder(path.join(dir,'native'))).map(n=>'native/'+n));
  const rows=[];
  for(const file of files.sort()){
    const bytes=await readFile(path.join(dir,file));
    rows.push({file,bytes:bytes.length,sha256:digest(bytes)});
  }
  return rows;
}

export async function fixedRecord(output){
  const names=[];
  for(const stem of ['editions/sealed-1097','editions/sealed-1174','versions/1','versions/2']){
    const root=path.join(output,'projects/foundations',stem);
    for(const name of await pathsUnder(root))names.push('projects/foundations/'+stem+'/'+name);
  }
  const hash=createHash('sha256');let total=0;
  for(const name of names.sort()){
    const bytes=await readFile(path.join(output,name));
    hash.update(JSON.stringify([name,bytes.length,digest(bytes)])+'\n');
    total+=bytes.length;
  }
  return {files:names.length,bytes:total,sha256:hash.digest('hex')};
}

export async function loadBookVersion(dir,pointer){
  assert(pointer.schemaVersion===2 && pointer.project==='foundations' && pointer.edition==='version-3' && pointer.revision===3,'unexpected current pointer');
  const date=pointer.publishedAt;
  const validDate=typeof date==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().replace('.000Z','Z')===date;
  assert((pointer.state==='candidate' && date===null) || (pointer.state==='published' && validDate),'publication state or timestamp');
  const folder=path.join(dir,'releases','version-3');
  const raw=await readFile(path.join(folder,'edition.json'));
  assert(digest(raw)===pointer.editionManifestSha256,'version 3 edition hash');
  const manifest=JSON.parse(raw);
  assert(manifest.schemaVersion===1 && manifest.revision===3 && manifest.edition==='version-3' && manifest.proofSeal==='sealed-1174','edition identity');
  assert(!manifest.delivery || manifest.delivery.kind==='github-raw' && /^[a-f0-9]{40}$/.test(manifest.delivery.commit),'immutable asset delivery');
  assert(JSON.stringify(manifest.readerReceipt?.chapters?.map(({slug,route})=>({slug,route})))===JSON.stringify(await readingUnits(dir)) &&
    manifest.readerReceipt.chapters.every(c=>/^[a-f0-9]{64}$/.test(c.sha256)),'public reading units in manuscript order');
  assert(pointer.changeSummary===manifest.changeSummary && typeof manifest.changeSummary==='string' && manifest.changeSummary.length>0,'version description');
  assert(JSON.stringify(manifest.sources)===JSON.stringify(await sourceRecords(dir)),'active mathematical source hashes');
  assert(Array.isArray(manifest.downloads) && JSON.stringify(manifest.downloads.map(x=>x.file))===JSON.stringify(bookDownloads),'required public book files');
  const payloads=[];
  for(const row of manifest.downloads){
    const file=path.join(folder,row.file);
    assert((await lstat(file)).isFile(),'expected regular download');
    const bytes=await readFile(file);
    assert(bytes.length===row.bytes && digest(bytes)===row.sha256,'download manifest '+row.file);
    payloads.push([row.file,bytes]);
  }
  const old=path.join(dir,'releases','version-2');
  const oldRaw=await readFile(path.join(old,'archive.json'));
  assert(digest(oldRaw)===manifest.previousArchiveSha256,'frozen public version 2 manifest');
  const history=JSON.parse(oldRaw);
  const oldFile=oldArchive;
  const archive=await readFile(path.join(old,oldFile));
  assert(history.revision===2 && history.sourceCommit==='b35bfe617c5871122c728b878e4cabe1887d0354' &&
    history.snapshot.file===oldFile && history.snapshot.bytes===archive.length && history.snapshot.sha256===digest(archive),'public version 2 snapshot');
  const previousBytes=await readFile(path.join(old,'current.json'));
  assert(digest(previousBytes)===history.previousPointerSha256,'prior public current pointer');
  assert(digest(await readFile(path.join(dir,'../history/foundations/v2.json')))===history.atlasBundleSha256,'prior atlas history');
  return {pointer,manifest,raw,payloads,history,oldRaw,archive,previous:JSON.parse(previousBytes),root:versionRoot};
}

export async function emitBookVersion({book,output,emit,url,origin,base}){
  const observed=await fixedRecord(output);
  const profile=base==='/math-research-atlas'&&origin==='https://dongkaicheng.github.io/math-research-atlas'?'legacy':
    !base&&origin==='https://openmath-atlas.org'?'custom':null;
  if(profile)assert(JSON.stringify(observed)===JSON.stringify(book.history.fixedOutputs[profile]),'historical fixed pages '+profile);
  if(profile==='custom'){
    for(const entry of book.manifest.readerReceipt.chapters){
      const page=await readFile(path.join(output,entry.route.slice(1),'index.html'),'utf8');
      const resource=presentationResource(page);
      const original=resource ? restoreMathPresentation(page,await readFile(path.join(output,resource))) : page;
      const source=projectBookFeedback(original,entry.route,book,url,true);
      assert(digest(source)===entry.sha256,'offline source bound to online chapter '+entry.slug);
    }
  }
  const older=project+'editions/version-2/';
  const editionLink=(route,caption)=>link(url(route),caption);
  function page(route,title,content){
    return foundationsShell(route,title,'<article id="main-content" class="wrap document-page"><h1>'+escape(title)+'</h1>'+content+'</article>',
      {url,canonical:origin+route,description:title,layout:'foundations-edition'});
  }
  const pageRoute=book.root,alias=project+'versions/3/';
  await emit(older.slice(1)+'archive.json',book.oldRaw);
  if(!book.manifest.delivery)await emit(older.slice(1)+book.history.snapshot.file,book.archive);
  await emit(older.slice(1)+'index.html',page(older,'Foundations, version 2',
    '<p>The public reading as of 27 November 2026 used proof seal 1174. This archive preserves the later public source snapshot used immediately before version 3.</p><p>'+
    editionLink(project+'editions/sealed-1174/','Fixed seal 1174 and its original PDF')+' · '+link(bookDownload(book,book.history.snapshot.file,url),'Download version 2 public sources, chapters and Tags')+
    ' · '+editionLink(older+'archive.json','Source and output checksums')+'</p>'));
  if(!book.manifest.delivery)for(const [name,bytes] of book.payloads)await emit(pageRoute.slice(1)+name,bytes);
  await emit(pageRoute.slice(1)+'edition.json',book.raw);
  const state=book.pointer.state==='published'?'Published '+escape(book.pointer.publishedAt.slice(0,10)):'Release candidate';
  const cards=book.manifest.downloads.map((v,i)=>'<li>'+link(bookDownload(book,v.file,url),i===0?'Original English reader (PDF)':'Offline English HTML source and assets (ZIP)')+
    ' · '+v.bytes.toLocaleString('en-US')+' bytes · SHA-256 <code style="overflow-wrap:anywhere">'+v.sha256+'</code></li>').join('');
  await emit(pageRoute.slice(1)+'index.html',page(pageRoute,'Foundations, version 3','<p>'+state+'</p><p>'+escape(book.pointer.changeSummary)+
    '</p><p>'+editionLink(indexedDownloadRoute,'Download the English PDF with corrected index and bookmarks')+' · '+editionLink(companionRoute,'Browse the reading companion')+'</p><ul>'+cards+'</ul><p>For cited page numbers and named destinations in the original manuscript, use the '+
    editionLink(project+'editions/sealed-1174/reader-en.pdf','seal 1174 English PDF')+'.</p><p>'+editionLink(pageRoute+'edition.json','Version 3 source and download checksums')+
    ' · '+editionLink(older,'Version 2 archive')+' · '+editionLink(project+'versions/1/','Version 1')+'</p>'));
  await emit(alias.slice(1)+'index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+
    escape(origin+pageRoute)+'"><title>Foundations version 3</title></head><body><main><h1>Foundations version 3</h1><p>'+
    editionLink(pageRoute,'Open the fixed edition')+'</p></main><script>location.replace('+JSON.stringify(url(pageRoute))+'+location.search+location.hash);</script></body></html>');
  const companion = await emitReadingCompanion({book,emit,url,origin,pdfURL:bookDownload(book,bookDownloads[0],url),zipURL:bookDownload(book,bookDownloads[1],url)});
  return [pageRoute,alias,older,companion];
}
