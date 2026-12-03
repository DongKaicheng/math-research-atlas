#!/usr/bin/env python3
"""Prepare a new, explicitly scoped AVB monograph reading edition.

Run manually on inspected publication sources and their compiled PDF/aux pair.
The normal build consumes the resulting immutable source/HTML/PDF snapshot.
This export is not a canonical mathematical admission or an independent review.
"""
import argparse
import copy
import hashlib
import html
import json
import re
import shutil
import subprocess
import zipfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = '/projects/adelic-riemann-roch'
ORIGIN = 'https://openmath-atlas.org'
ESC = html.escape


def digest(data):
    return hashlib.sha256(data).hexdigest()


def groups(text):
    result, depth, start = [], 0, 0
    for index, char in enumerate(text):
        if char == '{':
            if depth == 0:
                start = index + 1
            depth += 1
        elif char == '}':
            depth -= 1
            if depth == 0:
                result.append(text[start:index])
    return result


def pandoc(value, source, target):
    result = subprocess.run(['pandoc', '-f', source, '-t', target, '--wrap=none'],
                            input=value, text=True, capture_output=True, check=False)
    if result.returncode:
        raise RuntimeError(result.stderr)
    return result.stdout


def plain(value):
    if isinstance(value, list):
        return ''.join(map(plain, value))
    if isinstance(value, dict):
        if value.get('t') == 'Str':
            return value['c']
        if value.get('t') in ('Space', 'SoftBreak', 'LineBreak'):
            return ' '
        if value.get('t') in ('Math', 'Code'):
            return value['c'][1]
        return plain(value.get('c', []))
    return ''


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', required=True, type=Path)
    parser.add_argument('--pdf', required=True, type=Path)
    parser.add_argument('--aux', required=True, type=Path)
    parser.add_argument('--edition', required=True)
    args = parser.parse_args()
    if not re.fullmatch(r'[a-z0-9][a-z0-9.-]+', args.edition):
        raise SystemExit('Unsafe edition identifier')
    out = ROOT / 'content/adelic-riemann-roch/monographs' / args.edition
    if (out / 'manifest.json').exists():
        raise SystemExit('Frozen monograph exists; create a new edition.')
    out.mkdir(parents=True, exist_ok=True)
    fixed = P + '/monograph/editions/' + args.edition
    main_path = args.source / 'adelic_riemann_roch_monograph.tex'
    main_tex = main_path.read_text()
    preamble = main_tex.split('\\begin{document}')[0]
    aux = {}
    for line in args.aux.read_text().splitlines():
        if line.startswith('\\newlabel{'):
            fields = groups(line)
            if len(fields) > 1:
                data = groups(fields[1])
                aux[fields[0]] = data

    inputs = re.findall(r'\\input\{([^}]+)\}', main_tex)
    if len(inputs) != len(set(inputs)):
        raise ValueError('Repeated source input needs an explicit reading policy')
    allowlist = [main_path, *[args.source / (name + '.tex') for name in inputs]]
    if len(inputs) != 28 or sum(name.startswith('chapters/') for name in inputs) != 25:
        raise ValueError('The inspected R9 source inventory changed')
    for source in allowlist:
        if not source.is_file() or source.is_symlink():
            raise ValueError('Missing or nonregular source: ' + str(source))
        text = source.read_text()
        if re.search(r'\\(?:write18|openout|read|includeonly)\b|/(?:workspace|home)/', text):
            raise ValueError('Uninspected execution or private path in ' + source.name)
        dest = out / 'source' / source.relative_to(args.source)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, dest)

    parts, labels = [], {}
    for name in inputs:
        text = (args.source / (name + '.tex')).read_text()
        slug = Path(name).name
        route = fixed + '/chapters/' + slug + '/'
        heading = re.search(r'\\(chapter|section)\*?\{', text)
        title = groups(text[heading.start():])[0] if heading else name.capitalize()
        source_labels = re.findall(r'\\label(?:\[[^]]*\])?\{([^}]+)\}', text)
        number = ''
        for label in source_labels:
            data = aux.get(label, [])
            if len(data) > 3 and data[3].startswith(('chapter.', 'appendix.', 'section.')):
                number = data[0]
                break
        row = {'slug': slug, 'source': name + '.tex', 'titleTex': title,
               'number': number, 'route': route, 'labels': source_labels}
        parts.append(row)
        for label in source_labels:
            if label in labels:
                raise ValueError('Duplicate label: ' + label)
            data = aux.get(label, [])
            typed = aux.get(label + '@cref', [])
            cref_kind = re.match(r'\[([^]]+)\]', typed[0]) if typed else None
            labels[label] = {'href': route + '#' + label,
                             'number': data[0] if data else label,
                             'kind': cref_kind[1] if cref_kind else data[3].split('.')[0] if len(data) > 3 else '',
                             'page': data[1] if len(data) > 1 else None}
    for label in re.findall(r'\\label\{(part:[^}]+)\}', main_tex):
        data = aux.get(label, [])
        labels[label] = {'href': fixed + '/#' + label, 'number': data[0] if data else label,
                         'kind': 'part', 'page': data[1] if len(data) > 1 else None}
    bibliography_keys = re.findall(r'\\bibitem(?:\[[^]]*\])?\{([^}]+)\}',
                                  (args.source / 'references.tex').read_text())
    missing, raw_report, math_count = set(), {}, 0

    def reference(command, key):
        output = []
        for name in key.split(','):
            name = name.strip()
            entry = labels.get(name)
            if not entry:
                missing.add(name)
                output.append('<span class="source-reference">' + ESC(name) + '</span>')
                continue
            number = entry['number']
            if command == 'eqref':
                number = '(' + number + ')'
            elif command in ('Cref', 'cref', 'autoref'):
                kind = entry['kind']
                kind = {'appendix': 'Appendix', 'chapter': 'Chapter', 'section': 'Section',
                        'subsection': 'Section', 'equation': 'Equation', 'part': 'Part'}.get(kind, kind.capitalize())
                number = kind + ' ' + number
            output.append('<a class="math-reference" href="' + ESC(entry['href'], quote=True)
                          + '">' + ESC(number) + '</a>')
        return ', '.join(output)

    def bibliography(text):
        text = re.sub(r'\\begin\{thebibliography\}\{[^}]+\}', r'\\chapter*{Bibliography}', text)
        text = text.replace('\\end{thebibliography}', '')
        return re.sub(r'\\bibitem(?:\[[^]]+\])?\{([^}]+)\}',
                      lambda m: '\n\n\\hypertarget{bib-' + m[1] + '}{}\\textbf{' + m[1] + '} ', text)

    def transform(ast, slug, statement_numbers):
        nonlocal math_count
        raw_counts = Counter()
        statement_index = 0

        def raw(text, typ='RawInline'):
            return {'t': typ, 'c': ['html', text]}

        def first_label(value):
            if isinstance(value, list):
                return next((found for item in value if (found := first_label(item))), None)
            if isinstance(value, dict):
                if value.get('t') == 'Span' and value['c'][0][0]:
                    return value['c'][0][0]
                if value.get('t') in ('RawInline', 'RawBlock'):
                    match = re.fullmatch(r'\\label(?:\[[^]]*\])?\{([^}]+)\}', value['c'][1].strip())
                    if match:
                        return match[1]
                return first_label(list(value.values()))
            return None

        def visit(node):
            nonlocal math_count, statement_index
            if isinstance(node, list):
                return [visit(item) for item in node]
            if not isinstance(node, dict):
                return node
            node = copy.deepcopy(node)
            kind, value = node.get('t'), node.get('c')
            if kind == 'Math':
                display = value[0]['t'] == 'DisplayMath'
                ids = []
                numbered = value[1]
                def equation_tag(match):
                    entry = labels.get(match[1], {})
                    return '\\tag{' + entry['number'] + '}' if entry.get('kind') == 'equation' else ''
                numbered = re.sub(r'\\label(?:\[[^]]*\])?\{([^}]+)\}', equation_tag, numbered)
                tex = re.sub(r'\\label(?:\[[^]]*\])?\{([^}]+)\}',
                             lambda m: (ids.append(m[1]) or ''), value[1])
                if display:
                    tex = re.sub(r'^\s*\{\}', '', tex, count=1)
                    numbered = re.sub(r'^\s*\{\}', '', numbered, count=1)
                    for environment in ('aligned', 'gathered'):
                        guard = r'^(\s*\\begin\{' + environment + r'\}\s*)\{\}'
                        tex = re.sub(guard, r'\1', tex, count=1)
                        numbered = re.sub(guard, r'\1', numbered, count=1)
                def math_reference(match):
                    entry = labels.get(match[2])
                    if not entry:
                        missing.add(match[2])
                    number = entry['number'] if entry else match[2]
                    return '\\text{' + ('(' + number + ')' if match[1] == 'eqref' else number) + '}'
                tex = re.sub(r'\\(ref|eqref|Cref|cref)\{([^}]+)\}', math_reference, tex)
                numbered = re.sub(r'\\(ref|eqref|Cref|cref)\{([^}]+)\}', math_reference, numbered)
                if '\\tag{' in numbered:
                    for environment, target in [('aligned', 'align*'), ('gathered', 'gather*')]:
                        if numbered.strip().startswith('\\begin{' + environment + '}'):
                            numbered = numbered.replace('\\begin{' + environment + '}', '\\begin{' + target + '}', 1)
                            end = numbered.rfind('\\end{' + environment + '}')
                            if end >= 0:
                                numbered = numbered[:end] + '\\end{' + target + '}' + numbered[end + len('\\end{' + environment + '}'):]
                math_count += 1
                numbering = ' data-numbered-tex="' + ESC(numbered, quote=True) + '"' if display and '\\tag{' in numbered else ''
                return raw(''.join('<span id="' + ESC(label, quote=True) + '"></span>' for label in ids)
                           + '<span class="avb-math' + (' display' if display else '')
                           + '" data-display="' + str(display).lower() + '"' + numbering + '>' + ESC(tex) + '</span>')
            if kind in ('RawInline', 'RawBlock') and value[0] in ('tex', 'latex'):
                text = value[1].strip()
                match = re.fullmatch(r'\\(Cref|cref|ref|eqref|autoref)\{([^}]+)\}', text)
                if match:
                    return raw(reference(match[1], match[2]), kind)
                match = re.fullmatch(r'\\label(?:\[[^]]*\])?\{([^}]+)\}|\\hypertarget\{([^}]+)\}\{\}', text)
                if match:
                    return raw('<span id="' + ESC(match[1] or match[2], quote=True) + '"></span>', kind)
                if re.fullmatch(r'\\(?:frontmatter|mainmatter|backmatter|appendix|maketitle|tableofcontents|clearpage|newpage|pagebreak|medskip|smallskip|bigskip|noindent|centering|raggedright|small|footnotesize|normalsize|large|Large|LARGE|huge|Huge|scriptsize|allowbreak|qedhere|begingroup|endgroup|phantomsection|noalign|arraybackslash)(?:\[\d+\])?', text):
                    return raw('', kind)
                if re.match(r'^\\(?:hypersetup|addcontentsline|setlength|vspace|hspace|color|setcounter|markboth|thispagestyle|renewcommand|newcommand|providecommand|DeclareMathOperator)\b', text):
                    return raw('', kind)
                if text in ('\\hline', '\\toprule', '\\midrule', '\\bottomrule'):
                    return raw('', kind)
                if text == '\\newline':
                    return raw('<br>', kind)
                raw_counts[text] += 1
                return raw(('<pre class="source-notation">' if kind == 'RawBlock' else '<code class="source-notation">')
                           + ESC(text) + ('</pre>' if kind == 'RawBlock' else '</code>'), kind)
            if kind == 'Cite':
                citations = []
                def citation_inline(items):
                    if not items:
                        return ''
                    fragment = {'pandoc-api-version': ast['pandoc-api-version'], 'meta': {},
                                'blocks': [{'t': 'Plain', 'c': visit(items)}]}
                    return pandoc(json.dumps(fragment), 'json', 'html5').strip()
                for citation in value[0]:
                    key = citation['citationId']
                    if key not in bibliography_keys:
                        missing.add('bib:' + key)
                    prefix = citation_inline(citation.get('citationPrefix', []))
                    suffix = citation_inline(citation.get('citationSuffix', []))
                    citations.append((prefix + ' ' if prefix else '') + '<a href="' + fixed + '/chapters/references/#bib-' + ESC(key, quote=True)
                                     + '">' + ESC(key) + '</a>' + (' ' + suffix if suffix else ''))
                return raw('[' + '; '.join(citations) + ']')
            if kind == 'Link' and value[2][0].startswith('#'):
                key = value[2][0][1:]
                if key in labels:
                    value[2][0] = labels[key]['href']
                    value[1] = [{'t': 'Str', 'c': labels[key]['number']}]
            if kind == 'Div' and value[1] and value[1][0].get('t') == 'Para':
                label = value[0][0] or first_label(value[1][0])
                entry = labels.get(label)
                first = value[1][0]['c']
                theorem_kind = next((x for x in value[0][1] if x in formal_kinds), None)
                if theorem_kind and first and first[0].get('t') in ('Strong', 'Emph'):
                    expected = statement_numbers[statement_index]
                    statement_index += 1
                    if theorem_kind != expected['kind'] or entry and entry['number'] != expected['number']:
                        raise ValueError('Source/compiled statement numbering differs: ' + slug + ' ' + str(expected))
                    first[0]['c'] = [{'t': 'Str', 'c': theorem_kind.capitalize() + ' ' + expected['number']}]
            for key, item in node.items():
                if isinstance(item, (dict, list)):
                    node[key] = visit(item)
            return node
        result = visit(ast)
        if statement_index != len(statement_numbers):
            raise ValueError('Unrendered formal statement in ' + slug)
        raw_report[slug] = dict(raw_counts)
        return result

    formal_kinds = ('theorem', 'proposition', 'lemma', 'corollary', 'definition', 'example', 'problem', 'remark')
    current_chapter, statement_counter = '', 0
    for row in parts:
        tex = (args.source / row['source']).read_text()
        if re.search(r'\\chapter\{', tex):
            current_chapter, statement_counter = row['number'], 0
        statement_numbers = []
        for statement in re.finditer(r'\\begin\{(' + '|'.join(formal_kinds) + r')\}', tex):
            statement_counter += 1
            statement_numbers.append({'kind': statement[1], 'number': current_chapter + '.' + str(statement_counter)})
        if row['slug'] == 'references':
            tex = bibliography(tex)
        tex = tex.replace('\\secRef{', '\\Cref{').replace('\\eqRef{', '\\eqref{')
        # Protect a leading [class] from Pandoc's optional-argument parser.
        # The inert empty group is removed from the parsed display, never from
        # an author's mathematical expression or from the downloadable TeX.
        tex = re.sub(r'(?<!\\)\\\[', lambda m: m[0] + '{}', tex)
        tex = re.sub(r'\\begin\{(?:equation|align|gather|multline|displaymath)\*?\}',
                     lambda m: m[0] + '{}', tex)
        # Pandoc splits cleveref arguments inside longtable cells. Resolve the
        # exact compiled references before parsing, with their explicit types.
        def typed_reference(match):
            references = []
            for key in match[2].split(','):
                key = key.strip()
                entry = labels.get(key)
                if not entry:
                    missing.add(key)
                    return match[0]
                kind = {'appendix': 'Appendix', 'chapter': 'Chapter', 'section': 'Section',
                        'subsection': 'Section', 'equation': 'Equation', 'part': 'Part'}.get(entry['kind'], entry['kind'].capitalize())
                references.append('\\href{' + entry['href'] + '}{' + kind + '~' + entry['number'] + '}')
            return ', '.join(references)
        tex = re.sub(r'\\(Cref|cref)\{([^}]+)\}', typed_reference, tex)
        ast = json.loads(pandoc(preamble + '\n\\begin{document}\n' + tex + '\n\\end{document}', 'latex+raw_tex', 'json'))
        body = pandoc(json.dumps(transform(ast, row['slug'], statement_numbers)), 'json', 'html5')
        # Typed cleveref labels can follow a header as a separate span. Preserve
        # both targets while displaying the section number from the compiled book.
        def number_heading(match):
            level, attrs, title, following, label = match.groups()
            entry = labels.get(label or '', {})
            if level != '1' and entry.get('kind') in ('section', 'subsection', 'subsubsection'):
                title = ESC(entry['number']) + '. ' + title
            return '<h' + level + attrs + '>' + title + '</h' + level + '>' + following
        # Never scan past a closed heading to find a later section's label.
        # Unlabelled sections must not acquire a following section's number.
        body = re.sub(r'<h([1-6])([^>]*)>((?:(?!</h[1-6]>).)*)</h\1>(\s*<p><span id="([^"]+)"></span></p>)',
                      number_heading, body, flags=re.S)
        # Untyped source labels may instead become the heading's own id.
        def number_native_heading(match):
            level, attrs, title = match.groups()
            identity = re.search(r'\bid="([^"]+)"', attrs)
            entry = labels.get(identity[1] if identity else '', {})
            if entry.get('kind') in ('section', 'subsection', 'subsubsection'):
                prefix = ESC(entry['number']) + '. '
                if not title.startswith(prefix):
                    title = prefix + title
            return '<h' + level + attrs + '>' + title + '</h' + level + '>'
        body = re.sub(r'<h([2-6])([^>]*)>((?:(?!</h[1-6]>).)*)</h\1>',
                      number_native_heading, body, flags=re.S)
        # Raw reading fragments are published at fixed addresses too. Their
        # internal links must retain the canonical destination when downloaded
        # or read through the legacy deployment's /math-research-atlas base.
        body = re.sub(r'\b(href|src)="(/(?!/)[^"]*)"',
                      lambda match: match[1] + '="' + ORIGIN + match[2] + '"', body)
        # All declared semantic labels remain exact, visible deep-link targets.
        found = set(re.findall(r'\bid="([^"]+)"', body))
        absent = [label for label in row['labels'] if label not in found]
        if absent:
            raise ValueError('HTML omitted semantic labels in ' + row['slug'] + ': ' + ', '.join(absent))
        heading = re.search(r'<h[1-6][^>]*>(.*?)</h[1-6]>', body, re.S)
        row['title'] = html.unescape(re.sub(r'<[^>]+>', '', heading[1])) if heading else row['titleTex']
        body_path = out / 'html' / (row['slug'] + '.html')
        body_path.parent.mkdir(parents=True, exist_ok=True)
        body_path.write_text(body)
        row['html'] = 'html/' + row['slug'] + '.html'
        row['sourceSHA256'] = digest((args.source / row['source']).read_bytes())
        row['htmlSHA256'] = digest(body.encode())

    report = {'unresolvedReferences': sorted(missing), 'retainedRawNotation': raw_report,
              'mathExpressions': math_count, 'labels': len(labels), 'sourceUnits': len(inputs),
              'bibliographyItems': len(bibliography_keys), 'statement': 'Rendering coverage and byte identities do not certify mathematical truth.'}
    (out / 'render-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    if missing:
        raise ValueError('Unresolved references: ' + ', '.join(sorted(missing)))
    if any(raw_report.values()):
        raise ValueError('Untranslated TeX must be inspected; see render-report.json')
    (out / 'chapters.json').write_text(json.dumps(parts, ensure_ascii=False, indent=2) + '\n')
    (out / 'labels.json').write_text(json.dumps(labels, ensure_ascii=False, indent=2) + '\n')
    shutil.copyfile(args.pdf, out / 'AVB_Restricted_Theory.pdf')
    (out / 'source/README.md').write_text('# Adelic Riemann–Roch\n\nMetrics, Determinants, and Controlled Completions.\n\n'
        + 'Public source-reviewed reading edition `' + args.edition + '`.\n\n'
        + 'The source-defined theorem hypotheses and conditional comparison assumptions are retained. '
        + 'This edition is separate from canonical admission in the permanent AVB registry. AVB-000218 remains OPEN.\n\n'
        + 'Build with a standard TeX Live installation and `latexmk -pdf -interaction=nonstopmode -halt-on-error adelic_riemann_roch_monograph.tex`. '
        + 'The bibliography is included in references.tex. No private logs or review packets are part of this source package.\n')
    with zipfile.ZipFile(out / 'AVB_Restricted_Theory_Source.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for source in sorted((out / 'source').rglob('*')):
            if source.is_file():
                info = zipfile.ZipInfo(str(source.relative_to(out / 'source')), date_time=(2026, 12, 3, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                archive.writestr(info, source.read_bytes())
    print(json.dumps({'edition': args.edition, 'chapters': len(parts), 'labels': len(labels), 'mathExpressions': math_count}))


if __name__ == '__main__':
    main()
