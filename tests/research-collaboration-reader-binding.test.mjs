import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {buildResearchCollaboration} from '../scripts/build-research-collaboration.mjs';
import {contextProjection,jsonBytes,sha256} from '../lib/research-programmes.mjs';

const origin='https://openmath-atlas.org';
const project='adelic-riemann-roch';
const edition='r9-2099-01-01';
const fixed=origin+'/projects/'+project+'/monograph/editions/'+edition+'/';
const binding={edition,status:'source-reviewed-reader-edition',canonicalAdmission:false,
  manifestURL:fixed+'manifest.json',manifestSHA256:'a'.repeat(64),readingURL:fixed,
  scopeURL:fixed+'scope/',PDFURL:fixed+'AVB_Restricted_Theory.pdf',sourceURL:fixed+'AVB_Restricted_Theory_Source.zip'};
const inventory={schema:'openmath-project-collaboration/v1',project,title:'Fixture source-bound collaboration',edition:'v1.0.0',
  categories:[{id:'canonical',title:'Canonical source questions'}],
  commonScope:{canonicalAuthority:'Fixture source edition remains authoritative.'},
  counts:{total:1},coverageNote:'Test fixture only.',
  sourceBindings:{edition:'v1.0.0',readerEdition:{...binding,privateBuildPath:'must-not-be-published'},files:[]},
  tasks:[{id:'AVB-000218',permanentId:'AVB-000218',anchor:'task-avb-000218',category:'canonical',
    title:'Original open target',statement:'Fixture original target remains open.',status:'Open target',
    sourceUrl:origin+'/projects/'+project+'/editions/v1.0.0/results/AVB-000218/',
    currentSourceUrl:'/projects/'+project+'/results/AVB-000218/',
    collaborationHref:'/projects/'+project+'/collaboration/?problem=AVB-000218#task-avb-000218',
    sourceFiles:[{url:origin+'/projects/'+project+'/editions/v1.0.0/sources/target.tex',sha256:'b'.repeat(64),label:'Exact source'}]}]};

test('Published collaboration, task briefs and source context retain one exact reader edition',async t=>{
  const root=await mkdtemp(path.join(tmpdir(),'reader-binding-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const write=async(relative,bytes)=>{const target=path.join(root,relative);await mkdir(path.dirname(target),{recursive:true});await writeFile(target,bytes);};
  const agentRelease='2099-01-01-fixture',source=Buffer.from('Fixture collaborator source.\n'),archive=Buffer.from('Fixture archive bytes.\n');
  const agentDirectory='public/agents/releases/'+agentRelease+'/';
  await write('public/agents/current.json',jsonBytes({release:agentRelease}));
  await write(agentDirectory+'source/openmath-collaborator/SKILL.md',source);
  await write(agentDirectory+'openmath-collaborator.zip',archive);
  await write(agentDirectory+'manifest.json',jsonBytes({release:agentRelease,agents:{'openmath-collaborator':{
    source:'source/openmath-collaborator/',file:'openmath-collaborator.zip',fileHashes:{'SKILL.md':sha256(source)},sha256:sha256(archive),bytes:archive.length}}}));
  const output=path.join(root,'dist');
  const result=await buildResearchCollaboration({root,output,origin,repository:'fixture/research',inventory});
  const directory=path.join(output,'projects',project,'collaboration');
  const published=JSON.parse(await readFile(path.join(directory,'tasks.json'),'utf8'));
  assert.deepEqual(published.sourceBindings.readerEdition,binding,'The explicit public projection must keep every reviewed reader field');
  assert.deepEqual(contextProjection(published).source_bindings.readerEdition,binding,'The frozen runtime context must retain the reader evidence');
  assert.equal(published.tasks.length,1);assert.equal(published.tasks[0].id,'AVB-000218');assert.equal(published.tasks[0].status,'Open target');
  const brief=JSON.parse(await readFile(path.join(directory,'briefs/avb-000218.json'),'utf8'));
  assert.equal(brief.preparationOnly,true);assert.deepEqual(brief.sourceBindings.readerEdition,binding);
  assert.deepEqual(brief.task,published.tasks[0]);
  for(const field of ['manifestURL','manifestSHA256','readingURL','scopeURL','PDFURL','sourceURL']){
    assert.ok(brief.researchPrompt.includes(binding[field]),'Prompt loses reader evidence: '+field);
    assert.ok(result.html.includes(binding[field]),'Page loses reader evidence: '+field);
  }
  assert.ok(!JSON.stringify(published).includes('must-not-be-published'),'Loader-only reader fields must stay private');
  assert.ok(!brief.researchPrompt.includes('must-not-be-published'));

  // A review label, proof status or another edition cannot be silently substituted.
  const invalid=[
    {canonicalAdmission:true},{status:'accepted-theorem'},
    {manifestSHA256:'not-a-hash'},
    {manifestURL:'https://different.example.org/'+edition+'/manifest.json'},
    {readingURL:fixed.replace(edition,'r9-2098-01-01')},
    {scopeURL:fixed+'scope/?revision=other'},
    {PDFURL:undefined},{sourceURL:fixed+'private/source.txt'},
  ];
  for(const change of invalid){
    const bad=structuredClone(inventory);Object.assign(bad.sourceBindings.readerEdition,change);
    await assert.rejects(buildResearchCollaboration({root,output,origin,repository:'fixture/research',inventory:bad}),/reader edition|Reader source|reader source/);
  }
  assert.deepEqual(JSON.parse(await readFile(path.join(directory,'tasks.json'),'utf8')),published,'Rejected source bindings must not overwrite the valid inventory');
});
