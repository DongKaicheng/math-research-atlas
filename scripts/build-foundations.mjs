import {loadVersion4, emitVersion4} from './foundations-version4.mjs';
import {createHash} from 'node:crypto';
import {loadBookVersion,emitBookVersion,projectBookFeedback} from './foundations-book-version.mjs';
import {lstat, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {buildFoundationsUpdate, loadFoundationsUpdate} from './build-foundations-update.mjs';
import {prepareMathPresentation,scriptPath} from './foundations-math-delivery.mjs';
import {augmentFoundationsLogic} from './build-foundations-logic.mjs';
import {foundationsBookRoute, retiredFoundationsRoutes} from './build-foundations-web.mjs';
import {createFoundationsNative, loadFoundationsNative, loadHistoricalStatements} from './build-foundations-native.mjs';
import {bindReviewedProofs, createProofDependencies} from './build-foundations-dependencies.mjs';
import {restoreFoundationsPdfCaptions} from './foundations-reading-editor.mjs';
import {link, searchRoute} from './foundations-layout.mjs';
import {tagRoute} from './foundations-tag-register.mjs';
import {companionRoute,indexedDownloadRoute} from './foundations-reading-companion.mjs';

const edition = 'sealed-1097';
const editionManifest = 'ca3238c1f7a5f15f97bc2d976133e07796c0a0839796731772af0f86109a0b2d';
const baseCommit = '84e46f292e4148410c802fdd89ec46bf7120943c';
const sourceManifest = '536c23ab4231ffb68955e69b905aeda8ab9abeda3a213e38efe688fbe6619b7e';
const pdfDigest = '5b22c1fddd04e3196989eeb7ce72f06caaa587bbdcb41600f62297c8a218b333';
const prefix = 'projects/foundations/editions/'+edition+'/';
const editionPage = prefix+'edition.json';
const publicHome = '/projects/foundations/';
const reader = prefix+'reader-en.pdf';
const heldIds = ['NAG-001586','NAG-001587','NAG-001831','NAG-001832','NAG-001990','NAG-002360','NAG-002484'];
const idPattern = /^NAG-[0-9]{6}$/;
const digestPattern = /^[a-f0-9]{64}$/;
const privacy = /\/workspace\/|\/home\/agent\/|libfile_|private_library_readback|review_en\.md|recovery_private_en|preview_check_input_en|BEGIN [A-Z ]*PRIVATE KEY/i;
const sha = b=>createHash('sha256').update(b).digest('hex');

function requireFact(condition, message) {
  if (!condition) throw Error('Foundations release: '+message);
}

function allowed(name) {
  return name===prefix+'reader.css' ||
    /^r\/NAG-[0-9]{6}\/index\.html$/.test(name) ||
    /^projects\/foundations\/(?:index\.html|coverage\/index\.html|chapters\/[a-z0-9-]+\/index\.html)$/.test(name) ||
    name===reader || name===editionPage ||
    (name.startsWith(prefix+'proofs/') && /^NAG-[0-9]{6}-(?:reader\.jpg|[1-9][0-9]*\.png)$/.test(path.posix.basename(name)) &&
     path.posix.dirname(name)===prefix+'proofs');
}

async function regular(file) {
  requireFact((await lstat(file)).isFile(),'expected a regular file');
  return readFile(file);
}

async function inventory(dir, rel='') {
  requireFact((await lstat(dir)).isDirectory(),'payload directory or symlink');
  const files=[];
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    requireFact(!entry.isSymbolicLink(),'symlink in edition payload');
    const name=rel+entry.name;
    if (entry.isDirectory()) files.push(...await inventory(path.join(dir,entry.name),name+'/'));
    else {
      requireFact(entry.isFile(),'nonregular edition payload member');
      files.push(name);
    }
  }
  return files;
}

async function verifiedFile(file,row) {
  const bytes=await regular(file);
  requireFact(bytes.length===row.bytes && sha(bytes)===row.sha256,'file hash mismatch for '+(row.path??'search index'));
  return bytes;
}

async function optionalRegular(file) {
  try { return await regular(file); }
  catch (error) { if (error.code==='ENOENT') return null; throw error; }
}

export async function loadFoundationsRelease(root,{previousFoundationsFixture=false}={}) {
  const dir=path.join(root,'content','foundations');
  const selection=await optionalRegular(path.join(dir,'current.json'));
  let requested = selection ? JSON.parse(selection) : null;
  if(previousFoundationsFixture && requested?.revision===4)requested=JSON.parse(await regular(path.join(dir,'releases','version-4','previous.json')));
  const earlier = requested?.revision > 1
    ? await regular(path.join(dir,'releases','sealed-1174','previous.json'))
    : selection;
  const current = earlier ? JSON.parse(earlier) : null;
  if (current) {
    requireFact(current.schemaVersion===1 && current.project==='foundations' && current.edition===edition &&
      current.revision===1 && current.editionManifestSha256===editionManifest &&
      /^\d{4}-\d{2}-\d{2}$/.test(current.releaseDate) &&
      new Date(current.releaseDate+'T00:00:00Z').toISOString().startsWith(current.releaseDate) &&
      typeof current.changeSummary==='string' && current.changeSummary.length>0 && !privacy.test(current.changeSummary),
      'invalid current edition pointer');
  }
  const release=path.join(dir,'releases',edition);
  const manifestBytes=await optionalRegular(path.join(release,'manifest.json'));
  if (!manifestBytes) {
    requireFact(!current,'current edition has no manifest');
    return null;
  }
  requireFact(sha(manifestBytes)===editionManifest,'frozen manifest hash mismatch');
  const manifest=JSON.parse(manifestBytes);
  requireFact(manifest.schemaVersion===1 && manifest.project==='foundations' && manifest.edition===edition &&
    manifest.revision===1 && manifest.baseCommit===baseCommit &&
    manifest.sourceManifestSha256===sourceManifest && manifest.pdfSha256===pdfDigest,'invalid manifest identity');
  const names=new Set();
  for (const f of manifest.files) {
    requireFact(allowed(f.path) && !names.has(f.path) && Number.isSafeInteger(f.bytes) && f.bytes>0 &&
      digestPattern.test(f.sha256),'invalid payload manifest row');
    names.add(f.path);
  }
  const payload=path.join(release,'payload');
  const actual=await inventory(payload);
  requireFact(actual.length===names.size && actual.every(n=>names.has(n)),'unlisted or missing payload members');
  const pdf=manifest.files.find(f=>f.path===reader);
  requireFact(pdf?.sha256===pdfDigest,'wrong reader PDF');
  const contents=new Map();
  for (const file of manifest.files) {
    const bytes=await verifiedFile(path.join(payload,file.path),file);
    if (file.path.endsWith('.html') || file.path.endsWith('.json') || file.path.endsWith('.css')) {
      const text=bytes.toString('utf8');
      requireFact(!privacy.test(text),'private control content in '+file.path);
      if (file.path.endsWith('.html'))
        requireFact(!/<meta name="robots"|private (?:local )?preview|awaiting.owner.approval/i.test(text),
          'private page markup in frozen edition');
    }
    contents.set(file.path,bytes);
  }
  const meta=JSON.parse(contents.get(editionPage));
  requireFact(meta.publicationRevision===1 && !Object.hasOwn(meta,"previewOnly") && meta.edition===edition && meta.sourceManifestSha256===sourceManifest &&
    meta.reader.sha256===pdfDigest && meta.reader.path==='/'+reader && meta.reader.pages===2147,'wrong edition ties');
  const counts=meta.counts;
  requireFact(counts.accepted===1097 && counts.wholeHtml===1090 && counts.held===7 &&
    counts.historicalLedgerGaps===82,'unexpected sealed accounting');
  const followup=meta.reader33.followup;
  const expected={exact_present_mechanically_unmatched:617,duplicate_continuation_or_non_result:118,
    confirmed_omission:5,narrower_present:4,unknown:590};
  requireFact(followup.windows===1334 && followup.unresolved_windows_are_theorem_count===false &&
    followup.categories.length===5 && new Set(followup.categories.map(r=>r.key)).size===5 &&
    followup.categories.every(r=>expected[r.key]===r.count),'Reader 33 partition drift');
  const chapter8=meta.reader33.chapter8_recovery;
  const omissions=['8.5.4L','8.Q5.1','8.Q5.RA.2','8.Q5.RB.2','8.Q5.RC.2'];
  requireFact(chapter8.whole_placement_ready===0 && chapter8.rows.length===omissions.length &&
    new Set(chapter8.rows.map(r=>r.reader_id)).size===omissions.length &&
    chapter8.rows.every(r=>omissions.includes(r.reader_id) && !r.whole_placement_ready),
    'historical item incorrectly promoted');
  requireFact(Object.keys(meta.acceptedExportHolds).sort().join()===heldIds.join(),'unexpected export holds');
  for (const [id,hold] of Object.entries(meta.acceptedExportHolds)) {
    const text=contents.get('r/'+id+'/index.html').toString('utf8');
    requireFact(hold.htmlProofAvailable===false && text.includes('full HTML proof unavailable') &&
      !text.includes('Full selected proof · exact TeX'),'unbound full proof in '+id);
    const witness=hold.verifiedReaderDestination;
    if (witness) {
      requireFact(Number.isInteger(witness.page) && witness.page>0 && witness.page<=meta.reader.pages &&
        text.includes('/'+reader+'#nameddest='+encodeURIComponent(witness.destination)),
      'unbound PDF witness in '+id);
    } else requireFact(text.includes('No exact same-edition PDF destination has been verified.'),
      'missing PDF limit in '+id);
  }
  const searchBytes=await verifiedFile(path.join(release,'search.json'),manifest.search);
  requireFact(!privacy.test(searchBytes.toString('utf8')),'private control content in search');
  const rows=JSON.parse(searchBytes);
  const ids=new Set();
  for (const row of rows) {
    requireFact(idPattern.test(row.id) && row.project==='foundations' && row.link==='/r/'+row.id+'/' &&
      !ids.has(row.id) && names.has(row.link.slice(1)+'index.html'),'invalid Foundations search row');
    ids.add(row.id);
  }
  requireFact(ids.size===1205 && [...names].filter(n=>n.startsWith('r/')).length===ids.size,
    'missing or extra exact IDs');
  const dependencyReview = current ? JSON.parse(await regular(path.join(dir,'dependency-review.json'))) : null;
  const proofCoverageReview = current ? JSON.parse(await regular(path.join(dir,'proof-coverage-review.json'))) : null;
  const [tagRegistry,manuscriptGapTypes,historicalGapTypes] = current ? await Promise.all(
    ['manuscript-tags','manuscript-gap-types','historical-gap-types'].map(async name=>JSON.parse(await regular(path.join(dir,name+'.json'))))) : [];
  const native = current ? bindReviewedProofs(await loadFoundationsNative(path.join(dir,'native'),pdfDigest),dependencyReview) : null;
  const loaded = await augmentFoundationsLogic(root,{current, manifest, manifestBytes, meta, contents, rows, native, dependencyReview,
    proofCoverageReview,tagRegistry,manuscriptGapTypes,historicalGapTypes});
  if (current) loaded.historicalStatements = loadHistoricalStatements(loaded,
    await regular(path.join(dir,'historical-gap-statements.json')));
  if (requested?.revision > 1) {
    if(requested.revision===4) loaded.version4=await loadVersion4(dir,requested);
    if(requested.revision>=3) loaded.bookVersion=await loadBookVersion(dir,loaded.version4?.previous ?? requested);
      loaded.update = await loadFoundationsUpdate(dir,loaded.bookVersion?.previous ?? requested,loaded);
    loaded.activeReadingLocators=JSON.parse(await regular(path.join(dir,'active-reading-locators-1174.json')));
    loaded.bodyTagRegistrations=JSON.parse(await regular(path.join(dir,'body-tag-registrations.json')));
    loaded.activeProseEdits=JSON.parse(await regular(path.join(dir,'active-prose-edits.json')));
    loaded.chapterIntroductions=JSON.parse(await regular(path.join(dir,'chapter-introductions.json')));
    loaded.reviewedChapterProjection=JSON.parse(await regular(path.join(dir,'reviewed-chapter-22.json')));
    loaded.reviewedChapter23Projection=JSON.parse(await regular(path.join(dir,'reviewed-chapter-23.json')));
    loaded.reviewedChapter24Projection=JSON.parse(await regular(path.join(dir,'reviewed-chapter-24.json')));
  }
  return loaded;
}

function stablePath(name) {
  return '/'+name.slice(0,-'index.html'.length);
}

function fixedPath(route) {
  return '/'+prefix+(route.startsWith(publicHome) ? route.slice(publicHome.length) : route.slice(1));
}

export function renderFoundationsPage(html, url, origin, fixed) {
  const rendered = html
    .replace(/(<link rel="canonical" href=")(\/[^"]*)"/g,(_,tag,route)=>
      tag+origin+(fixed ? fixed.get(route) : route)+'"')
    .replace('</head>',(fixed ? '<meta name="robots" content="noindex,follow">' : '')+'</head>')
    .replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g,(_,attr,href)=>{
      const [route,fragment]=href.split('#',2);
      return attr+'="'+url(fixed?.get(route) ?? route)+(fragment===undefined?'':'#'+fragment)+'"';
    });
  return fixed ? rendered : rendered.replace(/\baction="(\/(?!\/)[^"]*)"/g,(_,route)=>`action="${url(route)}"`);
}

export function prepareFoundationsRelease(release) {
  const {current}=release;
  const native=current ? createFoundationsNative(release,createProofDependencies(release)) : null;
  const projection=release.update && native ? buildFoundationsUpdate(release.update,native,release) : null;
  for (const route of projection?.active.keys() ?? []) native.pages.defer(route,projection.active.getRenderer(route));
  // A bound independent reading accompanies the exact current sealed record;
  // it never replaces its statement, proof, status or fixed-edition page.
  for (const [id,renderReading] of native?.sealedReadings ?? []) {
    const route=tagRoute(id),original=native.pages.getRenderer(route);
    native.pages.defer(route,()=>{
      const page=original?.(),marker='<section id="tag-statement">';
      requireFact(page && page.split(marker).length===2 && page.includes('id="foundations-exact-proof"'),
        'missing exact sealed source statement or proof for '+id);
      const reading='<section class="tag-independent-reading"><h2>Standalone reading</h2>'+renderReading()+
        '<p class="book-note">'+link('#tag-statement','Statement in seal 1174')+' · '+
        link('#foundations-exact-proof','Complete proof in seal 1174')+'</p></section>';
      return page.replace(marker,reading+marker);
    });
  }
  for (const [id,context] of native?.appendixISupplementTagReadings ?? []) {
    const route=tagRoute(id),original=native.pages.getRenderer(route);
    native.pages.defer(route,()=>{
      const page=original?.();
      const closing='</main>';
      requireFact(page && page.split(closing).length===2, 'missing active Appendix I Tag reading '+id);
      return page.replace(closing,'<section aria-label="Appendix I source passages">'+context+'</section>'+closing);
    });
  }
  // Add reverse links only after choosing the active Tag page, including seal 1174 overlays.
  for (const [id, occurrences] of native?.bodyReuses ?? []) {
    const route=tagRoute(id);
    const original=native.pages.getRenderer(route);
    const citation=/<section id="citation"[^>]*>[\s\S]*?<\/section>/;
    const links=occurrences.map(({href,label,proofHref})=>'<li>'+link(href,label)+
      (proofHref ? ' · '+link(proofHref,'Complete containing proof') : '')+'</li>').join('');
    native.pages.defer(route,()=>{
      const page=original?.();
      requireFact(page && citation.test(page), 'missing active citation section for '+id);
      return page.replace(citation, section=>
        section.replace('</section>','<h3>Other occurrences</h3><ul>'+links+'</ul></section>'));
    });
  }
  if (projection) {
    native.pages.transform((page,route)=>{
      const tag=route.startsWith('/r/') && idPattern.test(route.slice(3,-1));
      return tag || route.startsWith(publicHome+'chapters/')
        ? restoreFoundationsPdfCaptions(page,release.update.readerPath,native.destinations) : page;
    });
  }
  const retired=native ? retiredFoundationsRoutes(release,projection?.proofBookmarks) : new Map();
  for (const [route,page] of native?.redirects ?? []) retired.set(route,page);
  return {native,projection,retired};
}

export async function buildFoundationsRelease({release, output, url, origin, base}) {
  if (!release) return {rows:[],routes:[],indexableRoutes:[]};
  const {contents,current}=release;
  const {native,projection,retired}=prepareFoundationsRelease(release);
  const pages=path.join(output,'projects','foundations');
  const allowedExisting=new Set(['index.html','acknowledgements/index.html','versions/0/index.html']);
  requireFact((await inventory(pages)).every(n=>allowedExisting.has(n)),'unexpected Foundations output collision');
  const html = [...contents.keys()].filter(name=>name.endsWith('/index.html'));
  const fixed = new Map(html.map(name=>[stablePath(name),fixedPath(stablePath(name))]));

  async function emit(name, bytes) {
    const dest=path.join(output,name);
    requireFact(!(await optionalRegular(dest)), 'route or file collides with existing output '+name);
    await mkdir(path.dirname(dest),{recursive:true});
    await writeFile(dest,bytes);
  }
  const collaborationTags=new Set((native?.rows ?? []).filter(row=>['open','partial','conditional','comparison','pending'].includes(row.status)).map(row=>row.id));
  const presentations=new Set();
  async function emitCurrent(route,page) {
    if (release.bookVersion && [publicHome+'contents/',publicHome+'guide/',publicHome+'reader/'].includes(route)) {
      const entry = '<p class="reader-download">'+link(indexedDownloadRoute,'Download the indexed English PDF')+' · '+link(companionRoute,'Reading companion and bibliography')+'</p>';
      page = page.replace(/(<header class="page-intro">[\s\S]*?)<\/header>/, (_, intro) => intro+entry+'</header>');
    }
    const rendered=renderFoundationsPage(page,url,origin,null);
    const reading=release.bookVersion ? projectBookFeedback(rendered,route,release.bookVersion,url) : rendered;
    const tag=route.match(/^\/r\/(NAG-\d{6})\/$/)?.[1];
    const contextual=release.bookVersion && collaborationTags.has(tag)
      ? reading.replace(/(<nav class="tag-actions page-actions"[^>]*>[\s\S]*?)(<\/nav>)/,
        (_,links,close)=>links+'<a href="'+url(publicHome+'collaboration/#'+tag)+'">Collaborate on this Tag</a>'+close)
      : reading;
    const delivery=prepareMathPresentation(contextual,url);
    if(delivery.resource && !presentations.has(delivery.resource)){
      await emit(delivery.resource,delivery.bytes);
      presentations.add(delivery.resource);
    }
    await emit(route.slice(1)+'index.html',delivery.page);
  }
  for (const [name,bytes] of contents) {
    if (!name.endsWith('/index.html')) {
      await emit(name,bytes);
      if (!base) await emit('math-research-atlas/'+name,bytes);
      continue;
    }
    const route=stablePath(name);
    const text=bytes.toString('utf8');
    requireFact(text.includes('rel="canonical" href="'+route+'"'),'wrong canonical in frozen input '+name);
    await emit(fixed.get(route).slice(1)+'index.html',renderFoundationsPage(text,url,origin,fixed));
    if(native && route!==publicHome) {
      const activeText = native.pages.get(route) ?? retired.get(route);
      requireFact(activeText, 'missing current reading page for '+route);
      await emitCurrent(route,activeText);
    }
  }
  if (native) {
    // Do not materialize every rendered page before the first asynchronous write.
    for (const collection of [native.pages,retired]) {
      for (const route of collection.keys()) {
        if (!fixed.has(route)) await emitCurrent(route,collection.get(route));
      }
    }
    const rewrite = entries => Object.fromEntries(Object.entries(entries).map(([key,href])=>[key,url(href)]));
    const tagURLs = Object.fromEntries(Object.entries(native.tags).map(([id,record])=>[id,record.href]));
    await emit(foundationsBookRoute.slice(1)+'tags.json',JSON.stringify({tags:rewrite(tagURLs),
      destinations:rewrite(native.destinations),pages:rewrite(native.readerPages),pageLocationInfo:native.pageLocationInfo}));
  }
  if (presentations.size) {
    await emit(scriptPath.slice(1),await readFile(new URL('./foundations-math-presentation.js',import.meta.url)));
  }
  for (const [route,page] of projection?.frozen ?? []) {
    await emit(route.slice(1)+'index.html',renderFoundationsPage(page,url,origin,null).replace('</head>',
      '<meta name="robots" content="noindex,follow"></head>'));
  }
  if (projection) {
    const name=release.update.readerPath.slice(1);
    await emit(name,release.update.pdf);
    if (!base) await emit('math-research-atlas/'+name,release.update.pdf);
  }
  const versionRoute=publicHome+'versions/1/';
  const destination='/'+prefix;
  const redirect='<!doctype html><html lang="en"><head><meta charset="utf-8">'+
    '<meta name="robots" content="noindex,follow"><link rel="canonical" href="'+origin+destination+'">'+
    '<title>Foundations version 1</title></head><body><main><h1>Foundations version 1</h1>'+
    '<p><a href="'+url(destination)+'">Open the fixed edition</a></p></main>'+
    '<script>location.replace('+JSON.stringify(url(destination))+'+location.search+location.hash);</script></body></html>';
  await emit(versionRoute.slice(1)+'index.html',redirect);
  const editionRoutes=[];
  if (projection) {
    const newVersion=publicHome+'versions/2/';
    const target=release.update.fixed;
    const html=redirect.replaceAll(versionRoute,newVersion).replaceAll(destination,target)
      .replaceAll('Foundations version 1','Foundations version 2');
    await emit(newVersion.slice(1)+'index.html',html);
    editionRoutes.push(newVersion,...projection.frozen.keys());
  }
  if(release.bookVersion)editionRoutes.push(...await emitBookVersion({book:release.bookVersion,output,emit,url,origin,base}));
  if(release.version4)editionRoutes.push(...await emitVersion4({book:release.version4,native,output,url,origin}));
  const active = native ? [publicHome,...native.pages.keys()] : [];
  return {
    rows:native ? native.rows.map(({id,link,title,project,category,summary,coverage,keywords,body,status})=>
      ({id,link:url(link),title,project,category,summary,coverage,keywords,body,status})) : [],
    routes:[...fixed.values(),versionRoute,...editionRoutes,...active,...retired.keys()],
    // The reader root retains saved bookmarks but shares the contents canonical.
    // Search is a utility page; its individual results have permanent Tag URLs.
    indexableRoutes:[...active.filter(route=>route!==foundationsBookRoute&&route!==searchRoute),...(release.bookVersion?[companionRoute]:[]),...(release.version4?[publicHome+'proof-map/',release.version4.root]:[])],
  };
}
