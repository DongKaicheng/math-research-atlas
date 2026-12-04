import assert from 'node:assert/strict';
import {mkdtemp, mkdir, readFile, rm, symlink} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {buildStaticBooks} from '../lib/avb-static-books.mjs';
import {renderCompactMath} from '../lib/avb-static-math.mjs';
import {localPath, localReadingPath, adelicReadingPath} from '../lib/avb-reader-paths.mjs';

const root = fileURLToPath(new URL('../',import.meta.url));
const json = async filename => JSON.parse(await readFile(filename,'utf8'));

test('compact native math preserves operators under accents, script arguments and distinct script alphabets', () => {
  const math = renderCompactMath(String.raw`\widehat{\operatorname{Pic}}+H_{\max}^{h}`);
  assert.match(math, /<mover[^>]*><mrow><mi[^>]*>Pic<\/mi><mo>⁡<\/mo><\/mrow><mo/);
  assert.match(math, /<msubsup><mi>H<\/mi><mrow><mi>max<\/mi><mo>⁡<\/mo><\/mrow><mi>h<\/mi><\/msubsup>/);
  assert.match(renderCompactMath(String.raw`\mathscr E`), /class="avb-script"/);
  assert.match(renderCompactMath(String.raw`\mathscr E+\mathcal E`), /class="katex-html"/);
  assert.match(renderCompactMath(String.raw`x\tag{2.3}`,true), /<mtext>\(2\.3\)<\/mtext>/);
  const rows = renderCompactMath(String.raw`\begin{align*}a&=b\tag{2.3}\\c&=d\tag{2.5}\end{align*}`,true);
  assert.match(rows, /<mtext>\(2\.3\)<\/mtext>[\s\S]*?<mtext>\(2\.5\)<\/mtext>/);
  assert.match(renderCompactMath(String.raw`x<y`,false,{retainAnnotation:true}), /<annotation encoding="application\/x-tex">x&lt;y<\/annotation>/);
});

test('both current book projections preserve every formula, numbered display, and chapter anchor', async () => {
  const output = await mkdtemp(path.join(os.tmpdir(),'avb-book-projections-'));
  try {
    const localRoot = path.join(root,'public',localPath);
    const edition = (await json(path.join(root,'content/adelic-riemann-roch/monographs/current.json'))).edition;
    const r9 = path.join(root,'content/adelic-riemann-roch/monographs',edition);
    const book = {manifest:await json(path.join(r9,'manifest.json')),chapters:await json(path.join(r9,'chapters.json'))};
    const localChapters = await json(path.join(localRoot,'chapters.json'));
    const books = [[localRoot,localPath,localReadingPath],[path.join(r9,'public'),book.manifest.fixedPath,adelicReadingPath]];
    for (const [src,fixed] of books) {
      const destination = path.join(output,fixed);
      await mkdir(path.dirname(destination),{recursive:true});
      await symlink(src,destination,'dir');
    }
    const routes = await buildStaticBooks({output,book,localChapters,origin:'https://openmath-atlas.org'});
    assert.equal(routes.length,localChapters.length+book.chapters.length+3);
    let formulas=0, numbered=0;
    for (const route of routes) {
      const [source,,current] = books.find(([, ,prefix]) => route.startsWith(prefix+'/'));
      const before = await readFile(path.join(source,route.slice(current.length),'index.html'),'utf8');
      const after = await readFile(path.join(output,route,'index.html'),'utf8');
      const n = [...before.matchAll(/<span class="avb-math(?: display)?"/g)].length;
      formulas += n;
      assert.equal([...after.matchAll(/<math[\s>]/g)].length,n,route);
      assert.doesNotMatch(after, /<(?:script\b|span class="avb-math)|class="katex-error"/);
      if (route.endsWith('/chapters/common_geometric_recipient/')) {
        // This homotopy formula overflows WebKit at both 320 and 390 CSS pixels.
        assert.match(after, /<span class="avb-inline-equation" tabindex="0"><math><mi>α<\/mi><mo>−<\/mo><msub><mi>N<\/mi>/);
        assert.doesNotMatch(after, /<span class="avb-inline-equation" tabindex="0"><math><mi>K<\/mi><\/math>/);
      }
      assert.deepEqual([...after.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),[...before.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),route);
      for (const [,tex] of before.matchAll(/data-numbered-tex="([^"]+)"/g)) {
        for (const [,digits] of tex.matchAll(/\\tag\{([\d.A-Z]+)\}/g)) {
          assert.ok(after.includes('<mtext>('+digits+')</mtext>'),route+' #'+digits);
          numbered++;
        }
      }
    }
    assert.equal(formulas,11985);
    assert.equal(numbered,293);
  } finally {
    await rm(output,{recursive:true,force:true});
  }
});
