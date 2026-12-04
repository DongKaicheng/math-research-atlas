import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {normalizeAvbMath} from './avb-math.mjs';
import {renderReaderFormula} from './avb-reader-formula.mjs';

function formula(expression, display) {
  const html = renderReaderFormula(normalizeAvbMath(expression), display);
  return display ? '<span class="research-collab-equation" tabindex="0" role="region" aria-label="Displayed formula">' + html + '</span>' : html;
}

// Prose excerpts from the programme keep the original TeX delimiters. Source
// code shown on request, machine briefs and downloads retain their exact text.
export function renderAvbSourceProse(text, escapeHTML) {
  const tokens = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|(?<!\\)\$([^$]+?)(?<!\\)\$|\\(eqref|cite)\{([^{}]+)\}/g;
  let html = '', end = 0;
  for (const match of text.matchAll(tokens)) {
    html += escapeHTML(text.slice(end,match.index));
    if (match[4] === 'cite') html += '[' + escapeHTML(match[5].split(',').join(', ')) + ']';
    else if (match[4] === 'eqref') html += '(<code>' + escapeHTML(match[5]) + '</code>)';
    else html += formula(match[1] ?? match[2] ?? match[3],match[1] !== undefined);
    end = match.index + match[0].length;
  }
  return html + escapeHTML(text.slice(end));
}

const decodeMath = value => value.replace(/&#(?:x([\da-f]+)|(\d+));/gi,(_,hex,decimal) =>
  String.fromCodePoint(parseInt(hex || decimal,hex ? 16 : 10)))
  .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&apos;',"'").replaceAll('&amp;','&');

// The frozen statement already contains the author's prose, lists and links
// from references to permanent records. Verify the exact file before reuse.
export async function loadAvbTaskStatements(root, base, config) {
  const statements = new Map();
  const bindings = new Map(config.sourceBindings.files.map(file => [file.path,file]));
  for (const task of config.tasks.filter(task => task.permanentId)) {
    const relative = 'results/' + task.permanentId + '/index.html';
    const source = bindings.get(relative);
    // Some inventories bind only the original TeX. Show that supplied source directly.
    if (!source) continue;
    const bytes = await readFile(path.join(root,'public/projects/adelic-riemann-roch/editions',config.edition,relative));
    if (createHash('sha256').update(bytes).digest('hex') !== source.sha256) throw Error('Changed AVB source statement: ' + task.id);
    const body = bytes.toString('utf8').match(/<section id="statement"><h2>Statement<\/h2>([\s\S]*?)<\/section>/)?.[1];
    if (!body) throw Error('Missing AVB statement section: ' + task.id);
    const reading = body.replace(/<span class="avb-math(?: display)?" data-display="(true|false)">([^<]*)<\/span>/g,
      (_,display,tex) => formula(decodeMath(tex),display === 'true'))
      .replace(/href="(\/projects\/adelic-riemann-roch\/[^"]*)"/g,(_,url) => 'href="' + base + url + '"');
    statements.set(task.id,reading);
  }
  return statements;
}
