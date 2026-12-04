import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {inflateSync} from 'node:zlib';
import {escape, foundationsShell, link, project} from './foundations-layout.mjs';

export const companionRoute = project+'reading-companion/';
const folder = new URL('../content/reading-companions/', import.meta.url);
const offlineFile = 'Foundations-v3-reading-companion.html';
const offlineArchive = 'Foundations-v3-reading-companion.zip';
function wrapOfflineCompanion(html) {
  const program = [
    'import io, sys, zipfile',
    'target = io.BytesIO()',
    'with zipfile.ZipFile(target, "w") as archive:',
    '    entry = zipfile.ZipInfo(sys.argv[1], date_time=(2026, 12, 4, 0, 0, 0))',
    '    archive.writestr(entry, sys.stdin.buffer.read(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)',
    'sys.stdout.buffer.write(target.getvalue())',
  ].join('\n');
  return execFileSync('python3',['-c',program,offlineFile],{input:html,maxBuffer:4*1024*1024});
}
const printStyle = `<style>.companion{max-width:56rem;margin:auto;padding:1.25rem;font-family:system-ui,sans-serif;line-height:1.55;color:#192a29}.companion h1,.companion h2,.companion h3{font-family:Georgia,serif}.companion a{color:#11575a;overflow-wrap:anywhere}.companion nav,.companion form{margin:1rem 0}.companion summary,.companion button{cursor:pointer}.companion summary{font-weight:600;padding:.45rem 0}.companion ol,.companion ul{padding-left:1.45rem}.companion li{margin:.3rem 0}.companion dd{margin:0 0 .9rem}.companion label,.companion output{display:block}.companion input{max-width:100%}.companion button{margin:.5rem 0;padding:.45rem .7rem}.companion .locator{white-space:nowrap;font-size:.9em}.companion details{border-top:1px solid #cbd5d0}.companion section{scroll-margin-top:4rem}@media print{.companion form,.companion .downloads{display:none}}</style>`;

export const indexedDownloadRoute = companionRoute+'?download=1#bookmarks';

export async function emitReadingCompanion({book, emit, url, origin, pdfURL, zipURL}) {
  const [raw, encoded, client, viewerScript] = await Promise.all([
    readFile(new URL('foundations-v3.json',folder),'utf8'),
    readFile(new URL('foundations-v3-outline.b64',folder),'utf8'),
    readFile(new URL('./foundations-companion-download.js',import.meta.url),'utf8'),
    readFile(new URL('./foundations-companion-viewer.js',import.meta.url),'utf8'),
  ]);
  const data = JSON.parse(raw);
  const [pdf, zip] = book.manifest.downloads;
  const update = inflateSync(Buffer.from(encoded.trim(),'base64'));
  const digest = createHash('sha256').update(book.payloads[0][1]).update(update).digest('hex');
  if (data.pdfSha256 !== pdf.sha256 || data.zipSha256 !== zip.sha256 || data.bookmarkedSha256 !== digest ||
      data.edition !== book.manifest.edition || data.units.length !== book.manifest.readerReceipt.chapters.length ||
      data.units.some((u,i) => u.route !== book.manifest.readerReceipt.chapters[i].route)) throw Error('Unbound Foundations reading companion');
  const pageCount = data.subjects.reduce((n,[,locations])=>n+locations.length,0);
  if (pageCount !== 494 || data.subjects.some(([,locations])=>locations.some(([, ,page,exact])=>!exact || page<1 || page>data.pages))) throw Error('Incomplete printed index');
  const units = new Map(data.units.map(unit=>[unit.slug,unit]));
  function reader(offline) {
    const pdfHref = offline ? 'Foundations-v3-indexed.pdf' : url(companionRoute+'pdf.html');
    const pdfLink = (page,label=`p. ${page}`) => `<span class="locator">${link(pdfHref+(offline?'#page=':'?page=')+page,label)}</span>`;
    function entry(slug, fragment, title) {
      const href = offline ? `chapters/${slug}.html`+(fragment ? `#book-${slug}--${fragment}` : '') :
        url(units.get(slug).route)+(fragment ? '#'+fragment : '');
      return link(href,title);
    }
    const contents = data.units.map(unit=>{
      const root = {children:[]};
      const stack = [root];
      for (const [level,fragment,title,page] of unit.sections) {
        const node = {link:entry(unit.slug,fragment,title)+' · '+pdfLink(page),children:[]};
        stack.length = level-1;
        stack.at(-1).children.push(node);
        stack.push(node);
      }
      const list = parent => parent.children.length ? '<ul>'+parent.children.map(node=>'<li>'+node.link+list(node)+'</li>').join('')+'</ul>' : '';
      const rows = list(root);
      const head = `${entry(unit.slug,'',unit.title)} · ${pdfLink(unit.page)}`;
      return rows ? `<details><summary>${escape(unit.title)}</summary><p>${head}</p>${rows}</details>` : `<p>${head}</p>`;
    }).join('');
    const references = data.references.map(([id,key,citation,page])=>`<dt>${entry('appendix-a',id,key)} · ${pdfLink(page)}</dt><dd>${escape(citation)}</dd>`).join('');
    const subjects = data.subjects.map(([term,locations])=>{
      const links = locations.map(([slug,anchor,page,exact],i)=>entry(slug,anchor,`Passage ${i+1}`)+' · '+pdfLink(page,`${exact?'p.':'section p.'} ${page}`));
      return `<dt>${escape(term)}</dt><dd>${links.join(' &nbsp; / &nbsp; ')}</dd>`;
    }).join('');
    const settings = {source:pdfURL, original:pdf.sha256, result:digest,
      ...(offline ? {data:encoded.trim()} : {delta:url(companionRoute+'pdf-update.bin')})};
    const actions = offline ? `<p>Keep this file beside <code>index.html</code> in the extracted offline reader. Save <code>Foundations-v3-indexed.pdf</code> in the same directory to use the PDF links.</p>` :
      `<p class="downloads"><a href="${escape(url(companionRoute+offlineArchive))}" download>Download the offline reading companion (ZIP)</a> · ${link(zipURL,'Offline English HTML')} · ${link(pdfURL,'Original English PDF')}</p>`;
    return `<article class="companion"><header><p>Non-Archimedean Foundations · Version 3</p><h1>Reading companion</h1><p>Find a section, a cited source or a subject in the English HTML and the ${data.pages.toLocaleString('en-US')}-page PDF. Page numbers use the PDF’s physical pagination.</p></header>
      <nav aria-label="Reading companion sections">${link('#sections','Detailed contents')} · ${link('#references','Bibliography')} · ${link('#subjects','Subject index')} · ${link('#bookmarks','PDF bookmarks')}</nav>${actions}
      <section id="bookmarks"><h2>English PDF with corrected index</h2><p>The PDF has ${data.bookmarks.toLocaleString('en-US')} chapter, section and subsection bookmarks. Each of the ${pageCount} entries under the ${data.subjects.length} subjects on pp. 1628–1636 now gives the version 3 page and opens it directly.</p><p>SHA-256 <code style="overflow-wrap:anywhere">${digest}</code></p>
      <form id="bookmark-download"><label for="source-pdf">${offline?'Select the original version 3 PDF':'Use a saved copy of the original PDF (optional)'}</label><input id="source-pdf" type="file" accept="application/pdf,.pdf" ${offline?'required':''}><br><button type="submit">Download indexed PDF</button><output aria-live="polite"></output></form><noscript><p>Enable JavaScript to build the indexed PDF from the fixed edition. The contents and page links below work directly.</p></noscript></section>
      <details><summary>Why the page numbers changed</summary><p>The earlier 2,279-page PDF was typeset with LaTeX on 170 × 240 mm pages. The active English reader uses A4 pages compiled from the revised HTML. Chapter 1 starts on page 19 (formerly 53), and Appendix A starts on page 1609 (formerly 1715).</p>
      <table><thead><tr><th scope="col">Part</th><th scope="col">Earlier PDF</th><th scope="col">Version 3</th></tr></thead><tbody><tr><th scope="row">Before Chapter 1</th><td>52 pages</td><td>18 pages</td></tr><tr><th scope="row">Chapters 1–24 and intervening part pages</th><td>1,662</td><td>1,590</td></tr><tr><th scope="row">Appendices A–I</th><td>565</td><td>330</td></tr></tbody></table>
      <p>Across the 45 HTML reading units, version 3 retains all 6,355 passage anchors from the version 2 public snapshot and has 10,966 in total.</p></details>
      <section id="sections"><h2>Detailed contents</h2>${contents}</section>
      <section id="references"><h2>Bibliography</h2><p>The ${data.references.length} entries link to the citations in Appendix A.</p><dl>${references}</dl></section>
      <section id="subjects"><h2>Subject index</h2><p>Each of the ${data.subjects.length} subjects links to its passage in the HTML and to its page in the PDF.</p><dl>${subjects}</dl></section>
      <script id="bookmark-data" type="application/json">${JSON.stringify(settings).replaceAll('<','\\u003c')}</script><script>${client}</script></article>`;
  }
  const online = foundationsShell(companionRoute,'Reading companion',reader(false),{url,canonical:origin+companionRoute,description:'Detailed contents, bibliography, subject index and PDF bookmarks for Foundations version 3.',extra:printStyle,currentNavigation:true});
  const offline = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Non-Archimedean Foundations · Version 3 reading companion</title>${printStyle}</head><body><main>${reader(true)}</main></body></html>`;
  const viewer = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Foundations · Version 3 PDF</title><style>body{margin:0;font:1rem/1.45 system-ui;display:flex;flex-direction:column;height:100vh;height:100dvh}header{padding:.65rem 1rem}header a,header span{margin-right:1em}iframe{flex:1;border:0;width:100%}</style></head><body><header>${link(url(companionRoute),'Reading companion')}<span id="pdf-status" role="status">Opening the English PDF…</span><a hidden id="open-page" target="_blank" rel="noopener">Open PDF</a>${link(pdfURL,'Download original PDF')}</header><noscript>Download the PDF and use the page number in this address.</noscript><iframe hidden id="pdf-reader" title="Foundations version 3 English PDF" data-source="${escape(pdfURL)}" data-pages="${data.pages}" data-sha256="${pdf.sha256}" data-delta="${escape(url(companionRoute+'pdf-update.bin'))}" data-result="${digest}"></iframe><script>${viewerScript}</script></body></html>`;
  await emit(companionRoute.slice(1)+'pdf-update.bin',Buffer.from(encoded.trim(),'base64'));
  await emit(companionRoute.slice(1)+'pdf.html',viewer);
  await emit(companionRoute.slice(1)+'index.html',online);
  await emit(companionRoute.slice(1)+offlineArchive,wrapOfflineCompanion(offline));
  return companionRoute;
}
