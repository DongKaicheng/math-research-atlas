import {readFile, readdir, lstat} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

export const avbProjectPath='/projects/adelic-riemann-roch';
export const avbMonographHash=bytes=>createHash('sha256').update(bytes).digest('hex');
export const avbMonographFile=route=>route.replace(/^\//,'')+(route.endsWith('/')?'index.html':'');

export async function avbMonographFiles(directory,relative=''){
 const files=[];
 for(const item of await readdir(path.join(directory,relative),{withFileTypes:true})){
  assert.ok(!item.isSymbolicLink(),'Monograph source cannot contain symlinks');
  const name=path.posix.join(relative,item.name);
  if(item.isDirectory())files.push(...await avbMonographFiles(directory,name));
  else{assert.ok(item.isFile(),'Unexpected monograph file');files.push(name);}
 }
 return files.sort();
}

/** Reading-edition identity is independent of canonical proof admission. */
export async function loadAvbMonograph(root){
 const pointer=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/monographs/current.json'),'utf8'));
 assert.equal(pointer.schema,'avb-monograph-pointer/v1');
 assert.match(pointer.edition,/^r9-\d{4}-\d{2}-\d{2}$/);
 const directory=path.join(root,'content/adelic-riemann-roch/monographs',pointer.edition);
 const manifestBytes=await readFile(path.join(directory,'manifest.json'));
 assert.equal(avbMonographHash(manifestBytes),pointer.manifestSHA256,'Monograph pointer is stale');
 const manifest=JSON.parse(manifestBytes);
 assert.equal(manifest.schema,'avb-monograph-reading-edition/v1');
 assert.equal(manifest.edition,pointer.edition);
 assert.equal(manifest.project,'adelic-riemann-roch');
 assert.equal(manifest.status,'source-reviewed-reader-edition');
 assert.equal(manifest.canonicalEdition,'v1.0.0');
 assert.equal(manifest.canonicalAdmission,false);
 assert.deepEqual(manifest.originalTarget,{id:'AVB-000218',status:'OPEN'});
 assert.equal(manifest.fixedPath,avbProjectPath+'/monograph/editions/'+pointer.edition);
 const declared=new Set(),publicPaths=new Set();
 for(const file of manifest.files){
  assert.ok(/^[A-Za-z0-9_.\/-]+$/.test(file.path)&&!file.path.split('/').some(part=>['','..','.'].includes(part)),'Unsafe monograph source path');
  assert.ok(!declared.has(file.path),'Duplicate monograph source');declared.add(file.path);
  assert.equal(file.publicPath,file.path.startsWith('public/')?file.path.slice(7):file.path,'Invalid monograph delivery path');
  assert.ok(!publicPaths.has(file.publicPath),'Duplicate monograph delivery path');publicPaths.add(file.publicPath);
  const filename=path.join(directory,file.path);
  assert.ok(!(await lstat(filename)).isSymbolicLink(),'Monograph file symlink');
  const bytes=await readFile(filename);
  assert.equal(bytes.length,file.bytes,'Changed monograph file length: '+file.path);
  assert.equal(avbMonographHash(bytes),file.sha256,'Changed monograph bytes: '+file.path);
 }
 assert.deepEqual(await avbMonographFiles(directory),[...declared,'manifest.json'].sort(),'Unregistered monograph source');
 const chapters=JSON.parse(await readFile(path.join(directory,'chapters.json'),'utf8'));
 const labels=JSON.parse(await readFile(path.join(directory,'labels.json'),'utf8'));
 assert.equal(chapters.length,28);assert.equal(Object.keys(labels).length,529);
 const links=Object.fromEntries(Object.entries(labels).map(([label,item])=>[label,item.href]));
 links.monographHTML=manifest.fixedPath+'/chapters/00_introduction/';
 links.monographTOC=manifest.fixedPath+'/';
 links.monographPDF=manifest.fixedPath+'/AVB_Restricted_Theory.pdf';
 links.monographSource=manifest.fixedPath+'/AVB_Restricted_Theory_Source.zip';
 links.monographManifest=manifest.fixedPath+'/manifest.json';
 links.reviewScope=manifest.fixedPath+'/scope/';
 for(const chapter of chapters)links['chapter:'+chapter.slug]=chapter.route;
 return {directory,pointer,manifest,manifestBytes,chapters,labels,links};
}
