import {createHash} from 'node:crypto';

const sha256 = source => createHash('sha256').update(source).digest('hex');
const equationLabel = anchor => `<span id="${anchor}"></span>`;

const wrongAliases = new Map([
  ['NAG-002565', 'NAG-003030'], ['NAG-002661', 'NAG-002943'], ['NAG-002884', 'NAG-002575'],
  ['NAG-002976', 'NAG-002806'], ['NAG-003002', 'NAG-003106'], ['NAG-003100', 'NAG-002989'],
]);

// These accepted results have their own named destinations and distinct text in the manuscript.
const recovered = {
  'NAG-002661': {key:'042', anchor:'foundations.nag-002661.recovered-proof', index:45, proof:46,
    title:'Support avoidance from the exact F7 support lemma', kind:'lemma', number:'F.1.7', page:1994},
  'NAG-002884': {key:'045', anchor:'foundations.nag-002884.original', index:187, proof:188,
    title:'Full trace inclusion–exclusion', kind:'theorem', number:'I.1.6', page:2097},
};

// Seal 1174, pp. 1137–1143. The expanded proof is consecutive text and
// subsection blocks, so the frozen native export has no proof environment for it.
export function restoreChapterEightBoundaryArgument(native, bindings) {
  const chapter = native.byKey.get('016');
  const historicRange = {index:58,end:76,title:'Theorem 8.4.2'};
  const complete = (bindings?.textArguments ?? []).filter(item=>item.id==='NAG-900054');
  const binding=complete[0];
  if (complete.length>1 || (binding && (
      Object.keys(binding).some(key=>!['id','chapter','start','end','kind','reader','sourceSha256'].includes(key)) ||
      binding.chapter!=='016' || binding.start!==58 || binding.end!==91 || binding.kind!=='argument' ||
      Object.keys(binding.reader ?? {}).length!==2 || binding.reader?.destination!=='theorem.8.4.2' || binding.reader?.page!==1137 ||
      binding.sourceSha256!=='c6dab422fad426f49748fb38e4483e857d408eaf9c501d53abddb0e87c09c0cb' ||
      !chapter || sha256(chapter.blocks.slice(58,92).join(''))!==binding.sourceSha256))) {
    throw Error('Unbound complete argument range for NAG-900054');
  }
  const range=binding ? {...historicRange,end:91} : historicRange;
  if (!chapter || chapter.proofs.some(proof=>proof.index<=range.end && proof.end>=range.index) ||
      sha256(chapter.blocks[57])!=='f43b362810b0556c4c138a278300b1e5df4b9f9cdb8e69a64969080fa3e8304a' ||
      sha256(chapter.blocks.slice(historicRange.index,historicRange.end+1).join(''))!=='b5f58c891f11af4711703b812fa0ac9a515197dfb86f80532ceceb33ec69cd49') {
    throw Error('The sealed argument range for NAG-900054 has changed');
  }
  const restored = {...chapter,proofs:[...chapter.proofs,range].sort((a,b)=>a.index-b.index)};
  return {...native,byKey:new Map(native.byKey).set(restored.key,restored),
    chapters:new Map(native.chapters).set(restored.route,restored)};
}

export function restorePrintedSectionLevels(native, bindings) {
  const byKey=new Map(native.byKey);
  const chapters=new Map(native.chapters);
  for (const {name,chapter:key,block,anchor,sourceSha256,sourceLevel} of bindings.sections ?? []) {
    if (sourceLevel == null) continue;
    const chapter=byKey.get(key);
    const source=chapter?.blocks[block];
    const heading=new RegExp('^<h'+sourceLevel+' class="unnumbered" id="([^"]+)">([^<]+)</h'+sourceLevel+'>');
    const parts=heading.exec(source);
    if (sourceLevel!==4 || !parts || parts[1]!==anchor || sha256(source)!==sourceSha256 ||
        chapter.sections.some(section=>section.id===anchor || section.index===block)) {
      throw Error('Unbound printed section level '+name);
    }
    const section={level:2,sourceLevel,id:anchor,index:block,title:parts[2]};
    const restored={...chapter,sections:[...chapter.sections,section].sort((a,b)=>a.index-b.index)};
    byKey.set(key,restored);
    chapters.set(chapter.route,restored);
  }
  const catalogue=native.catalogue.map(chapter=>chapters.get(chapter.route) ?? chapter);
  return {...native,byKey,chapters,catalogue};
}

export function bindActiveReadingLocators(native, reader, bindings, destinations) {
  if (bindings?.schema!=='foundations-active-reading-locators/v1' ||
      bindings.nativePdfSha256!==native.sourcePdfSha256 || bindings.readerPdfSha256!==reader.sha256) {
    throw Error('Foundations active locators do not match their sealed sources');
  }
  const headingNumbers=new Map();
  const headingAliases=new Set();
  const equationCaptions=new Map();
  const seen=new Set();
  for (const [kind,records] of [['section',bindings.sections ?? []],['subsection',bindings.subsections],['equation',bindings.equations]]) {
    const level=kind==='section' ? 2 : 3;
    for (const {name,chapter:key,block,anchor,page,sourceSha256,precedingRows=[]} of records) {
      const parts=/^(section|subsection|equation)\.(([7-9]|1[0-9]|2[0-4]|[A-I])\.\d+(?:\.\d+)?)$/.exec(name);
      const chapter=native.byKey.get(key);
      const source=chapter?.blocks[block];
      if (parts?.[1]!==kind || parts[3]!==chapter?.number || parts[2].split('.').length!==level || seen.has(name) ||
          !Number.isInteger(block) || !source?.includes(`id="${anchor}"`) || sha256(source)!==sourceSha256 ||
          !Number.isInteger(page) || page<1 || page>reader.pages) {
        throw Error('Invalid Foundations active locator '+name);
      }
      seen.add(name);
      const href=chapter.route+'#'+anchor;
      if (kind!=='equation') {
        const section=chapter.sections.find(item=>item.id===anchor && item.level===level && item.index===block);
        if (!section || section.number || headingNumbers.has(href)) throw Error('Unbound printed heading '+name);
        const legacy=destinations[name];
        if (legacy && legacy!==href) {
          const [route,alias]=legacy.split('#');
          if (route!==chapter.route || !/^label-[0-9a-f]+$/.test(alias) ||
              !chapter.blocks[block+1]?.startsWith(`<div id="${alias}">`)) {
            throw Error('Unbound earlier heading bookmark '+name);
          }
          headingAliases.add(href);
        }
        headingNumbers.set(href,parts[2]);
        destinations[name] ??= href;
      } else {
        const rows=[...precedingRows,{name,anchor}];
        const labels=rows.map(row=>equationLabel(row.anchor)).join('');
        const display=source.slice(source.indexOf(labels)+labels.length).trimStart();
        if (!source.includes(labels) || !display.startsWith('<span class="book-equation">')) {
          throw Error('Unbound printed equation '+name);
        }
        const prefix=name.slice(0,name.lastIndexOf('.')+1);
        const end=Number(name.slice(prefix.length));
        const readers=rows.map((row,index)=>{
          const expected=prefix+(end-rows.length+index+1);
          if (!/^label-[0-9a-f]+$/.test(row.anchor) || destinations[row.name]!==chapter.route+'#'+row.anchor ||
              row.name!==expected || (row.name!==name && seen.has(row.name))) {
            throw Error('Unbound printed equation row '+row.name);
          }
          seen.add(row.name);
          return {destination:row.name,page,number:row.name.slice('equation.'.length)};
        });
        if (!equationCaptions.has(chapter.route)) equationCaptions.set(chapter.route,new Map());
        const captions=equationCaptions.get(chapter.route);
        if (captions.has(anchor)) throw Error('Duplicate printed equation anchor '+name);
        captions.set(anchor,readers);
      }
    }
  }
  for (const {destination,chapter:key,block,page,number,sourceSha256} of bindings.namedEquations ?? []) {
    const chapter=native.byKey.get(key);
    const source=chapter?.blocks[block];
    const label=equationLabel(destination);
    if (!/^foundations\.nag\d{6}\.formula\.\d+$/.test(destination) ||
        !destination.endsWith('.'+number) || !Number.isInteger(page) || page<1 || page>reader.pages ||
        !source?.includes(label) || sha256(source)!==sourceSha256 ||
        !source.slice(source.indexOf(label)+label.length).trimStart().startsWith('<span class="book-equation">')) {
      throw Error('Unbound named source equation '+destination);
    }
    const href=chapter.route+'#'+destination;
    if (destinations[destination] && destinations[destination]!==href) throw Error('Conflicting equation '+destination);
    destinations[destination]=href;
    if (!equationCaptions.has(chapter.route)) equationCaptions.set(chapter.route,new Map());
    const captions=equationCaptions.get(chapter.route);
    if (captions.has(destination)) throw Error('Duplicate named source equation '+destination);
    captions.set(destination,[{destination,page,number}]);
  }
  // The paper can reuse a named destination. The printed page is safe only
  // when it matches the existing web locator and its exact source formula block.
  for (const {lookup,chapter:key,block,anchor,page,sourceSha256} of bindings.pageEquations ?? []) {
    const chapter=native.byKey.get(key);
    const source=chapter?.blocks[block];
    const label=equationLabel(anchor);
    const number=/^equation\.((?:[A-I]|\d+)\.\d+\.\d+)$/.exec(lookup)?.[1];
    if (!number || !number.startsWith(chapter?.number+'.') || seen.has(lookup) ||
        !Number.isInteger(page) || page<1 || page>reader.pages || destinations[lookup]!==chapter.route+'#'+anchor ||
        !source?.includes(label) || sha256(source)!==sourceSha256 ||
        !source.slice(source.indexOf(label)+label.length).trimStart().startsWith('<span class="book-equation">')) {
      throw Error('Unbound printed source equation '+lookup);
    }
    if (!equationCaptions.has(chapter.route)) equationCaptions.set(chapter.route,new Map());
    const captions=equationCaptions.get(chapter.route);
    if (captions.has(anchor)) throw Error('Duplicate printed source equation '+lookup);
    captions.set(anchor,[{page,number}]);
    seen.add(lookup);
  }
  return {headingNumbers,headingAliases,equationCaptions};
}

// Numeric reader pages are edition-specific. Keep the frozen native map as the
// fallback, and replace only explicitly reviewed, hash-bound page groups.
export function bindActivePageLocations(native, reader, bindings, {
  tagLocations={}, proofLocations=new Map(), replacements=new Map(), superseded=new Map(), reviewedChapter23=null,
}={}) {
  if (bindings?.schema!=='foundations-active-reading-locators/v1' ||
      bindings.nativePdfSha256!==native.sourcePdfSha256 || bindings.readerPdfSha256!==reader?.sha256 ||
      !Number.isInteger(reader?.pages) || reader.pages<1) {
    throw Error('Foundations active page locations do not match their sealed sources');
  }
  const readerPages={...native.pages};
  const pageLocationInfo={};
  const pageAnchorsByBlock=new Map();
  const groups=bindings.pageLocations ?? [];
  if (!Array.isArray(groups)) throw Error('Invalid Foundations active page-location groups');
  const seenPages=new Set(),seenChapters=new Set();
  const exactKeys=(value,keys)=>value && typeof value==='object' && !Array.isArray(value) &&
    Object.keys(value).length===keys.length && keys.every(key=>Object.hasOwn(value,key));
  const sourceIds=source=>[...source.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
  const chapterElevenBodyProofs=new Map([
    ['NAG-900612',[265,'926b2a1a3ebece797ec403fe8adc6f4276598b232b542b5b1a043913ce53b20a']],
    ['NAG-900618',[387,'8edc6aca7edcdf0f29f4cba3bef6571518a94347aae35ec53caddf86d5d0e985']],
    ['NAG-900619',[427,'ecbb25f380ac805b939c8efedaece2c643933a93d3c83f4aa9653c50bf7ba086']],
    ['NAG-900621',[477,'a681ef3339ac65ec1818b41db1ee6c299546692c0c709e7cf84507a32d2de4fc']],
    ['NAG-900630',[756,'484bf2e111c71cd0984ea2e9f7dee5e3b4807661b521d5f82694b8699d68338d']],
  ]);
  for (const group of groups) {
    if (!exactKeys(group,['chapter','pageRange','chapterSourceSha256','locations'])) {
      throw Error('Invalid Foundations active page-location group');
    }
    const chapter=native.byKey.get(group.chapter);
    const range=group.pageRange;
    if (!/^\d{3}$/.test(group.chapter) || chapter?.key!==group.chapter || !chapter?.number ||
        chapter.route!=='/projects/foundations/chapters/'+chapter.number+'/' || seenChapters.has(group.chapter) ||
        sha256(chapter.blocks.join(''))!==group.chapterSourceSha256 ||
        !Array.isArray(range) || range.length!==2 || !range.every(Number.isInteger) ||
        range[0]<1 || range[1]<range[0] || range[1]>reader.pages ||
        !Array.isArray(group.locations) || group.locations.length!==range[1]-range[0]+1) {
      throw Error('Unbound Foundations active page-location chapter '+group.chapter);
    }
    seenChapters.add(group.chapter);
    const chapterIds=chapter.blocks.flatMap(sourceIds);
    const registeredAnchors=new Set(Object.values(tagLocations).flatMap(location=>
      location.href?.startsWith(chapter.route+'#') ? [location.href.slice(chapter.route.length+1)] : []));
    for (const [offset,row] of group.locations.entries()) {
      if (!exactKeys(row,['page','block','sourceSha256','startsWithinBlock','target']) ||
          row.page!==range[0]+offset || seenPages.has(row.page) || !Number.isInteger(row.block) ||
          typeof row.startsWithinBlock!=='boolean') {
        throw Error('Invalid Foundations active page-location row '+row?.page);
      }
      const key=chapter.key+':'+row.block;
      const source=chapter.blocks[row.block];
      const nativeProof=chapter.proofs.find(proof=>proof.index<=row.block && row.block<=proof.end);
      const target=row.target;
      const selected=target?.kind==='sealed-statement' ? replacements.get(key) :
        target?.kind==='sealed-proof' ? superseded.get(key) : null;
      const exactSelected=chapter.key==='018' && selected && selected.id===target.owner &&
        !selected.custody && !selected.erratum && selected.status==='closed' &&
        ((row.block===56 && selected.id==='NAG-003103' && target.kind==='sealed-proof' &&
          selected.proof.sourceSha256==='74ed819bda274ed9bc57c02e4e189d714ded6390f0c3cabcaba9c85045df1b6c') ||
         (row.block===60 && selected.id==='NAG-003106' && target.kind==='sealed-statement' &&
          selected.statement.sourceSha256==='fac6cdad86889753e71ac85579c0faa89728eb95918929371ca4865cc156c1f7') ||
         (row.block===61 && selected.id==='NAG-003106' && target.kind==='sealed-proof' &&
          selected.proof.sourceSha256==='ea21447f1d308a6cbf322f7df543bc5b8550f82c2f14447b70093cd2eced769d'));
      if (typeof source!=='string' || !source.trim() || sha256(source)!==row.sourceSha256 ||
          ((replacements.has(key) || superseded.has(key)) && !exactSelected)) {
        throw Error('Unbound Foundations active page source '+key);
      }
      let href,precision;
      if (target?.kind==='sealed-statement' || target?.kind==='sealed-proof') {
        if (!exactKeys(target,['kind','owner']) || !exactSelected) {
          throw Error('Unbound Foundations selected page proof '+row.page);
        }
        href=chapter.route+'#result-'+target.owner+(target.kind==='sealed-proof' ? '-proof' : '');
        precision=target.kind==='sealed-proof' ? 'start-of-current-proof-containing-historical-page-top' :
          'start-of-current-statement-replacing-historical-page-top';
      } else if (target?.kind==='source-anchor') {
        const exactUnicode=chapter.key==='018' && row.block===7 &&
          row.sourceSha256==='17d262298f7804920e3c35a8a166873df67d5fb5006e259307d61afbb6f35d24' &&
          target.anchor==='the-sign-and-the-content-of-poincarélelong';
        if (!exactKeys(target,['kind','anchor']) || nativeProof ||
            (!/^[A-Za-z0-9][A-Za-z0-9:._-]*$/.test(target.anchor) && !exactUnicode) ||
            !sourceIds(source).includes(target.anchor) || chapterIds.filter(id=>id===target.anchor).length!==1) {
          throw Error('Unbound Foundations page source anchor '+row.page);
        }
        href=chapter.route+'#'+target.anchor;
        precision='source-block-start';
      } else if (target?.kind==='source-block') {
        const anchor='reader-1174-page-'+row.page;
        if (!exactKeys(target,['kind']) || nativeProof || sourceIds(source).length ||
            chapterIds.includes(anchor) || registeredAnchors.has(anchor) ||
            [...proofLocations.values()].includes(chapter.route+'#'+anchor)) {
          throw Error('Unbound Foundations page source-block alias '+row.page);
        }
        href=chapter.route+'#'+anchor;
        precision='start-of-source-block-containing-page-top';
        if (!pageAnchorsByBlock.has(key)) pageAnchorsByBlock.set(key,[]);
        pageAnchorsByBlock.get(key).push({page:row.page,anchor});
      } else if (target?.kind==='occurrence-proof') {
        // These exact pages begin inside the same source-bound local proof of
        // NAG-002503. Its canonical owner remains in the appendix.
        const pageBlock=new Map([[1678,84],[1679,86]]);
        const unit=reviewedChapter23?.units.get(83);
        const owner=tagLocations[target.owner];
        if (!exactKeys(target,['kind','owner']) || target.owner!=='NAG-002503' ||
            chapter.key!=='035' || row.block!==pageBlock.get(row.page) || row.startsWithinBlock!==true ||
            group.pageRange[0]!==1662 || group.pageRange[1]!==1684 ||
            group.chapterSourceSha256!=='2d11d0a5282957cc5f19b115085d7573c58b95fbfb685a16e93795d017125980' || reader.sha256!=='c8ea494eb514aff4af81fa5de449af04d5f78247c4c7e6f6a04682fc54bf46d5' ||
            nativeProof?.index!==83 || nativeProof.end!==86 || !owner || owner.key==='035' ||
            reviewedChapter23?.chapter!=='035' || reviewedChapter23.sourceParentCommit!=='47bdd11afb78fdcac458c21a8a64bb9338bd739c' ||
            unit?.mode!=='occurrence-proof' || unit.owner!=='NAG-002503' || unit.occurrenceBlock!==80 ||
            unit.proofEnd!==86 || unit.sourceProofSha256!=='272bfaba0a42f47856a91862f5646fd25ec46dbfa222e35ddd365fa504cfc511' ||
            sha256(chapter.blocks.slice(83,87).join(''))!=='272bfaba0a42f47856a91862f5646fd25ec46dbfa222e35ddd365fa504cfc511') {
          throw Error('Unbound exact Chapter23 occurrence-proof page '+row.page);
        }
        for (let block=83;block<=86;block++) {
          if (replacements.has('035:'+block) || superseded.has('035:'+block))
            throw Error('Superseded exact Chapter23 occurrence-proof page');
        }
        href=chapter.route+'#manuscript-proof-'+sha256([native.sourcePdfSha256,chapter.route,83].join('\n')).slice(0,12);
        precision='start-of-local-proof-containing-historical-page-top';
      } else if (target?.kind==='native-proof' || target?.kind==='body-proof') {
        const owner=tagLocations[target.owner];
        href=proofLocations.get(target.owner);
        const exactChapterTenBody=chapter.key==='018' && target.kind==='body-proof' && owner?.bodyRegistration &&
          ((target.owner==='NAG-900508' && owner.proof===25 && owner.proofEnd===33 &&
            sha256(chapter.blocks.slice(25,34).join(''))==='d381c01f8ac82cd3de2cc96c8ddc57d288c47fc1452e03e44fd5dc5be2191349') ||
           (target.owner==='NAG-900509' && owner.proof===39 && owner.proofEnd===44 &&
            sha256(chapter.blocks.slice(39,45).join(''))==='0d31f73c1f72ac7a15914c4b8809a529c74fde35818e3dbc683cae169e6732ae'));
        const checkedBody=chapterElevenBodyProofs.get(target.owner);
        const exactChapterElevenBody=chapter.key==='020' && target.kind==='body-proof' && owner?.bodyRegistration && checkedBody &&
          owner.proof===checkedBody[0] && owner.proofEnd===checkedBody[0] && row.block===checkedBody[0] &&
          sha256(chapter.blocks[checkedBody[0]])===checkedBody[1];
        const exactChapterNineteenBody=chapter.key==='030' && target.kind==='body-proof' &&
          target.owner==='NAG-901431' && row.page===1520 && row.block===198 && row.startsWithinBlock===true &&
          group.pageRange[0]===1491 && group.pageRange[1]===1551 &&
          group.chapterSourceSha256==='572f3e52c5b566d39ab64ac435521a59441808f2a5fd8f6bd41d1c7c12729e56' &&
          owner?.bodyRegistration===true && owner.key==='030' && owner.index===197 && owner.statementEnd===197 &&
          owner.kind==='proposition' && owner.number==='19.15.2' &&
          owner.href===chapter.route+'#body-c19c-orthogonality-contact' &&
          owner.proof===198 && owner.proofEnd===198 && owner.inlineProof===false &&
          owner.sourcePassage===undefined && owner.sourceParent===undefined && owner.manuscriptExcerpt===undefined &&
          owner.reader?.destination==='page.1468' && owner.reader?.page===1519 &&
          sha256(chapter.blocks[197])==='1aaf6cc8c385ef650188a679a48ecff8515057530b8d122ef6d3e6428f6af166' &&
          sha256(chapter.blocks[198])==='237b0edf5a9d108706afa2dcefefde5310736249a52f8f07e7ee3b1a15785315';
        // The next printed page starts with the square closing this exact
        // native proof. Keep its alias on the proof, not on the next paragraph.
        const exactChapterTwentyTwoBody=chapter.key==='034' && target.kind==='body-proof' &&
          target.owner==='NAG-901529' && row.page===1653 && row.block===98 && row.startsWithinBlock===true &&
          group.pageRange[0]===1636 && group.pageRange[1]===1661 &&
          group.chapterSourceSha256==='7b34bf373c0343b436e807a4a6790e0a449c67e6ece0d1ef275f4db1f7505297' &&
          reader.sha256==='c8ea494eb514aff4af81fa5de449af04d5f78247c4c7e6f6a04682fc54bf46d5' &&
          owner?.bodyRegistration===true && owner.key==='034' && owner.index===97 && owner.statementEnd===97 &&
          owner.kind==='example' && owner.number==='22.7.2' &&
          owner.href===chapter.route+'#body-c22-regular-sequence-not-serre' &&
          owner.proof===98 && owner.proofEnd===98 && owner.inlineProof===false &&
          owner.sourcePassage===undefined && owner.sourceParent===undefined && owner.manuscriptExcerpt===undefined &&
          owner.reader?.destination==='example.22.7.2' && owner.reader?.page===1652 &&
          sha256(chapter.blocks[97])==='11c707c818268fbd2686400bd6e285060e0616af202be68468b8f017930f0481' &&
          sha256(chapter.blocks[98])==='8d60b28561fe5203449b02d37756a12e7cbdd308f0cfc22ed18bd91e56d87c63';
        const exactChapterTwentyThreeBody=chapter.key==='035' && target.kind==='body-proof' &&
          target.owner==='NAG-901551' && row.page===1683 && row.block===102 && row.startsWithinBlock===true &&
          group.pageRange[0]===1662 && group.pageRange[1]===1684 &&
          group.chapterSourceSha256==='2d11d0a5282957cc5f19b115085d7573c58b95fbfb685a16e93795d017125980' && reader.sha256==='c8ea494eb514aff4af81fa5de449af04d5f78247c4c7e6f6a04682fc54bf46d5' &&
          owner?.bodyRegistration===true && owner.key==='035' && owner.index===100 && owner.statementEnd===100 &&
          owner.kind==='proposition' && owner.number===undefined &&
          owner.href===chapter.route+'#body-c23-artin-height-scalar-extension' &&
          owner.proof===101 && owner.proofEnd===103 && owner.inlineProof===false &&
          owner.sourcePassage===undefined && owner.sourceParent===undefined && owner.manuscriptExcerpt===undefined &&
          owner.reader?.destination==='page.1631' && owner.reader?.page===1682 &&
          sha256(chapter.blocks[100])==='462d0a43bb4ece769889e291cee0daaf75960e675a9d56cc3376d4c239338f27' &&
          sha256(chapter.blocks.slice(101,104).join(''))==='c9535d1726a34bc1515dcdae132b1c423efd75ea919bb5dfe44a4cb9ec68fd03';
        const exactBody=exactChapterTenBody || exactChapterElevenBody || exactChapterNineteenBody || exactChapterTwentyTwoBody || exactChapterTwentyThreeBody;
        if (!exactKeys(target,['kind','owner']) || !/^NAG-\d{6}$/.test(target.owner) ||
            owner?.key!==chapter.key || (owner.bodyRegistration ? !exactBody : target.kind!=='native-proof') || !nativeProof ||
            owner.proof!==nativeProof.index || owner.proofEnd!==nativeProof.end ||
            typeof href!=='string' || !href.startsWith(chapter.route+'#manuscript-proof-') ||
            !/#manuscript-proof-[0-9a-f]{12}$/.test(href)) {
          throw Error('Unbound Foundations page proof owner '+row.page);
        }
        for (let block=owner.proof;block<=owner.proofEnd;block++) {
          if (replacements.has(chapter.key+':'+block) || superseded.has(chapter.key+':'+block)) {
            throw Error('Superseded Foundations page proof '+target.owner);
          }
        }
        precision='start-of-proof-containing-page-top';
      } else throw Error('Unknown Foundations active page target '+row.page);
      seenPages.add(row.page);
      readerPages[row.page]=href;
      pageLocationInfo[row.page]={chapter:chapter.key,block:row.block,sourceSha256:row.sourceSha256,
        readerPdfSha256:reader.sha256,targetKind:target.kind,precision,startsWithinBlock:row.startsWithinBlock,
        ...(['native-proof','body-proof','sealed-proof','sealed-statement','occurrence-proof'].includes(target.kind) ? {owner:target.owner} : {})};
    }
  }
  return {readerPages,pageLocationInfo,pageAnchorsByBlock};
}

// Prefix the complete, already edited block group. This preserves independent
// readings, allowed prose/formula edits and all original source markup inside it.
export function prependActivePageAnchors(rendered, anchors=[]) {
  if (!Array.isArray(anchors)) throw Error('Invalid Foundations rendered page anchors');
  if (!anchors.length) return rendered;
  if (typeof rendered!=='string' || !rendered.trim()) throw Error('Missing rendered Foundations page source block');
  const seen=new Set();
  return anchors.map(({page,anchor})=>{
    if (!Number.isInteger(page) || page<1 || anchor!=='reader-1174-page-'+page || seen.has(anchor) ||
        rendered.includes('id="'+anchor+'"')) throw Error('Duplicate or invalid Foundations rendered page anchor');
    seen.add(anchor);
    return '<span class="reader-page-anchor" id="'+anchor+'"></span>';
  }).join('')+rendered;
}

export function restoreActiveInheritedProofs(native, inheritedReaders, accepted, bindings, locations) {
  for (const binding of bindings.inheritedProofs ?? []) {
    const {id,chapter:key,statement:index,proof,statementSha256,proofSha256,reader}=binding;
    const record=locations.tags[id];
    const chapter=native.byKey.get(key);
    const current=inheritedReaders[id];
    const range=chapter?.proofs.find(item=>item.index===proof && item.end===proof);
    if (!accepted.has(id) || !record || record.key!==key || record.index!==index || record.proof!=null ||
        current?.destination!==reader.destination || current?.page!==reader.page || !range ||
        sha256(chapter.blocks[index])!==statementSha256 || sha256(chapter.blocks[proof])!==proofSha256) {
      throw Error('Unbound inherited Foundations proof '+id);
    }
    locations.tags[id]={...record,proof,proofEnd:range.end,inheritedArgument:true};
    locations.restoredProofs.add(key+':'+proof);
  }
}

export function foundationsReadingLocations(native) {
  const tags = {...native.tags};
  const suppressed = new Map();
  const restored = new Map();
  const recoveredReaders = new Map();
  for (const [alias, correct] of wrongAliases) {
    const record = tags[alias];
    if (!record || record.key !== tags[correct]?.key || record.index !== tags[correct]?.index) {
      throw Error('Foundations statement alias has changed: ' + alias);
    }
    const key = `${record.key}:${record.index}`;
    if (!suppressed.has(key)) suppressed.set(key, []);
    suppressed.get(key).push(alias);
    delete tags[alias];
  }
  for (const [id, record] of Object.entries(recovered)) {
    const {key, anchor, index, proof, title, kind, number, page} = record;
    const chapter = native.byKey.get(key);
    const range = chapter?.proofs.find(item => item.index === proof);
    const section = chapter?.sections.findLast(item => item.index < index);
    if (!range || !section || !chapter.blocks[index].includes(title) ||
        !chapter.blocks.slice(0, index).some(block => block.includes(`id="${anchor}"`))) {
      throw Error('Foundations replacement location has changed for ' + id);
    }
    tags[id] = {key,index,proof,proofEnd:range.end,kind,number,section:section.title,sectionId:section.id,
      href:chapter.route+'#'+anchor};
    restored.set(`${key}:${index}`, id);
    recoveredReaders.set(id,{destination:anchor,page});
  }
  const destinations = {...native.destinations};
  for (const destination of Object.keys(destinations)) {
    const id = /\bnag-\d{6}\b/i.exec(destination)?.[0]?.toUpperCase();
    if (!wrongAliases.has(id)) continue;
    if (tags[id]) destinations[destination] = tags[id].href;
    else delete destinations[destination];
  }
  const restoredProofs = new Set(Object.keys(recovered).map(id => `${tags[id].key}:${tags[id].proof}`));
  return {tags, destinations, suppressed, restored, restoredProofs, recoveredReaders};
}
