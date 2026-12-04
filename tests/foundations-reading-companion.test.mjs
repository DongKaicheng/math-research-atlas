import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {emitReadingCompanion,companionRoute} from '../scripts/foundations-reading-companion.mjs';
import {projectBookFeedback} from '../scripts/foundations-book-version.mjs';

const dir = new URL('../content/foundations/releases/version-3/',import.meta.url);
const manifest = JSON.parse(await readFile(new URL('edition.json',dir),'utf8'));
const pdf = manifest.downloads[0].file;
const book = {manifest,pointer:{edition:'version-3'},payloads:[[pdf,await readFile(new URL(pdf,dir))]]};

test('Reading companion uses each edition-bound destination and the checked PDF prefix in both domain profiles',async()=>{
  for(const base of ['', '/math-research-atlas']) {
    const pages = new Map();
    const route = await emitReadingCompanion({book,emit:(path,body)=>pages.set(path,body),url:p=>base+p,
      origin:'https://example.test'+base,pdfURL:'https://example.test/English.pdf',zipURL:'https://example.test/English.zip'});
    assert.equal(route,companionRoute);
    const page=pages.get(route.slice(1)+'index.html');
    const archive=pages.get(route.slice(1)+'Foundations-v3-reading-companion.zip');
    const check = fileURLToPath(new URL('./foundations-offline-index.py',import.meta.url));
    const offline=execFileSync('python3',[check,fileURLToPath(new URL(manifest.downloads[1].file,dir))],{input:archive,encoding:'utf8',maxBuffer:4*1024*1024});
    assert.ok(!pages.has(route.slice(1)+'Foundations-v3-reading-companion.html'));
    assert.ok(page.includes(`href="${base}/projects/foundations/chapters/1/#fnd:valuedfields"`));
    assert.ok(offline.includes('href="chapters/1.html#book-1--fnd:valuedfields"'));
    assert.ok(offline.includes('href="Foundations-v3-indexed.pdf#page=19"'));
    assert.ok(page.includes(`href="${base}${route}pdf.html?page=19"`));
    assert.ok(!page.includes('English.pdf#page='));
    const viewer = pages.get(route.slice(1)+'pdf.html');
    assert.ok(viewer.includes('data-source="https://example.test/English.pdf"'));
    assert.ok(viewer.includes(`data-sha256="${manifest.downloads[0].sha256}"`));
    assert.ok(page.includes('#bibliography') && page.includes('#subject-index'));
    assert.equal((page.match(/<dt>/g)||[]).length,77+317);
    const settings=JSON.parse(page.match(/id="bookmark-data" type="application\/json">([^<]+)</)[1]);
    assert.equal(settings.original,manifest.downloads[0].sha256);
    assert.equal(settings.result.length,64);
    assert.ok(pages.get(route.slice(1)+'pdf-update.bin').length > 0);
    assert.ok(page.includes('494 entries') && page.includes('Download indexed PDF'));
    const chapter='/projects/foundations/chapters/appendix-a/';
    const heading='<h2 id="subject-index">Subject index</h2>';
    const live=projectBookFeedback(heading,chapter,book,p=>base+p);
    assert.ok(live.includes(`href="${base}${route}#subjects"`));
    assert.equal(projectBookFeedback(live,chapter,book,p=>base+p,true),heading);
  }
});
