// Bound Chapter23 adaptation; Chapter22 helper remains byte-for-byte unchanged.
import {createHash} from 'node:crypto';

// This is one source-bound reading projection, not a replacement or status API.
const CHAPTER='035';
const ROUTE='/projects/foundations/chapters/23/';
const PDF='5b22c1fddd04e3196989eeb7ce72f06caaa587bbdcb41600f62297c8a218b333';
const SOURCE='2d11d0a5282957cc5f19b115085d7573c58b95fbfb685a16e93795d017125980';
const PARENT='47bdd11afb78fdcac458c21a8a64bb9338bd739c';
const PROOF_RANGES=[[30,30],[33,33],[38,38],[45,45],[49,49],[52,52],[55,55],[59,59],[68,68],[75,75],[83,86],[96,96],[101,103]];
const PROOFS=PROOF_RANGES.map(([start])=>start);
const PROOF_ENDS=new Map(PROOF_RANGES);
const PROOF_BLOCKS=new Set(PROOF_RANGES.flatMap(([start,end])=>Array.from({length:end-start+1},(_,i)=>start+i)));
const REMARKS=new Map();
const OCCURRENCE_PROOF_CHILD={"id":"NAG-901549","sourceBlock":86,"contextBlock":85,"sourceSha256":"fa55c09d006ca9ca963ebdef3f80d30d531b53de3c39bba41ae6780420ee9998","contextSha256":"ca1f2614d2ea3dfdbdba1c126dacfffc28caff5017435e9e41a3fe430965c3ba","currentProofStart":83,"inlineArgument":true,"decision":"Keep its exact canonical source block86/context85; bind the complete current statement and argument once inside the local occurrence proof at83."};
const FOREIGN_PROOF_OCCURRENCE={"id":"NAG-002503","statementBlock":80,"proofRange":[83,86],"statementSourceSha256":"4b790995c6d631a1b9330a9e1dbf6b6f30d104bfc26bbdc97a8fd77364c93123","proofSourceSha256":"272bfaba0a42f47856a91862f5646fd25ec46dbfa222e35ddd365fa504cfc511","canonicalForeignSourceEdited":false,"decision":"Root confirmed exact occurrence reuse and complete local proof; no duplicate permanent identity."};
const digest=value=>createHash('sha256').update(value).digest('hex');
const sha=value=>typeof value==='string' && /^[0-9a-f]{64}$/.test(value);
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const plainObject=value=>value && typeof value==='object' && !Array.isArray(value);
const fields=(value,required,optional=[])=>plainObject(value) && required.every(key=>Object.hasOwn(value,key)) &&
  Object.keys(value).every(key=>required.includes(key) || optional.includes(key));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const requireFact=(condition,message)=>{if(!condition)throw Error('Unbound Chapter23 reading projection: '+message);};
const unique=values=>new Set(values).size===values.length;
const decode=text=>text.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi,entity=>{
  const known={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"};
  if(known[entity.toLowerCase()]!==undefined)return known[entity.toLowerCase()];
  return String.fromCodePoint(entity[2].toLowerCase()==='x' ? parseInt(entity.slice(3,-1),16) : parseInt(entity.slice(2,-1),10));
});
const sourceIds=source=>[...source.matchAll(/\bid="([^"]+)"/g)].map(match=>decode(match[1]));
const sourceLinks=source=>[...source.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)]
  .map((match,index)=>({sourceIndex:index,sourceHref:decode(match[1]),sourceHtmlSha256:digest(match[0])}));
const paragraphMath=paragraphs=>paragraphs.flatMap((paragraph,paragraphIndex)=>
  [...paragraph.matchAll(/\\\[([\s\S]*?)\\\]/g)].map(match=>({tex:match[1],paragraphIndex})));
const htmlMath=source=>[...source.matchAll(/<math\b[^>]*\bdisplay="block"[^>]*>[\s\S]*?<\/math>/g)].map(match=>{
  const atoms=[...match[0].matchAll(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g)];
  requireFact(atoms.length===1,'display annotation');return {tex:decode(atoms[0][1]),offset:match.index};
});
const canonical=value=>Array.isArray(value) ? value.map(canonical) : plainObject(value) ?
  Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonical(value[key])])) : value;
export const reviewedReadingSha256=entry=>digest(JSON.stringify(canonical(entry)));

function checkedParagraphs(paragraphs,label) {
  requireFact(Array.isArray(paragraphs) && paragraphs.length>0 &&
    paragraphs.every(value=>typeof value==='string' && value.trim()),label+' paragraphs');
  // Strings are rendered by readingEntryParagraphs, which escapes all prose,
  // uses KaTeX trust:false, and accepts only its existing local source links.
}

export function bindReviewedChapterProjection(manifest,native,registry,reading,activeProse,bodyItems) {
  if(manifest===undefined)return null; // Frozen editions do not load this input.
  requireFact(fields(manifest,['schema','chapter','sourceParentCommit','nativeSourcePdfSha256',
    'chapterSourceSha256','reviewBindings','blocks','anchors','equations','sourceLinkDispositions']), 'manifest fields');
  requireFact(Array.isArray(bodyItems),'complete canonical body items for the exact proof child');
  const chapter=native.byKey.get(CHAPTER);
  requireFact(manifest.schema==='foundations-reviewed-chapter-projection/v1' && manifest.chapter===CHAPTER &&
    manifest.sourceParentCommit===PARENT && manifest.nativeSourcePdfSha256===PDF && native.sourcePdfSha256===PDF &&
    manifest.chapterSourceSha256===SOURCE && chapter?.route===ROUTE && chapter.blocks.length===109 &&
    digest(chapter.blocks.join(''))===SOURCE && same(chapter.proofs.map(p=>[p.index,p.end]),PROOF_RANGES),
    'exact frozen chapter and proof ranges');
  requireFact(Array.isArray(manifest.reviewBindings) && manifest.reviewBindings.length>0 &&
    manifest.reviewBindings.every(row=>fields(row,['candidateSha256','reviewSha256']) && sha(row.candidateSha256) && sha(row.reviewSha256)),
    'review byte bindings');
  for(const value of Object.values(activeProse ?? {})) {
    if(Array.isArray(value))requireFact(!value.some(row=>row?.chapter===CHAPTER),'overlapping active prose edit');
  }
  const units=new Map(), byTag=new Map(), allBindings=[];
  const entryFor=(owner,hash)=>{
    const location=registry.tagLocations[owner],entry=location?.readingEntry;
    requireFact(/^NAG-\d{6}$/.test(owner ?? '') && registry.tags.has(owner) && location?.key===CHAPTER &&
      entry && sha(hash) && reviewedReadingSha256(entry)===hash, 'complete current reading '+owner);
    checkedParagraphs(entry.statement,owner+' statement');
    if(entry.argument!==undefined)checkedParagraphs(entry.argument,owner+' argument');
    return {location,entry};
  };
  requireFact(Array.isArray(manifest.blocks) && manifest.blocks.length===109,'complete 109-block coverage');
  for(const [index,row] of manifest.blocks.entries()) {
    const source=chapter.blocks[index],key=CHAPTER+':'+index;
    requireFact(row?.block===index && row.sourceSha256===digest(source) &&
      !reading.replacements.has(key) && !reading.superseded.has(key),'source block '+index);
    const unit={...row,source,paragraphs:[],tagReferences:[],bindings:[]};
    if(row.mode==='source') {
      requireFact(fields(row,['block','sourceSha256','mode']) && !PROOF_BLOCKS.has(index),'retained block '+index);
    } else if(row.mode==='proof-continuation') {
      const start=row.proofStart,end=row.proofEnd,head=manifest.blocks[start];
      requireFact(fields(row,['block','sourceSha256','mode','owner','proofStart','proofEnd']) &&
        Number.isSafeInteger(start) && Number.isSafeInteger(end) && start<index && index<=end &&
        PROOF_ENDS.get(start)===end && ['reading-proof','occurrence-proof'].includes(head?.mode) && head.owner===row.owner,
        'exact formal proof continuation '+index);
      if(head.mode==='reading-proof') {
        const {location}=entryFor(row.owner,head.readingSha256);
        requireFact(location.proof===start && location.proofEnd===end,'continuation owner '+row.owner);
      } else requireFact(row.owner==='NAG-002503' && start===83 && end===86,'exact foreign occurrence continuation');
      unit.proofStart=start;unit.proofEnd=end;
    } else if(row.mode==='occurrence-proof') {
      const exact=FOREIGN_PROOF_OCCURRENCE,location=registry.tagLocations[row.owner];
      const occurrence=registry.reuses.byBlock.get(CHAPTER+':'+exact.statementBlock)?.find(ref=>ref.id===row.owner && ref.anchor===row.occurrenceAnchor);
      requireFact(fields(row,['block','sourceSha256','mode','owner','occurrenceBlock','occurrenceAnchor','proofEnd',
        'sourceProofSha256','paragraphs','paragraphsSha256','tagReferences'],['readingBindings']) && index===exact.proofRange[0] &&
        row.proofEnd===exact.proofRange[1] && row.owner===exact.id && row.occurrenceBlock===exact.statementBlock &&
        location && location.key!==CHAPTER && registry.tags.has(row.owner) && occurrence &&
        occurrence.href===ROUTE+'#'+row.occurrenceAnchor &&
        digest(chapter.blocks[exact.statementBlock])===exact.statementSourceSha256 &&
        row.sourceProofSha256===exact.proofSourceSha256 &&
        digest(chapter.blocks.slice(index,row.proofEnd+1).join(''))===exact.proofSourceSha256,
        'one exact foreign canonical occurrence proof');
      checkedParagraphs(row.paragraphs,'local NAG-002503 occurrence proof');
      requireFact(sha(row.paragraphsSha256) && digest(JSON.stringify(canonical(row.paragraphs)))===row.paragraphsSha256 &&
        Array.isArray(row.tagReferences) && unique(row.tagReferences) && row.tagReferences.includes(row.owner) &&
        row.tagReferences.every(id=>registry.tags.has(id)),'complete foreign occurrence proof paragraphs');
      unit.paragraphs=[...row.paragraphs];unit.tagReferences=[...row.tagReferences];
    } else if(row.mode==='heading') {
      const heading=/^<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>\s*$/.exec(source);
      requireFact(fields(row,['block','sourceSha256','mode','text']) && heading && typeof row.text==='string' &&
        row.text.trim()===row.text && row.text && !/[<>\r\n\\]/.test(row.text),'heading '+index);
      unit.level=Number(heading[1]);
    } else if(row.mode==='prose') {
      requireFact(fields(row,['block','sourceSha256','mode','paragraphs','tagReferences','readingBindings']) &&
        !PROOF_BLOCKS.has(index) && !/^<h[1-6]\b/.test(source),'prose shape '+index);
      checkedParagraphs(row.paragraphs,'block '+index);
      requireFact(Array.isArray(row.tagReferences) && unique(row.tagReferences) && row.tagReferences.every(id=>registry.tags.has(id)) &&
        Array.isArray(row.readingBindings),'prose references '+index);
      unit.paragraphs=[...row.paragraphs];unit.tagReferences=[...row.tagReferences];
      for(const binding of row.readingBindings) {
        requireFact(fields(binding,['owner','part','paragraphRange','readingSha256']) &&
          ['statement','argument'].includes(binding.part) && Array.isArray(binding.paragraphRange) &&
          binding.paragraphRange.length===2 && binding.paragraphRange.every(Number.isSafeInteger) &&
          binding.paragraphRange[0]>=0 && binding.paragraphRange[0]<=binding.paragraphRange[1] &&
          binding.paragraphRange[1]<unit.paragraphs.length,'prose reading range '+index);
        const {entry}=entryFor(binding.owner,binding.readingSha256);
        const selected=unit.paragraphs.slice(binding.paragraphRange[0],binding.paragraphRange[1]+1);
        requireFact(same(selected,entry[binding.part]) && (entry.tagReferences ?? []).every(id=>unit.tagReferences.includes(id)),
          'complete prose reading equality '+binding.owner);
        unit.bindings.push({...binding,block:index});
      }
    } else if(row.mode==='reading-statement' || row.mode==='reading-proof') {
      requireFact(fields(row,['block','sourceSha256','mode','owner','readingSha256'],row.mode==='reading-proof' ? ['readingBindings'] : []),'reading fields '+index);
      const {location,entry}=entryFor(row.owner,row.readingSha256);
      const part=row.mode==='reading-statement' ? 'statement' : 'argument';
      const formal=row.mode==='reading-proof';
      requireFact(formal ? PROOFS.includes(index) && location.proof===index && location.proofEnd===PROOF_ENDS.get(index) :
        !PROOF_BLOCKS.has(index) && location.index===index,'reading location '+row.owner);
      checkedParagraphs(entry[part],row.owner+' '+part);
      unit.paragraphs=[...entry[part]];unit.tagReferences=[...(entry.tagReferences ?? [])];
      unit.bindings.push({owner:row.owner,part,paragraphRange:[0,unit.paragraphs.length-1],readingSha256:row.readingSha256,block:index});
      if(!formal && entry.argument!==undefined) {
        if(location.proof==null) {
          requireFact(location.inlineProof===true || location.inlineExampleArgument===true,'nonformal argument '+row.owner);
          unit.inlineArgumentStart=unit.paragraphs.length;
          unit.paragraphs.push(...entry.argument);
          unit.bindings.push({owner:row.owner,part:'argument',paragraphRange:[unit.inlineArgumentStart,unit.paragraphs.length-1],
            readingSha256:row.readingSha256,block:index});
        }
      }
    } else requireFact(false,'unknown block mode '+index);
    if(row.mode==='reading-proof' && row.readingBindings!==undefined) {
      requireFact(Array.isArray(row.readingBindings),'formal-proof child binding list '+index);
      const occupiedChildParagraphs=new Set();
      for(const binding of row.readingBindings) {
        requireFact(fields(binding,['owner','part','paragraphRange','readingSha256']) &&
          binding.owner!==row.owner && ['statement','argument'].includes(binding.part) &&
          Array.isArray(binding.paragraphRange) && binding.paragraphRange.length===2 &&
          binding.paragraphRange.every(Number.isSafeInteger) && binding.paragraphRange[0]>=0 &&
          binding.paragraphRange[0]<=binding.paragraphRange[1] &&
          binding.paragraphRange[1]<unit.paragraphs.length,'proof child paragraph range '+index);
        const {location,entry}=entryFor(binding.owner,binding.readingSha256);
        requireFact(location.bodyRegistration===true && location.index===index && location.proof==null &&
          location.sourceParent===row.owner && typeof location.containingProofHref==='string' &&
          location.containingProofHref.startsWith(ROUTE+'#') &&
          (location.sourcePassage===undefined || location.sourcePassage.scope==='parent-proof') &&
          (binding.part==='statement' || location.inlineProof===true),
          'registered exact parent-proof child '+binding.owner);
        checkedParagraphs(entry[binding.part],binding.owner+' '+binding.part);
        const [first,last]=binding.paragraphRange;
        requireFact(same(unit.paragraphs.slice(first,last+1),entry[binding.part]) &&
          (entry.tagReferences ?? []).every(id=>unit.tagReferences.includes(id)),
          'complete formal-proof child reading equality '+binding.owner);
        for(let paragraph=first;paragraph<=last;paragraph++) {
          requireFact(!occupiedChildParagraphs.has(paragraph),'overlapping proof child reading segments '+index);
          occupiedChildParagraphs.add(paragraph);
        }
        unit.bindings.push({...binding,block:index});
      }
    }
    if(row.mode==='occurrence-proof') {
      const exact=OCCURRENCE_PROOF_CHILD,body=bodyItems.find(item=>item.id===exact.id);
      requireFact(Array.isArray(row.readingBindings) && row.readingBindings.length===2 && body &&
        bodyItems.filter(item=>item.id===exact.id).length===1 && body.chapter===CHAPTER &&
        same(body.statement,[exact.sourceBlock,exact.sourceBlock]) && body.statementSha256===exact.sourceSha256 &&
        body.inlineArgument===true && body.proof===undefined && body.proofPassage===undefined && body.sourcePassage===undefined &&
        Array.isArray(body.contextSourceBindings) && body.contextSourceBindings.some(context=>
          context.chapter===CHAPTER && context.block===exact.contextBlock && context.sha256===exact.contextSha256) &&
        digest(chapter.blocks[exact.sourceBlock])===exact.sourceSha256 &&
        digest(chapter.blocks[exact.contextBlock])===exact.contextSha256,
        'exact block86 body source and block85 context');
      requireFact(same(row.readingBindings.map(binding=>binding.part),['statement','argument']),
        'complete exact occurrence-proof child parts in order');
      let previousEnd=-1;
      for(const binding of row.readingBindings) {
        requireFact(fields(binding,['owner','part','paragraphRange','readingSha256','sourceBlock']) &&
          binding.owner===exact.id && binding.sourceBlock===exact.sourceBlock &&
          Array.isArray(binding.paragraphRange) && binding.paragraphRange.length===2 &&
          binding.paragraphRange.every(Number.isSafeInteger) && binding.paragraphRange[0]>previousEnd &&
          binding.paragraphRange[0]<=binding.paragraphRange[1] && binding.paragraphRange[1]<unit.paragraphs.length,
          'exact relocated child paragraph range');
        const {location,entry}=entryFor(binding.owner,binding.readingSha256);
        requireFact(location.bodyRegistration===true && location.index===exact.sourceBlock &&
          location.statementEnd===exact.sourceBlock && location.inlineProof===true && location.proof==null &&
          location.sourceParent===undefined && location.sourcePassage===undefined &&
          reviewedReadingSha256(body.readingEntry)===binding.readingSha256,
          'exact unaltered body identity for the local proof child');
        checkedParagraphs(entry[binding.part],binding.owner+' '+binding.part);
        const [first,last]=binding.paragraphRange;
        requireFact(same(unit.paragraphs.slice(first,last+1),entry[binding.part]) &&
          (entry.tagReferences ?? []).every(id=>unit.tagReferences.includes(id)),
          'complete occurrence-proof child canonical reading equality');
        previousEnd=last;unit.bindings.push({...binding,block:index});
      }
    }
    for(const binding of unit.bindings) {
      const {location,entry}=entryFor(binding.owner,binding.readingSha256);
      const sourceBlock=binding.sourceBlock ?? index;
      requireFact(binding.sourceBlock===undefined || row.mode==='occurrence-proof' && index===83 &&
        sourceBlock===86 && binding.owner===OCCURRENCE_PROOF_CHILD.id,'exact relocated source block');
      requireFact(binding.part==='statement' ? location.index===sourceBlock : location.proof!=null ?
        row.mode==='reading-proof' && location.proof===index && location.proofEnd===PROOF_ENDS.get(index) :
        location.index===sourceBlock && (location.inlineProof===true || location.inlineExampleArgument===true),
        'binding scope '+binding.owner+' '+binding.part);
      if(!byTag.has(binding.owner))byTag.set(binding.owner,{owner:binding.owner,location,entry});
      const tag=byTag.get(binding.owner);
      requireFact(tag[binding.part]===undefined,'duplicate reading part '+binding.owner+' '+binding.part);
      tag[binding.part]=binding;allBindings.push(binding);
    }
    unit.displays=row.mode==='source' ? htmlMath(source) : paragraphMath(unit.paragraphs);
    const remark=REMARKS.get(index);
    if(remark) {
      requireFact(row.sourceSha256===remark.sha && native.destinations['remark.'+remark.number]===ROUTE+'#'+remark.anchor,
        'exact printed remark '+index);
      if(row.mode!=='source')requireFact(!/^Remark 1\.[12](?:\b|\.)/.test(unit.paragraphs[0] ?? ''),'old local remark counter '+index);
    }
    units.set(index,unit);
  }
  const expectedTags=Object.entries(registry.tagLocations).filter(([,location])=>location.key===CHAPTER && location.readingEntry).map(([id])=>id).sort();
  requireFact(same([...byTag.keys()].sort(),expectedTags),'every current Chapter23 Tag reading represented');
  for(const [owner,tag] of byTag)requireFact(tag.statement && Boolean(tag.argument)===Boolean(tag.entry.argument),'complete statement/argument '+owner);
  requireFact(same([...units.values()].filter(unit=>['reading-proof','occurrence-proof'].includes(unit.mode)).map(unit=>unit.block),PROOFS),'exact 13 formal proofs');
  requireFact(same([...units.values()].filter(unit=>unit.mode==='occurrence-proof').map(unit=>unit.block),[83]),
    'only one exact foreign canonical occurrence proof');
  requireFact(same([...units.values()].filter(unit=>unit.mode==='proof-continuation').map(unit=>unit.block),
    PROOF_RANGES.flatMap(([start,end])=>Array.from({length:end-start},(_,i)=>start+i+1))),
    'every continuation block belongs to exactly its whole formal proof');

  const originalAnchors=chapter.blocks.flatMap((source,block)=>sourceIds(source).map(id=>({id,block})));
  requireFact(originalAnchors.length===50 && unique(originalAnchors.map(row=>row.id)) &&
    Array.isArray(manifest.anchors) && manifest.anchors.length===50 && unique(manifest.anchors.map(row=>row.id)),'50 source anchors');
  const anchors=new Map();
  for(const row of manifest.anchors) {
    const original=originalAnchors.find(item=>item.id===row.id),target=units.get(row.targetBlock);
    requireFact(fields(row,['id','sourceBlock','targetBlock','placement']) && original?.block===row.sourceBlock && target &&
      ['source','heading','block-start','equation'].includes(row.placement),'anchor disposition '+row?.id);
    requireFact(row.placement==='source' ? row.targetBlock===row.sourceBlock && target.mode==='source' :
      row.placement==='heading' ? target.mode==='heading' && sourceIds(target.source).includes(row.id) :
      target.mode!=='source','anchor target '+row.id);
    anchors.set(row.id,row);
  }
  for(const unit of units.values()) {
    if(unit.mode==='source')requireFact(sourceIds(unit.source).every(id=>anchors.get(id)?.placement==='source'),'retained anchor order '+unit.block);
    if(unit.mode==='heading')requireFact([...anchors.values()].filter(row=>row.targetBlock===unit.block && row.placement==='heading').length===1,'one heading id '+unit.block);
  }
  const expectedEquations=Object.entries(native.destinations).filter(([destination,href])=>
    /^equation\.23\.\d+\.\d+$/.test(destination) && href.startsWith(ROUTE+'#'));
  requireFact(expectedEquations.length===3 && Array.isArray(manifest.equations) && manifest.equations.length===3 &&
    unique(manifest.equations.map(row=>row.destination)) && unique(manifest.equations.map(row=>row.anchor)),'3 original numbered equations');
  const equations=new Map(),occupiedDisplays=new Set();
  for(const row of manifest.equations) {
    requireFact(fields(row,['destination','anchor','sourceBlock','sourceDisplayIndex','sourceTexSha256',
      'targetBlock','targetDisplayIndex','targetTexSha256','disposition','reason']), 'equation fields');
    const original=units.get(row.sourceBlock),target=units.get(row.targetBlock),anchor=anchors.get(row.anchor);
    const sourceDisplays=original && htmlMath(original.source),targetDisplay=target?.displays[row.targetDisplayIndex];
    requireFact(expectedEquations.some(([name,href])=>name===row.destination && href===ROUTE+'#'+row.anchor) &&
      Number.isSafeInteger(row.sourceDisplayIndex) && row.sourceDisplayIndex>=0 &&
      Number.isSafeInteger(row.targetDisplayIndex) && row.targetDisplayIndex>=0 &&
      sourceDisplays?.[row.sourceDisplayIndex] && targetDisplay && sha(row.sourceTexSha256) && sha(row.targetTexSha256) &&
      digest(sourceDisplays[row.sourceDisplayIndex].tex)===row.sourceTexSha256 && digest(targetDisplay.tex)===row.targetTexSha256 &&
      anchor?.sourceBlock===row.sourceBlock && anchor.targetBlock===row.targetBlock &&
      (target.mode==='source' ? anchor.placement==='source' && row.sourceBlock===row.targetBlock && row.sourceDisplayIndex===row.targetDisplayIndex : anchor.placement==='equation') &&
      ['retained','revised'].includes(row.disposition) && (row.disposition!=='retained' || row.sourceTexSha256===row.targetTexSha256) &&
      typeof row.reason==='string' && row.reason.trim(),'numbered equation '+row.destination);
    const marker='id="'+row.anchor+'"',anchorOffset=original.source.indexOf(marker);
    requireFact(anchorOffset>=0 && sourceDisplays.findIndex(display=>display.offset>anchorOffset)===row.sourceDisplayIndex,
      'actual source equation adjacency '+row.destination);
    const captions=reading.equationCaptions.get(ROUTE)?.get(row.anchor);
    requireFact(captions?.length===1 && captions[0].number===row.destination.slice('equation.'.length),'source PDF equation caption '+row.destination);
    const displayKey=row.targetBlock+':'+row.targetDisplayIndex;
    requireFact(!occupiedDisplays.has(displayKey),'distinct equation display '+row.destination);occupiedDisplays.add(displayKey);
    equations.set(row.anchor,row);
  }
  requireFact([...anchors.values()].filter(row=>row.placement==='equation').every(row=>equations.has(row.id)),'no unbound equation anchor');
  const originals=chapter.blocks.flatMap((source,sourceBlock)=>sourceLinks(source).map(row=>({sourceBlock,...row})));
  requireFact(originals.length===25 && Array.isArray(manifest.sourceLinkDispositions) && manifest.sourceLinkDispositions.length===25,'all 25 source-link occurrences');
  for(const [index,row] of manifest.sourceLinkDispositions.entries()) {
    const original=originals[index],current=row.disposition!=='provenance-only';
    requireFact(fields(row,['sourceBlock','sourceIndex','sourceHtmlSha256','sourceHref','disposition','reason'],current ? ['targetBlock','targetHref'] : []) &&
      ['retained','replaced','provenance-only'].includes(row.disposition) &&
      Object.entries(original).every(([key,value])=>row[key]===value) && typeof row.reason==='string' && row.reason.trim() &&
      (!current || (units.has(row.targetBlock) && typeof row.targetHref==='string' && /^(?:\/|https:\/\/)/.test(row.targetHref) &&
        (row.disposition!=='retained' || row.targetHref===row.sourceHref))), 'source link '+index);
  }
  const sectionTitles=new Map();
  for(const section of chapter.sections) {
    const unit=units.get(section.index);if(unit.mode!=='heading')continue;
    const prefix=section.number ? section.number+' ' : '';
    sectionTitles.set(CHAPTER+':'+section.index,prefix && unit.text.startsWith(prefix) ? unit.text.slice(prefix.length) : unit.text);
  }
  return {chapter:CHAPTER,route:ROUTE,units,byTag,anchors,equations,sourceLinkDispositions:manifest.sourceLinkDispositions,
    sectionTitles,reviewBindings:manifest.reviewBindings,sourceParentCommit:PARENT,canonicalMutation:false,
    proofRanges:PROOF_RANGES.map(range=>[...range]),
    sourceBlocks:chapter.blocks};
}

function decorateDisplays(rendered,equations) {
  let displayIndex=0,seen=0;
  const result=rendered.replace(/<span class="book-equation"(?: [^>]*)?>[\s\S]*?<\/math><\/span><\/span>/g,formula=>{
    const index=displayIndex++;
    const equation=equations.find(row=>row.displayIndex===index);if(!equation)return formula;
    const atoms=htmlMath(formula);requireFact(atoms.length===1 && digest(atoms[0].tex)===equation.targetTexSha256,'rendered numbered formula');
    seen++;
    // Keep the existing caption renderer's exact, source-bound interface.
    return '<span id="'+escape(equation.anchor)+'"></span>'+formula.replace(/^<span class="book-equation"[^>]*>/,'<span class="book-equation">');
  });
  requireFact(seen===equations.length,'all current equation displays rendered');return result;
}

export function renderReviewedChapterBlock(projection,index,renderParagraphs,{excludeIds=[]}={}) {
  const unit=projection.units.get(index);requireFact(unit,'rendered block '+index);
  const argumentAnchors=new Map();
  for(const binding of unit.bindings.filter(binding=>binding.part==='argument')) {
    const location=projection.byTag.get(binding.owner).location;
    if(location.argumentHref===undefined)continue;
    requireFact(location.proof==null && typeof location.argumentHref==='string' &&
      location.argumentHref.startsWith(ROUTE+'#'),'registered inline argument anchor '+binding.owner);
    const anchor=location.argumentHref.slice(ROUTE.length+1);
    requireFact(/^[A-Za-z0-9][A-Za-z0-9:._-]*$/.test(anchor) && !excludeIds.includes(anchor),
      'inline argument anchor syntax '+binding.owner);
    const paragraph=binding.paragraphRange[0];
    if(!argumentAnchors.has(paragraph))argumentAnchors.set(paragraph,[]);
    argumentAnchors.get(paragraph).push(anchor);
  }
  for(const binding of unit.bindings.filter(binding=>binding.sourceBlock!==undefined)) {
    const location=projection.byTag.get(binding.owner).location;
    requireFact(binding.owner===OCCURRENCE_PROOF_CHILD.id && index===83 && binding.sourceBlock===86 &&
      location.href.startsWith(ROUTE+'#') && location.inlineProof===true,'exact relocated current reading anchor');
    const anchor=location.href.slice(ROUTE.length+1)+(binding.part==='argument' ? '-source-argument' : '');
    requireFact(/^[A-Za-z0-9][A-Za-z0-9:._-]*$/.test(anchor) && !excludeIds.includes(anchor),
      'relocated anchor syntax');
    const paragraph=binding.paragraphRange[0];
    if(!argumentAnchors.has(paragraph))argumentAnchors.set(paragraph,[]);
    argumentAnchors.get(paragraph).push(anchor);
  }
  const renderRange=(first,last)=>unit.paragraphs.slice(first,last).map((paragraph,offset)=>
    (argumentAnchors.get(first+offset) ?? []).map(anchor=>'<span id="'+escape(anchor)+'"></span>').join('')+
    renderParagraphs([paragraph],unit.tagReferences)).join('');
  let content;
  if(unit.mode==='proof-continuation') {
    content='';
  } else if(unit.mode==='source') {
    content=unit.source;
    for(const id of excludeIds)content=content.replace(' id="'+escape(id)+'"','');
  } else if(unit.mode==='heading') {
    const anchor=[...projection.anchors.values()].find(row=>row.targetBlock===index && row.placement==='heading');
    content='<h'+unit.level+(excludeIds.includes(anchor.id) ? '' : ' id="'+escape(anchor.id)+'"')+'>'+escape(unit.text)+'</h'+unit.level+'>';
  } else {
    if(unit.inlineArgumentStart!==undefined) {
      content=renderRange(0,unit.inlineArgumentStart)+
        '<div class="book-inline-argument"><p><em>Argument.</em></p>'+
        renderRange(unit.inlineArgumentStart,unit.paragraphs.length)+'</div>';
    } else content=renderRange(0,unit.paragraphs.length);
    content=decorateDisplays(content,[...projection.equations.values()].filter(row=>row.targetBlock===index)
      .map(row=>({...row,displayIndex:row.targetDisplayIndex})));
    if(['reading-proof','occurrence-proof'].includes(unit.mode)) {
      const label=/^Proof[.:](?:\s|$)/.test(unit.paragraphs[0]) ? '' : '<p><em>Proof.</em></p>';
      content='<div class="proof">'+label+content+'</div>';
    } else {
      const remark=REMARKS.get(index);
      const caption=/^<div class="(definition|lemma|theorem|proposition|corollary|example|remark|question|construction)">\s*<p>\s*<strong>([^<]+)<\/strong>/.exec(unit.source);
      if(remark) {
        const title='Remark '+remark.number;
        const head=unit.paragraphs[0].startsWith(title) ? '' : '<p><strong>'+title+'.</strong></p>';
        content='<div class="remark">'+head+content+'</div>';
      } else if(caption) {
        const title=decode(caption[2]);
        const head=unit.paragraphs[0].startsWith(title.replace(/\.$/,'')) ? '' : '<p><strong>'+escape(title)+'</strong></p>';
        content='<div class="'+caption[1]+'">'+head+content+'</div>';
      }
    }
  }
  const prefix=[...projection.anchors.values()].filter(row=>row.targetBlock===index && row.placement==='block-start' && !excludeIds.includes(row.id))
    .map(row=>'<span id="'+escape(row.id)+'"></span>').join('');
  return '<div class="book-reviewed-block" data-source-block="035:'+index+'" data-source-sha256="'+unit.sourceSha256+'">'+prefix+content+'</div>';
}

export function assertReviewedChapterLinks(projection,renderedBlocks) {
  for(const row of projection.sourceLinkDispositions) {
    if(row.disposition==='provenance-only')continue;
    requireFact(typeof renderedBlocks[row.targetBlock]==='string' &&
      sourceLinks(renderedBlocks[row.targetBlock]).some(link=>link.sourceHref===row.targetHref),
      'actual current source link '+row.sourceBlock+':'+row.sourceIndex);
  }
}

function renderTagPart(projection,tag,part,renderParagraphs) {
  const binding=tag[part];if(!binding)return '';
  const unit=projection.units.get(binding.block),[start,end]=binding.paragraphRange;
  const before=paragraphMath(unit.paragraphs.slice(0,start)).length;
  const count=paragraphMath(unit.paragraphs.slice(start,end+1)).length;
  const equations=[...projection.equations.values()].filter(row=>row.targetBlock===binding.block &&
    before<=row.targetDisplayIndex && row.targetDisplayIndex<before+count)
    .map(row=>({...row,displayIndex:row.targetDisplayIndex-before}));
  let content=decorateDisplays(renderParagraphs(tag.entry[part],tag.entry.tagReferences),equations);
  if(part==='argument' && tag.location.proof!=null) {
    // Old Tag paragraph shortcuts remain stable aliases to this same complete
    // current proof. No exact current-paragraph correspondence is claimed.
    const raw=projection.sourceBlocks.slice(tag.location.proof,tag.location.proofEnd+1).join('');
    const paragraphs=[...raw.matchAll(/<p(?:\s[^>]*)?>/g)].length;
    const items=[...raw.matchAll(/<li(?:\s[^>]*)?>/g)].length;
    const names=[...Array.from({length:paragraphs},(_,i)=>'proof-paragraph-'+(i+1)),
      ...Array.from({length:items},(_,i)=>'proof-item-'+(i+1))];
    content=names.map(id=>'<span id="'+id+'" data-original-proof-bookmark="start-of-current-proof"></span>').join('')+content;
  }
  return content;
}

export function renderReviewedTagReading(projection,owner,renderParagraphs) {
  const tag=projection.byTag.get(owner);requireFact(tag,'Tag render '+owner);
  return {statement:renderTagPart(projection,tag,'statement',renderParagraphs),
    argument:renderTagPart(projection,tag,'argument',renderParagraphs),
    inlineArgument:Boolean(tag.argument && tag.location.proof==null)};
}
