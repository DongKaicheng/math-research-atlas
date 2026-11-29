#!/usr/bin/env python3
"""Derive current-reader citation repairs from exact frozen TeX and HTML.

This command never imports, rebuilds, or writes a frozen edition. Every input
is checked against its publication pack before Pandoc is asked to read citation
syntax. Only omitted inline-code citation locators are repaired. Complete
citation sequence/count agreement is required; ambiguous pages are reported
and left alone. Run after restore-avb-edition.mjs has restored the exact inputs.
"""
import argparse
import base64
import concurrent.futures
import gzip
import hashlib
import html
import io
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parent.parent
PROJECT = '/projects/adelic-riemann-roch'
EDITION = 'v1.0.0'
FIXED = PROJECT + '/editions/' + EDITION
PUBLIC_PREFIX = 'public' + FIXED + '/'


def sha(value):
    return hashlib.sha256(value).hexdigest()


def encode_citation_payload(serialized):
    """Encode exact UTF-8 JSON bytes; no source discovery or rewriting."""
    raw = serialized.encode('utf-8')
    compressed = io.BytesIO()
    # An empty filename and fixed timestamp keep the gzip header reproducible.
    with gzip.GzipFile(filename='', mode='wb', fileobj=compressed,
                       compresslevel=9, mtime=0) as stream:
        stream.write(raw)
    packed = compressed.getvalue()
    return {'gzipBytes': len(packed), 'gzipSHA256': sha(packed),
            'rawBytes': len(raw), 'rawSHA256': sha(raw),
            'data': base64.b64encode(packed).decode('ascii')}


def render_corrections_module(serialized):
    payload = json.dumps(encode_citation_payload(serialized), separators=(',', ':'))
    return '''/**
 * Current-view citation repairs, derived only from exact v1.0.0 TeX.
 * Regenerate with scripts/generate-avb-source-corrections.py after restoring
 * the frozen pack. No frozen file, statement, proof, or status is rewritten.
 *
 * Call before navigation/layout projection. `sha256` must be the SHA-256
 * already verified for the raw HTML by the delivery reader/build pipeline.
 * Unknown identities and every fixed-edition request are returned unchanged.
 */
function freeze(value){
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  for(const child of Object.values(value))freeze(child);
  Object.freeze(value);
 }
 return value;
}
function expand(value){
 const prefix='/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-';
 for(const record of Object.values(value))for(const patch of record.patches){
  patch[1]=patch[1].replaceAll('@AVB-BIB@',prefix);
  patch[2]=patch[2].replaceAll('@AVB-BIB@',prefix);
 }
 return freeze(value);
}
// Only the original JSON data is compressed. Decode and verify it before
// parsing; browser and Node execute the same standard gzip/UTF-8 path.
const citationPayload=''' + payload + ''';
async function decodeCitationPayload(payload){
 const verify=async(bytes,length,checksum,label)=>{
  if(bytes.length!==length)throw Error('AVB citation payload '+label+' length differs.');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  if(digest!==checksum)throw Error('AVB citation payload '+label+' checksum differs.');
 };
 const compressed=Uint8Array.from(atob(payload.data),c=>c.charCodeAt(0));
 await verify(compressed,payload.gzipBytes,payload.gzipSHA256,'compressed');
 const raw=new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 await verify(raw,payload.rawBytes,payload.rawSHA256,'decoded');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
}
export const AVB_SOURCE_CORRECTIONS=expand(await decodeCitationPayload(citationPayload));

export function applyAvbSourceCorrections(rawHTML,{path,sha256,current=false}={}){
 if(!current)return rawHTML;
 const record=Object.hasOwn(AVB_SOURCE_CORRECTIONS,path)?AVB_SOURCE_CORRECTIONS[path]:null;
 if(!record||record.sha256!==sha256)return rawHTML;
 // Validate every exact old citation before performing any replacement.
 for(const [offset,before] of record.patches){
  if(rawHTML.slice(offset,offset+before.length)!==before){
   throw Error('The current-view citation correction does not match its verified source.');
  }
 }
 let output=rawHTML;
 for(const [offset,before,after] of [...record.patches].reverse()){
  output=output.slice(0,offset)+after+output.slice(offset+before.length);
 }
 return output;
}
'''


def plain(value, include_code=False):
    if isinstance(value, list):
        return ''.join(plain(x, include_code) for x in value)
    if isinstance(value, dict):
        kind, content = value.get('t'), value.get('c', [])
        if kind == 'Str':
            return content
        if kind in ('Space', 'SoftBreak', 'LineBreak'):
            return ' '
        if kind == 'Math' or (include_code and kind == 'Code'):
            return content[1]
        return plain(content, include_code)
    return ''


def suffix_html(value, key):
    if isinstance(value, list):
        return ''.join(suffix_html(x, key) for x in value)
    if not isinstance(value, dict):
        return ''
    kind, content = value.get('t'), value.get('c', [])
    if kind == 'Str':
        return html.escape(content)
    if kind in ('Space', 'SoftBreak', 'LineBreak'):
        return ' '
    if kind == 'Math':
        return html.escape(content[1])
    if kind == 'Code':
        code = content[1]
        rendered = '<code>' + html.escape(code) + '</code>'
        if key.startswith('Stacks') and re.fullmatch(r'[0-9A-Z]{4}', code):
            return '<a href="https://stacks.math.columbia.edu/tag/' + code + '">' + rendered + '</a>'
        return rendered
    return suffix_html(content, key)


def citations(value):
    if isinstance(value, dict):
        if value.get('t') == 'Cite':
            yield value['c'][0]
            return
        for child in value.values():
            yield from citations(child)
    elif isinstance(value, list):
        for child in value:
            yield from citations(child)


def citation_html(entries, corrected=False):
    rows = []
    for item in entries:
        key = item['citationId']
        anchor = '<a href="' + FIXED + '/sources/references/#bib-' + html.escape(key) + '">' + html.escape(key) + '</a>'
        suffix = item.get('citationSuffix', [])
        rendered = suffix_html(suffix, key) if corrected else html.escape(plain(suffix))
        rows.append(anchor + ((' ' if corrected else '') + rendered if rendered else ''))
    return '[' + '; '.join(rows) + ']'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--edition-root', type=Path, default=ROOT / PUBLIC_PREFIX)
    parser.add_argument('--output', type=Path, default=ROOT / 'assets/avb-source-corrections.mjs')
    parser.add_argument('--report', type=Path)
    args = parser.parse_args()
    protected_roots = (args.edition_root.resolve(),
                       (ROOT / 'content/adelic-riemann-roch/releases').resolve())
    for destination in (args.output, args.report):
        if destination and any(destination.resolve().is_relative_to(protected) for protected in protected_roots):
            raise ValueError('A citation correction output cannot overwrite a frozen edition.')
    index = json.loads((ROOT / 'content/adelic-riemann-roch/releases' / EDITION / 'pack-index.json').read_text())
    entries = {row['path']: row for row in index['files']}

    def exact(relative):
        packed_path = PUBLIC_PREFIX + relative
        record = entries[packed_path]
        value = (args.edition_root / relative).read_bytes()
        if len(value) != record['bytes'] or sha(value) != record['sha256']:
            raise ValueError('Frozen input does not match publication pack: ' + relative)
        return value.decode('utf-8'), record['sha256']

    main_tex, _ = exact('sources/main.tex')
    preamble = main_tex.split('\\begin{document}')[0]
    preamble = re.sub(r'\\newaliascnt\{([^}]+)\}\{[^}]+\}', '', preamble)
    preamble = re.sub(r'\\aliascntresetthe\{[^}]+\}', '', preamble)
    preamble = re.sub(r'\\newtheorem\{([^}]+)\}\[\1\]', r'\\newtheorem{\1}[theorem]', preamble)
    source_paths = sorted(path[len(PUBLIC_PREFIX):] for path in entries
                          if path.startswith(PUBLIC_PREFIX + 'sources/') and path.endswith('.tex'))
    reader_paths = {path: path[:-4] + '/index.html' for path in source_paths}
    manuscript_path = 'content/adelic-riemann-roch/releases/' + EDITION + '/manuscripts.json'
    manuscript_bytes = (ROOT / manuscript_path).read_bytes()
    if sha(manuscript_bytes) != entries[manuscript_path]['sha256']:
        raise ValueError('Manuscript inventory differs from the frozen publication pack.')
    manuscripts = json.loads(manuscript_bytes)
    for row in manuscripts:
        reader_paths['manuscripts/' + row['source_file']] = 'manuscripts/' + row['slug'] + '/index.html'

    def read_page(source_path):
        source, source_sha = exact(source_path)
        if '\\texttt' not in source or not re.search(r'\\(?:cite|citep|citet)\b', source):
            return None
        reader_path = reader_paths[source_path]
        frozen, frozen_sha = exact(reader_path)
        working = re.sub(r'\\(?:input|include)\{([^}]+)\}', lambda m: '\\href{' + PROJECT + '/sources/' + Path(m[1]).stem + '/}{Source chapter}', source)
        if source_path == 'sources/main.tex':
            working = working.split('\\begin{document}', 1)[1].rsplit('\\end{document}', 1)[0]
        working = re.sub(r'\\begin\{thebibliography\}\{[^}]+\}', r'\\section*{References}', working)
        working = working.replace('\\end{thebibliography}', '')
        working = re.sub(r'\\bibitem(?:\[[^]]+\])?\{([^}]+)\}', lambda m: '\n\n\\hypertarget{bib-' + m[1] + '}{}\\textbf{' + m[1] + '} ', working)
        # Match the original importer's read-only parser repairs. Exact sources
        # remain untouched, and no mathematical HTML is regenerated here.
        working = working.replace('\\endinput', '').replace('\\newblock', ' ')
        working = re.sub(r'(\\tag\{MTC1\}(?:\\label\{cp11:line-twist-identities\})?)\s*\n(These assertions retain)', lambda m: m[1] + '\n\\]\n' + m[2], working)
        working = working.replace('\\end{split}\nThe theorem requires neither', '\\end{split}\n\\]\nThe theorem requires neither')
        working = working.replace('\\end{gathered}\nThese are the finite special', '\\end{gathered}\n\\]\nThese are the finite special')
        parsed = subprocess.run(['pandoc', '-f', 'latex+raw_tex', '-t', 'json', '--wrap=none'], input=preamble + '\n\\begin{document}\n' + working + '\n\\end{document}', text=True, capture_output=True)
        if parsed.returncode:
            return {'skip': source_path, 'reason': 'Pandoc could not read the source citation syntax.'}
        groups = list(citations(json.loads(parsed.stdout)))
        expected_anchors = sum(len(group) for group in groups)
        if frozen.count('href="' + FIXED + '/sources/references/#bib-') != expected_anchors:
            return {'skip': source_path, 'reason': 'Frozen bibliography-link count differs from parsed citation count.'}
        cursor, patches = 0, []
        for group in groups:
            original = citation_html(group)
            offset = frozen.find(original, cursor)
            if offset < 0:
                return {'skip': source_path, 'reason': 'Frozen citation sequence/text differs from parsed citation sequence.'}
            cursor = offset + len(original)
            affected = any(plain(item.get('citationSuffix', [])) != plain(item.get('citationSuffix', []), True) for item in group)
            if affected:
                # JavaScript string offsets count UTF-16 units, not Unicode scalars.
                js_offset = len(frozen[:offset].encode('utf-16-le')) // 2
                patches.append([js_offset, original, citation_html(group, corrected=True)])
        if not patches:
            return None
        return {'path': reader_path, 'sha256': frozen_sha, 'sourcePath': source_path, 'sourceSHA256': source_sha, 'patches': patches}

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        rows = list(pool.map(read_page, sorted(reader_paths)))
    corrections = {row['path']: {key: value for key, value in row.items() if key != 'path'} for row in rows if row and 'path' in row}
    skipped = [row for row in rows if row and 'skip' in row]
    total = sum(len(row['patches']) for row in corrections.values())
    # The site is close to its Pages size limit. Store the repeated public
    # bibliography prefix once, then expand it losslessly before validation.
    serialized = json.dumps(corrections, ensure_ascii=False, separators=(',', ':'))
    if '@AVB-BIB@' in serialized:
        raise ValueError('Citation data collides with the bibliography packing token')
    serialized = serialized.replace('/projects/adelic-riemann-roch/editions/v1.0.0/sources/references/#bib-', '@AVB-BIB@')
    module = render_corrections_module(serialized)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temporary_output = args.output.with_suffix(args.output.suffix + '.tmp')
    temporary_output.write_text(module)
    temporary_output.replace(args.output)
    report = {'edition': EDITION, 'sourcePagesChecked': len(source_paths), 'laterManuscriptsChecked': len(manuscripts), 'correctedPages': len(corrections), 'correctedCitations': total, 'moduleBytes': len(module.encode()), 'skipped': skipped}
    if args.report:
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(report, ensure_ascii=False))


if __name__ == '__main__':
    main()
