import {createHash} from 'node:crypto';
import {adjacentProof, readingText} from './build-foundations-dependencies.mjs';
import {ordinarySourcePassage} from './foundations-source-passages.mjs';

export const tagRoute = id => `/r/${id}/`;
export const statusLabels = {
  closed:'Closed at the accepted scope', partial:'Open at full scope · narrower result available', open:'Open proof obligation',
  conditional:'Conditional on stated inputs', comparison:'Comparison requirements remain', pending:'Proof review pending',
  definition:'Definition · proof status does not apply',
};
export const coverageGroups = ['closed','open','conditional','comparison','pending','definition'];
export const groupLabels = {closed:'Closed',open:'Open or partial',conditional:'Conditional',comparison:'Comparison',pending:'Review pending',definition:'Definitions'};
const digest = block => createHash('sha256').update(block).digest('hex');
export function foundationsSealedReadingBinding(record,edition) {
  if (!record?.statement || !record?.proof ||
      [record.statement,record.proof].some(binding=>typeof binding.tex!=='string' || typeof binding.html!=='string')) return null;
  const part=binding=>({sourceSha256:binding.sourceSha256,
    texSha256:digest(binding.tex),htmlSha256:digest(binding.html)});
  return {edition,statement:part(record.statement),proof:part(record.proof)};
}
export const proofParagraphPattern = () => /<p(?: [^>]*)?>[\s\S]*?<\/p>/g;

const validParagraphs = value => Array.isArray(value) && value.length > 0 &&
  value.every(paragraph => typeof paragraph === 'string' && paragraph.trim());
function validReadingEntry(entry, argumentAllowed) {
  return entry === undefined || Boolean(entry && validParagraphs(entry.statement) &&
    (entry.tagReferences === undefined || (Array.isArray(entry.tagReferences) &&
      new Set(entry.tagReferences).size === entry.tagReferences.length &&
      entry.tagReferences.every(id => typeof id === 'string' && /^NAG-\d{6}$/.test(id)))) &&
    (entry.argument === undefined || (argumentAllowed && validParagraphs(entry.argument))));
}

function validateReadingReferences(tags, locations) {
  for (const [owner, location] of Object.entries(locations)) {
    const entry = location.readingEntry;
    const prose = [...(entry?.statement ?? []), ...(entry?.argument ?? [])].flatMap(paragraph =>
      paragraph.split(/(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/).filter((_, index) => index % 2 === 0)).join(' ');
    for (const id of entry?.tagReferences ?? []) {
      if (!tags.has(id) || id === owner || !new RegExp('\\b' + id + '\\b').test(prose)) {
        throw Error('Unbound reading-entry Tag reference ' + owner + ' -> ' + id);
      }
    }
  }
}

// This review concerns the argument of the immediately preceding proposition.
// Its source passage and proposition share one result identity.
const statementOf = new Map([['026:66','026:65']]);

export function collectManuscriptTags(coverage, dependencies, native) {
  const findingsBySubject = new Map();
  for (const [key,finding] of coverage.proofFindings) {
    const subject = statementOf.get(key) ?? key;
    if (findingsBySubject.has(subject)) throw Error('Two coverage entries claim the same Tag: '+subject);
    findingsBySubject.set(subject,finding);
  }
  const keys = new Set([...coverage.missingByBlock.keys(), ...findingsBySubject.keys(), ...dependencies.resultByBlock.keys()]);
  for (const [key,entry] of coverage.statements) if (entry.kind === 'corollary' && !entry.tags.length) keys.add(key);
  const candidates = new Map();
  for (const key of [...keys].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))) {
    const [chapterKey,indexText] = key.split(':');
    const index = Number(indexText);
    const chapter = native.byKey.get(chapterKey);
    const block = chapter?.blocks[index];
    const ledger = coverage.chapters.get(chapter?.route.split('/').at(-2));
    const statement = coverage.statements.get(key);
    const result = dependencies.resultByBlock.get(key);
    const finding = findingsBySubject.get(key);
    if (!block || !ledger || (!statement && !result && !finding)) throw Error('Unbound manuscript Tag '+key);
    const href = statement?.href ?? result?.book ?? finding.href;
    const generatedAnchor = statement?.generatedAnchor ?? null;
    candidates.set(key,{key, index, chapter, ledger, statement, result, finding, href, generatedAnchor,
      hash:digest(block), title:finding?.title ?? statement?.title ?? result.title,
      existing:coverage.tagBindings.get(key)?.[0], proof:statement || result ? adjacentProof(chapter,index) : null});
  }
  return candidates;
}

function coverageTypes(data, keys) {
  const {types, findings} = data;
  const received = Object.keys(findings);
  if (received.length !== keys.size || received.some(key=>!keys.has(key)) ||
    Object.values(findings).some(ids=>!Array.isArray(ids) || !ids.length || new Set(ids).size!==ids.length ||
      ids.some(id=>!Object.hasOwn(types,id) || typeof types[id]!=='string' || !types[id].trim()))) {
    throw Error('Proof gap types do not reconcile with the coverage inventory');
  }
  return new Map(received.map(key=>[key,findings[key].map(id=>types[id])]));
}

function manuscriptReadingKind(item,id) {
  const declared=item.statement?.kind ?? item.result?.kind;
  if (declared!==undefined || item.key!=='020:10') return declared;
  // This original Remark is represented only by its open coverage finding,
  // which supplies no result kind. Recover its literal source class for the
  // new reading layer while keeping that finding and its open status.
  if (id!=='NAG-900103' || item.finding?.status!=='open' ||
      item.hash!=='2c742de85494e27a509f16708f9d60bcefe41e0ff2a2f0ddfc0150f3486eaff7' ||
      !item.chapter.blocks[item.index].startsWith('<div class="remark">')) {
    throw Error('Unbound Chapter11 open Remark reading kind');
  }
  return 'remark';
}

const coverageReadingLabels = new Map([
  ['NAG-900289',{key:'025:74',status:'comparison',source:'8fb010d0cdff6001d8a935d58273a221d7b1b4955d84220d0bafbe0d70130107'}],
  ['NAG-900295',{key:'026:49',status:'conditional',source:'be449449028c4d99b7de6ae7f7c2d0fbaea486a49384a4c1608149d7bd1465af'}],
  ['NAG-900299',{key:'026:72',status:'comparison',source:'68a594f8204354313a04094afd38389ae322e7e4dee2fbbfb6a90c4ac09ab00e'}],
  ['NAG-900300',{key:'026:73',status:'open',source:'001e6bab4676e368793238ea03879927d1bb215e0a273b4cc4391da931cd0dca'}],
  ['NAG-900308',{key:'027:41',status:'open',source:'66554e179b7346ed5f30d2b76c3fe008412d742b259707ffa1e8e48765b4c462',sourceClass:'remark'}],
  ['NAG-900312',{key:'027:52',status:'open',source:'db5733d82d3a7d686eff535f836015f0444a85a58d957e62c6008a5d12a36c8d',sourceClass:'remark'}],
  ['NAG-900314',{key:'027:66',status:'open',source:'edde473e949d3e04d60ff0ab75a3add68f5d48f93fdeedfe5e43e42e4fb2dfb8',sourceClass:'remark'}],
  ['NAG-900327',{key:'028:64',status:'comparison',source:'babdf2cbe76a775b43dfdefca07bc94b8ca05767b86b2ef4cfb995674fd05586'}],
  ['NAG-900328',{key:'028:71',status:'conditional',source:'d80870cf53e81fd9686f8da9765dee9050d7455745d88c74e6290cc166290d91'}],
  ['NAG-900411',{key:'032:77',status:'conditional',source:'6093cbd0e6b67aebe4609597a9ce95256a4bbf36f953f7b3c5a4749be21b275e',sourceClass:'empty-anchor'}],
]);
function manuscriptReadingLabel(item,id,entry) {
  const binding=coverageReadingLabels.get(id);
  if (!binding || entry===undefined) return undefined;
  // These items are registered only as coverage findings. The three exactly
  // bound Chapter17 source Remarks likewise have no registered result kind.
  // Give only their edited reading a neutral label; leave their kind and status intact.
  // This Chapter21 coverage finding is attached only to one original empty
  // author-label div. Its edited exposition gains no result kind or proof.
  const original=item.chapter.blocks[item.index];
  const sourceShape=binding.sourceClass==='empty-anchor'
    ? id==='NAG-900411' && item.key==='032:77' && item.chapter.key==='032' && item.index===77 &&
      item.chapter.blocks.length===309 && binding.source==='6093cbd0e6b67aebe4609597a9ce95256a4bbf36f953f7b3c5a4749be21b275e' &&
      original==='<div id="label-6e65773a746f7269635f6d6561737572655f627269646765">\r\n\r\n</div>\r\n'
    : original.startsWith(binding.sourceClass==='remark' ? '<div class="remark">' : '<p>');
  if (item.key!==binding.key || item.hash!==binding.source || item.finding?.status!==binding.status ||
      item.statement!==undefined || item.result!==undefined || item.proof!==null ||
      manuscriptReadingKind(item,id)!==undefined ||
      !sourceShape ||
      !validParagraphs(entry.statement) || entry.argument!==undefined) {
    throw Error('Unbound coverage-finding edited reading label '+id);
  }
  return 'Edited reading';
}

// The original Example 17.7.3 contains its own complete argument.  Its
// statement remains a statement: no adjacent/formal proof range is invented.
function chapterSeventeenInlineExample(item,id,entry) {
  return id==='NAG-900323' && item.key==='027:129' && item.index===129 &&
    item.chapter.key==='027' && item.proof==null && (item.statement?.kind ?? item.result?.kind)==='example' &&
    item.hash==='d2883b25350878a7e44956fda597dec68616c7b8481a483e16fd080de107a43e' &&
    digest(item.chapter.blocks[129])===item.hash && item.chapter.blocks[129].startsWith('<div class="example">') &&
    !item.chapter.proofs.some(range=>range.index<=129 && 129<=range.end) &&
    validParagraphs(entry?.readingEntry?.argument);
}

export function registerFoundationsTags(release, coverage, dependencies, native) {
  const candidates = collectManuscriptTags(coverage,dependencies,native);
  const {tagRegistry, manuscriptGapTypes, historicalGapTypes} = release;
  if (tagRegistry.schema !== 'foundations-manuscript-tag-register/v1' || tagRegistry.sourcePdfSha256 !== native.sourcePdfSha256 ||
    manuscriptGapTypes.sourcePdfSha256 !== native.sourcePdfSha256 || historicalGapTypes.editionManifestSha256 !== release.current.editionManifestSha256) {
    throw Error('The Foundations Tag register is out of scope for this edition');
  }
  const manuscriptTypes = coverageTypes(manuscriptGapTypes,new Set(coverage.proofFindings.keys()));
  const archivedTypes = coverageTypes(historicalGapTypes,new Set(coverage.gaps.keys()));
  const assigned = new Map();
  for (const [id,entry] of Object.entries(tagRegistry.entries)) {
    const expected = candidates.get(entry.block);
    if (!/^NAG-9\d{5}$/.test(id) || !expected || expected.existing || expected.hash !== entry.sha256 || assigned.has(entry.block)) {
      throw Error('Unbound or reused permanent manuscript Tag '+id);
    }
    const kind=manuscriptReadingKind(expected,id);
    if (!validReadingEntry(entry.readingEntry, kind!=='definition' &&
        (Boolean(expected.proof) || chapterSeventeenInlineExample(expected,id,entry)))) {
      throw Error('Invalid manuscript reading entry '+id);
    }
    manuscriptReadingLabel(expected,id,entry.readingEntry);
    // Only the reviewed Chapters 11--19 title overlays are admitted here. Their source
    // block is already bound by entry.sha256 above; retain the exact old title
    // so a synopsis edit cannot silently change a different manuscript object.
    if (entry.title!==undefined || entry.originalTitle!==undefined) {
      if (!['020','021','022','023','025','026','027','028','030','031','032'].includes(expected.chapter.key) || !entry.readingEntry ||
          entry.originalTitle!==expected.title || typeof entry.title!=='string' ||
          entry.title!==entry.title.trim() || !entry.title || entry.title.length>240 ||
          /\[formula\]|[<>\r\n$\\]/i.test(entry.title)) {
        throw Error('Unbound manuscript reading title '+id);
      }
    }
    if (entry.readingEntry && (!Array.isArray(entry.contextSourceBindings) || !entry.contextSourceBindings.length ||
        entry.contextSourceBindings.some(({chapter,block,sha256})=>
          !Number.isSafeInteger(block) || !native.byKey.get(chapter)?.blocks[block] ||
          digest(native.byKey.get(chapter).blocks[block])!==sha256))) {
      throw Error('Unbound manuscript reading context '+id);
    }
    assigned.set(entry.block,id);
  }
  const records = new Map();
  const byBlock = new Map();
  const sourceAliases = new Map();
  const tagLocations = {...native.tags};
  const tags = new Map();
  for (const row of release.rows) {
    const gap = coverage.gaps.get(row.id);
    const status = gap ? (gap.narrower ? 'partial' : 'open') : row.coverage==='Standing definition' ? 'definition' :
      row.coverage.startsWith('Accepted whole') ? 'closed' : null;
    if (!status) throw Error('Unknown fixed proof status for '+row.id);
    tags.set(row.id,{...row,status,gap,types:archivedTypes.get(row.id) ?? []});
  }
  for (const item of candidates.values()) {
    const id = item.existing ?? assigned.get(item.key);
    if (!id) throw Error('Permanent manuscript Tag needs a registry entry: '+item.key);
    const finding = item.finding;
    const kind = manuscriptReadingKind(item,id);
    const status = finding?.status ?? (kind === 'definition' ? 'definition' : 'pending');
    const types = finding ? manuscriptTypes.get(finding.key) : status === 'pending' ? [item.proof ? 'Proof awaiting review' : 'Proof or proof location to verify'] : [];
    if (!item.existing) {
      const summary = statusLabels[status];
      const registered=tagRegistry.entries[id];
      const readingEntry=registered.readingEntry;
      const readingLabel=manuscriptReadingLabel(item,id,readingEntry);
      if (registered.title!==undefined) {
        item.originalTitle=item.title;
        item.title=registered.title;
      }
      tags.set(id,{id,link:tagRoute(id),project:'foundations',category:'Foundations',title:item.title,status,types,finding,
        coverage:summary,summary,keywords:[id,item.ledger.title,...types],body:(readingEntry?.statement.join(' ') ?? readingText(item.chapter.blocks[item.index])).slice(0,480)});
      const section = item.chapter.sections.findLast(section=>section.index<=item.index && section.title!=='*');
      tagLocations[id] = {key:item.chapter.key, index:item.index, href:item.href, kind,
        proof:item.proof?.index, proofEnd:item.proof?.end, section:section?.title, sectionId:section?.id, readingEntry,
        ...(chapterSeventeenInlineExample(item,id,registered) ? {inlineProof:true,inlineExampleArgument:true} : {}),
        ...(readingLabel ? {readingLabel} : {})};
      records.set(id,item);
      item.ledger.tags.push(tags.get(id));
    } else if (finding) {
      const current = tags.get(id);
      if (current.status !== status) throw Error('Sealed status conflicts with a manuscript coverage finding: '+id);
    }
    byBlock.set(item.key,id);
    if (finding) {
      sourceAliases.set(finding.key,id);
      for (const note of finding.notes) sourceAliases.set(note.key,id);
    }
  }
  const embeddedByBlock = new Map();
  const sourcePassagesByBlock = new Map();
  if (release.bodyTagRegistrations) {
    registerBodyTags(release, coverage, native, {tagLocations, byBlock, records, tags, embeddedByBlock, sourcePassagesByBlock});
    bindExistingReadingEntries(release.bodyTagRegistrations.existingReadingEntries,native,{tagLocations,tags},
      release.update?.data.records,release.update?.sealedReadingBindings);
  }
  // Reading references describe navigation, never a new proof-acceptance judgment.
  validateReadingReferences(tags,tagLocations);
  for (const chapter of coverage.chapters.values()) {
    chapter.tags = chapter.tags.map(row=>tags.get(row.id));
    chapter.tagCounts = Object.fromEntries(coverageGroups.map(group=>[group,0]));
    for (const row of chapter.tags) chapter.tagCounts[closureGroup(row.status)]++;
  }
  const reuses = registerBodyReuses(release.bodyTagRegistrations?.reuses ?? [],native,tagLocations,
    release.update?.data.records,release.update?.sealedReadingBindings);
  for (const [id,occurrences] of reuses.byTag) {
    const row=tags.get(id);
    if (!row) throw Error('Repeated body reference has no registered Tag '+id);
    row.keywords=[...new Set([...row.keywords,...occurrences.map(occurrence=>occurrence.label)])];
  }
  return {tags, records, tagLocations, byBlock, sourceAliases, reuses, embeddedByBlock, sourcePassagesByBlock};
}

function bindExistingReadingEntries(items,native,{tagLocations,tags},activeRecords={},sealedBindings={}) {
  if (items===undefined) return;
  if (!Array.isArray(items)) throw Error('Invalid existing Tag reading entries');
  const onlyFields=(value,fields)=>value && typeof value==='object' && !Array.isArray(value) &&
    Object.keys(value).every(field=>fields.includes(field));
  const used=new Set();
  for (const item of items) {
    const {id,chapter,block,sourceSha256,contextSourceBindings,readingEntry,sealedReadingBinding,proofReadingBinding}=item ?? {};
    const page=native.byKey.get(chapter);
    const source=page?.blocks[block];
    const location=tagLocations[id];
    const active=activeRecords[id];
    const expected=sealedBindings[id];
    const sameBinding=(left,right)=>onlyFields(left,['edition','statement','proof']) && right &&
      left.edition===right.edition && ['statement','proof'].every(part=>
        onlyFields(left[part],['sourceSha256','texSha256','htmlSha256']) &&
        ['sourceSha256','texSha256','htmlSha256'].every(field=>
          /^[0-9a-f]{64}$/.test(left[part][field]) && left[part][field]===right[part][field]));
    // Chapter10 has two current source records in the body. Their independent
    // readings bind the complete frozen statement and proof, just as the early
    // readings do. The distinct appendix record NAG-003002 is not an alias.
    const chapterTenReading=active?.chapter==='10' && chapter==='018' &&
      ((id==='NAG-003103' && block===55) || (id==='NAG-003106' && block===60));
    const sealedAllowed=Boolean(active && active.id===id && active.status==='closed' &&
      !active.erratum && !active.custody && active.statement && active.proof &&
      (/^[1-6]$/.test(active.chapter) || chapterTenReading) &&
      page?.route==='/projects/foundations/chapters/'+active.chapter+'/' &&
      expected?.edition==='sealed-1174' && sameBinding(sealedReadingBinding,expected) &&
      sameBinding(foundationsSealedReadingBinding(active,'sealed-1174'),expected));
    const sealedArgumentAllowed=sealedAllowed && chapterTenReading;
    const original=native.tags[id];
    const proofAllowed=Boolean(!active && sealedReadingBinding===undefined && original && location &&
      tags.get(id)?.status==='closed' && !tags.get(id)?.gap && location.kind!=='definition' &&
      original.key===chapter && original.index===block && original.proof===location.proof && original.proofEnd===location.proofEnd &&
      Number.isSafeInteger(original.proof) && Number.isSafeInteger(original.proofEnd) &&
      onlyFields(proofReadingBinding,['chapter','start','end','sourceSha256']) && Object.keys(proofReadingBinding).length===4 &&
      proofReadingBinding.chapter===chapter && proofReadingBinding.start===original.proof && proofReadingBinding.end===original.proofEnd &&
      page?.proofs.some(proof=>proof.index===original.proof && proof.end===original.proofEnd) &&
      digest(page.blocks.slice(original.proof,original.proofEnd+1).join(''))===proofReadingBinding.sourceSha256 &&
      validParagraphs(readingEntry?.argument));
    if (!onlyFields(item,['id','chapter','block','sourceSha256','contextSourceBindings','readingEntry','sealedReadingBinding','proofReadingBinding']) ||
        !/^NAG-\d{6}$/.test(id) || !tags.has(id) || used.has(id) ||
        !location || location.bodyRegistration || location.readingEntry!==undefined ||
        (active ? !sealedAllowed : sealedReadingBinding!==undefined) ||
        location.key!==chapter || location.index!==block || typeof location.kind!=='string' ||
        !Number.isSafeInteger(block) || !source || digest(source)!==sourceSha256 ||
        (proofReadingBinding!==undefined && !proofAllowed) ||
        !onlyFields(readingEntry,proofAllowed || sealedArgumentAllowed ? ['statement','argument','tagReferences'] : ['statement','tagReferences']) ||
        !validReadingEntry(readingEntry,proofAllowed || sealedArgumentAllowed) ||
        !Array.isArray(contextSourceBindings) || !contextSourceBindings.length) {
      throw Error('Unbound existing Tag reading entry '+id);
    }
    const contexts=new Set();
    for (const context of contextSourceBindings) {
      const {chapter:contextChapter,block:contextBlock,sha256}=context ?? {};
      const key=contextChapter+':'+contextBlock;
      const source=native.byKey.get(contextChapter)?.blocks[contextBlock];
      if (!onlyFields(context,['chapter','block','sha256']) || !Number.isSafeInteger(contextBlock) ||
          !source || digest(source)!==sha256 || contexts.has(key)) {
        throw Error('Unbound existing Tag reading context '+id);
      }
      contexts.add(key);
    }
    used.add(id);
    // The native location and accepted proof record remain immutable inputs.
    // Only the current reading synopsis and its Search excerpt are projected.
    tagLocations[id]={...location,readingEntry,...(sealedAllowed ? {sealedReadingBinding} : {}),...(proofAllowed ? {proofReadingBinding} : {})};
    tags.get(id).body=readingEntry.statement.join(' ').slice(0,480);
  }
}

function containingProofHref(native,chapter,block) {
  const ranges=chapter.proofs.filter(range=>range.index<=block && block<=range.end);
  if (ranges.length>1) throw Error('Overlapping containing proof ranges '+chapter.key+':'+block);
  if (!ranges.length) return undefined;
  const key=digest([native.sourcePdfSha256,chapter.route,ranges[0].index].join('\n')).slice(0,12);
  return chapter.route+'#manuscript-proof-'+key;
}

// This exact Chapter23 remark cites the already selected complete sealed
// record. It neither creates a native owner nor enlarges its proved scope.
const chapter23Sealed3211Occurrence = {"id":"NAG-003211","chapter":"035","block":108,"sourceSha256":"4fd6b4b3f48c25c5cd54d5f619e1272f2dc25f20ee52b8e29e6083b88e48897e","edition":"sealed-1174","reader":{"destination":"foundations.nag-003211.original","page":2168},"selectedChapter":"appendix-i","status":"closed","title":"A supplied smooth realization","scope":"Original complete discretely valued base and supported model intersections over the actual finite extension, with supplied proved downstairs ordinary-smooth realization and actual scalar pullback. Retain full degree. No construction of a smooth realization.","requires":["NAG-002503","NAG-002520","NAG-003204"],"statement":{"sourceSha256":"a8ba3fdd2c1ef5d02d2ee0ea6875201e595c8e1df412b2addc8b52ab42220499","texSha256":"a8ba3fdd2c1ef5d02d2ee0ea6875201e595c8e1df412b2addc8b52ab42220499","htmlSha256":"379fcb4faf2443cce992f9b5376506a7e00bb94623140205ff749caef249d9f0"},"proof":{"sourceSha256":"8533557292074bf43cf8b480203550ab45550e9dde7b70c5e5d90b96b0b9697f","texSha256":"8533557292074bf43cf8b480203550ab45550e9dde7b70c5e5d90b96b0b9697f","htmlSha256":"aaaffd1e8f1855670e073178fefd3542ce9a0c39d92e3aaba297e04139cbce84"}};

function registerBodyReuses(items,native,tagLocations,activeRecords={},sealedBindings={}) {
  if (!Array.isArray(items)) throw Error('Invalid body Tag references');
  const byBlock=new Map(), byTag=new Map(), used=new Set();
  for (const {chapter,block,id,anchor,label,sourceSha256,proofReadingBinding,sealedProofBinding} of items) {
    const page=native.byKey.get(chapter);
    const source=page?.blocks[block];
    const key=chapter+':'+block;
    let location=tagLocations[id];
    if (!location && id==='NAG-003211') {
      const exact=chapter23Sealed3211Occurrence;
      const selected=activeRecords[id],binding=sealedBindings[id];
      const actual=foundationsSealedReadingBinding(selected,'sealed-1174');
      const route='/projects/foundations/chapters/appendix-i/';
      const selectedChapter=native.chapters.get(route);
      if (chapter!==exact.chapter || block!==exact.block ||
          page?.route!=='/projects/foundations/chapters/23/' || page.blocks.length!==109 ||
          native.sourcePdfSha256!=='5b22c1fddd04e3196989eeb7ce72f06caaa587bbdcb41600f62297c8a218b333' ||
          sourceSha256!==exact.sourceSha256 || !source || digest(source)!==exact.sourceSha256 ||
          native.tags[id] || proofReadingBinding!==undefined || sealedProofBinding!==undefined ||
          selected?.id!==exact.id || selected.chapter!==exact.selectedChapter ||
          selected.status!==exact.status || selected.erratum || selected.custody ||
          selected.title!==exact.title || selected.scope!==exact.scope ||
          selected.reader?.destination!==exact.reader.destination || selected.reader?.page!==exact.reader.page ||
          JSON.stringify(selected.requires)!==JSON.stringify(exact.requires) ||
          !selected.statement || !selected.proof || !selectedChapter ||
          binding?.edition!==exact.edition || actual?.edition!==exact.edition ||
          !['statement','proof'].every(part=>['sourceSha256','texSha256','htmlSha256'].every(field=>
            binding[part]?.[field]===exact[part][field] && actual[part]?.[field]===exact[part][field]))) {
        throw Error('Unbound exact Chapter23 sealed-only occurrence '+key+' '+id);
      }
      // This is the selected appendix route, without a fabricated block/index.
      // The selected release is registered later by the existing loader.
      location={key:selectedChapter.key,href:route+'#result-'+id};
    }
    if (!location && ['NAG-002899','NAG-002976','NAG-002981','NAG-002983','NAG-003002','NAG-003100','NAG-003154','NAG-003156','NAG-003161'].includes(id)) {
      // The selected release supplies these complete records after native
      // registration. Some are deliberately detached from wrong native aliases;
      // the remaining records have no native block. Bind the real selected destination
      // now for the occurrence, without assigning invented source ownership.
      const selected=activeRecords[id],binding=sealedBindings[id];
      const actual=foundationsSealedReadingBinding(selected,'sealed-1174');
      const route=selected && '/projects/foundations/chapters/'+selected.chapter+'/';
      const selectedChapter=route && native.chapters.get(route);
      if (selected?.id!==id || selected.status!=='closed' || selected.erratum || selected.custody ||
          !selected.statement || !selected.proof || !selectedChapter || binding?.edition!=='sealed-1174' ||
          !['statement','proof'].every(part=>['sourceSha256','texSha256','htmlSha256'].every(field=>
            /^[0-9a-f]{64}$/.test(binding[part]?.[field]) && binding[part][field]===actual?.[part]?.[field]))) {
        throw Error('Unbound selected release occurrence target '+id);
      }
      location={key:selectedChapter.key,href:route+'#result-'+id};
    }
    if (!Number.isSafeInteger(block) || !source || digest(source)!==sourceSha256 || !location?.href ||
        !/^body-repeat-[a-z0-9-]+$/.test(anchor) || used.has(anchor) ||
        typeof label!=='string' || !label.trim() || (byBlock.get(key) ?? []).some(ref=>ref.id===id) ||
        page.blocks.some(html=>html.includes('id="'+anchor+'"')) ||
        (location.key===chapter && location.index===block)) {
      throw Error('Unbound repeated body Tag reference '+key+' '+id);
    }
    let proofHref;
    if (proofReadingBinding!==undefined) {
      const binding=proofReadingBinding;
      if (!binding || typeof binding!=='object' || Array.isArray(binding) ||
          Object.keys(binding).length!==4 || !Object.keys(binding).every(key=>['chapter','start','end','sourceSha256'].includes(key)) ||
          binding.chapter!==chapter || !Number.isSafeInteger(binding.start) || !Number.isSafeInteger(binding.end) ||
          binding.start>block || block>binding.end ||
          !page.proofs.some(range=>range.index===binding.start && range.end===binding.end) ||
          digest(page.blocks.slice(binding.start,binding.end+1).join(''))!==binding.sourceSha256) {
        throw Error('Unbound repeated body containing proof '+key);
      }
      proofHref=containingProofHref(native,page,block);
    }
    if (sealedProofBinding!==undefined) {
      const bound=sealedProofBinding;
      const owner=chapter==='018' && block===56 ? 'NAG-003103' :
        chapter==='018' && block===61 ? 'NAG-003106' : null;
      const active=activeRecords[owner], expected=sealedBindings[owner];
      if (!owner || !proofReadingBinding || !bound || typeof bound!=='object' || Array.isArray(bound) ||
          Object.keys(bound).length!==5 ||
          !['owner','edition','sourceSha256','texSha256','htmlSha256'].every(field=>Object.hasOwn(bound,field)) ||
          bound.owner!==owner || bound.edition!=='sealed-1174' || expected?.edition!==bound.edition ||
          active?.status!=='closed' || active.custody || active.erratum || !active.proof ||
          !['sourceSha256','texSha256','htmlSha256'].every(field=>
            /^[0-9a-f]{64}$/.test(bound[field]) && expected.proof[field]===bound[field]) ||
          active.proof.sourceSha256!==bound.sourceSha256 ||
          proofReadingBinding.start!==block || proofReadingBinding.end!==block) {
        throw Error('Unbound repeated current sealed proof '+key);
      }
      // Keep the source occurrence at its immutable native position while
      // returning directly to the complete currently selected proof.
      proofHref=page.route+'#result-'+owner+'-proof';
    }
    used.add(anchor);
    const ref={id,label,anchor,href:page.route+'#'+anchor,...(proofHref ? {proofHref} : {})};
    if (!byBlock.has(key)) byBlock.set(key,[]);
    byBlock.get(key).push(ref);
    if (!byTag.has(id)) byTag.set(id,[]);
    byTag.get(id).push(ref);
  }
  return {byBlock,byTag};
}

// A reading record is source-bound. This registry does not grant proof acceptance.
const chapterTenManuscriptStatementChildren = new Map([
  ['NAG-900095',{block:73,kind:'counterexample',source:'3ffdcc541a486fa14da4ffe6f0907dd398338444147094e127095acecfb6aec6',proof:'7f2637fa359b8f49dee0e341e83fc86eb0b4ffb0bc1fb2839c5fff36286e4caf'}],
  ['NAG-900096',{block:76,kind:'definition',source:'36dbc4ad2a1dfccafb11152ed6539abccaccf5a941e56bb645309d007cb63a47',proof:'806b367e3539a63e6f37a770d610ed9f122c9adafb85c00bf334c43a991c5c00'}],
  ['NAG-900099',{block:95,kind:'definition',source:'9ecc3e898c684ae053abc870d9bcbd24292b9c22c8955a469e3c58dd26f87ff7',proof:'f07e90617f2a34fd3e3b11e69a0a32e1d549344882b3a0d1e6fae2cf02360f23'}],
  ['NAG-900100',{block:101,kind:'counterexample',source:'b6392aae9b3533a3a7e8bdcab5c5d27acb598f5a0aa4d2c21a6050004d4c7ef8',proof:'b5a8871241fef0f737edbc9884ad6237ae17767e6ad78eba2d13fc16cbca33d1'}],
]);
const chapterElevenManuscriptStatementChildren = new Map([
  ['NAG-900155',{block:287,kind:'definition',source:'476bf92e9b59f830ea0edf0bd7b4937604000cc2d15ca8a883c0b769930a3e56',proof:null}],
  ['NAG-900176',{block:404,kind:'definition',source:'2327db79007a254c25f1b2e5f3aa1eae9a8c59682b8c6dae3e5cef3692203a67',proof:null}],
  ['NAG-900186',{block:445,kind:'definition',source:'8c9d0a4afeed7f752b2bb48f252870e98174a8f3ada021872a7b27b618892386',proof:null}],
  ['NAG-900208',{block:572,kind:'definition',source:'b628fd8cde26cd1b1c61bc5bb7ffc35742501375810b56103622e242833cc118',proof:'2cf42eec53d0f4154fc2c3abc0ebc8d7372d9fb740599160b9f4a892f955c0ab'}],
  ['NAG-900248',{block:778,kind:'definition',source:'e931718591a396cc55701831968461e71123af1a79d2738d2ab6f359a39dfc16',proof:'eba27dd818a1f2d5d061755302f3b9caf5eb12626009c6443565d8ba215fad70'}],
]);
const chapterElevenManuscriptProofChildren = new Map([
  ['NAG-900113',{block:55,kinds:['lemma'],source:'c1bdebfd5c557b7276974292e412541b8ad2e1e38f9dfb98dba6a75de7390b23',proof:'7543a8e3bd79725a202aeb40383d801cf5afe10ed2c2bcbb9e4cce610a07ee51'}],
  ['NAG-900115',{block:64,kinds:['lemma'],source:'3e76f940a2dad8ed7ec060c568dafe5013df9193a104f64789f9d955beb0f375',proof:'8ba6fcd783218c623e2250cdd11f6be2040c54c7339e857aef886fb1ba793d42'}],
  ['NAG-900120',{block:88,kinds:['lemma'],source:'970230f104a38f30ad1fce841e819f3500ba36978f9ed472c2f0feb773a00c68',proof:'e74f4b22dc7f1d5675f6ca9919ad0ca3aec872009bcab63449ee6a3a1850ee54'}],
  ['NAG-900135',{block:175,kinds:['lemma','theorem'],source:'e0eabdc185e4e0964076408976496e5c1473a8386d2850ba83390f9ca492893b',proof:'3177cec4cc16ace3d0d0a4f64a71e54af7f5c5c8240fbbf9ae3a48e67b109390'}],
  ['NAG-900164',{block:334,kinds:['lemma'],source:'50f8bfe60b45236aebc58242a813a321a7b0bc826938c646384741a02adfcdd4',proof:'4c398bc8af231f6c46acae0cfdfb6c44fb1315eedd4096d833f35eb7f72f6fed'}],
  ['NAG-900169',{block:358,kinds:['lemma'],source:'1d16a3ffd41aabd43164ca1c7a90d47cc747cd6c4adfb924c8ac24592c0f20e3',proof:'30dc2f0449ff54d8d3da21ec34fd660d34948e36dbf96d7cd7de540f780841e1'}],
  ['NAG-900173',{block:375,kinds:['lemma'],source:'8bc7dc2c82a71bfdcc94bc7dda99758f4c200a5bbdc003f59936b9d8c63c5b12',proof:'fcd7420cccea40b5f2c7574ac93f10725a09e6e781904b749f8091b72d82ac0a'}],
  ['NAG-900174',{block:382,kinds:['lemma'],source:'23e320737fd4eb8c0a74c8b0da5289a675ac51655bd0b397c1979fadaba70d4d',proof:'a4a47f0aac0a8b917a1df50c1606952d89d22d88a7fbc4b565b128e5e1f76fdf'}],
  ['NAG-900181',{block:428,kinds:['lemma'],source:'26cf8c825e979b446c639953195f181564ac44257ca4c5aef2bbc8b8a9b34186',proof:'2c6f562c6481d6a3bc1ac57b99354d4fef3d7598311853869ff1b9611a6c2a4b'}],
]);

// Three independently reviewed pieces of the retained composite cross example.
// Their exact identities, source blocks and UTF-16 passages do not authorize
// any other overlap with an already registered body statement.
const chapterFourteenCrossStatementChildren = new Map([
  ['NAG-901248',{block:25,kind:'lemma',range:[3,1331],
    source:'896ab483bdd4b3706367de0f73cf40ce2c05672297c083207a920b5c963fb7e1',
    passage:'c0d65310f0c334d35b3a52e73c5f8657d06d7eaaa376e487401455e0ebc9ee96'}],
  ['NAG-901249',{block:35,kind:'lemma',range:[341,671],
    source:'e2fea72194b71d047ff8aa1a83452ead279804dbdbe3f8e4c070812b04e20fb6',
    passage:'30eadc9746f4c4a85d011ae2fff52715a71cd8c3a3051b5bdb8dca9efdfef910'}],
  ['NAG-901250',{block:35,kind:'question',range:[672,772],
    source:'e2fea72194b71d047ff8aa1a83452ead279804dbdbe3f8e4c070812b04e20fb6',
    passage:'a60b7285ce8331379a88cf8a9ed01fd891cb298b03d6fa26db46c33d084806f2'}],
]);

// Two nonoverlapping fragments inside the single original paragraph of
// Proposition 16.7.1's proof. The exact anchors, UTF-16 ranges and source
// bytes identify these editorially expanded lemmas; no generic manuscript
// proof overlap is admitted.
const chapterSixteenCrossProofChildren = new Map([
  ['body-c16b-convex-ray-growth',{range:[3308,6975],
    passage:'ef7e7f7a5f8d3fc0e6573e990baa23beb73975bfeef6aa012a611714ebf46bc3'}],
  ['body-c16b-cross-curvature-continuity',{range:[6976,7893],
    passage:'08b9159dd7ca3c679b0d01002d97f242528d20f5dc6ccf8232ecda4ae09a7017'}],
]);

function registerBodyTags(release, coverage, native, {tagLocations, byBlock, records, tags, embeddedByBlock, sourcePassagesByBlock}) {
  const body = release.bodyTagRegistrations;
  if (body.schema !== 'foundations-body-tag-register/v1' || body.nativeSourcePdfSha256 !== native.sourcePdfSha256 ||
      !Array.isArray(body.items)) throw Error('Invalid body Tag manifest');

  const occupied = new Map();
  function reserve(key, start, end = start) {
    if (start == null) return;
    if (!occupied.has(key)) occupied.set(key,new Set());
    const indices=occupied.get(key);
    for (let index=start; index<=end; index++) indices.add(index);
  }
  for (const location of Object.values(tagLocations)) {
    reserve(location.key,location.index,location.statementEnd);
    reserve(location.key,location.excerpt);
    reserve(location.key,location.proof,location.proofEnd);
  }
  for (const {chapter,index} of records.values()) reserve(chapter.key,index);

  const anchors=new Set();
  for (const item of body.items) {
    const {id,title,kind,anchor,statement,proof,inlineArgument=false,number,reader,readingEntry,proofPassage,sourcePassage} = item;
    const chapter=native.byKey.get(item.chapter);
    const ledger=coverage.chapters.get(chapter?.route.split('/').at(-2));
    if (!chapter || !ledger) throw Error('Body Tag is outside the active chapter catalogue '+id);
    const validRange = range => Array.isArray(range) && range.length===2 && range.every(Number.isSafeInteger) &&
      range[0]>=0 && range[1]>=range[0] && range[1]<chapter.blocks.length;
    const source = range => chapter.blocks.slice(range[0],range[1]+1).join('');
    const validProof = proof === undefined ? item.proofSha256 === undefined :
      validRange(proof) && validRange(statement) && !inlineArgument && statement[1]+1===proof[0] &&
      chapter.proofs.some(range=>range.index===proof[0] && range.end===proof[1]) &&
      digest(source(proof))===item.proofSha256;
    const validReader = reader === undefined || (typeof reader?.destination==='string' && reader.destination.length>0 &&
      Number.isSafeInteger(reader.page) && reader.page>0 && reader.page<=release.update.data.reader.pages);
    const numbered = number === undefined || (typeof number==='string' && /^(?:\d+|[A-I])\.\d+\.\d+$/.test(number) &&
      (chapter.blocks[statement?.[0]] ?? '').includes(number));
    const validEntry = validReadingEntry(readingEntry,Boolean(proof || inlineArgument) && kind!=='definition');
    const wrappedDefinition = chapter.blocks[statement?.[0]]?.startsWith('<div class="definition">');
    const key=chapter.key+':'+statement?.[0];
    const siblings=embeddedByBlock.get(key) ?? [];
    const passages=sourcePassagesByBlock.get(key) ?? [];
    let manuscriptExcerpt;
    let ordinaryPassage;
    if (sourcePassage !== undefined) {
      const blockIndex=statement?.[0];
      const parentTag=sourcePassage?.parentTag;
      const passageScope=sourcePassage?.scope;
      const parent=parentTag ? tagLocations[parentTag] : undefined;
      const owners=Object.entries(tagLocations).filter(([,location])=>{
        if (location.key!==chapter.key || location.sourcePassage) return false;
        const contains=(first,last=first)=>first!=null && first<=blockIndex && blockIndex<=last;
        return contains(location.index,location.statementEnd ?? location.index) ||
          contains(location.proof,location.proofEnd ?? location.proof) || location.excerpt===blockIndex;
      }).map(([id])=>id);
      const bodyDefinitionParent=passageScope===undefined && parentTag!==undefined && typeof parentTag==='string' &&
        parent?.bodyRegistration && parent.kind==='definition' && parent.proof==null && !parent.inlineProof &&
        parent.key===chapter.key && parent.index===blockIndex && (parent.statementEnd ?? parent.index)===blockIndex &&
        owners.length===1 && owners[0]===parentTag;
      const nativeStatementParent=passageScope==='parent-statement' && typeof parentTag==='string' &&
        Object.hasOwn(native.tags,parentTag) && parent && !parent.bodyRegistration &&
        kind==='definition' && proof===undefined && !inlineArgument && readingEntry?.argument===undefined &&
        parent.key===chapter.key && Number.isSafeInteger(parent.index) &&
        parent.index<=blockIndex && blockIndex<=(parent.statementEnd ?? parent.index) &&
        owners.length===1 && owners[0]===parentTag;
      // The compact-curve mass observation is a separate mathematical lemma
      // inside the existing projective-line example. Keep the whole example's
      // identity and argument; bind the child's exact inline fragment as well.
      const historicalBodyStatementParent=passageScope==='parent-statement' && parentTag==='NAG-900517' &&
        chapter.key==='018' && blockIndex===11 && parent?.bodyRegistration && parent.kind==='example' &&
        parent.index===10 && parent.statementEnd===11 && parent.proof==null &&
        digest(chapter.blocks[11])==='fcaedc4ac9d2b89ee406ddda6f906fd9ac7de680abcf86281bd3093636b7b62f' &&
        kind==='lemma' && inlineArgument && proof===undefined && validParagraphs(readingEntry?.argument) &&
        owners.length===1 && owners[0]===parentTag;
      const crossChild=chapterFourteenCrossStatementChildren.get(id);
      const crossStatementParent=passageScope==='parent-statement' && parentTag==='NAG-900519' &&
        chapter.key==='023' && crossChild && blockIndex===crossChild.block && kind===crossChild.kind &&
        parent?.bodyRegistration && parent.kind==='counterexample' && parent.index===23 &&
        parent.statementEnd===35 && parent.proof==null && parent.inlineProof===true &&
        digest(chapter.blocks.slice(23,36).join(''))==='b1899c977dddfbad5ef0949942151ef55f2b4346a8e75549d275d3b393f0c98b' &&
        digest(chapter.blocks[blockIndex])===crossChild.source && sourcePassage.coordinate==='utf16' &&
        Array.isArray(sourcePassage.range) && sourcePassage.range.length===2 &&
        sourcePassage.range.every((value,index)=>value===crossChild.range[index]) &&
        sourcePassage.sha256===crossChild.passage && inlineArgument && proof===undefined &&
        validParagraphs(readingEntry?.argument) && owners.length===1 && owners[0]===parentTag;
      const bodyStatementParent=historicalBodyStatementParent || crossStatementParent;
      const exactManuscriptParent=(chapter.key==='018' ? chapterTenManuscriptStatementChildren :
        chapter.key==='020' ? chapterElevenManuscriptStatementChildren : new Map()).get(parentTag);
      const historicalManuscriptStatementParent=passageScope==='parent-statement' && exactManuscriptParent &&
        blockIndex===exactManuscriptParent.block &&
        parent && !parent.bodyRegistration && !Object.hasOwn(native.tags,parentTag) &&
        parent.key===chapter.key && parent.index===blockIndex &&
        (exactManuscriptParent.proof===null ? parent.proof==null && parent.proofEnd==null :
          parent.proof===blockIndex+1 && parent.proofEnd===blockIndex+1) &&
        release.tagRegistry.entries[parentTag]?.block===chapter.key+':'+blockIndex &&
        release.tagRegistry.entries[parentTag].sha256===exactManuscriptParent.source &&
        digest(chapter.blocks[blockIndex])===exactManuscriptParent.source &&
        (exactManuscriptParent.proof===null ? !chapter.proofs.some(range=>range.index===blockIndex+1) :
          digest(chapter.blocks[blockIndex+1])===exactManuscriptParent.proof) &&
        kind===exactManuscriptParent.kind && proof===undefined &&
        (kind==='definition' ? !inlineArgument && readingEntry?.argument===undefined :
          inlineArgument && validParagraphs(readingEntry?.argument)) &&
        owners.length===1 && owners[0]===parentTag;
      const chapterSeventeenStatementParent=passageScope==='parent-statement' && parentTag==='NAG-900323' &&
        chapter.key==='027' && blockIndex===129 && anchor==='body-c17b-tensor-torsion' &&
        kind==='lemma' && inlineArgument===true && proof===undefined && proofPassage===undefined &&
        validParagraphs(readingEntry?.argument) && parent && !parent.bodyRegistration &&
        !Object.hasOwn(native.tags,parentTag) && parent.kind==='example' && parent.key==='027' &&
        parent.index===129 && (parent.statementEnd ?? parent.index)===129 &&
        parent.proof==null && parent.proofEnd==null && parent.inlineExampleArgument===true && parent.inlineProof===true &&
        release.tagRegistry.entries[parentTag]?.block==='027:129' &&
        release.tagRegistry.entries[parentTag].sha256==='d2883b25350878a7e44956fda597dec68616c7b8481a483e16fd080de107a43e' &&
        digest(chapter.blocks[129])==='d2883b25350878a7e44956fda597dec68616c7b8481a483e16fd080de107a43e' &&
        !chapter.proofs.some(range=>range.index<=129 && 129<=range.end) &&
        Object.keys(sourcePassage).length===5 && ['coordinate','range','sha256','parentTag','scope'].every(field=>Object.hasOwn(sourcePassage,field)) &&
        sourcePassage.coordinate==='utf16' && Array.isArray(sourcePassage.range) && sourcePassage.range.length===2 &&
        sourcePassage.range[0]===1250 && sourcePassage.range[1]===2246 &&
        sourcePassage.sha256==='2c75fffc318f32168866b6e05d0c6469eb6850baf2c62e10f5089ab3861a189b' &&
        owners.length===1 && owners[0]===parentTag;
      // This bounded external proposition is quoted in the original Remark
      // whose permanent coverage identity concerns a different open target.
      // Preserve that target and its status; this is not its native proof.
      const chapterSeventeenRaynaudParent=passageScope==='parent-statement' && parentTag==='NAG-900312' &&
        id==='NAG-901363' && chapter.key==='027' && blockIndex===52 && anchor==='body-c17a-raynaud-harmonic' &&
        kind==='proposition' && inlineArgument===true && proof===undefined && proofPassage===undefined &&
        validParagraphs(readingEntry?.argument) && readingEntry.argument[0].startsWith('External proof. ') &&
        parent && !parent.bodyRegistration && !Object.hasOwn(native.tags,parentTag) && parent.kind===undefined &&
        parent.readingLabel==='Edited reading' &&
        parent.key==='027' && parent.index===52 && (parent.statementEnd ?? parent.index)===52 &&
        parent.proof==null && parent.proofEnd==null && !parent.inlineProof && tags.get(parentTag)?.status==='open' &&
        release.tagRegistry.entries[parentTag]?.block==='027:52' &&
        release.tagRegistry.entries[parentTag].readingEntry?.argument===undefined &&
        release.tagRegistry.entries[parentTag].sha256==='db5733d82d3a7d686eff535f836015f0444a85a58d957e62c6008a5d12a36c8d' &&
        digest(chapter.blocks[52])==='db5733d82d3a7d686eff535f836015f0444a85a58d957e62c6008a5d12a36c8d' &&
        chapter.blocks[52].startsWith('<div class="remark">') &&
        !chapter.proofs.some(range=>(range.index<=52 && 52<=range.end) || range.index===53) &&
        Object.keys(sourcePassage).length===5 && ['coordinate','range','sha256','parentTag','scope'].every(field=>Object.hasOwn(sourcePassage,field)) &&
        sourcePassage.coordinate==='utf16' && Array.isArray(sourcePassage.range) && sourcePassage.range.length===2 &&
        sourcePassage.range[0]===25 && sourcePassage.range[1]===322 &&
        sourcePassage.sha256==='f7df9f56ec1e196a59a6aaaa8fd3e7e7df2c4ddc6af5c58f84f5b548c03e21a4' &&
        owners.length===1 && owners[0]===parentTag;
      const manuscriptStatementParent=historicalManuscriptStatementParent || chapterSeventeenStatementParent || chapterSeventeenRaynaudParent;
      const actualNativeParent=native.tags[parentTag];
      const actualNativeProof=actualNativeParent && actualNativeParent.key===chapter.key &&
        actualNativeParent.index===parent?.index && actualNativeParent.proof===parent?.proof &&
        actualNativeParent.proofEnd===parent?.proofEnd;
      const boundBoundaryProof=parentTag==='NAG-900054' && chapter.key==='016' &&
        parent?.index===57 && parent.proof===58 && parent.proofEnd===91 &&
        digest(chapter.blocks.slice(58,92).join(''))==='c6dab422fad426f49748fb38e4483e857d408eaf9c501d53abddb0e87c09c0cb';
      const boundCornerProof=parentTag==='NAG-900101' && chapter.key==='018' && blockIndex===104 &&
        parent?.index===103 && parent.proof===104 && parent.proofEnd===104 &&
        ['theorem','lemma'].includes(kind) && inlineArgument && proof===undefined && validParagraphs(readingEntry?.argument) &&
        release.tagRegistry.entries[parentTag]?.block==='018:103' &&
        release.tagRegistry.entries[parentTag].sha256==='854f1202b76860c110f29c2b3f7287c5e1658fc7f71659b627bc3fc882802b3b' &&
        digest(chapter.blocks[103])==='854f1202b76860c110f29c2b3f7287c5e1658fc7f71659b627bc3fc882802b3b' &&
        digest(chapter.blocks[104])==='4577031b8115a642c27d37d407d65a0840e639947615d88b3cd424ef106b1e3d';
      const chapterElevenProof=chapterElevenManuscriptProofChildren.get(parentTag);
      const boundChapterElevenProof=chapter.key==='020' && chapterElevenProof &&
        parent && !parent.bodyRegistration && !Object.hasOwn(native.tags,parentTag) &&
        parent.index===chapterElevenProof.block && blockIndex===chapterElevenProof.block+1 &&
        parent.proof===blockIndex && parent.proofEnd===blockIndex &&
        chapterElevenProof.kinds.includes(kind) && proof===undefined &&
        release.tagRegistry.entries[parentTag]?.block==='020:'+chapterElevenProof.block &&
        release.tagRegistry.entries[parentTag].sha256===chapterElevenProof.source &&
        digest(chapter.blocks[chapterElevenProof.block])===chapterElevenProof.source &&
        digest(chapter.blocks[blockIndex])===chapterElevenProof.proof;
      const boundChapterElevenBodyProof=chapter.key==='020' && parentTag==='NAG-900614' &&
        parent?.bodyRegistration && parent.kind==='example' && parent.index===308 && parent.statementEnd===308 &&
        parent.proof===309 && parent.proofEnd===309 && blockIndex===309 && kind==='lemma' && proof===undefined &&
        digest(chapter.blocks[308])==='9b56ab77c969a7c759257ba9189eb38ddce464690187f12884cbb82dc81be5f7' &&
        digest(chapter.blocks[309])==='878f16408379fc034b0b20d819218115a01b4a1db2ee18455c86dfb78b09dd55';
      const chapterSixteenProofChild=chapterSixteenCrossProofChildren.get(anchor);
      const boundChapterSixteenProof=chapter.key==='026' && parentTag==='NAG-900303' &&
        chapterSixteenProofChild && blockIndex===97 && kind==='lemma' && inlineArgument===true &&
        proof===undefined && proofPassage===undefined && validParagraphs(readingEntry?.argument) &&
        parent && !parent.bodyRegistration && !Object.hasOwn(native.tags,parentTag) &&
        parent.index===96 && (parent.statementEnd ?? parent.index)===96 && parent.proof===97 && parent.proofEnd===97 &&
        release.tagRegistry.entries[parentTag]?.block==='026:96' &&
        release.tagRegistry.entries[parentTag].sha256==='5d47ccf11826b22ba9a19280fb46f190fb47e624a77b21bfef9d51e98cc74b22' &&
        digest(chapter.blocks[96])==='5d47ccf11826b22ba9a19280fb46f190fb47e624a77b21bfef9d51e98cc74b22' &&
        digest(chapter.blocks[97])==='85e1d6dd910cc9cae64c0560cf9750b662c293a6fe0d10c4362ecbbba794274a' &&
        Object.keys(sourcePassage).length===5 && ['coordinate','range','sha256','parentTag','scope'].every(field=>Object.hasOwn(sourcePassage,field)) &&
        sourcePassage.coordinate==='utf16' && Array.isArray(sourcePassage.range) && sourcePassage.range.length===2 &&
        sourcePassage.range.every((value,index)=>value===chapterSixteenProofChild.range[index]) &&
        sourcePassage.sha256===chapterSixteenProofChild.passage;
      const nativeProofParent=passageScope==='parent-proof' && typeof parentTag==='string' && parent &&
        (!parent.bodyRegistration || boundChapterElevenBodyProof) && !release.update?.data.records?.[parentTag] &&
        (actualNativeProof || boundBoundaryProof || boundCornerProof || boundChapterElevenProof || boundChapterElevenBodyProof || boundChapterSixteenProof) && parent.key===chapter.key &&
        (chapter.key!=='026' || boundChapterSixteenProof) &&
        Number.isSafeInteger(parent.proof) && Number.isSafeInteger(parent.proofEnd) &&
        parent.proof<=blockIndex && blockIndex<=parent.proofEnd &&
        chapter.proofs.some(range=>range.index===parent.proof && range.end===parent.proofEnd) &&
        owners.length===1 && owners[0]===parentTag && siblings.length===0;
      const parentScope=bodyDefinitionParent || nativeStatementParent || bodyStatementParent || manuscriptStatementParent || nativeProofParent;
      if (!validRange(statement) || statement[1]!==blockIndex || proof || proofPassage || !readingEntry ||
          (inlineArgument && !readingEntry.argument) ||
          (passageScope!==undefined && !nativeStatementParent && !bodyStatementParent && !manuscriptStatementParent && !nativeProofParent) ||
          (!nativeProofParent && chapter.proofs.some(range=>range.index<=blockIndex && blockIndex<=range.end)) ||
          (parentTag===undefined ? occupied.get(chapter.key)?.has(blockIndex) : !parentScope)) {
        throw Error('Unbound ordinary body Tag source passage '+id);
      }
      ordinaryPassage=ordinarySourcePassage(chapter.blocks[blockIndex],sourcePassage,{
        chapter:chapter.key,block:blockIndex,anchor,kind,inlineArgument,proof,proofPassage,
      });
      if (passages.some(entry=>entry.start<ordinaryPassage.end && ordinaryPassage.start<entry.end)) {
        throw Error('Overlapping ordinary body Tag source passages '+id);
      }
      manuscriptExcerpt=ordinaryPassage.html;
    }
    if (proofPassage !== undefined) {
      const {parent,paragraphs,sha256,assertionOnly}=proofPassage ?? {};
      const enclosing=tagLocations[parent];
      const blockIndex=statement?.[0];
      const sourceParagraphs=chapter.blocks[blockIndex]?.match(proofParagraphPattern()) ?? [];
      const validParagraphRange=Array.isArray(paragraphs) && paragraphs.length===2 &&
        paragraphs.every(Number.isSafeInteger) && paragraphs[0]>=0 &&
        paragraphs[0]<=paragraphs[1] && paragraphs[1]<sourceParagraphs.length;
      const validPassageMode=assertionOnly===undefined
        ? Boolean(readingEntry?.argument && inlineArgument)
        : assertionOnly===true && !inlineArgument && readingEntry!=null &&
          readingEntry.argument===undefined && proof===undefined && kind!=='definition';
      if (enclosing?.key!==chapter.key || enclosing.proof==null ||
          enclosing.proof>blockIndex || (enclosing.proofEnd ?? enclosing.proof)<blockIndex ||
          !validRange(statement) || statement[1]!==blockIndex || !validParagraphRange ||
          !validPassageMode || passages.length>0 ||
          siblings.some(item=>item.first<=paragraphs[1] && paragraphs[0]<=item.last)) {
        throw Error('Unbound body Tag proof passage '+id);
      }
      manuscriptExcerpt=sourceParagraphs.slice(paragraphs[0],paragraphs[1]+1).join('');
      if (digest(manuscriptExcerpt)!==sha256) throw Error('Unbound body Tag proof paragraph bytes '+id);
    }
    if (!/^NAG-9\d{5}$/.test(id) || tags.has(id) ||
        !['definition','lemma','theorem','proposition','corollary','example','counterexample','remark','question'].includes(kind) ||
        typeof title!=='string' || !title.trim() || typeof inlineArgument!=='boolean' ||
        !/^body-[a-z0-9-]+$/.test(anchor) || anchors.has(anchor) ||
        chapter.blocks.some(block=>block.includes('id="'+anchor+'"')) ||
        !validRange(statement) || !chapter.blocks[statement[0]].trim() || !validProof || !validReader ||
        !numbered || !validEntry ||
        (kind==='definition' && (proof || inlineArgument || !(wrappedDefinition || readingEntry))) ||
        digest(source(statement))!==item.statementSha256) throw Error('Unbound body Tag '+id);

    const [index,statementEnd]=statement;
    const last=proof?.[1] ?? statementEnd;
    const indices=occupied.get(chapter.key);
    if (ordinaryPassage) {
      const argumentAnchor=inlineArgument ? anchor+'-argument' : null;
      if (argumentAnchor && (anchors.has(argumentAnchor) || chapter.blocks.some(block=>block.includes('id="'+argumentAnchor+'"')))) {
        throw Error('Reused ordinary body Tag argument anchor '+id);
      }
      passages.push({id,anchor,kind,title,readingEntry,argumentAnchor,start:ordinaryPassage.start,end:ordinaryPassage.end});
      passages.sort((a,b)=>a.start-b.start);
      sourcePassagesByBlock.set(key,passages);
      if (argumentAnchor) anchors.add(argumentAnchor);
    } else if (manuscriptExcerpt === undefined) {
      for (let block=index; block<=last; block++) {
        if (indices?.has(block) || sourcePassagesByBlock.has(chapter.key+':'+block)) throw Error('Overlapping body Tag '+id+' at '+chapter.key+':'+block);
      }
      reserve(chapter.key,index,last);
      byBlock.set(key,id);
    } else {
      const [first,last]=proofPassage.paragraphs;
      siblings.push({id,first,last,anchor,kind,title,readingEntry});
      embeddedByBlock.set(key,siblings);
    }
    anchors.add(anchor);
    const section=chapter.sections.findLast(s=>s.index<=index && s.level===2);
    const nextSection=chapter.sections.find(s=>s.index>index && s.level===2);
    if (nextSection && nextSection.index<=last) throw Error('Body Tag crosses a section boundary '+id);
    const href=chapter.route+'#'+anchor;
    const status=kind==='definition' ? 'definition' : 'pending';
    const summary=statusLabels[status];
    const types = status==='definition' ? [] : [proof || inlineArgument ? 'Proof awaiting review' : 'Proof or proof location to verify'];
    // Complete reviewed statements already supply the Search body for these
    // Chapters 12--19. Appending the native excerpt can duplicate prose or expose
    // its formula placeholders after a short complete statement.
    const reviewedSearchStatement=readingEntry && ['021','022','023','025','026','027','028','030','031','032'].includes(chapter.key);
    const searchBody=reviewedSearchStatement ? readingEntry.statement.join(' ')
      : (readingEntry ? readingEntry.statement.join(' ')+' ' : '')+readingText(manuscriptExcerpt ?? source(statement));
    const row={id,link:tagRoute(id),project:'foundations',category:'Foundations',title,status,types,coverage:summary,
      summary,keywords:[id,ledger.title,title,...(number ? [number] : [])],body:searchBody.slice(0,480)};
    tagLocations[id]={key:chapter.key,index,statementEnd,href,kind,number,reader,proof:proof?.[0],proofEnd:proof?.[1],
      inlineProof:inlineArgument,section:section?.title,sectionId:section?.id,bodyRegistration:true,readingEntry,manuscriptExcerpt,
      sourcePassage,sourceParent:sourcePassage?.parentTag ?? proofPassage?.parent,
      containingProofHref:proofPassage || sourcePassage?.scope==='parent-proof' ? containingProofHref(native,chapter,index) : undefined,
      argumentHref:ordinaryPassage && inlineArgument ? chapter.route+'#'+anchor+'-argument' : undefined};
    records.set(id,{key,index,chapter,ledger,href,generatedAnchor:anchor,bodyRegistration:true});
    tags.set(id,row);
    ledger.tags.push(row);
  }
}

export const closureGroup = status => status === 'partial' ? 'open' : status;
