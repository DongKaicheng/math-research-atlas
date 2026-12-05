import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {unpackFoundationsReading} from '../scripts/foundations-v4-transport.mjs';

const root=path.resolve(import.meta.dirname,'..'),dist=path.join(root,'dist');
const project='/projects/foundations/',fixed=project+'editions/version-4/';
const base=(process.env.SITE_BASE_PATH??'/math-research-atlas').replace(/\/$/,'');
const pointer=JSON.parse(await readFile(path.join(root,'content/foundations/current.json')));
async function read(route){
  const source=await readFile(path.join(dist,route),'utf8');
  return route.endsWith('.html')?unpackFoundationsReading(dist,source):source;
}
const hash=b=>createHash('sha256').update(b).digest('hex');
const enabled=pointer.revision===4;

test('The fourth edition reconciles every changed status with the native proof-choice projection', {skip:!enabled}, async()=>{
  const manifest=JSON.parse(await read(fixed+'edition.json')),delta=JSON.parse(await read(fixed+'proof-changes.json'));
  assert.equal(hash(await read(fixed+'edition.json')),pointer.editionManifestSha256);
  assert.equal(hash(await read(fixed+'proof-changes.json')),manifest.proofChangesSha256);
  assert.equal(delta.ledgerSha256,manifest.ledgerSha256);
  const search=JSON.parse(await read('/search-index.json')).filter(r=>r.project==='foundations' && /^NAG-\d{6}$/.test(r.id));
  const byId=new Map(search.map(r=>[r.id,r])),changed=Object.keys(delta.entries);
  assert.equal(byId.size,search.length);assert.equal(byId.size,manifest.counts.tags);
  assert.equal(search.filter(r=>r.status==='closed').length,manifest.counts.accepted);
  assert.equal(search.filter(r=>r.status==='pending').length,manifest.counts.pending);
  assert.equal(changed.length,manifest.acceptanceChanges);
  const frontier=JSON.parse(await read(project+'collaboration/tasks.json')).tasks;
  const remaining=new Set(frontier.map(t=>t.id));
  const graph=await read(project+'proof-map/index.html');
  const pages=JSON.parse(await read(fixed+'pdf-page-map.json'));
  const chapterHTML=new Map();
  for(const ch of new Set(Object.values(delta.entries).map(r=>r.chapter))){
    chapterHTML.set(ch,await read(fixed+'book/chapters/'+ch+'.html'));
  }
  for(const id of changed){
    const r=delta.entries[id],url=base+fixed+'book/'+r.locator.split('#')[0]+'#proof-'+id;
    const html=await read('/r/'+id+'/index.html');
    assert.equal(byId.get(id)?.status,'closed',id);assert.ok(!remaining.has(id),id);
    assert.ok(html.includes('id="foundations-exact-proof"') && html.includes('data-v4-tag="'+id+'"'),id);
    assert.ok(html.includes('href="'+url+'"'),id);
    assert.ok(chapterHTML.get(r.chapter).includes('id="proof-'+id+'"'),id);
    assert.ok(chapterHTML.get(r.chapter).includes('id="'+r.locator.split('#')[1]+'"'),id);
    assert.ok(graph.includes('id="'+id+'"'),id);
    assert.ok(Number.isInteger(pages[id]) && pages[id]>=1 && pages[id]<=manifest.pdfPages,id);
    assert.ok(html.includes('Foundations-Version-4.pdf#page='+pages[id]+'"'),id);
    for(const d of r.dependencies)if(/^NAG-\d{6}$/.test(d.provider))assert.equal(byId.get(d.provider)?.status,'closed',id+' uses '+d.provider);
  }
  const ordered=new Set();
  function visit(id,ancestors=new Set()){
    assert.ok(!ancestors.has(id),'cycle on '+id);
    if(ordered.has(id))return;
    const next=new Set(ancestors);next.add(id);
    for(const d of delta.entries[id].dependencies)if(Object.hasOwn(delta.entries,d.provider))visit(d.provider,next);
    ordered.add(id);
  }
  changed.forEach(id=>visit(id));
});

test('The fourth-edition Coverage totals and all download checksums agree with their public files',{skip:!enabled},async()=>{
  const manifest=JSON.parse(await read(fixed+'edition.json'));
  const coverage=await read(project+'coverage/index.html');
  assert.ok(coverage.includes('id="edition-coverage"'));
  assert.ok(coverage.includes('id="accepted-result-counts"'));
  assert.ok(coverage.includes('data-count="closed">'+manifest.counts.accepted+'</td>'));
  assert.ok(coverage.includes('data-count="pending">'+manifest.counts.pending+'</td>'));
  const aliases=new Set();
  for(const match of coverage.matchAll(/<tr id="chapter-([\w-]+)"/g)){
    const chapter=await read(project+'coverage/chapters/'+match[1]+'/index.html');
    for(const [,id] of chapter.matchAll(/data-tag-status="[^"]+"><a href="[^"]*\/r\/(NAG-\d{6})\//g)){
      assert.ok(!aliases.has(id),id);aliases.add(id);
    }
  }
  assert.equal(aliases.size,manifest.counts.tags);
  const editionPage=await read(fixed+'index.html');
  for(const d of manifest.downloads){
    assert.ok(editionPage.includes(d.sha256) && editionPage.includes('href="'+base+fixed+d.file+'"'),d.file);
    const bytes=await readFile(path.join(dist,fixed,d.file));
    assert.equal(bytes.length,d.bytes);assert.equal(hash(bytes),d.sha256);
  }
  for(const route of [project,project+'versions/4/',fixed,project+'proof-map/',project+'collaboration/',project+'editions/version-3/']){
    assert.ok((await stat(path.join(dist,route,'index.html'))).isFile(),route);
  }
});

test('Editorial notes follow their Tags, the chapter statements and the pending queue',{skip:!enabled},async()=>{
  const manifest=JSON.parse(await read(fixed+'edition.json'));
  const deltas=JSON.parse(await read(fixed+'proof-changes.json'));
  const changes=manifest.editorialNotes, finite=changes['NAG-900982'];
  assert.equal(deltas.entries['NAG-900982'].statementSha256,finite.frozenReadingSha256);
  assert.notEqual(finite.editionReadingSha256,finite.frozenReadingSha256);
  const collaboration=await read(project+'collaboration/index.html');
  const tasks=JSON.parse(await read(project+'collaboration/tasks.json')).tasks;
  for(const [id,note] of Object.entries(changes)){
    const tag=await read('/r/'+id+'/index.html');
    const chapter=await read(project+'chapters/'+note.chapter+'/index.html');
    const inBook=await read(fixed+'book/chapters/'+note.chapter+'.html');
    assert.ok(tag.includes(note.text) && chapter.includes(note.text),id);
    if(id==='NAG-900982'){
      assert.ok(tag.includes('Let a finite family of compact affinoid domains'));
      assert.equal(inBook.split('Let a finite family of compact affinoid domains').length-1,2);
      assert.ok(!tasks.some(t=>t.id===id));
    } else {
      assert.ok(inBook.includes(note.text) && collaboration.includes(note.text),id);
      const task=tasks.find(t=>t.id===id);
      assert.equal(task?.status,'pending');
      assert.equal(task.editorialNote,note.text);
      assert.ok(tag.includes('Foundations-Version-4.pdf#page='+note.pdfPage),id);
    }
  }
  for(const [id,label] of [['NAG-901426','7.6(1′),(3),(3′)'],['NAG-901428','7.6(2′)']]){
    const tag=await read('/r/'+id+'/index.html');
    assert.ok(tag.includes(label) && !/7\.6\(\d\\prime\)/.test(tag),id);
  }
});

test('The inherited Tag references resolve in the fourth-edition readers',{skip:!enabled},async()=>{
  const rules=JSON.parse(await readFile(path.join(root,'scripts/foundations-v4-reference-restorations.json')));
  for(const {id,chapter,find,replace} of rules){
    const current=replace.replace(/https:\/\/openmath-atlas\.org(\/r\/NAG-\d{6}\/)/g,(_,target)=>base+target);
    for(const route of ['/r/'+id+'/index.html',project+'chapters/'+chapter+'/index.html']){
      const text=await read(route);
      assert.ok(!text.includes(find) && text.includes(current),route+' '+id);
    }
    assert.ok((await read(fixed+'book/chapters/'+chapter+'.html')).includes(replace),id);
  }
});
