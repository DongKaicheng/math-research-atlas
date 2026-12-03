import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {loadAdelicRiemannRochCollaboration} from '../lib/adelic-riemann-roch-collaboration.mjs';
import {buildResearchCollaboration} from '../scripts/build-research-collaboration.mjs';
import {contextProjection,jsonBytes,sha256,loadResearchProgrammeRelease} from '../lib/research-programmes.mjs';

const root=path.resolve(import.meta.dirname,'..');

test('Repeated AVB build stages retain the exact frozen context in both deployments',async t=>{
  const output=await mkdtemp(path.join(tmpdir(),'avb-collaboration-repeatability-'));
  t.after(()=>rm(output,{recursive:true,force:true}));
  const {programmes}=await loadResearchProgrammeRelease(root);
  const selected=programmes.find(item=>item.programme.project_id==='adelic-riemann-roch');
  const source=selected.programme.source_refs.find(item=>item.id==='source-context');
  const expected=await readFile(path.join(root,'public',new URL(source.url).pathname.slice(1)));
  assert.equal(sha256(expected),selected.entry.context_sha256);
  let firstInventory,firstSnapshot;
  for(const deployment of [
    {base:'',origin:'https://openmath-atlas.org'},
    {base:'/math-research-atlas',origin:'https://dongkaicheng.github.io/math-research-atlas'},
  ])for(let iteration=1;iteration<=3;iteration++){
    // The normal build loads this inventory from transport and collaboration
    // stages in the same process. Exercise the real loader and serializer.
    const inventory=await loadAdelicRiemannRochCollaboration({root,...deployment});
    if(!firstInventory){firstInventory=inventory;firstSnapshot=JSON.stringify(inventory);}
    else assert.equal(JSON.stringify(firstInventory),firstSnapshot,'A later load must not mutate an earlier inventory');
    await buildResearchCollaboration({root,output,...deployment,repository:'DongKaicheng/math-research-atlas',inventory});
    const published=JSON.parse(await readFile(path.join(output,'projects/adelic-riemann-roch/collaboration/tasks.json'),'utf8'));
    const actual=jsonBytes(contextProjection(published));
    assert.equal(sha256(actual),selected.entry.context_sha256,deployment.origin+' iteration '+iteration+' must keep the frozen source identity');
    assert.ok(actual.equals(expected),'Repeated serialization must retain the exact frozen context bytes');
  }
});
