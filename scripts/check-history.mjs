// Compare with the real pre-change commit in CI. Published snapshots are
// append-only; ordinary corrections create a new edition, not rewritten bytes.
import {execFileSync} from 'node:child_process';

const base=process.env.HISTORY_BASE_SHA;
if(!base||/^0+$/.test(base)){
  if(process.env.CI)throw Error('CI requires the actual pre-change commit for the published-history check.');
  console.log('No prior commit supplied for history comparison.');
  process.exit(0);
}
if(!/^[a-f0-9]{40}$/.test(base))throw Error('Invalid history base SHA');
const output=execFileSync('git',['diff','--name-status','--no-renames',base,'HEAD'],{encoding:'utf8'});
const protectedPath=name=>/^public\/projects\/adelic-riemann-roch\/(?:guide|local-theory)\/editions\//.test(name)||/^content\/history\//.test(name)||
  /^content\/adelic-riemann-roch\/monographs\/(?!current\.json$)[^/]+\//.test(name)||
  /^content\/adelic-riemann-roch\/presentation\/(?!current\.json$)[^/]+\.json$/.test(name)||
  /^content\/[^/]+\/(?:releases|source-receipts)\//.test(name)||
  /^public\/projects\/[^/]+\/editions\//.test(name)||
  /^public\/agents\/releases\/[^/]+\//.test(name)||
  /^public\/agents\/research-agent\/[^/]+\//.test(name)||
  /^public\/collaboration\/releases\/[^/]+\//.test(name);
const rewrites=output.trim().split('\n').filter(Boolean).filter(line=>{
  const [status,...names]=line.split('\t');
  return status!=='A'&&names.some(protectedPath);
});
if(rewrites.length)throw Error('Published history is append-only. Add a new edition. A privacy-removal exception requires a separate authorised procedure:\n'+rewrites.join('\n'));
const tagPath='content/foundations/manuscript-tags.json';
if (output.split('\n').some(row=>row.endsWith('\t'+tagPath) && !row.startsWith('A\t'))) {
  const readRegistry = revision => {
    const blob=`${revision}:${tagPath}`;
    const bytes=Number(execFileSync('git',['cat-file','-s',blob],{encoding:'utf8'}));
    return JSON.parse(execFileSync('git',['cat-file','blob',blob],{encoding:'utf8',maxBuffer:bytes+1}));
  };
  const before=readRegistry(base);
  const after=readRegistry('HEAD');
  if (before.sourcePdfSha256!==after.sourcePdfSha256 || Object.entries(before.entries).some(([id,entry])=>
      after.entries[id]?.block!==entry.block || after.entries[id]?.sha256!==entry.sha256)) {
    throw Error('A permanent Foundations manuscript Tag was deleted or reassigned');
  }
}
console.log('History check: no existing project snapshot, frozen edition or agent release was modified or removed.');
