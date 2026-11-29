import {readFile,writeFile,mkdir,lstat} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

const hash=b=>createHash('sha256').update(b).digest('hex');
const content='content/adelic-riemann-roch/releases/v1.0.0/';
const publicPrefix='public/projects/adelic-riemann-roch/editions/v1.0.0/';
const safe=p=>typeof p==='string'&&!p.includes('\\')&&!p.includes('\0')&&p.split('/').every(s=>s&&s!=='.'&&s!=='..');
async function regular(root,p){
  assert.ok(safe(p),'Unsafe AVB archive path');let current=root;
  for(const part of p.split('/')){
    current=path.join(current,part);
    try{assert.ok(!(await lstat(current)).isSymbolicLink(),'AVB archive path contains a symlink');}
    catch(e){if(e.code!=='ENOENT')throw e;}
  }
  return current;
}
export async function restoreAvbEdition(root){
  let index;
  try{index=JSON.parse(await readFile(path.join(root,content,'pack-index.json'),'utf8'));}
  catch(e){if(e.code==='ENOENT')return 0;throw e;}
  assert.equal(index.schema,'avb-publication-pack/v1');
  if(index.draft&&process.env.AVB_FULL_PREVIEW==='1')return 0;
  assert.equal(index.project,'adelic-riemann-roch');assert.equal(index.edition,'v1.0.0');
  const declared=new Map();
  for(const item of index.files){
    assert.ok(safe(item.path)&&(item.path.startsWith(content)||item.path.startsWith(publicPrefix)),'AVB archive escapes its publication edition');
    assert.ok(!item.path.includes('/packed/')&&!item.path.endsWith('/pack-index.json'),'Recursive AVB archive');
    assert.ok(!declared.has(item.path),'Duplicate declared AVB file');
    assert.ok(Number.isSafeInteger(item.bytes)&&item.bytes>=0&&item.bytes<32*1024*1024,'Invalid AVB file size');
    assert.match(item.sha256,/^[a-f0-9]{64}$/);declared.set(item.path,item);
  }
  const seen=new Set();let restored=0;
  for(const chunk of index.chunks){
    assert.match(chunk.path,/^packed\/part-\d{3}\.json\.gz$/);
    const bytes=await readFile(await regular(root,content+chunk.path));
    assert.equal(bytes.length,chunk.bytes);assert.equal(hash(bytes),chunk.sha256,'AVB packed checksum mismatch');
    assert.ok(Number.isSafeInteger(chunk.unpackedBytes)&&chunk.unpackedBytes>0&&chunk.unpackedBytes<48*1024*1024);
    const unpacked=gunzipSync(bytes,{maxOutputLength:chunk.unpackedBytes});assert.equal(unpacked.length,chunk.unpackedBytes);
    const group=JSON.parse(unpacked);assert.equal(group.files.length,chunk.files);
    for(const item of group.files){
      assert.ok(!seen.has(item.path),'Duplicate AVB packed file');seen.add(item.path);
      const expected=declared.get(item.path);assert.ok(expected,'Undeclared AVB packed file');
      assert.equal(item.bytes,expected.bytes);assert.equal(item.sha256,expected.sha256);
      const body=Buffer.from(item.data,'base64');assert.equal(body.length,expected.bytes);assert.equal(hash(body),expected.sha256,'AVB unpacked checksum mismatch');
      const target=await regular(root,item.path);
      try{const existing=await readFile(target);assert.equal(hash(existing),expected.sha256,'Existing AVB file differs from frozen publication: '+item.path);}
      catch(e){if(e.code!=='ENOENT')throw e;await mkdir(path.dirname(target),{recursive:true});await writeFile(target,body,{flag:'wx'});restored++;}
    }
  }
  assert.equal(seen.size,declared.size,'Incomplete AVB archive');
  const publicManifest=await readFile(path.join(root,publicPrefix,'manifest.json'));
  assert.equal(hash(publicManifest),index.publicManifestSHA256);
  if(process.env.AVB_PREVIEW_EDITION!=='1'&&process.env.AVB_FREEZE_EDITION!=='1')assert.equal(JSON.parse(publicManifest).draft,false,'Cannot publish a draft AVB edition');
  return restored;
}
