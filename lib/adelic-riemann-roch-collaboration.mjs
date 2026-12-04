import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadAvbPresentation} from './avb-presentation.mjs';

import {appendInterfaceTasks} from './avb-integration-tasks.mjs';

const project='adelic-riemann-roch',P='/projects/'+project;
const sha256=value=>createHash('sha256').update(value).digest('hex');
const unique=values=>[...new Set(values)];
const escapeRE=value=>String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const decode=value=>String(value).replace(/&#(?:x([0-9a-f]+)|(\d+));/gi,(_,hex,dec)=>String.fromCodePoint(parseInt(hex||dec,hex?16:10))).replaceAll('&nbsp;',' ').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&apos;',"'").replaceAll('&amp;','&');

// These are source questions, not newly assigned results. A historical source
// environment and its canonical register kind can differ. Later positive
// scopes are displayed without changing either source or support judgment.
const canonicalSpecs={
  'AVB-000002':{
    summary:'Universally represent the Segre currents of a suitable smooth pseudo-metric by smooth Chambert–Loir–Ducros forms after every permitted analytic pullback, or determine a precise alternative form and metric category.',
    known:['AVB-000169 supplies the actual Mihatsch-form alternative for formal norm bundles, in all ranks and dimensions and with its full permitted pullback/test scope. It does not identify that coefficient category with smooth CLD forms.'],
    relatedRecords:['AVB-000169'],next:'Compare the original smooth-CLD quantifiers with the supplied Mihatsch/formal-norm solution. Isolate the unanswered smooth representative or extension assertion before proposing a new proof.',
    excluded:['A representative on the original base alone omits the universal pullback clause.','The established formal Mihatsch alternative must not be relabelled as an unsolved model-form problem.']
  },
  'AVB-000067':{
    summary:'Construct compatible higher-rank characteristic, normalized secondary, supported and adelic structures, with the stated model, analytic and line-bundle comparisons and qualified direct-image laws.',
    known:['The current monograph organizes four positive families: actual coefficients, full local secondary comparisons, complete model outputs and controlled adelic realization. Their common category is still a separate construction.'],
    relatedRecords:['AVB-000738','AVB-000812','AVB-001398','AVB-002368'],next:'Choose one explicit coefficient and operation domain, then state and verify the missing common realization or comparison map within the P1–P9 programme.',
    excluded:['Matching characteristic numbers does not identify actual forms, currents, secondary classes or comparison maps.']
  },
  'AVB-000070':{
    summary:'For genuine continuous norms with all three tautological pseudo-metrics locally approachable, prove the orthogonally split Whitney identity as a current identity against every complementary CLD test.',
    known:['AVB-000108 proves the formal/piecewise-linear maximum-sum case. AVB-000812 records full-current Whitney in its actual admissible-norm framework; comparison with the whole original approachable-metric formulation requires matching the precise domains and regularization premises.'],
    relatedRecords:['AVB-000108','AVB-000738','AVB-000812'],next:'Match the original locally approachable hypotheses and test theory with the later actual admissible-norm theorem. Contribute a precise scope comparison or a proof of a remaining extension.',
    excluded:['Whitney in Bott–Chern cohomology is weaker than equality of the prescribed currents.','Arbitrary pseudo-metrics are outside the genuine-norm formulation.']
  },
  'AVB-000071':{
    summary:'Determine genuine metric categories stable under duals, maximum sums and a specified tensor norm, with continuous locally approachable tautological metrics and current-level rank truncation.',
    known:['Formal norm closure and rank truncation are supplied in the source programme. Later AVB-000738, AVB-000812, AVB-000907 and AVB-000910 give actual admissible closure, Whitney, tensor and derived structures in their stated scope.'],
    relatedRecords:['AVB-000169','AVB-000738','AVB-000812','AVB-000907','AVB-000910'],next:'Identify the metric category and operation not already covered by the later theorems; prove the exact extension or explain the scope match instead of reopening an established case.',
    excluded:['A fibrewise norm operation does not alone prove metric continuity.','A cohomological polynomial relation does not alone prove current-level truncation.']
  },
  'AVB-000075':{
    summary:'Construct a normalized non-Archimedean Bott–Chern character on a stated actual-form or controlled-current coefficient theory, with differential, pullback, split-zero, metric, tensor and resolution-coherence laws.',
    known:['Formal exact-sequence and bounded-complex identities are recorded in the original programme. The later finite coefficient presentation and full local comparison laws supply substantial positive scope, while their realization and operation domains remain explicit.'],
    relatedRecords:['AVB-001876','AVB-001998'],next:'Specify the chosen coefficient object and finite recipe, then identify the missing comparison, pullback or resolution relation after using the available full normalized laws.',
    excluded:['Independently chosen primitives of the curvature equation do not supply the required coherence.','No arbitrary product of currents is supplied by the problem.']
  },
  'AVB-000078':{
    summary:'Over the stated complete excellent DVR and model hypotheses, realize characteristic and localized secondary model classes in an explicitly chosen analytic coefficient theory, compatibly with refinement, differential, operations and the pushforwards used.',
    known:['AVB-000521 already compares the original finite localized GS Todd classes and finite adjunction corrections, including their full actual-test realization and qualified composition. The current comparison problem extends the finite supported-class realization to the required inverse-limit current domain and determinant/unit data.'],
    relatedRecords:['AVB-000031','AVB-000169','AVB-000521'],next:'Start from the existing finite GS comparison and identify the exact inverse-limit, norm or line-distribution extension needed on a reliable common regular-model domain.',
    excluded:['Agreement of total degrees or cohomology classes is insufficient for prescribed current representatives.','An actual-form representative is a separate assertion.']
  },
  'AVB-000082':{
    summary:'Determine how the correction-free algebras ker D_r interact with rank changes and tensor operations, which elements have geometric and positivity meanings, and which cancellations survive beyond Hermitian-induced tautological metrics.',
    known:['AVB-000097 gives the fixed-rank polynomial kernel. The source also records its stability under duality; the geometric, positivity and cross-rank questions are separate.'],
    relatedRecords:['AVB-000097'],next:'Select a rank-change, tensor or non-Hermitian extension and formulate a concrete geometric or positivity assertion beyond the already classified polynomial kernel.',
    excluded:['Recomputing the fixed-rank polynomial kernel does not answer the geometric question.']
  },
  'AVB-000083':{
    summary:'Construct an intrinsic corrected adelic category of metrized bundles and complexes, with characteristic objects and normalized secondary classes, a continuous topology, classical and line-bundle agreement, permitted pullbacks and the precise raw-functional corrections.',
    known:['The numerical comparison and controlled evaluated limit statements are available in their stated domains. The current P1–P6 programme isolates the further category, full-label, descent and unit obligations.'],
    relatedRecords:['AVB-000216','AVB-002368','AVB-002426'],next:'Use the existing scalar and finite-sector results to prove one common category-level descent or operation theorem, retaining nonclosed secondary information.',
    excluded:['Top-degree numerical continuity is not a construction of nonclosed secondary classes.','Rank truncation alone does not supply exact-sequence and complex-level coherence.']
  },
  'AVB-000085':{
    summary:'Give intrinsic geometric and analytic criteria for the controlled regular-model systems in the Bogomolov–Gieseker limit theorem, prove useful operational stability, and determine additional compactness or energy control for equality-case rigidity.',
    known:['The source takes the passage from model inequalities to controlled numerical limits as its starting point. It explicitly separates construction of admissible inputs and geometric equality cases from that numerical limit argument.'],
    relatedRecords:['AVB-000064'],next:'Prove a usable admissibility criterion or a uniform rigidity/compactness theorem for a precisely stated family of models and metrics.',
    excluded:['A sequence of nonnegative model discriminants tending to zero need not contain a zero discriminant.','Resolution, extension of a bundle and nef control cannot be hidden in an unspecified approximation.']
  },
  'AVB-000088':{
    summary:'For a smooth projective geometrically integral variety over the original finite extension K/Q_p and a rational cycle with vanishing geometric ℓ-adic class, determine whether its actual Mihatsch delta-current class vanishes in Bott–Chern cohomology.',
    known:['The source obstruction criterion distinguishes Bott–Chern vanishing from weaker Dolbeault or restricted-test statements. Green currents with actual curvature are available, but they do not by themselves give zero curvature.'],
    relatedRecords:['AVB-000087','AVB-000182'],next:'Prove the exact original-field comparison or vanishing statement for a specified codimension and full actual-test theory, recording any descent normalization.',
    excluded:['A result only after extension to C_p does not supply the original-field assertion.','Annihilation of selected closed tests is not automatically Bott–Chern vanishing.']
  },
  'AVB-000089':{
    summary:'Construct a locally integrable actual Mihatsch Green form on the exact complement of a homologically trivial cycle, over the original valued field, with zero curvature against every stated actual test.',
    known:['AVB-000182 supplies Green currents with actual curvature. AVB-000173 proves the restriction/integration-extension conclusion once a global primitive and its actual representative on the exact complement are supplied; it does not construct that representative.'],
    relatedRecords:['AVB-000173','AVB-000182'],next:'Address original-field Bott–Chern vanishing and actual regularity of a primitive on the precise support complement as distinct obligations.',
    excluded:['A smaller open set, exterior-product tests alone, or a current without an actual representative does not meet the target.','Finite-extension descent needs actual trace and degree normalization; an arbitrary alteration is not that trace.']
  },
  'AVB-000218':{
    summary:'Construct the controlled adelic category and metrized Deligne–Riemann–Roch line-distribution isomorphism with independently obtained output norms, full finite-place secondary data, vertical homology, qualified operations, topology and coherent units.',
    known:['Theorem 13.5 supplies controlled evaluated adelic DRR. Theorem 14.2 gives a conditional full-secondary realization for supplied finite data, and Proposition 14.3 gives a distinct common-base-twist root sector. Their hypotheses and domains do not yet constitute the original common category.'],
    relatedRecords:['AVB-002368','AVB-002371','AVB-002426','AVB-002429'],next:'Begin with a precise P1/P2 common recipe and mixed-twist operation, then prove the required endpoint, overlap and unit laws on its declared domain.',
    excluded:['A smaller finite-sector theorem must not be renamed as a solution of AVB-000218.','The target does not require a root of a perfect complex, all continuous metrics or unrestricted pullback of singular currents.']
  }
};

const programmeSpecs=[
  {id:'P1',anchor:'p1-complete-the-coefficient-and-common-reference-interface',known:['Chapter 7 supplies specified structural, isomorphism, Whitney, flag and finite-context relations; Theorem 14.2 uses a fixed coefficient/reference identity.'],related:['AVB-000075','AVB-000067','ROUTE-C-E'],chapters:['7','14']},
  {id:'P2',anchor:'p2-construct-a-mixed-twist-cone-in-a-genuinely-adelic-family',known:['The root sector controls a common base-line twist. Independently varying twists and an actual nonzero differential require a whole-diagram scope check.'],related:['AVB-000218','INTERFACE-MIXED-CONES','ROUTE-C-E'],chapters:['14'],monographAnchor:'overlap-and-operation-descent-beyond-a-common-twist'},
  {id:'P3',anchor:'p3-control-actual-orientations-and-changing-coefficients',known:['The full local orientation identity is available. Fibonacci and cotangent-power examples distinguish output convergence from genuine orientation and changing-coefficient control.'],related:['INTERFACE-ORIENTATIONS','ROUTE-A'],chapters:['10','14'],monographAnchor:'actual-orientation-control'},
  {id:'P4',anchor:'p4-prove-overlap-descent-and-a-non-discrete-topology',known:['Integral complete-test costs have a discrete positive gap; a distinct line-root sector already supplies nonintegral finite-place metric endpoints in its qualified scope.'],related:['AVB-000083','INTERFACE-COMMON-CATEGORY','ROUTE-B'],chapters:['9','14'],monographAnchor:'adelic-topology-and-summability'},
  {id:'P5',anchor:'p5-turn-common-realization-into-an-operation-closed-sector',known:['Theorem 14.2 realizes supplied finite operations with their coefficient, orientation, endpoint and unit hypotheses; uniform closure of one category is additional work.'],related:['AVB-000218','INTERFACE-COMMON-CATEGORY','ROUTE-C-E'],chapters:['14'],dependencies:['P1','P2','P3','P4']},
  {id:'P6',anchor:'p6-solve-the-actual-unit-and-math-faces-on-that-domain',known:['Objectwise logarithmic unit correction and explicit triangle/composition obstruction equations are available. They do not automatically solve simultaneous faces or global denominator bounds.'],related:['AVB-000218','INTERFACE-UNITS','ROUTE-C-E'],chapters:['13'],monographAnchor:'unit-and-k_1-coherence'},
  {id:'P7',anchor:'p7-establish-foundational-and-classical-comparison-theorems',known:['AVB-000521 supplies the finite localized GS Todd and adjunction comparison, with its model/graph assumptions and full normalized secondary data. Extension to the required inverse-limit current domain and determinant/unit maps remains separate. The conditional coefficient theorem under R(Y) is usable, and AVB-000811 retains its recorded status during the proposed ancestry audit.'],related:['AVB-000070','AVB-000071','AVB-000078','INTERFACE-CLASSICAL-BRIDGE','ROUTE-FOUNDATIONS'],chapters:['3','15'],relatedRecords:['AVB-000521','AVB-000811'],monographAnchor:'classical-comparison-as-a-mathematical-theorem'},
  {id:'P8',anchor:'p8-extend-the-analytic-interface-only-where-needed',known:['The smooth BFL interface is usable for the first C+E sector. Later LF/LC manuscripts give exact line-connection corrections and actual maps in their specified families; their source review is distinct from canonical admission.'],related:['ROUTE-D'],chapters:['11','12','14'],monographAnchor:'full-analytic-endpoints-and-native-prescriptions',manuscripts:['LF','LC','QT','HT']},
  {id:'P9',anchor:'p9-develop-independent-theories-with-a-clear-invariant',known:['Complete output estimates, integral cotangent/Postnikov calculations and specified full analytic comparisons already provide source families for independent work.'],related:['ROUTE-F'],chapters:['9','10','12'],type:'Research programme',status:'Programme task'}
];

const routeSpecs=[
  {id:'ROUTE-C-E',sourceId:'C + E',anchor:'primary-route-c-together-with-e.',title:'Conditional adelic RR and its necessary realization structure',related:['P1','P2','P3','P4','P5','P6','AVB-000218']},
  {id:'ROUTE-FOUNDATIONS',sourceId:'Parallel foundational route',anchor:'parallel-foundational-route.',title:'Regularization ancestry and classical comparison',related:['P7','AVB-000078']},
  {id:'ROUTE-A',sourceId:'Route A',anchor:'route-a-as-a-targeted-tool.',title:'Positive complete budgets for a required operation',related:['P2','P3']},
  {id:'ROUTE-B',sourceId:'Route B',anchor:'route-b-after-a-failed-operation-test.',title:'A justified completion after a failed operation test',related:['P4','P5']},
  {id:'ROUTE-D',sourceId:'Route D',anchor:'route-d-in-parallel-with-a-defined-target.',title:'A larger full analytic endpoint or anomaly theory',related:['P8']},
  {id:'ROUTE-F',sourceId:'Route F',anchor:'route-f-as-consolidation.',title:'Independent theorem families and comparison',related:['P9'],status:'Programme task'}
];

function balancedElement(html,start,tag){
  const tokens=new RegExp('<\\/?'+escapeRE(tag)+'\\b[^>]*>','gi');tokens.lastIndex=start;
  let depth=0,token;
  while((token=tokens.exec(html))){depth+=/^<\//.test(token[0])?-1:/\/>$/.test(token[0])?0:1;if(!depth)return tokens.lastIndex;}
  throw Error('Unclosed AVB source element: '+tag);
}

/** Preserve the exact TeX carried by the published math node. The surrounding
 * text is a readable extraction; no formula is inferred from visual glyphs. */
function sourceText(html){
  let output='',at=0;const math=/<span\b[^>]*class="(?:katex(?:-display)?|avb-math(?: display)?)"[^>]*>/g;
  while(true){math.lastIndex=at;const m=math.exec(html);if(!m)break;
    const end=balancedElement(html,m.index,'span'),block=html.slice(m.index,end);
    const annotation=block.match(/<annotation\b[^>]*encoding="application\/x-tex"[^>]*>([\s\S]*?)<\/annotation>/);
    const tex=annotation?annotation[1]:block.replace(/<[^>]*>/g,'');
    const display=/katex-display|data-display="true"/.test(m[0]);
    output+=html.slice(at,m.index)+(display?'\n\\[':'\\(')+decode(tex)+(display?'\\]\n':'\\)');at=end;
  }
  return decode((output+html.slice(at)).replace(/<\/(?:p|div|li|h[1-6]|tr|section)>/g,'\n\n').replace(/<br\s*\/?>/g,'\n').replace(/<[^>]*>/g,'')).replace(/[ \t]+\n/g,'\n').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}

function section(html,anchor){
  const m=new RegExp('<h([1-6])\\b[^>]*\\sid="'+escapeRE(anchor)+'"[^>]*>([\\s\\S]*?)<\\/h\\1>').exec(html);
  if(!m)throw Error('Missing AVB programme heading: '+anchor);
  const from=m.index+m[0].length,rest=html.slice(from),next=new RegExp('<h[1-'+m[1]+']\\b|<footer\\b[^>]*class="avb-reading-footer"').exec(rest);
  if(!next)throw Error('Missing AVB programme section boundary: '+anchor);
  const body=rest.slice(0,next.index),paragraphs=[...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(x=>sourceText(x[1]));
  return {title:sourceText(m[2]),body,text:sourceText(body),paragraphs};
}

/** A read-only collaboration projection of exact canonical, manuscript and
 * editorial sources. No source environment, permanent ID, support status or
 * frozen byte is changed by building this inventory. */
export async function loadAdelicRiemannRochCollaboration({root,base='',origin}={}){
  if(!root)throw Error('An AVB source root is required');
  base=String(base).replace(/\/$/,'');
  if(base&&!/^\/(?!\/)/.test(base))throw Error('Invalid AVB collaboration deployment base');
  const pointer=JSON.parse(await readFile(path.join(root,'content/adelic-riemann-roch/current.json'),'utf8'));
  if(pointer.project!==project||!/^v\d+\.\d+\.\d+$/.test(pointer.revision||''))throw Error('Invalid AVB source pointer');
  const edition=pointer.revision,F=P+'/editions/'+edition,frozen=path.join(root,'public',F.slice(1));
  const manifestBytes=await readFile(path.join(frozen,'manifest.json')),manifest=JSON.parse(manifestBytes);
  if(manifest.schema!=='avb-public-edition/v1'||manifest.project!==project||manifest.edition!==edition||manifest.draft||manifest.publication?.fixedPath!==F)throw Error('AVB collaboration requires its exact frozen public edition');
  origin=String(origin||manifest.publication.origin).replace(/\/$/,'');
  const originURL=new URL(origin);
  if(!['https:','http:'].includes(originURL.protocol)||originURL.search||originURL.hash)throw Error('Invalid AVB collaboration origin');
  const fixedURL=route=>origin+F+route,currentBase=base+P;
  const downloadURL=relative=>fixedURL('/download/?file='+encodeURIComponent(relative));
  const fileIndex=new Map(manifest.files.map(file=>[file.path,file])),bindings=new Map(),loaded=new Map();
  bindings.set('manifest.json',{path:'manifest.json',url:downloadURL('manifest.json'),sha256:sha256(manifestBytes),bytes:manifestBytes.length,role:'frozen mathematical edition manifest'});
  async function readBound(relative,role,{bind=true}={}){
    if(!relative||relative.startsWith('/')||relative.includes('\\')||relative.split('/').some(x=>x==='..'||x==='.'||!x))throw Error('Unsafe AVB source path');
    const expected=fileIndex.get(relative);if(!expected)throw Error('AVB collaboration source is not frozen: '+relative);
    let bytes=loaded.get(relative);if(!bytes){bytes=await readFile(path.join(frozen,relative));if(bytes.length!==expected.bytes||sha256(bytes)!==expected.sha256)throw Error('AVB collaboration source hash changed: '+relative);loaded.set(relative,bytes);}
    if(bind)bindings.set(relative,{path:relative,url:downloadURL(relative),sha256:expected.sha256,bytes:expected.bytes,role});
    return bytes;
  }
  const sourceFile=(relative,label,locator)=>{const file=bindings.get(relative);if(!file)throw Error('Unbound AVB collaboration file: '+relative);return {url:file.url,sha256:file.sha256,label,...(locator?{locator}:{})};};
  async function readPage(route,role,anchor){
    const relative=route.slice(1)+(route.endsWith('/')?'index.html':'');
    const text=(await readBound(relative,role)).toString('utf8');
    if(anchor&&!text.includes('id="'+anchor+'"'))throw Error('Missing AVB source anchor: '+route+'#'+anchor);
    return {relative,text};
  }
  const [recordBytes,sourceBytes,contextBytes,manuscriptBytes]=await Promise.all([
    readBound('data/records.json','canonical permanent-object and support register'),
    readBound('data/sources.json','canonical source inventory'),
    readBound('data/contexts.json','standing mathematical contexts'),
    readBound('data/manuscripts.json','later manuscript inventory and admission status')
  ]);
  const records=JSON.parse(recordBytes),sources=JSON.parse(sourceBytes),contexts=JSON.parse(contextBytes),manuscripts=JSON.parse(manuscriptBytes);
  const recordMap=new Map(records.map(r=>[r.id,r])),labelMap=new Map(records.map(r=>[r.label,r]));
  if(records.length!==2929||sources.length!==724||manuscripts.length!==31)throw Error('AVB collaboration source inventory needs reconciliation');
  const presentation=await loadAvbPresentation(root,manifest);
  const compressed=presentation.metadata.encoding==='gzip';
  const presentationPath='assets/'+presentation.metadata.path;
  const presentationIdentity={revision:presentation.metadata.revision,encoding:compressed?'gzip':'identity',sha256:presentation.metadata.sha256,bytes:presentation.metadata.bytes};
  bindings.set(presentationPath,{
    path:presentationPath,url:origin+'/assets/'+presentation.metadata.path,
    sha256:compressed?presentation.metadata.transportSHA256:presentation.metadata.sha256,
    bytes:compressed?presentation.metadata.transportBytes:presentation.metadata.bytes,
    role:'current editorial presentation'+(compressed?' (gzip transport)':'')+'; not canonical admission',
    decodedSHA256:presentation.metadata.sha256,decodedBytes:presentation.metadata.bytes
  });
  const presentationFile=locator=>sourceFile(presentationPath,'Exact current presentation'+(compressed?' · gzip JSON':''),locator+'; decoded UTF-8 SHA-256 '+presentation.metadata.sha256+'; decoded bytes '+presentation.metadata.bytes);
  const plan=await readPage('/plan/','complete current priority programme'),book=await readPage('/papers/monograph/15/','monograph research programme');
  await readPage('/papers/programme/','parallel full-programme reading page');
  const found=[];
  for(const source of sources){
    const relative='sources/'+path.basename(source.path),bytes=await readBound(relative,'canonical question source',{bind:false});
    if(sha256(bytes)!==source.sha256)throw Error('AVB source register hash changed: '+source.path);
    const text=bytes.toString('utf8');
    for(const match of text.matchAll(/\\begin\{(question|problem|conjecture)\}(?:\[([^\]]*)\])?([\s\S]*?)\\end\{\1\}/g)){
      const label=match[3].match(/\\label\{([^}]+)\}/)?.[1],record=labelMap.get(label);
      if(!record||record.source.path!==source.path||!canonicalSpecs[record.id])throw Error('New or unbound AVB source question requires reconciliation: '+source.path+' '+label);
      if(record.source_sha256!==source.sha256)throw Error('AVB question source and record disagree: '+record.id);
      found.push({source,relative,sourceText:text,record,kind:match[1],exact:match[0],line:text.slice(0,match.index).split('\n').length});
    }
  }
  if(found.length!==Object.keys(canonicalSpecs).length||new Set(found.map(x=>x.record.id)).size!==found.length)throw Error('Incomplete AVB source-question coverage');
  // Check all later manuscripts for new formal questions as well. Bound those
  // used below as positive scope evidence, not as new admitted AVB theorems.
  for(const manuscript of manuscripts){
    const bytes=await readBound('manuscripts/'+manuscript.source_file,'later source-reviewed manuscript',{bind:false});
    if(sha256(bytes)!==manuscript.sha256||bytes.length!==manuscript.bytes)throw Error('Later AVB manuscript hash changed: '+manuscript.code);
    if(/\\begin\{(?:problem|question|conjecture)\}/.test(bytes.toString('utf8')))throw Error('New later-manuscript question requires AVB collaboration reconciliation: '+manuscript.code);
  }
  const tasks=[];
  function addTask(task){
    if(!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(task.id)||tasks.some(x=>x.id===task.id))throw Error('Invalid AVB collaboration identity: '+task.id);
    const anchor='task-'+task.id.toLowerCase();
    tasks.push({
      knownCases:[],dependencies:[],excludedVariants:[],relatedIds:[],nextStep:'',
      ...task,
      // Reading-map and reciprocal-link enrichment must not mutate module
      // specifications or an inventory returned by an earlier build stage.
      knownCases:[...(task.knownCases||[])],dependencies:[...(task.dependencies||[])],
      excludedVariants:[...(task.excludedVariants||[])],relatedIds:[...(task.relatedIds||[])],
      anchor,collaborationHref:currentBase+'/collaboration/?problem='+encodeURIComponent(task.id)+'#'+anchor,
      feedback:{project,entry:task.permanentId,version:task.sourceEdition||edition,page:task.sourceUrl}
    });
  }
  async function bindRecordContext(id){
    const r=recordMap.get(id);if(!r)throw Error('Unknown AVB contextual source record: '+id);
    const relative='sources/'+path.basename(r.source.path),bytes=await readBound(relative,'known-case or dependency source');
    if(sha256(bytes)!==r.source_sha256)throw Error('AVB contextual record hash mismatch: '+id);
    return sourceFile(relative,id+' · '+r.title,r.label+' · lines '+r.source.start_line+'–'+r.source.end_line+'; canonical support '+r.canonical_support_status);
  }
  for(const item of found.sort((a,b)=>a.record.id.localeCompare(b.record.id))){
    const r=item.record,spec=canonicalSpecs[r.id];
    if(r.proofs.length||r.selected_proof||r.canonical_support_status!=='blocked_in_saved_support')throw Error('AVB source-question proof status changed; reconcile before displaying: '+r.id);
    await readBound(item.relative,'exact canonical Question, Problem or Conjecture source');
    const sourceRoute='/sources/'+item.source.slug+'/';await readPage(sourceRoute,'canonical source-question reading page',r.label);
    await readPage('/results/'+r.id+'/','permanent source-question reading page','statement');
    const files=[sourceFile('data/records.json','Canonical permanent record',r.id+'; kind='+r.kind+'; '+r.canonical_support_status),sourceFile(item.relative,'Exact canonical TeX',r.label+' · line '+item.line),sourceFile('data/contexts.json','Standing hypotheses',r.context_keys.join(', '))];
    for(const id of spec.relatedRecords)files.push(await bindRecordContext(id));
    const sourceStatus='TeX '+item.kind+'; canonical kind '+r.kind+'; '+r.canonical_support_status+'; no selected proof';
    const isTarget=r.id==='AVB-000218';
    addTask({
      id:r.id,sourceId:r.label,permanentId:r.id,category:'canonical',type:item.kind[0].toUpperCase()+item.kind.slice(1),
      status:isTarget?'Open target':item.kind==='conjecture'?'Source conjecture · later cases':'Source question · partial answers',sourceStatus,
      title:r.title.replaceAll('--','–'),statement:spec.summary,statementTex:r.statement,
      sourceUrl:fixedURL(sourceRoute+'#'+r.label),currentSourceUrl:currentBase+sourceRoute+'#'+r.label,
      sourceFiles:files,sourceRoute,sourceAnchor:r.label,
      placements:[{route:sourceRoute,anchor:r.label,mode:'formal'},{route:'/results/'+r.id+'/',anchor:'statement',mode:'container'},...(isTarget?[{route:'/',mode:'target'},{route:'/conjectures/',mode:'target'}]:[])],
      knownCases:spec.known,nextStep:spec.next,excludedVariants:spec.excluded,dependencies:[...r.support_dependencies],relatedIds:[],
      scope:r.context_keys.map(key=>contexts[key]?.text||'').filter(Boolean).join('\n\n'),
      dependencySemantics:'These are the unchanged canonical support references. They do not assert that the listed premises prove this question, and the source/register kind difference is retained.',
      sourceProvenance:'The exact TeX environment is a '+item.kind+'. The canonical register retains kind='+r.kind+' and its saved support status. Later established scopes are listed for reconciliation; this collaboration view makes no new proof or status judgment.',
      statementHash:r.statement_revision,
      reviewStatus:r.reviews.length?'Recorded source reviews retained':'No review record attached to this source question',
      exactSource:{label:r.id+' · exact '+item.kind+' environment · '+edition,text:item.exact}
    });
  }
  for(const spec of programmeSpecs){
    const selected=section(plan.text,spec.anchor),question=selected.paragraphs.find(x=>/^Question\./.test(x));
    const beforeAcceptance=selected.paragraphs.slice(0,selected.paragraphs.findIndex(x=>/^Acceptance\./.test(x)));
    const statement=question?question.replace(/^Question\.\s*/,''):spec.id==='P7'?beforeAcceptance.slice(1).join('\n\n'):beforeAcceptance.join('\n\n');
    const acceptance=selected.paragraphs.find(x=>/^Acceptance\./.test(x));
    if(!statement||!acceptance)throw Error('AVB priority programme lost its statement or acceptance criterion: '+spec.id);
    const files=[sourceFile(plan.relative,'Full programme · exact reading source',spec.anchor),sourceFile(book.relative,'Monograph Chapter 15','The principal open interfaces and research routes')];
    for(const chapter of spec.chapters){const page=await readPage('/papers/monograph/'+chapter+'/','programme premise with its exact scope');files.push(sourceFile(page.relative,'Monograph Chapter '+chapter));}
    for(const id of spec.relatedRecords||[])files.push(await bindRecordContext(id));
    for(const code of spec.manuscripts||[]){
      const manuscript=manuscripts.find(m=>m.code===code);if(!manuscript)throw Error('Missing AVB later manuscript: '+code);
      const relative='manuscripts/'+manuscript.source_file;await readBound(relative,'later manuscript scope for the analytic programme');
      files.push(sourceFile(relative,code+' · '+manuscript.title,'admission: '+manuscript.admission_status+'; no new permanent identity'));
    }
    const placements=[{route:'/plan/',anchor:spec.anchor,mode:'section'},{route:'/papers/programme/',anchor:spec.anchor,mode:'section'}];
    if(spec.monographAnchor){section(book.text,spec.monographAnchor);placements.push({route:'/papers/monograph/15/',anchor:spec.monographAnchor,mode:'section'});}
    if(spec.id==='P7'){
      const comparison=await readPage('/comparison/','classical comparison problem','a-concrete-bridge-to-prove');files.push(sourceFile(comparison.relative,'Classical comparison · exact reading source','a-concrete-bridge-to-prove'));
      placements.push({route:'/comparison/',anchor:'a-concrete-bridge-to-prove',mode:'section'});
    }
    if(spec.id==='P8')for(const code of ['lf','lc','qt','ht'])placements.push({route:'/manuscripts/'+code+'/',mode:'article-end',label:'Work on the remaining analytic interface'});
    addTask({
      id:spec.id,sourceId:spec.id,permanentId:null,category:'programme',type:spec.type||'Priority problem',status:spec.status||'Open programme problem',sourceStatus:'Expository research programme; no new permanent AVB identity',
      title:selected.title.replace(/^P\d+\.\s*/,'').replaceAll('\\(K_1\\)','K₁'),statement,sourceUrl:fixedURL('/plan/#'+spec.anchor),currentSourceUrl:currentBase+'/plan/#'+spec.anchor,
      sourceFiles:files,sourceRoute:'/plan/',sourceAnchor:spec.anchor,placements,knownCases:spec.known,nextStep:acceptance.replace(/^Acceptance\.\s*/,''),
      dependencies:spec.dependencies||[],excludedVariants:selected.paragraphs.filter(x=>/^If it fails\./.test(x)).map(x=>x.replace(/^If it fails\.\s*/,'')),relatedIds:spec.related,
      dependencySemantics:'Programme prerequisites and related tasks describe work order and source scope; they are not new theorem implications.',
      sourceProvenance:'Frozen '+edition+' full programme, read with the separately bound '+presentation.metadata.revision+' presentation. Conditional assembly theorems and later source-reviewed manuscripts keep their own status.',
      exactSource:{label:spec.id+' · full question, context, acceptance criterion and failure branch',text:selected.text}
    });
  }
  const topicParents={
    'mixed-cones':['P2'],'orientations':['P3'],'common-category':['P4','P5'],'units':['P6'],'classical-bridge':['P7']
  };
  if(presentation.data.openQuestions.length!==Object.keys(topicParents).length)throw Error('AVB editorial open-interface coverage needs reconciliation');
  for(const topic of presentation.data.openQuestions){
    const parents=topicParents[topic.id];if(!parents)throw Error('Unmapped AVB editorial question: '+topic.id);
    const parsed=new URL(topic.href,'https://atlas.invalid');
    if(!parsed.pathname.startsWith(P+'/'))throw Error('AVB editorial topic points outside its project');
    const route=parsed.pathname.slice(P.length),anchor=decodeURIComponent(parsed.hash.slice(1));await readPage(route,'editorial question source destination',anchor);
    const id='INTERFACE-'+topic.id.toUpperCase();
    addTask({
      id,sourceId:topic.id,permanentId:null,category:'topic',type:'Open-interface presentation',status:'Open interface',
      sourceStatus:'Editorial question, presentation '+presentation.metadata.revision+'; source edition '+edition,
      title:topic.title,statement:topic.question,sourceUrl:fixedURL(route+parsed.hash),currentSourceUrl:currentBase+route+parsed.hash,
      sourceRoute:route,sourceAnchor:anchor,sourceFiles:[presentationFile('openQuestions: '+topic.id),sourceFile(plan.relative,'Full programme and acceptance criteria',anchor)],
      placements:[{route:'/',anchor:topic.id,mode:'container'},{route:'/conjectures/',anchor:topic.id,mode:'container'}],
      knownCases:parents.flatMap(parent=>tasks.find(task=>task.id===parent).knownCases),nextStep:topic.nextTest||tasks.find(task=>task.id===parents[0]).nextStep,
      dependencies:[],relatedIds:parents,relationNote:'A compact presentation of '+parents.join(' and ')+', not an additional independent conjecture.',
      sourceProvenance:'This question is quoted from the versioned editorial presentation. The linked full programme supplies the exact scope, known cases and acceptance criteria.',
      exactSource:{label:'Current presentation '+presentation.metadata.revision+' · '+topic.id,text:[topic.question,topic.meaning,topic.nextTest].filter(Boolean).join('\n\n')}
    });
  }
  for(const spec of routeSpecs){
    const selected=section(book.text,spec.anchor);
    addTask({
      id:spec.id,sourceId:spec.sourceId,permanentId:null,category:'route',type:'Research route',status:spec.status||'Open research route',sourceStatus:'Named strategy in the monograph research programme; no permanent theorem identity',
      title:spec.title,statement:selected.text,sourceUrl:fixedURL('/papers/monograph/15/#'+spec.anchor),currentSourceUrl:currentBase+'/papers/monograph/15/#'+spec.anchor,
      sourceFiles:[sourceFile(book.relative,'Monograph Chapter 15 · exact route',spec.anchor),sourceFile(plan.relative,'Full programme · route roles and deliverables','6-choice-among-the-research-routes')],
      sourceRoute:'/papers/monograph/15/',sourceAnchor:spec.anchor,placements:[{route:'/papers/monograph/15/',anchor:spec.anchor,mode:'section'}],
      knownCases:[],nextStep:selected.paragraphs[0]||selected.text,relatedIds:spec.related,
      relationNote:'A proposed strategy or consolidation programme. The named routes can be primary, parallel or triggered by a specific failure; they are not jointly necessary theorem premises.',
      exactSource:{label:'Monograph Chapter 15 · '+selected.title,text:selected.text}
    });
  }
  await appendInterfaceTasks({root,origin,base,addTask,bindings});
  const taskMap=new Map(tasks.map(task=>[task.id,task]));
  const logicOpenNodeMap=[];
  for(const node of presentation.data.logic?.nodes.filter(node=>node.status==='open')||[]){
    const parsed=new URL(node.href,'https://atlas.invalid');
    const task=taskMap.get(node.id)||tasks.find(task=>task.category==='programme'&&parsed.pathname===P+task.sourceRoute&&decodeURIComponent(parsed.hash.slice(1))===task.sourceAnchor);
    if(!task)throw Error('Unmapped current AVB logical open node: '+node.id);
    logicOpenNodeMap.push({id:node.id,taskId:task.id,href:node.href});
    task.sourceFiles.push(presentationFile('logic.nodes: '+node.id));
    if(task.category==='programme'){
      task.knownCases.push('Current reading-map scope: '+node.scope);
      task.exactSource.text+='\n\nCurrent reading-map qualification ('+presentation.metadata.revision+')\n'+node.statement+'\n\n'+node.scope;
    }
    for(const sourceId of node.sourceIds){
      const source=presentation.data.logic.sources.find(source=>source.id===sourceId),prefix='public'+F+'/';
      if(!source?.path.startsWith(prefix))throw Error('Missing AVB logical source binding: '+sourceId);
      const relative=source.path.slice(prefix.length);await readBound(relative,'current logical open-node source');
      if(!task.sourceFiles.some(file=>file.sha256===source.sha256))task.sourceFiles.push(sourceFile(relative,source.label,sourceId));
    }
  }
  for(const task of tasks)for(const id of [...task.relatedIds]){
    const related=taskMap.get(id);if(!related)throw Error('Unknown related AVB collaboration task: '+id);
    related.relatedIds.push(task.id);
  }
  for(const task of tasks)task.relatedIds=unique(task.relatedIds).filter(id=>id!==task.id);
  // An explicit stale open statement is retained as historical evidence, not
  // advertised as a new research problem: its same-scope later proof exists.
  const resolved=recordMap.get('AVB-000241');
  if(resolved?.label!=='mei:determinant-energy'||resolved.canonical_support_status!=='grounded_selected_proof'||!resolved.selected_proof)throw Error('Reconcile the former AVB mixed relative-energy problem');
  const resolvedFile=await bindRecordContext(resolved.id);
  const firstSegre=await readBound('sources/first_segre.tex','historical open route and its explicit later resolution');
  if(!firstSegre.toString('utf8').includes('It is proved, with its full original field and actual-test'))throw Error('Historical AVB mixed-energy resolution note changed');
  const categories=[
    {id:'canonical',title:'Canonical source questions',note:'All 12 explicit Question, Problem and Conjecture environments, with their original IDs. Later positive scopes and the distinct canonical register kinds remain visible.'},
    {id:'programme',title:'Priority problems P1–P9',note:'The full current research programme, including its acceptance criteria. P9 is a consolidation task; conditional theorems are not recast as unproved assertions.'},
    {id:'topic',title:'Five principal open interfaces',note:'The current reading presentation of the programme. These overlap the priority problems and retain the exact presentation revision.'},
    {id:'interface',title:'Local geometry, comparison and applications',note:'Each contribution starts from a named fixed reader and a precise source label.'},
    {id:'route',title:'Named research routes',note:'Primary, parallel and conditional strategies from Chapter 15. These are substantive research directions, not new permanent conjectures.'}
  ];
  const counts=Object.fromEntries(categories.map(category=>[category.id,tasks.filter(task=>task.category===category.id).length]));counts.total=tasks.length;
  return {
    schema:'openmath-project-collaboration/v1',project,title:'Analytic Arakelov Geometry and Adelic Riemann–Roch',edition,currentBase,presentationRevision:presentation.metadata.revision,
    description:'Choose a source question, a precise programme problem or a research route. Each entry retains its mathematical scope, known positive cases, exact source and existing contribution channel.',
    commonScope:{
      canonicalAuthority:'The immutable v1.0.0 edition projects the WORKING02 baseline. Canonical kinds, selected proofs, support statuses and permanent AVB identities are unchanged.',
      sourceQuestions:'A source Question or Problem is not always encoded with that kind in records.json. Nine of the twelve explicit source environments retain canonical kind=theorem, blocked saved support and no selected proof. Their source wording and later partial answers are displayed separately.',
      mathematicalScope:contexts['programme-conventions'].text,
      originalTarget:contexts['r08-adelic-target'].text,
      laterManuscripts:'The 31 later manuscripts have their original source-review and pending/noncanonical admission labels. They provide qualified context and do not acquire new permanent identities here.',
      ...(presentation.data.readerEdition?{readerEdition:'The later R9 source-reviewed reader edition gives a restricted model metric theorem, calibrated determinant polynomial and controlled finite-grid completion, with actual weight-one realization. Its higher comparisons retain additional hypotheses. Read its exact statements before treating a historical programme task as unanswered in that restricted domain. This reading edition does not change canonical admission or the original target.'}:{}),
      relationSemantics:'Topic cards, priority problems and named routes overlap. Navigation and work-order links do not imply mathematical deductions, necessity or proof acceptance.'
    },
    navigation:presentation.data.readerEdition?[{label:'Overview',href:currentBase+'/'},{label:'Theory',href:currentBase+'/theory/'},{label:'Results',href:currentBase+'/results/'},{label:'Conjecture',href:currentBase+'/conjecture/'},{label:'Monographs',href:currentBase+'/monograph/'},{label:'Collaborate',href:currentBase+'/collaboration/'}]:[{label:'Overview',href:currentBase+'/'},{label:'Open questions',href:currentBase+'/conjectures/'},{label:'Research plan',href:currentBase+'/plan/'},{label:'Monograph',href:currentBase+'/papers/monograph/'},{label:'All source records',href:currentBase+'/results/catalogue/'}],
    categories,tasks,counts,
    coverageNote:'The inventory covers every explicit Question, Problem and Conjecture environment in all 724 canonical TeX files, all P1–P9 priority entries, the five current editorial interfaces, all '+logicOpenNodeMap.length+' open nodes in the current reading map and six named Chapter 15 routes. The 31 later manuscripts were checked for additional formal question environments and used for scope reconciliation. These '+tasks.length+' entries overlap and are not '+tasks.length+' independent unresolved conjectures. A blocked proof record alone is never an inclusion criterion. Earlier open language is read with later same-scope results.',
    coverage:{canonicalSourcesScanned:sources.length,laterManuscriptsScanned:manuscripts.length,canonicalQuestionEnvironments:found.length,canonicalConjectureKinds:found.filter(x=>x.record.kind==='conjecture').length,sourceKindRegisterDifferences:found.filter(x=>x.kind!==x.record.kind).map(x=>x.record.id),logicOpenNodeMap,
      excludedResolved:[{sourceId:'fs:missing-relative-energy',reason:'The earlier source explicitly says that the same original-field/full-actual-test assertion is proved by mei:determinant-energy (AVB-000241).',sourceUrl:fixedURL('/sources/first_segre/#fs:missing-relative-energy'),resolvedBy:'AVB-000241',sourceFiles:[sourceFile('sources/first_segre.tex','Earlier question with resolution notice','final paragraph'),resolvedFile]}]
    },
    sourceBindings:{edition,presentationRevision:presentation.metadata.revision,presentationContent:presentationIdentity,baselineSnapshot:manifest.baselineSnapshot,...(presentation.data.readerEdition?{readerEdition:{edition:presentation.data.readerEdition.edition,status:'source-reviewed-reader-edition',canonicalAdmission:false,manifestURL:origin+P+'/monograph/editions/'+presentation.data.readerEdition.edition+'/manifest.json',manifestSHA256:presentation.data.readerEdition.manifestSHA256,readingURL:origin+P+'/monograph/editions/'+presentation.data.readerEdition.edition+'/',scopeURL:origin+P+'/monograph/editions/'+presentation.data.readerEdition.edition+'/scope/',PDFURL:origin+P+'/monograph/editions/'+presentation.data.readerEdition.edition+'/AVB_Restricted_Theory.pdf',sourceURL:origin+P+'/monograph/editions/'+presentation.data.readerEdition.edition+'/AVB_Restricted_Theory_Source.zip'}}:{}),files:[...bindings.values()].sort((a,b)=>a.path.localeCompare(b.path))}
  };
}
