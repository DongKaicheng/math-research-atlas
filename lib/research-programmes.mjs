import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

export const RESEARCH_PROJECTS = ['bedford-taylor','strong-green','adelic-riemann-roch'];
export const RESEARCH_TITLES = {
  'bedford-taylor':'Non-Archimedean Bedford–Taylor theory',
  'strong-green':'Beilinson–Bloch heights and Strong Green',
  'adelic-riemann-roch':'Adelic Arithmetic Riemann–Roch',
};
export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const jsonBytes = value => Buffer.from(JSON.stringify(value,null,2)+'\n');

// Navigation is normalized to the public canonical origin. Mathematical prose,
// source hashes, permanent identities and frozen source bytes are not rewritten.
function canonicalNavigation(value,key='') {
  if(Array.isArray(value)) return value.map(item=>canonicalNavigation(item,key));
  if(value&&typeof value==='object') return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,canonicalNavigation(v,k)]));
  if(typeof value!=='string'||!/(?:url|href|page)$/i.test(key)) return value;
  return value.replace(/^https:\/\/dongkaicheng\.github\.io\/math-research-atlas(?=\/|$)/,'https://openmath-atlas.org')
    .replace(/^\/math-research-atlas(?=\/|$)/,'');
}

export function contextProjection(inventory) {
  return canonicalNavigation({
    schema_version:'openmath-research-source-context/v1',
    project_id:inventory.project,
    edition:inventory.edition,
    presentation_revision:inventory.presentationRevision??null,
    authority:'Read-only navigation over the named source edition. The cited full sources retain mathematical authority and their original terms.',
    common_scope:inventory.commonScope??{},
    coverage_note:inventory.coverageNote,
    source_bindings:inventory.sourceBindings,
    entries:inventory.tasks,
  });
}

export async function loadResearchProgrammeRelease(root) {
  const registry=JSON.parse(await readFile(path.join(root,'content/research-programmes.json'),'utf8'));
  if(registry.schema_version!=='openmath-research-registry/v1'||!/^[A-Za-z0-9._-]+$/.test(registry.release)) throw Error('Invalid research programme registry');
  const programmes=[];
  for(const project of RESEARCH_PROJECTS) {
    const entry=registry.projects[project];
    if(!entry||entry.programme_id!==project+'-research')throw Error('Missing research programme '+project);
    const release=registry.selection_releases?.[project]??registry.release;
    if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+$/.test(release))throw Error('Invalid selected programme release: '+project);
    const relative=`collaboration/releases/${release}/${project}/programme.json`;
    const bytes=await readFile(path.join(root,'public',relative));
    if(sha256(bytes)!==entry.sha256)throw Error('Research programme manifest differs from release: '+project);
    const programme=JSON.parse(bytes);
    if(programme.project_id!==project||programme.programme_id!==entry.programme_id)throw Error('Research programme scope mismatch');
    programmes.push({entry,programme,bytes,relative});
  }
  return {registry,programmes};
}
