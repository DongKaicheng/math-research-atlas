import {buildStaticBooks} from '../lib/avb-static-books.mjs';
import {compactSearchText} from '../lib/avb-search-vocabulary.mjs';
import {compactAvbStaticHTML} from './deliver-avb-edition.mjs';
import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {applicationsRoute, searchRoute, guidePath, localPath, localEdition, guideEdition, projectPath as P} from '../lib/avb-integration.mjs';
import {books, topicRoute} from '../lib/avb-theory-sources.mjs';
import {readerLayers, definitionAnchor} from '../lib/avb-reader-layers.mjs';
import {renderTheoryUnit} from '../lib/avb-theory-reader.mjs';
import {renderAvbR9Navigation} from '../assets/avb-r9-navigation.mjs';

const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean = value => value.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();

export async function buildSharedEditions({root, output, base, origin, loadPage, book, sections, records}) {
  const collection=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/reader-collection.json'),'utf8'));
  if(collection.editions.find(entry=>entry.path===book.manifest.fixedPath)?.manifestSHA256!==book.pointer.manifestSHA256)throw Error('Collection and R9 pointer disagree');
  for(const [file,expected] of Object.entries(collection.readerSources)){
    const bytes=await readFile(path.join(root,file));
    if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Stale reader projection source: '+file);
  }
  const localRoot=path.join(root,'public',localPath.slice(1));
  for(const route of [guidePath,localPath]) {
    const outputDir=path.join(output,route.slice(1));
    await mkdir(outputDir,{recursive:true});
    const folder=path.join(root,'public',route.slice(1));
    const manifestBytes=await readFile(path.join(folder,'manifest.json'));
    const entry=collection.editions.find(entry=>entry.path===route);
    if(!entry || entry.manifestSHA256!==createHash('sha256').update(manifestBytes).digest('hex'))throw Error('Stale collection source binding: '+route);
    const manifest=JSON.parse(manifestBytes);
    if(manifest.canonicalAdmission!==false)throw Error('Reader edition must retain its source admission scope');
    for(const file of manifest.files){
      if(!file.path || file.path.startsWith('/') || file.path.split('/').some(part=>!part||part==='..'||part==='.'))throw Error('Invalid fixed reader member');
      const bytes=await readFile(path.join(folder,file.path));
      if(bytes.length!==file.bytes||createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw Error('Frozen reader file changed: '+file.path);
    }
    await cp(folder,outputDir,{recursive:true});
  }
  const localLabels=JSON.parse(await readFile(path.join(localRoot,'labels.json'),'utf8'));
  const routeList=[guidePath+'/',localPath+'/',applicationsRoute,searchRoute];
  const localChapters = JSON.parse(await readFile(path.join(localRoot,'chapters.json'),'utf8'));
  await cp(path.join(root,'assets/avb-static-math.css'),path.join(output,'assets/avb-static-math.css'));
  routeList.push(...await buildStaticBooks({root,output,book,localChapters,origin}));
  const labels=(project,edition,index) => Object.entries(index).map(([label,entry])=>{
    const href=entry.href;
    if(typeof href!=='string'||!href.startsWith(P+'/'))throw Error('Unbound source label '+label);
    return {source:project,edition,identity:'Edition label',label,title:(entry.title??'') || (entry.kind+' '+entry.number+' · '+href.split('/chapters/')[1]?.split('/')[0]?.replaceAll('_',' ')),href,proofHref:entry.proofHref};
  });
  const naRows=labels('NA_ANALYTIC_ARAK',localEdition,localLabels);
  const avbRows=labels('AVB',book.manifest.edition,book.labels);
  const guideRows=sections.flatMap(s=>{
    const ids=new Set([s.id,...[...s.html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])]);
    return [...ids].map(label=>({source:'Common guide',edition:guideEdition,identity:'Edition label',label,title:s.title,href:guidePath+'/#'+label}));
  });
  // Index the complete text between semantic anchors in both books. A chapter
  // entry covers its preamble and any unlabelled chapter, including appendices.
  async function indexChapters(chapters, rows, source, edition) {
    const byLabel=new Map(rows.map(row=>[row.label,row]));
    for(const chapter of chapters){
      const raw=await readFile(path.join(output,chapter.route.slice(1),'index.html'),'utf8');
      const fragment=raw.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1] || raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || raw;
      const chapterRow={source,edition,identity:'Chapter',label:chapter.slug,title:chapter.title,href:chapter.route};
      rows.push(chapterRow);
      let start=0, preceding=chapterRow;
      for(const match of fragment.matchAll(/\bid="([^"]+)"/g)){
        const row=byLabel.get(match[1]);
        if(!row||row.href.split('#')[0]!==chapter.route)continue;
        preceding.text=clean(fragment.slice(start,match.index));start=match.index;preceding=row;
      }
      preceding.text=clean(fragment.slice(start));
    }
  }
  await indexChapters(localChapters,naRows,'NA_ANALYTIC_ARAK',localEdition);
  await indexChapters(book.chapters,avbRows,'AVB',book.manifest.edition);
  for(const row of guideRows){
    const section=sections.find(s=>s.id===row.label);
    if(section)row.text=clean(section.html);
  }
  const canonical=records.map(r=>({source:'AVB',edition:'v1.0.0',identity:'Permanent ID',label:r.id,title:r.title+' · '+r.label,href:P+'/results/'+r.id+'/'}));
  const rows=[...guideRows,...naRows,...avbRows,...canonical];
  routeList.push(...new Set(naRows.map(row=>row.href.split('#')[0])));
  const searchIndex=sections.map(s=>({title:s.title,summary:'Common guide · '+s.title,keywords:['local Arakelov geometry','adelic Riemann–Roch',s.id],body:clean(s.html).slice(0,2500),link:base+guidePath+'/#'+s.id,category:'research',project:'adelic-riemann-roch'}));
  const a=(url,title)=>'<a href="'+esc(base+url)+'">'+esc(title)+'</a>';
  const nav=renderAvbR9Navigation({base,route:'/theory/'});
  async function page(route,title,lead,article,extra=''){
    const content='<main id="main-content" class="wrap avb-page avb-r9-page"><nav class="breadcrumbs" aria-label="Breadcrumb">'+a(P+'/','Analytic Arakelov Geometry and Adelic Riemann–Roch')+'</nav>'+nav+'<article class="avb-article avb-r9-article avb-shared-text"><header class="avb-r9-heading"><h1>'+esc(title)+'</h1><p>'+esc(lead)+'</p></header>'+article+'</article></main>';
    const html=loadPage(title,lead,content,route,'<link rel="stylesheet" href="'+base+'/assets/avb-r9.css">'+extra);
    const dir=path.join(output,route.slice(1));await mkdir(dir,{recursive:true});await writeFile(path.join(dir,'index.html'),html);
    searchIndex.push({title,summary:lead,keywords:['Arakelov geometry','applications','proof'],link:base+route,category:'research',project:'adelic-riemann-roch'});
  }
  const topicAssets='<link rel="stylesheet" href="'+base+'/assets/avb-r9.css"><link rel="stylesheet" href="'+base+'/assets/avb-theory-atlas.css"><script defer src="'+base+'/assets/avb-katex.min.js"></script><script defer src="'+base+'/assets/avb-theory-atlas.js"></script>';
  const topicRows=[];
  for(const [code,volume] of Object.entries(books)){
    for(const unit of volume.topics){
      const route=topicRoute(unit);
      const breadcrumb='<nav class="breadcrumbs" aria-label="Breadcrumb">'+a(P+'/','Arakelov geometry')+' / '+a(P+'/theory/','Theory')+' / '+a(P+'/theory/#book-'+code,volume.short)+'</nav>';
      const article='<main id="main-content" class="wrap avb-page avb-r9-page">'+breadcrumb+nav+'<article class="avb-article avb-r9-article avb-atlas-topic">'+renderTheoryUnit({base},code,unit)+'</article></main>';
      const target=path.join(output,route.slice(1));
      await mkdir(target,{recursive:true});
      const html=loadPage(unit.title,unit.overview,article,route,topicAssets);
      await writeFile(path.join(target,'index.html'),compactAvbStaticHTML(html,new URL(base+route,origin).href));
      routeList.push(route);
      searchIndex.push({title:unit.title,summary:unit.overview,keywords:[volume.short,volume.edition,'Theory'],link:base+route,category:'research',project:'adelic-riemann-roch'});
      topicRows.push({source:volume.name,edition:volume.edition,identity:'Theory and proof diagram',label:unit.title,title:unit.overview,text:unit.statement,href:route});
    }
  }
  const definitions=readerLayers.flatMap(layer=>layer.definitions.map(def=>{
    const href=P+'/theory/#'+definitionAnchor(def);
    searchIndex.push({title:def.term,summary:layer.title,keywords:['Definition',layer.short],body:def.body,link:base+href,category:'research',project:'adelic-riemann-roch'});
    return {source:'Theory',edition:'Current reader',identity:'Definition',label:def.term,title:layer.title,text:def.body,href};
  }));
  rows.unshift(...definitions,...topicRows);
  const applications=sections.find(s=>s.id==='applications');
  if(!applications)throw Error('Missing applications in the shared reader');
  const routesByExample={'point-quotient':'point-and-regulator','projective-line':'projective-line-calculations'};
  const cases=Object.entries(routesByExample).map(([id,slug])=>{
    const unit=books.guide.topics.find(t=>t.slug===slug);
    return '<section id="'+id+'"><h2>'+a(topicRoute(unit),unit.title)+'</h2><p>'+esc(unit.overview)+'</p></section>';
  }).join('');
  await page(applicationsRoute,'Worked applications','At the arithmetic point the product formula makes the degree independent of the rational section. On the arithmetic projective line with its standard metrics, the Euler–Todd correction contributes −1/24 to the determinant degree at twist zero.', '<div id="applications">'+cases+'</div><section id="structural-obstructions"><h2>Structural obstructions</h2><p>'+a(guidePath+'/#structural-obstructions','Energy, characteristic periods and failure of actual return')+'</p></section><p>'+a(guidePath+'/#applications','Complete guide and references')+' · '+a(P+'/collaboration/?problem=arithmetic-point-computation#task-arithmetic-point-computation','Audit the arithmetic-point calculation')+'</p>');
  const groups=[...new Set(rows.map(x=>x.source+' · '+x.edition))];
  await page(searchRoute,'Search the two monographs and the permanent records','Search the reading text, source labels, permanent numbers or chapter titles. Each result opens its named edition.', 
    '<label for="joint-query">Search</label><input type="search" id="joint-query" autocomplete="off"><label for="joint-source">Source and edition</label><select id="joint-source"><option value="">All editions</option>'+groups.map(g=>'<option>'+esc(g)+'</option>').join('')+'</select><p role="status" id="joint-count"></p><ol id="joint-results"></ol><noscript>'+a(P+'/results/catalogue/','Permanent record catalogue')+' · '+a(localPath+'/','Local reader')+' · '+a(book.manifest.fixedPath+'/','Adelic reader')+' · '+a(guidePath+'/','Common guide')+'</noscript>',
    '<link rel="preload" as="fetch" crossorigin="anonymous" id="joint-index" href="'+base+searchRoute+'records.json"><script defer src="'+base+'/assets/avb-integration-search.js"></script>');
  for(const row of rows)if(typeof row.text==='string')row.text=compactSearchText(row);
  await writeFile(path.join(output,searchRoute.slice(1),'records.json'),JSON.stringify(rows));
  return {routes:routeList,indexableRoutes:routeList,searchIndex};
}
