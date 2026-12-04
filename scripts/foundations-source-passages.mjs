import {createHash} from 'node:crypto';

const digest = source => createHash('sha256').update(source).digest('hex');
const voidElements = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);

function balancedMarkup(fragment) {
  const stack=[];
  for (const match of fragment.matchAll(/<(\/?)([a-zA-Z][\w:-]*)\b[^>]*>/g)) {
    const name=match[2].toLowerCase();
    if (match[1]) {
      if (stack.pop()!==name) return false;
    } else if (!voidElements.has(name) && !/\/\s*>$/.test(match[0])) stack.push(name);
  }
  return stack.length===0;
}

function safeTextBoundary(source,index) {
  if (index>0 && index<source.length && /[\uD800-\uDBFF]/.test(source[index-1]) && /[\uDC00-\uDFFF]/.test(source[index])) return false;
  const prefix=source.slice(0,index);
  if (prefix.lastIndexOf('<')>prefix.lastIndexOf('>')) return false;
  return !/&(?:#\d*|#x[\da-f]*|[a-z]*)$/i.test(prefix);
}

// Offsets are zero-based UTF-16 code units, as used by String.slice in JavaScript.
// The half-open range selects complete inline content inside one source <p>.
// The digest is over the selected UTF-8 bytes, before adding a paragraph wrapper.
export function ordinarySourcePassage(block,passage,context) {
  const {coordinate,range,sha256}=passage ?? {};
  if (coordinate!=='utf16' || !Array.isArray(range) || range.length!==2 ||
      !range.every(Number.isSafeInteger) || range[0]<0 || range[0]>=range[1] || range[1]>block.length ||
      !safeTextBoundary(block,range[0]) || !safeTextBoundary(block,range[1])) {
    throw Error('Invalid ordinary source passage coordinates');
  }
  const [start,end]=range;
  // One independent scalar-current lemma comes from this exact table cell.
  // Bind the original cell sentence, never a position in its edited prose
  // reading. Every other ordinary passage must still lie inside one source p.
  if (context?.chapter==='028' && context.block===26 && context.kind==='lemma' &&
      context.anchor==='body-c18a-l1-scalar-current' && context.inlineArgument===true &&
      context.proof===undefined && context.proofPassage===undefined &&
      Object.keys(passage).length===3 && ['coordinate','range','sha256'].every(field=>Object.hasOwn(passage,field)) &&
      digest(block)==='3a16fddb981676172f2e163aeb20caf30c38988c3f1c5db00c28fdc9357ddff9' &&
      start===3054 && end===3088 && sha256==='62c71bcab59cef35a57cabbb7fa00e8059c5cac6019487916716fcc27613e729' &&
      block.slice(start,end)==='A current when locally integrable.') {
    return {html:'<p>A current when locally integrable.</p>',start,end};
  }
  let paragraph;
  for (const match of block.matchAll(/<p(?: [^>]*)?>[\s\S]*?<\/p>/g)) {
    const innerStart=match.index+match[0].indexOf('>')+1;
    const innerEnd=match.index+match[0].length-4;
    if (innerStart<=start && end<=innerEnd) {
      paragraph={start:innerStart,end:innerEnd};
      break;
    }
  }
  const fragment=block.slice(start,end);
  const prefix=paragraph ? block.slice(paragraph.start,start) : '';
  const em=prefix.lastIndexOf('<em>');
  // Native theorem paragraphs may wrap the entire statement in one plain em.
  // Only an explicitly parented statement definition may reopen that exact
  // ancestor; all elements inside the selected fragment must remain complete.
  const inheritedEm=passage.scope==='parent-statement' && em>=0 &&
    balancedMarkup(prefix.slice(0,em)) && balancedMarkup(prefix.slice(em+4)) &&
    balancedMarkup(block.slice(paragraph.start,paragraph.end));
  if (!paragraph || !fragment.trim() ||
      (!balancedMarkup(prefix) && !inheritedEm) || !balancedMarkup(fragment) ||
      /<\/?(?:p|div|section|article|h[1-6])\b/i.test(fragment)) {
    throw Error('Ordinary source passage must retain complete inline markup');
  }
  if (digest(fragment)!==sha256) throw Error('Unbound ordinary source passage bytes');
  return {html:'<p>'+(inheritedEm ? '<em>'+fragment+'</em>' : fragment)+'</p>',start,end};
}
