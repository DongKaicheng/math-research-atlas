import {readFileSync} from 'node:fs';
import {guidePath, localPath, projectPath} from './avb-reader-paths.mjs';
import {localTheories} from './avb-local-theories.mjs';
import {adelicTheories} from './avb-adelic-theories.mjs';
import {sharedTheories} from './avb-shared-theories.mjs';

export const atlasPath = projectPath+'/theory/';
const read = (file) => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const json = file => JSON.parse(read(file));
const kinds = new Set(['principal','theorem','proposition','corollary','lemma','example','definition','hypothesis']);
const blockClasses = new Set([...kinds,'assumption','notation']);
const sourceDirs = {
  NA:'public'+localPath,
  R9:'content/adelic-riemann-roch/monographs/r9-2026-12-03',
};
export const books = {
  NA:{name:'Local analytic Arakelov geometry',short:'Local theory',edition:'Core Revision02',path:localPath+'/',topics:localTheories},
  R9:{name:'Adelic Riemann–Roch',short:'Adelic theory',edition:'R9',path:projectPath+'/monograph/editions/r9-2026-12-03/',topics:adelicTheories},
  guide:{name:'Local and global comparisons',short:'Comparisons',edition:'Common guide',path:guidePath+'/',topics:sharedTheories},
};
const byShort = new Map();
for(const [code,book] of Object.entries(books)){
  book.code=code;
  for(const unit of book.topics){
    if(byShort.has(unit.slug)||!/^[-a-z0-9]+$/.test(unit.slug))throw Error('Conflicting theory URL '+unit.slug);
    byShort.set(unit.slug,unit);
  }
}
export const topicRoute = unit => atlasPath+unit.slug+'/';
const guides=json('public'+guidePath+'/sections.json');
const guideLabels=Object.fromEntries(guides.flatMap(s=>[...s.html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],{href:guidePath+'/#'+m[1],title:s.title,kind:'guide'}])));
const index={NA:json(sourceDirs.NA+'/labels.json'),R9:json(sourceDirs.R9+'/labels.json'),guide:guideLabels};
export function source(code,key){
  const slash=key.indexOf('/');
  if(slash>0 && Object.hasOwn(index,key.slice(0,slash))){code=key.slice(0,slash);key=key.slice(slash+1);}
  const data=index[code]?.[key];
  if(!data)throw Error('Missing fixed source '+code+' '+key);
  return {...data,key,code};
}

function namedBlocks(text){
  const blocks=[],stack=[];
  for(const match of text.matchAll(/<\/?div\b[^>]*>/gi)){
    if(match[0].startsWith('</')){
      const open=stack.pop();
      if(open?.statement)blocks.push(text.slice(open.start,match.index+match[0].length));
    }else{
      const classes=match[0].match(/\bclass="([^"]+)"/)?.[1].split(/\s+/)??[];
      stack.push({start:match.index,statement:classes.some(c=>blockClasses.has(c))});
    }
  }
  const found=new Map();
  for(const block of blocks)for(const m of block.matchAll(/\bid="([^"]+)"/g))if(!found.has(m[1]))found.set(m[1],block);
  return found;
}
const untag = s=>s.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').trim();
function recordTitle(meta,body){
  if(meta.title)return meta.title;
  const name=body.match(/<strong>[^<]*<\/strong>\s*\(([^)]{2,220})\)/)?.[1];
  return name?untag(name):meta.key.replace(/^[^:]+:/,'').replaceAll(/[:-]/g,' ');
}

let cached;
export function theoryCatalogue(){
  if(cached)return cached;
  const records=new Map(),unitsByLabel=new Map(),byUnit=new Map();
  for(const [code,book] of Object.entries(books)){
    const topics=book.topics;
    for(const t of topics){
      byUnit.set(t.slug,[]);
      for(const k of t.sources)source(code,k);
      const nodes=new Set(t.diagram.nodes.map(n=>n[0]));
      if(nodes.size!==t.diagram.nodes.length)throw Error('Duplicate diagram node at '+t.slug);
      for(const [,name,key] of t.diagram.nodes){if(!name)throw Error('Unnamed diagram node');source(code,key);}
      for(const [a,b,why] of t.diagram.edges)if(!nodes.has(a)||!nodes.has(b)||!why)throw Error('Invalid diagram inference '+t.slug);
    }
    if(code==='guide')continue;
    const chapterDir=sourceDirs[code];
    const chapters=json(chapterDir+'/chapters.json');
    const primary=new Map();
    for(const t of topics)for(const k of t.claims??[]){
      source(code,k);
      if(primary.has(k))throw Error('Duplicate source assignment '+code+'/'+k);
      primary.set(k,t);
    }
    for(const chapter of chapters){
      const members=topics.filter(t=>t.chapters.includes(chapter.slug));
      const labels=chapter.labels;
      const fragments=namedBlocks(read(code==='NA'?chapterDir+'/chapters/'+chapter.slug+'/index.html':chapterDir+'/'+chapter.html));
      const seeds=[];
      for(const [pos,key] of labels.entries()){
        const owner=primary.get(key)??members.find(t=>t.sources.includes(key))??members.find(t=>t.diagram.nodes.some(n=>n[2]===key));
        if(owner)seeds.push([pos,owner]);
      }
      for(const [pos,key] of labels.entries()){
        const meta=source(code,key);
        if(!members.length&&!primary.has(key)){
          if(kinds.has(meta.kind))throw Error('Unassigned '+code+' source chapter '+chapter.slug+' / '+key);
          continue;
        }
        const nearest=seeds.reduce((best,seed)=>!best||Math.abs(pos-seed[0])<Math.abs(pos-best[0])?seed:best,null);
        const t=primary.get(key)??nearest?.[1]??members[0];
        unitsByLabel.set(code+'/'+key,t);
        if(!kinds.has(meta.kind))continue;
        const body=fragments.get(key)??'';
        if(!body&&['principal','theorem','proposition','corollary'].includes(meta.kind))throw Error('Missing mathematical statement '+key);
        const row={...meta,title:recordTitle(meta,body),body,chapter:chapter.slug,sourcePage:chapter.route,unit:t};
        records.set(code+'/'+key,row);byUnit.get(t.slug).push(row);
      }
    }
  }
  cached={byUnit,records,unitsByLabel};
  return cached;
}
export function owningTopic(code,label){
  const found=theoryCatalogue().unitsByLabel.get(code+'/'+label);
  if(!found)throw Error('No corresponding theory for '+code+'/'+label);
  return found;
}
