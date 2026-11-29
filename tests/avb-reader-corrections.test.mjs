import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {AVB_SOURCE_CORRECTIONS,applyAvbSourceCorrections} from '../assets/avb-source-corrections.mjs';

const root=path.resolve(import.meta.dirname,'..');
const release=path.join(root,'content/adelic-riemann-roch/releases/v1.0.0');
const prefix='public/projects/adelic-riemann-roch/editions/v1.0.0/';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
let packedFiles;
async function exactInputs(){
 if(packedFiles)return packedFiles;
 const index=JSON.parse(await readFile(path.join(release,'pack-index.json'),'utf8'));
 const needed=new Set();
 for(const [reader,row] of Object.entries(AVB_SOURCE_CORRECTIONS)){
  needed.add(prefix+reader);needed.add(prefix+row.sourcePath);
 }
 const rows=index.files.filter(row=>needed.has(row.path));
 assert.equal(rows.length,needed.size,'Every correction input is part of the frozen pack');
 const expected=new Map(rows.map(row=>[row.path,row]));
 const chunks=new Set(rows.map(row=>row.chunk));
 const files=new Map();
 for(const chunkPath of chunks){
  const metadata=index.chunks.find(row=>row.path===chunkPath);
  const compressed=await readFile(path.join(release,chunkPath));
  assert.equal(sha(compressed),metadata.sha256);
  const group=JSON.parse(gunzipSync(compressed));
  for(const row of group.files){
   if(!needed.has(row.path))continue;
   const bytes=Buffer.from(row.data,'base64'),bound=expected.get(row.path);
   assert.equal(bytes.length,bound.bytes);assert.equal(sha(bytes),bound.sha256);
   files.set(row.path,{text:bytes.toString('utf8'),sha256:bound.sha256});
  }
 }
 assert.equal(files.size,needed.size);
 packedFiles=files;return files;
}
function sourceCitations(tex){
 return [...tex.matchAll(/\\(?:cite|citep|citet)(?:\[[^\]]*\]){0,2}\s*\{([^}]+)\}/gs)].map(match=>({
  keys:match[1].split(',').map(key=>key.trim()),
  codes:[...match[0].matchAll(/\\texttt\{([0-9A-Z]{4})\}/g)].map(tag=>tag[1])
 }));
}
function matchingValues(a,b){return a.length===b.length&&a.every((value,i)=>value===b[i]);}

test('The gzip citation payload decodes to the exact pre-compression table',async()=>{
 const module=await readFile(path.join(root,'assets/avb-source-corrections.mjs'),'utf8');
 const payload=JSON.parse(module.match(/const citationPayload=([^\n]+);/)[1]);
 const compressed=Buffer.from(payload.data,'base64'),raw=gunzipSync(compressed);
 assert.equal(compressed.length,payload.gzipBytes);assert.equal(sha(compressed),payload.gzipSHA256);
 assert.equal(raw.length,279952);assert.equal(raw.length,payload.rawBytes);
 assert.equal(sha(raw),'1b1e837183a05d3756233259f8f397c23fc36b6469da8283cbcb479e4cd419d9');
 assert.equal(sha(raw),payload.rawSHA256);
 const original=JSON.parse(raw),bibliography='/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-';
 for(const row of Object.values(original))for(const patch of row.patches){
  patch[1]=patch[1].replaceAll('@AVB-BIB@',bibliography);patch[2]=patch[2].replaceAll('@AVB-BIB@',bibliography);
 }
 assert.deepEqual(AVB_SOURCE_CORRECTIONS,original);
 assert.equal(sha(JSON.stringify(AVB_SOURCE_CORRECTIONS)),'16e6006c49a602a6deb05e220bdfc9789d1cfc7152a183c307d65ce0a77c0d15');
});

test('The common web decoder rejects corrupted payload bytes and both identity boundaries',async()=>{
 const module=await readFile(path.join(root,'assets/avb-source-corrections.mjs'),'utf8');
 const encoded=module.match(/const citationPayload=([^\n]+);/)[1],payload=JSON.parse(encoded);
 const load=changes=>import('data:text/javascript;base64,'+Buffer.from(module.replace('const citationPayload='+encoded+';','const citationPayload='+JSON.stringify({...payload,...changes})+';')).toString('base64'));
 await assert.rejects(load({gzipBytes:payload.gzipBytes+1}),/compressed length differs/);
 const damaged=Buffer.from(payload.data,'base64');damaged[damaged.length-12]^=1;
 await assert.rejects(load({data:damaged.toString('base64')}),/compressed checksum differs/);
 await assert.rejects(load({rawBytes:payload.rawBytes+1}),/decoded length differs/);
 await assert.rejects(load({rawSHA256:'0'.repeat(64)}),/decoded checksum differs/);
});

test('The generator reproduces the encoded module without rediscovering citations',async()=>{
 const module=await readFile(path.join(root,'assets/avb-source-corrections.mjs'),'utf8');
 const payload=JSON.parse(module.match(/const citationPayload=([^\n]+);/)[1]);
 const code=String.raw`
import runpy, sys
namespace=runpy.run_path(sys.argv[1],run_name='citation-encoding-check')
raw=sys.stdin.read()
render=namespace['render_corrections_module']
output=render(raw)
assert output==render(raw)
sys.stdout.write(output)
`;
 const result=spawnSync('python',['-c',code,path.join(root,'scripts/generate-avb-source-corrections.py')],{encoding:'utf8',input:gunzipSync(Buffer.from(payload.data,'base64')).toString('utf8')});
 assert.equal(result.status,0,result.stderr);assert.equal(result.stdout,module);
});

// These checks use the actual frozen archive, not a fixture manufactured from
// the correction table. They verify each source key/tag pair and its provenance.
test('All current-reader locator corrections are bound to exact source citations',async()=>{
 const files=await exactInputs();let repaired=0;
 assert.equal(Object.keys(AVB_SOURCE_CORRECTIONS).length,212);
 for(const [reader,row] of Object.entries(AVB_SOURCE_CORRECTIONS)){
  const frozen=files.get(prefix+reader),source=files.get(prefix+row.sourcePath);
  assert.equal(frozen.sha256,row.sha256,reader);
  assert.equal(source.sha256,row.sourceSHA256,row.sourcePath);
  const cites=sourceCitations(source.text);
  const current=applyAvbSourceCorrections(frozen.text,{path:reader,sha256:frozen.sha256,current:true});
  assert.notEqual(current,frozen.text,reader);
  for(const [offset,before,after] of row.patches){
   assert.equal(frozen.text.slice(offset,offset+before.length),before,reader);
   const keys=[...after.matchAll(/\/sources\/references\/#bib-([^"]+)"/g)].map(match=>match[1]);
   const codes=[...after.matchAll(/<code>([0-9A-Z]{4})<\/code>/g)].map(match=>match[1]);
   assert.ok(codes.length>0,reader);
   assert.ok(cites.some(cite=>matchingValues(cite.keys,keys)&&matchingValues(cite.codes,codes)),reader+': exact citation key/tag pair in TeX');
   for(const tag of codes){
    assert.ok(after.includes('href="https://stacks.math.columbia.edu/tag/'+tag+'"'),reader+': direct source locator link');
   }
   repaired++;
  }
  // The correction may change citation markup only. Mathematical source spans
  // and permanent destination IDs must remain byte-identical and in order.
  const formulas=html=>[...html.matchAll(/<span class="avb-math[^>]*>[\s\S]*?<\/span>/g)].map(match=>match[0]);
  const ids=html=>[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(formulas(current),formulas(frozen.text),reader+': mathematics preserved');
  assert.deepEqual(ids(current),ids(frozen.text),reader+': anchors preserved');
  assert.equal(applyAvbSourceCorrections(frozen.text,{path:reader,sha256:frozen.sha256,current:false}),frozen.text,reader+': fixed view unchanged');
 }
 assert.equal(repaired,750);
});

test('The base-pullback proof restores the correct distinct Stacks locators',async()=>{
 const reader='sources/cp27_base_pullback_root_completion/index.html';
 const frozen=(await exactInputs()).get(prefix+reader);
 const current=applyAvbSourceCorrections(frozen.text,{path:reader,sha256:frozen.sha256,current:true});
 const locators=[...current.matchAll(/https:\/\/stacks\.math\.columbia\.edu\/tag\/([0-9A-Z]{4})/g)].map(match=>match[1]);
 assert.deepEqual(locators,['032W','0334','035S','033C','0B91','0B54']);
 assert.match(current,/StacksCP27BasePullback<\/a> Tags/);
 assert.doesNotMatch(current,/<\/a>Tags , , \]/);
 assert.match(current,/StacksCP11ValuationModels<\/a> Tag <a href="https:\/\/stacks\.math\.columbia\.edu\/tag\/0B91"/);
});

test('Citation overlays cannot change fixed views, unknown identities, or mismatched bytes',async()=>{
 const reader='sources/cp27_base_pullback_root_completion/index.html';
 const frozen=(await exactInputs()).get(prefix+reader);
 const known={path:reader,sha256:frozen.sha256,current:true};
 assert.equal(applyAvbSourceCorrections(frozen.text,{...known,current:false}),frozen.text);
 assert.equal(applyAvbSourceCorrections(frozen.text,{...known,sha256:'0'.repeat(64)}),frozen.text);
 assert.equal(applyAvbSourceCorrections(frozen.text,{...known,path:'sources/unknown/index.html'}),frozen.text);
 assert.equal(applyAvbSourceCorrections(frozen.text),frozen.text);
 assert.throws(()=>applyAvbSourceCorrections('changed '+frozen.text,known),/does not match its verified source/);
 assert.ok(Object.isFrozen(AVB_SOURCE_CORRECTIONS));
 assert.ok(Object.isFrozen(AVB_SOURCE_CORRECTIONS[reader].patches[0]));
});

test('Future imports preserve inline-code citation locators without running a frozen import',()=>{
 // Importing the Python script itself would execute publication work. Extract
 // only the pure helper's AST, so this regression check cannot write an edition.
 const code=String.raw`
import ast, json, pathlib, sys
module=ast.parse(pathlib.Path(sys.argv[1]).read_text())
function=next(node for node in module.body if isinstance(node,ast.FunctionDef) and node.name=='plain')
namespace={}
exec(compile(ast.Module(body=[function],type_ignores=[]),'plain-only','exec'),namespace)
value=[{'t':'Str','c':'Tags'},{'t':'Space'},{'t':'Code','c':[['',[],[]],'032W']},{'t':'Str','c':','},{'t':'Space'},{'t':'Code','c':[['',[],[]],'0334']}]
print(json.dumps([namespace['plain'](value),namespace['plain']({'t':'Math','c':[{'t':'InlineMath'},'x^2']})]))
`;
 const result=spawnSync('python',['-c',code,path.join(root,'scripts/import-adelic-riemann-roch.py')],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
 assert.deepEqual(JSON.parse(result.stdout),['Tags 032W, 0334','x^2']);
});
