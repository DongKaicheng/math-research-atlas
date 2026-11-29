import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdtemp,mkdir,symlink,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {loadStrongGreenCollaboration} from '../lib/strong-green-collaboration.mjs';
import {addStrongGreenCollaborationLinks} from '../lib/strong-green-collaboration-links.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const inventory=await loadStrongGreenCollaboration({root,origin:'https://openmath-atlas.org'});
const edition=inventory.edition;
const frozen=path.join(root,'public/projects/strong-green/editions',edition);
const bundle=JSON.parse(await readFile(path.join(frozen,'research.json'),'utf8'));
const sha=value=>createHash('sha256').update(value).digest('hex');
const byId=new Map(inventory.tasks.map(task=>[task.id,task]));
const readPage=route=>readFile(path.join(frozen,route.replace(/^\//,''),'index.html'),'utf8');
const marker=task=>'data-sg-collaboration-problem="'+task.id+'"';
const escapeRE=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');

test('Strong Green collaboration covers open records, all current formal formulations and the two retained conditions',async()=>{
  assert.equal(edition,'v0.5.3');
  assert.deepEqual(Object.fromEntries(inventory.categories.map(category=>[category.id,inventory.tasks.filter(task=>task.category===category.id).length])),{record:14,formal:28,condition:2,programme:4,route:7});
  assert.equal(inventory.tasks.length,55);
  assert.deepEqual(inventory.counts.formalTypes,{Conjecture:12,Problem:16});
  assert.deepEqual(inventory.tasks.filter(task=>task.category==='record').map(task=>task.id).sort(),bundle.entries.filter(entry=>entry.status==='open').map(entry=>entry.id).sort());
  const sourceStatements=[];
  for(const paper of bundle.papers){
    const tex=await readFile(path.join(frozen,'papers',paper.slug+'.tex'),'utf8');
    for(const statement of tex.matchAll(/\\begin\{(conjecture|problem|hypothesis)\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{\1\}/g)){
      const label=statement[2].match(/\\label(?:\[[^\]]*\])?\{([^}]+)\}/)?.[1];
      const sourceId=paper.slug+'#'+label;sourceStatements.push(sourceId);
      const task=inventory.tasks.find(item=>item.sourceId===sourceId);
      assert.ok(task,sourceId);assert.equal(task.statementTex,statement[0],sourceId+' preserves the complete original TeX');
      assert.equal(task.permanentId,null,sourceId+' is an existing source label, not a newly minted theorem ID');
      assert.equal(task.status,statement[1]==='hypothesis'?'retained-condition':'open');
    }
  }
  assert.deepEqual(inventory.tasks.filter(task=>['formal','condition'].includes(task.category)).map(task=>task.sourceId).sort(),sourceStatements.sort());
  assert.deepEqual(inventory.tasks.filter(task=>task.category==='condition').map(task=>task.sourceId).sort(),['strong-g-programme#hyp:assembly','zhang-height-route#hyp:zhang-model-projection']);
  for(const closed of ['green-height-route#groute:operations','obstruction-height-route#obroute:height-problem'])assert.ok(!inventory.tasks.some(task=>task.sourceId===closed),closed+' remains established');
});

test('Record prose, source status, contexts and original content hashes remain exact',()=>{
  for(const entry of bundle.entries){
    const task=byId.get(entry.id);
    if(entry.status!=='open'){assert.equal(task,undefined,entry.id+' is not automatically made open');continue;}
    assert.equal(task.statement,entry.statement);assert.equal(task.sourceStatus,entry.status);
    assert.equal(task.recordContentHash,entry.contentHash);assert.deepEqual(task.dependencies,entry.dependencies);
    assert.equal(task.nextStep,entry.approach||'');assert.equal(task.permanentId,entry.id);
  }
  for(const id of ['BB-LOCAL-DATA','BB-HEIGHT-DATA','BB-CENTRAL-DATA','BB-INTEGRAL-IMAGE'])assert.ok(Object.values(inventory.commonScope).includes(bundle.entries.find(entry=>entry.id===id).statement));
  assert.deepEqual(inventory.tasks.filter(task=>task.category==='programme').map(task=>task.sourceId),['source','comparison','arithmetic','finiteness']);
  assert.match(inventory.tasks.find(task=>task.sourceId==='arithmetic-conjectures#sec:height-gap-route').statement,/genuine positive height gap/);
  assert.match(inventory.tasks.find(task=>task.sourceId==='strong-g-programme#hyp:assembly').statementTex,/fixed independently of \$z\$/);
  assert.match(inventory.coverageNote,/overlap/);
});

test('Every public source binding and fixed reading anchor identifies real frozen bytes',async()=>{
  for(const source of inventory.sourceBindings.files){
    const bytes=await readFile(path.join(frozen,source.path));
    assert.equal(source.sha256,sha(bytes),source.path);assert.equal(source.bytes,bytes.length,source.path);
    assert.equal(source.url,'https://openmath-atlas.org/projects/strong-green/editions/'+edition+'/'+source.path);
  }
  for(const task of inventory.tasks){
    const url=new URL(task.sourceUrl),prefix='/projects/strong-green/editions/'+edition+'/';
    assert.ok(url.pathname.startsWith(prefix));
    const html=await readFile(path.join(frozen,url.pathname.slice(prefix.length),'index.html'),'utf8');
    if(url.hash)assert.ok(html.includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),task.sourceId);
    assert.equal(task.feedback.project,'strong-green');assert.equal(task.feedback.version,edition);
    assert.equal(task.feedback.entry,task.permanentId);assert.equal(task.feedback.page,task.sourceUrl);
    for(const source of task.sourceFiles)assert.ok(inventory.sourceBindings.files.some(binding=>binding.url===source.url&&binding.sha256===source.sha256));
    for(const related of task.relatedIds)assert.ok(byId.has(related),related);
  }
});

test('Alternate deployment bases preserve both exact source URLs and current contextual links',async()=>{
  const preview=await loadStrongGreenCollaboration({root,base:'/review',origin:'https://preview.example/review'});
  for(const task of preview.tasks){
    assert.ok(task.collaborationHref.startsWith('/review/projects/strong-green/collaboration/'));
    assert.ok(task.currentSourceUrl.startsWith('/review/projects/strong-green/'));
    assert.ok(task.sourceUrl.startsWith('https://preview.example/review/projects/strong-green/editions/'+edition+'/'));
  }
  for(const link of preview.navigation)assert.ok(link.href.startsWith('/review/'));
});

test('Source-page links cover every task without rewriting the mathematical source containers',async()=>{
  const routes=new Set(['/records/','/conjectures/','/programme/','/routes/','/entries/BB-H16-KERNEL-DOMAIN/',...inventory.tasks.map(task=>new URL(task.currentSourceUrl,'https://atlas.invalid').pathname.replace('/projects/strong-green',''))]);
  const linkedTasks=new Set();
  for(const route of routes){
    const original=await readPage(route),linked=addStrongGreenCollaborationLinks(original,{route,inventory});
    for(const marker of linked.matchAll(/data-sg-collaboration-problem="([^"]+)"/g))linkedTasks.add(marker[1]);
    // Deleting only the new, outside-container actions must recover the exact
    // original page, including all nested math, statements and source prose.
    const stripped=linked.replace(/<(p|span) class="atlas-collaboration-(?:action|inline)"><a class="atlas-collaboration-link" data-sg-collaboration-problem="[^"]+" href="[^"]+">[^]*?<\/a><\/\1>/g,'');
    assert.equal(stripped,original,route+' retains all original source bytes');
    assert.equal(addStrongGreenCollaborationLinks(linked,{route,inventory}),linked,route+' does not duplicate links');
  }
  assert.deepEqual([...linkedTasks].sort(),inventory.tasks.map(task=>task.id).sort());
  const records=addStrongGreenCollaborationLinks(await readPage('/records/'),{route:'/records/',inventory});
  for(const task of inventory.tasks.filter(task=>task.category==='record'))assert.equal([...records.matchAll(new RegExp(escapeRE(marker(task)),'g'))].length,1);
});

test('Accessible logical references receive links while SVG and formula payloads stay byte-identical',()=>{
  const task=byId.get('STRONG-G'),url=task.currentSourceUrl;
  const svg='<svg viewBox="0 0 400 200"><g data-logic-node=""><a href="'+url+'"><text>Strong G</text></a></g></svg>';
  const math='<span class="katex"><span class="katex-mathml"><math><semantics><mi>Z</mi><annotation encoding="application/x-tex">Z</annotation></semantics></math></span><span class="katex-html">Z</span></span>';
  const html='<main>'+svg+'<div class="logic-detail-body"><p>'+math+'</p><p><a href="'+url+'">Read the linked statement</a></p><ul class="logic-source-links"><li><a href="'+task.sourceUrl+'">Exact statement</a></li></ul></div><li class="map-record"><a href="'+url+'">Strong G</a></li></main>';
  const linked=addStrongGreenCollaborationLinks(html,{route:'/research-map/',inventory});
  assert.ok(linked.includes(svg));assert.ok(linked.includes(math));
  assert.ok(!linked.slice(linked.indexOf('<svg'),linked.indexOf('</svg>')+6).includes('atlas-collaboration'));
  assert.equal([...linked.matchAll(new RegExp(escapeRE(marker(task)),'g'))].length,3);
  assert.equal(addStrongGreenCollaborationLinks(html,{route:'/projects/strong-green/editions/'+edition+'/research-map/',inventory}),html);
});

test('A changed frozen register is rejected instead of silently rebinding collaboration tasks',async()=>{
  const temp=await mkdtemp(path.join(os.tmpdir(),'strong-green-source-check-'));
  try{
    await symlink(path.join(root,'content'),path.join(temp,'content'),'dir');
    const destination=path.join(temp,'public/projects/strong-green/editions',edition);await mkdir(destination,{recursive:true});
    for(const name of await readdir(frozen)){
      if(name==='research.json')await writeFile(path.join(destination,name),(await readFile(path.join(frozen,name),'utf8'))+' ');
      else await symlink(path.join(frozen,name),path.join(destination,name));
    }
    await assert.rejects(loadStrongGreenCollaboration({root:temp}),/frozen source checksum mismatch: research\.json/);
  }finally{await rm(temp,{recursive:true,force:true});}
});
