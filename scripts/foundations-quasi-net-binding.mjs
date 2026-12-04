import {createHash} from 'node:crypto';
import {link} from './foundations-layout.mjs';

const definitionTag = 'NAG-001620';
const lemmaTag = 'NAG-900003';
const chapterKey = '009';
const fixedRecord = '/projects/foundations/editions/sealed-1097/r/NAG-001620/';
const blockHashes = [
  '71bda418d0705a18f5fead9ff2c0a1464ec733fab58b63d22069f1edeb4757ea',
  'cf6c0d6a76033c3b13fc5acfb6e1ec9c99a4c0f707a86c8beed3e34dd2b9fde8',
  '4edc5c288f7b522469141262dfb1db262fa283c7c075dae0c8fbd47dbba36f44',
  '8ae9e76eda9a3231588a0c18e65de62ddcac091878046329ac964642ccb0c0db',
  '1e14de624b8b6c1d5fb046ef894656d25b99bf45fddfb3dc2652106b9604d4d1',
];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function quasiNetProofNotes(release, native, registry) {
  const notes = new Map();
  if (release.bookVersion?.manifest.edition !== 'version-3') return notes;
  const chapter = native.byKey.get(chapterKey);
  const definition = registry.tagLocations[definitionTag];
  const lemma = registry.tagLocations[lemmaTag];
  const application = registry.tagLocations['NAG-001621'];
  // The loader verifies the raw payload against this manifest before adding
  // proof-map links to its in-memory HTML. Bind the original source bytes.
  const archived = release.manifest.files.find(file => file.path === 'r/NAG-001620/index.html');
  if (archived?.sha256 !== 'cb1477740c19746592b5029f2585cf0332b9c29cc8c46fb496f93ad4b84634c7' ||
      !chapter || !blockHashes.every((hash, index) => digest(chapter.blocks[772 + index]) === hash) ||
      registry.tags.get(definitionTag)?.status !== 'closed' || definition?.key !== chapterKey || definition.index !== 772 ||
      registry.tags.get(lemmaTag)?.status !== 'pending' || lemma?.key !== chapterKey || lemma.index !== 773 || lemma.proof !== 774 ||
      application?.key !== chapterKey || application.index !== 775) {
    throw Error('The Foundations quasi-net proof note needs review against its source records.');
  }

  const lemmaLink = link('/r/NAG-900003/', 'Lemma 2.39.2 (NAG-900003)');
  const archiveLink = link(fixedRecord + '#foundations-exact-proof', 'the original selected proof');
  notes.set(definitionTag, {
    action: 'Argument for Lemma 2.39.2',
    html: `<aside class="book-note" id="quasi-net-proof-binding"><p>The ${link(fixedRecord, 'sealed NAG-001620 record')} pairs Definition 2.39.1 with the proof printed below. Its four conclusions concern the refinement of quasi-nets. Their statement and review status appear at ${lemmaLink}.</p></aside>`,
  });
  notes.set(lemmaTag, {
    html: `<aside class="book-note" id="quasi-net-proof-binding"><p><strong>Source of the argument.</strong> The manuscript prints this proof immediately after Lemma 2.39.2. The archived Tag NAG-001620 pairs ${archiveLink} with ${link('/r/NAG-001619/', 'Definition 2.39.1')}. The review of the lemma has its own record here.</p>
    <details><summary>Four uses of the quasi-net condition</summary><ol>
    <li>For a subset, intersect the chosen neighbourhood and its finite covering family with the subset. Every restricted member still contains the point.</li>
    <li>For a refinement, first choose finitely many original members through the point. In each, choose a finite refining family covering a relative neighbourhood. Intersect the corresponding ambient neighbourhoods with the first one. The selected refining members cover this intersection and all contain the point.</li>
    <li>For a finite closed covering, the union of members missing the point is closed. Its complement is a neighbourhood covered by the remaining members.</li>
    <li>On a compact space, choose an open neighbourhood inside the one supplied at each point. A finite subcover uses only finitely many members of the original family.</li>
    </ol><p>${link('/r/NAG-001621/', 'Proposition 2.39.3')} uses restriction and refinement for admissible coverings, and the last two assertions to characterize compact analytic domains as finite unions of affinoid domains.</p></details></aside>`,
  });
  return notes;
}
