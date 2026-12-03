import {createHash,randomUUID} from 'node:crypto';
import {readFile,writeFile,mkdir,rename,stat} from 'node:fs/promises';
import {inflateRawSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {sourceRecords,bookDownloads,assetPath,readingUnits} from './foundations-book-version.mjs';

const [input,expectedPdf,expectedHtml,assetCommit]=process.argv.slice(2);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=x=>Buffer.from(JSON.stringify(x,null,2)+'\n');
if(!input || ![expectedPdf,expectedHtml].every(s=>/^[0-9a-f]{64}$/.test(s)))
  throw Error('Usage: node scripts/prepare-foundations-version-3.mjs EXPORT-DIRECTORY VERIFIED-PDF-SHA256 VERIFIED-HTML-ZIP-SHA256 [FULL-ASSET-COMMIT]');
const dir=path.resolve(import.meta.dirname,'../content/foundations');
const previous=path.join(dir,'releases/version-2');
const currentFile=path.join(dir,'current.json');
const originalPointer=await readFile(currentFile);
const current=JSON.parse(originalPointer);
if(current.revision!==2 && !(current.revision===3 && current.state==='candidate'))
  throw Error('Only the public v2 or a draft version 3 can be staged.');
const archive=await readFile(path.join(previous,'archive.json'));
const frozen=JSON.parse(archive);
const original=await readFile(path.join(previous,'current.json'));
if(hash(original)!==frozen.previousPointerSha256 || current.revision===2 && !originalPointer.equals(original))
  throw Error('Public revision 2 does not match the archived pointer');
const oldBundle=await readFile(path.join(previous,'bundle.json'));
if(hash(oldBundle)!==frozen.atlasBundleSha256)throw Error('Public revision 2 bundle checksum');
const outputs=[];
const expectedUnits=await readingUnits(dir);
let readerReceipt;
function inspectEnglishSource(zip){
  const end=zip.lastIndexOf(Buffer.from([80,75,5,6]));
  if(end<0 || end+22+zip.readUInt16LE(end+20)!==zip.length)throw Error('ZIP central directory');
  let cursor=zip.readUInt32LE(end+16);
  const names=new Set(),contents=new Map();
  for(let n=0;n<zip.readUInt16LE(end+10);n++){
    if(zip.readUInt32LE(cursor)!==0x02014b50)throw Error('ZIP directory entry');
    const size=zip.readUInt32LE(cursor+24),compressed=zip.readUInt32LE(cursor+20),method=zip.readUInt16LE(cursor+10);
    const len=zip.readUInt16LE(cursor+28),name=zip.toString('utf8',cursor+46,cursor+46+len);
    if(names.has(name)||name.startsWith('/')||name.includes('\\')||name.split('/').some(s=>s==='..'||s==='.')||/^[A-Za-z]:/.test(name))throw Error('Unsafe source ZIP entry '+name);
    names.add(name);
    if(['foundations-active-reader.html','source-receipt.json','book-print.css'].includes(name)){
      const local=zip.readUInt32LE(cursor+42);
      if(zip.readUInt32LE(local)!==0x04034b50||size>256*1024*1024)throw Error('Invalid source ZIP member');
      const start=local+30+zip.readUInt16LE(local+26)+zip.readUInt16LE(local+28),payload=zip.subarray(start,start+compressed);
      const data=method===0?payload:method===8?inflateRawSync(payload,{maxOutputLength:size}):null;
      if(!data || data.length!==size)throw Error('Cannot read source ZIP member '+name);
      contents.set(name,data);
    }
    cursor+=46+len+zip.readUInt16LE(cursor+30)+zip.readUInt16LE(cursor+32);
  }
  const receipt=JSON.parse(contents.get('source-receipt.json'));
  const book=contents.get('foundations-active-reader.html');
  if(!book||!contents.get('book-print.css')?.length||receipt.book.units!==expectedUnits.length||receipt.book.bytes!==book.length||receipt.book.sha256!==hash(book)||
     JSON.stringify(receipt.chapters.map(({slug,route})=>({slug,route})))!==JSON.stringify(expectedUnits)||receipt.chapters.some(c=>!/^([a-f0-9]{64})$/.test(c.sha256)||
       c.origin!=='https://openmath-atlas.org'+c.route))throw Error('English source does not bind the opening pages, part divisions, 24 chapters and nine appendices in manuscript order');
  return {sourceRevision:receipt.revision,htmlSha256:receipt.book.sha256,units:expectedUnits.length,chapters:receipt.chapters.map(({slug,route,sha256})=>({slug,route,sha256}))};
}
for(const [i,file] of bookDownloads.entries()){
  const inputPath=path.resolve(input,file);
  if(!(await stat(inputPath)).isFile())throw Error('Not a release file: '+file);
  const bytes=await readFile(inputPath);
  const sha256=hash(bytes);
  if(sha256!==[expectedPdf,expectedHtml][i])throw Error('Export checksum: '+file);
  if(i===0 && (!bytes.subarray(0,5).equals(Buffer.from('%PDF-')) || !bytes.subarray(-2048).includes(Buffer.from('%%EOF'))))throw Error('PDF format');
  if(i===1)readerReceipt=inspectEnglishSource(bytes);
  outputs.push({file,bytes:bytes.length,sha256});
}
const changeSummary='Revises the English reading of Chapters 1–24 and Appendices A–I, integrates the corrected hypotheses for the cutoff construction and the atomic-measure example, and preserves proof seal 1174.';
if(assetCommit){
  if(!/^[a-f0-9]{40}$/.test(assetCommit))throw Error('Asset delivery needs a full Git commit ID');
  const repo=path.resolve(dir,'../..');
  execFileSync('git',['merge-base','--is-ancestor',assetCommit,'HEAD'],{cwd:repo});
  for(const row of [frozen.snapshot,...outputs]){
    const filename=assetPath(row.file);
    const physical=await readFile(path.join(repo,filename));
    if(physical.length!==row.bytes || hash(physical)!==row.sha256)throw Error('Repository asset differs from verified download '+filename);
    const object=createHash('sha1').update('blob '+physical.length+'\0').update(physical).digest('hex');
    const tree=execFileSync('git',['ls-tree','-z',assetCommit,'--',filename],{cwd:repo,encoding:'utf8'});
    if(tree!=='100644 blob '+object+'\t'+filename+'\0')throw Error('Immutable asset commit does not contain the exact verified bytes '+filename);
  }
}
const manifest=json({schemaVersion:1,edition:'version-3',revision:3,proofSeal:'sealed-1174',changeSummary,
  editionChanges:[{tags:['NAG-900135'],kind:'scope correction'},{tags:['NAG-901511'],kind:'argument correction'}],
  ...(assetCommit?{delivery:{kind:'github-raw',commit:assetCommit}}:{}),
  previousArchiveSha256:hash(archive),sources:await sourceRecords(dir),readerReceipt,downloads:outputs});
const pointer=json({schemaVersion:2,project:'foundations',edition:'version-3',revision:3,state:'candidate',publishedAt:null,editionManifestSha256:hash(manifest),changeSummary});
const folder=path.join(dir,'releases/version-3');
await mkdir(folder,{recursive:true});
const writeOnce=async(file,bytes)=>{
  try{if(!(await readFile(file)).equals(bytes))throw Error('Refusing to replace existing versioned source: '+file);}
  catch(error){if(error.code!=='ENOENT')throw error;await writeFile(file,bytes,{flag:'wx'});}
};
for(const row of outputs)await writeOnce(path.join(folder,row.file),await readFile(path.resolve(input,row.file)));
await writeOnce(path.join(folder,'edition.json'),manifest);
await writeOnce(path.join(dir,'../history/foundations/v2.json'),oldBundle);
if(!(await readFile(currentFile)).equals(originalPointer))throw Error('Current pointer changed while the release was being staged');
const temp=currentFile+'.'+randomUUID();
await writeFile(temp,pointer,{flag:'wx'});
await rename(temp,currentFile);
console.log('Staged version 3 as a candidate. No publication date recorded.');
