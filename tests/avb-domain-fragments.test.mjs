import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,cp} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {createAvbFragmentReader} from '../scripts/check-custom-domain.mjs';
import {loadAvbPresentation} from '../lib/avb-presentation.mjs';
import {avbReaderWrapper} from '../scripts/deliver-avb-edition.mjs';

const repo=path.resolve(import.meta.dirname,'..'),P='/projects/adelic-riemann-roch',F=P+'/editions/v1.0.0';
const origin='https://openmath-atlas.org',suffix='/papers/monograph/3/',file=suffix.slice(1)+'index.html';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

async function fixture(t){
 const root=await mkdtemp(path.join(os.tmpdir(),'avb-domain-fragments-')),dist=path.join(root,'dist');
 t.after(()=>rm(root,{recursive:true,force:true}));
 const put=async(name,bytes)=>{await mkdir(path.dirname(name),{recursive:true});await writeFile(name,bytes);};
 const frozen=path.join(repo,'public',F.slice(1)),manifestBytes=await readFile(path.join(frozen,'manifest.json'));
 const manifest=JSON.parse(manifestBytes),presentation=await loadAvbPresentation(repo,manifest),sourceBytes=await readFile(path.join(frozen,file));
 const source=path.join(root,'public',F.slice(1),file),presentationFile=path.join(dist,'assets',presentation.metadata.path);
 await put(path.join(root,'public',F.slice(1),'manifest.json'),manifestBytes);await put(source,sourceBytes);
 await put(path.join(root,'content/adelic-riemann-roch/presentation/current.json'),await readFile(path.join(repo,'content/adelic-riemann-roch/presentation/current.json')));
 await put(path.join(root,'content/adelic-riemann-roch/presentation',presentation.data.revision+'.json'),presentation.bytes);
 if(presentation.data.readerEdition){
  // The real presentation loader verifies every file in the selected reader
  // and each bound presentation source. Supply those exact dependencies.
  const monographs='content/adelic-riemann-roch/monographs';
  await put(path.join(root,monographs,'current.json'),await readFile(path.join(repo,monographs,'current.json')));
  await cp(path.join(repo,monographs,presentation.data.readerEdition.edition),path.join(root,monographs,presentation.data.readerEdition.edition),{recursive:true});
  for(const name of Object.keys(presentation.data.readerEdition.presentationBindings))await put(path.join(root,name),await readFile(path.join(repo,name)));
 }
 if(presentation.data.researchMap)for(const name of ['assets/avb-logic.mjs','assets/avb-guides.mjs','scripts/render-avb-logic.mjs'])await put(path.join(root,name),await readFile(path.join(repo,name)));
 await put(presentationFile,presentation.assetBytes);
 const configFile=path.join(dist,F.slice(1),'reader-config.json');
 const config={schema:'avb-reader-config/v1',edition:manifest.edition,projectPath:P,fixedPath:F,base:'',origin,publicManifestSHA256:hash(manifestBytes),presentation:presentation.metadata};
 await put(configFile,JSON.stringify(config));
 const item=manifest.routes.find(row=>row.route===suffix),target=prefix=>path.join(dist,prefix.slice(1),file);
 const wrapper=prefix=>avbReaderWrapper({item,route:prefix+suffix,prefix,base:'',origin,edition:manifest.edition,canonicalOrigin:origin});
 const reader=()=>createAvbFragmentReader({root,dist,origin});
 return {root,dist,source,sourceBytes,presentationFile,presentationBytes:presentation.assetBytes,configFile,config,target,wrapper,reader};
}

test('Custom-domain fragments use verified frozen content and the actual current projection',async t=>{
 const f=await fixture(t),read=f.reader();
 assert.doesNotMatch(f.wrapper(P),/id="A:regularization"/);
 const current=await read(f.target(P),f.wrapper(P)),fixed=await read(f.target(F),f.wrapper(F));
 for(const html of [current,fixed]){
  const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  assert.ok(ids.has('A:regularization'),'A real source fragment must resolve through its wrapper');
  assert.ok(!ids.has('definitely-absent-fragment'),'Resolving a wrapper must not invent fragment IDs');
 }
 assert.match(current,/class="wrap avb-page avb-current/);assert.doesNotMatch(fixed,/class="wrap avb-page avb-current/);
 const staticHtml='<html><div id="static-fragment"></div></html>';
 assert.equal(await read(f.target(P),staticHtml),staticHtml);
 assert.equal(await read(path.join(f.dist,'projects/strong-green/index.html'),staticHtml),staticHtml);
 await assert.rejects(read(f.target(P),f.wrapper(P).replace('href="."','href="../"')),/canonical target/);
});

test('Fragment resolution rejects altered source, manifest binding and current presentation bytes',async t=>{
 const f=await fixture(t),resolve=()=>f.reader()(f.target(P),f.wrapper(P));
 const damagedSource=Buffer.from(f.sourceBytes);damagedSource[damagedSource.length-1]^=1;
 await writeFile(f.source,damagedSource);await assert.rejects(resolve(),/source hash differs/);await writeFile(f.source,f.sourceBytes);
 await writeFile(f.configFile,JSON.stringify({...f.config,publicManifestSHA256:'0'.repeat(64)}));
 await assert.rejects(resolve(),/source manifest differs/);await writeFile(f.configFile,JSON.stringify(f.config));
 const damagedPresentation=Buffer.from(f.presentationBytes);damagedPresentation[damagedPresentation.length-1]^=1;
 await writeFile(f.presentationFile,damagedPresentation);await assert.rejects(resolve(),/presentation asset changed/);
});
