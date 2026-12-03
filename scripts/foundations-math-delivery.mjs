import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';

const mathPair = /<span class="katex-mathml">(<math\b[\s\S]*?<\/math>)<\/span>(<span class="katex-html" aria-hidden="true">)/g;
const inlineStyle = '<style>.katex:has(>.katex-mathml[data-visual]){display:inline-block;max-width:100%;vertical-align:middle}'+
  '.katex>.katex-mathml[data-visual]{display:block;position:static;width:auto;height:auto;max-width:100%;padding:0;clip:auto;clip-path:none;overflow-x:auto;overflow-y:hidden;white-space:normal}</style>';
const scriptPath = '/projects/foundations/reader/math/presentation.js';
export {scriptPath};
const marker = /<script defer src="[^"]*\/projects\/foundations\/reader\/math\/presentation\.js" data-presentation="[^"]*\/projects\/foundations\/reader\/math\/([0-9a-f]{64})\.json\.gz"><\/script>/;

export function presentationResource(page) {
  const id=page.match(marker)?.[1];
  return id ? 'projects/foundations/reader/math/'+id+'.json.gz' : null;
}

// The same round-trip is used for the offline reader's per-page source hash.
export function restoreMathPresentation(page,packed) {
  const id=page.match(marker)?.[1];
  if (!id) return page;
  const data=gunzipSync(packed);
  if (createHash('sha256').update(data).digest('hex')!==id) throw Error('Incorrect mathematical presentation archive');
  const [stored,positions]=JSON.parse(data);
  let index=0;
  const restored=page.replace(/<span class="katex-mathml" data-visual>(<math\b[\s\S]*?<\/math>)<\/span>/g,(_source,math)=>{
    const visual=stored[positions[index++]];
    if (!visual) throw Error('Missing mathematical presentation');
    return '<span class="katex-mathml">'+math+'</span>'+visual;
  });
  if(index!==positions.length)throw Error('Unexpected mathematical presentation count');
  return restored.replace(inlineStyle,'').replace(marker,'');
}

// All results, including hidden proof details, keep full semantic MathML and
// TeX in the initial HTML. The optional visual layer contains only the exact
// aria-hidden sibling spans emitted by the same build of KaTeX.
export function prepareMathPresentation(page, url) {
  const pairs = new RegExp(mathPair);
  const span = /<span\b[^>]*>|<\/span>/g;
  const visual = [], keys = new Map(), positions = [], fragments = [];
  const firstStyledSymbols = new Set();
  let count = 0, previous = 0, firstDisplay = true;
  for (let match; (match = pairs.exec(page));) {
    const math = match[1];
    const isDisplay = math.startsWith('<math ') && /<math\b[^>]* display="block"/.test(math);
    const symbol = math.match(/<mi mathvariant="(double-struck|script|fraktur)">([\p{L}])<\/mi>/u);
    const symbolKey = symbol?.slice(1).join(':');
    const keep = count++ < 3 || (isDisplay && firstDisplay) || (symbolKey && !firstStyledSymbols.has(symbolKey));
    if (isDisplay) firstDisplay = false;
    if (symbolKey) firstStyledSymbols.add(symbolKey);
    if (keep) continue;
    const start = pairs.lastIndex - match[2].length;
    span.lastIndex = pairs.lastIndex;
    let depth = 1;
    for (let tag; depth && (tag = span.exec(page));) depth += tag[0] === '</span>' ? -1 : 1;
    if (depth) throw Error('Incomplete KaTeX visual subtree');
    const exact = page.slice(start, span.lastIndex);
    if (!keys.has(exact)) {keys.set(exact,visual.length); visual.push(exact);}
    positions.push(keys.get(exact));
    fragments.push(page.slice(previous,match.index),'<span class="katex-mathml" data-visual>',math,'</span>');
    pairs.lastIndex = previous = span.lastIndex;
  }
  if (!positions.length) return {page};
  fragments.push(page.slice(previous));
  const data = Buffer.from(JSON.stringify([visual, positions]));
  const hash = createHash('sha256').update(data).digest('hex');
  const resource = 'projects/foundations/reader/math/'+hash+'.json.gz';
  const loader = '<script defer src="'+url(scriptPath)+'" data-presentation="'+url('/'+resource)+'"></script>';
  const bytes = gzipSync(data,{level:9});
  // RFC 1952 allows OS=255 (unknown). The same input has identical bytes on
  // Linux and Windows. This field is outside the compressed data and trailer.
  bytes[9] = 255;
  return {page:fragments.join('').replace('</head>',inlineStyle+loader+'</head>'),resource,bytes};
}
