"""Rebuild the version 3 navigation supplement (PyMuPDF and lxml)."""
import base64
import hashlib
import json
from pathlib import Path
import shutil
import tempfile
import unicodedata
from urllib.parse import urlsplit
from zipfile import ZipFile
import zlib

from lxml import html
import pymupdf

from foundations_pdf_index import locate_passages, printed_index

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/foundations/releases/version-3'
PDF = SOURCE / 'Foundations-Active-English-Reader.pdf'
ZIP = SOURCE / 'Foundations-Active-English-Reader-HTML.zip'
OUT = ROOT / 'content/reading-companions'


def checksum(data):
    return hashlib.sha256(data).hexdigest()


def visible(node):
    # Ignore TeX annotations and the visual duplicate of the accessible MathML.
    text = node.xpath('.//text()[not(ancestor::annotation or ancestor::*[@class="katex-html"])]')
    return ' '.join(''.join(text).split())


def normalized(value):
    return ''.join(c for c in unicodedata.normalize('NFKD', value).casefold() if c.isalnum())


def heading_page(title, pages, pdf):
    needle = normalized(title)
    matches = [n for n, text in pages if needle and needle in text]
    if len(matches) > 1:
        # Short headings may also occur in prose. Require the whole bold span.
        def printed_heading(n):
            blocks = pdf[n - 1].get_text('dict', flags=pymupdf.TEXTFLAGS_TEXT)['blocks']
            return any(normalized(span['text']) == needle and 'Bold' in span['font']
                       for block in blocks for line in block.get('lines', []) for span in line['spans'])
        matches = [n for n in matches if printed_heading(n)]
    if len(matches) != 1:
        raise ValueError(f'Ambiguous heading {title!r}: {matches}')
    return matches[0]


def generate():
    pdf_bytes = PDF.read_bytes()
    manifest = json.loads((SOURCE / 'edition.json').read_text())
    pdf_hash, zip_hash = [d['sha256'] for d in manifest['downloads']]
    assert checksum(pdf_bytes) == pdf_hash and checksum(ZIP.read_bytes()) == zip_hash
    pdf = pymupdf.open(PDF)
    old_outline = pdf.get_toc()
    named = pdf.resolve_names()
    page_text = []
    for i, page in enumerate(pdf):
        page_text.append(normalized(page.get_text('text', flags=pymupdf.TEXTFLAGS_TEXT)))
        if i % 100 == 0:
            pymupdf.TOOLS.store_shrink(100)
    units, refs, terms, printed_labels = [], [], [], []
    passage_pages = {anchor: dest["page"] + 1 for anchor, dest in named.items()}
    outline = []
    with ZipFile(ZIP) as archive:
        chapters = json.loads(archive.read('source-receipt.json'))['chapters']
        appendix = html.fromstring(archive.read('chapters/appendix-a.html'))
        for entry in appendix.xpath('//*[@class="book-index"]/li'):
            targets = [urlsplit(a.get('href')).fragment for a in entry.xpath('.//a')]
            assert targets and all(targets)
            terms.append([entry.text.strip(), targets])
            printed_labels.extend(zip([a.text.strip() for a in entry.xpath('.//a')], targets))
        needed = {anchor for _, anchors in terms for anchor in anchors}
        assert len(old_outline) == len(chapters)
        for i, unit in enumerate(chapters):
            slug = unit['slug']
            chapter = html.fromstring(archive.read(f'chapters/{slug}.html'))
            start = old_outline[i][2]
            stop = old_outline[i + 1][2] if i + 1 < len(chapters) else len(pdf) + 1
            restrict = [(n, page_text[n - 1]) for n in range(start, stop)]
            sections = []
            missing = {}
            units.append(dict(slug=slug, title=unit['title'], route=unit['route'], page=start, sections=sections))
            outline.append([1, unit['title'], start])
            current_page, ancestors = start, [2]
            for node in chapter.iter():
                anchor = node.get('id')
                if not anchor:
                    continue
                if anchor in needed and anchor not in passage_pages:
                    missing[anchor] = node
                if node.tag not in ('h3', 'h4', 'h5', 'h6'):
                    continue
                title = visible(node)
                if title in ('*', 'Proof.'):
                    continue
                assert anchor.startswith(f'book-{slug}--')
                current_page = heading_page(title, restrict, pdf)
                if sections and current_page < sections[-1][3]:
                    raise ValueError(f'Out-of-order heading: {title}')
                level = int(node.tag[1])
                while ancestors[-1] >= level:
                    ancestors.pop()
                ancestors.append(level)
                sections.append([len(ancestors), anchor.split('--', 1)[1], title, current_page])
                outline.append([len(ancestors), title, current_page])
            passage_pages.update(locate_passages(missing, sections, restrict, pdf))
        appendix_sections = next(unit['sections'] for unit in units if unit['slug'] == 'appendix-a')
        landmarks = {fragment: page for _, fragment, _, page in appendix_sections}
        bib_pages = range(landmarks['bibliography'], landmarks['subject-index'] + 1)
        del chapter, node
        for item in appendix.xpath('//*[@class="book-bib-item"]'):
            anchor = item.get('id')
            label = visible(item.xpath('./span')[0])
            paragraph = item.xpath('./p')[0]
            # Each key links to the complete citation, including its external links.
            for link in paragraph.xpath('.//a[starts-with(text(),"http")]'):
                link.drop_tree()
            citation = visible(paragraph).rstrip(' .') + '.'
            if anchor in named:
                page = named[anchor]['page'] + 1
            else:
                found = [n for n in bib_pages if label in pdf[n - 1].get_text()]
                if len(found) != 1:
                    raise ValueError(f'Ambiguous bibliography locator {label}: {found}')
                page = found[0]
            refs.append([anchor.split('--', 1)[1], label, citation, page])
    subjects = []
    for term, anchors in terms:
        locations = []
        for anchor in anchors:
            assert anchor in passage_pages
            unit, fragment = anchor.removeprefix('book-').split('--', 1)
            locations.append([unit, fragment, passage_pages[anchor], True])
        subjects.append([term, locations])
    # Use an incremental update to retain every byte of the published source PDF.
    with tempfile.TemporaryDirectory() as temp:
        enhanced = Path(temp) / 'bookmarked.pdf'
        shutil.copyfile(PDF, enhanced)
        with pymupdf.open(enhanced) as copy:
            start = landmarks['subject-index']
            stop = next(unit['page'] for unit in units if unit['slug'] == 'appendix-b')
            index_pages = printed_index(copy, start, stop, [(old, anchor, passage_pages[anchor]) for old, anchor in printed_labels])
            copy.set_toc(outline, collapse=1)
            copy.save(enhanced, incremental=True, encryption=pymupdf.PDF_ENCRYPT_KEEP, no_new_id=True)
        enhanced_bytes = enhanced.read_bytes()
        assert enhanced_bytes.startswith(pdf_bytes)
        with pymupdf.open(enhanced) as checked:
            assert len(checked) == len(pdf) and checked.get_toc() == outline
            assert checked.resolve_names() == named
            for i in range(len(pdf)):
                if i not in index_pages:
                    assert checked[i].get_contents() == pdf[i].get_contents()
                    continue
                before, after = pdf[i], checked[i]
                assert len(before.get_links()) == len(after.get_links())
                internal = [a for a in after.get_links() if a['kind'] == pymupdf.LINK_GOTO]
                assert len(internal) >= index_pages[i]
                words = lambda p: [w[4] for w in p.get_text('words', sort=True)]
                # The textual index and bibliography must survive every redaction.
                letters = lambda p: ''.join(c for word in words(p) for c in word if c.isalpha())
                assert letters(before) == letters(after), i
    record = dict(edition='version-3', pdfSha256=pdf_hash, zipSha256=zip_hash, pages=len(pdf), units=units,
                  references=refs, subjects=subjects, bookmarks=len(outline), bookmarkedSha256=checksum(enhanced_bytes))
    OUT.mkdir(exist_ok=True)
    (OUT / 'foundations-v3.json').write_text(json.dumps(record, ensure_ascii=False, separators=(',', ':'))+'\n')
    update = enhanced_bytes[len(pdf_bytes):]
    (OUT / 'foundations-v3-outline.b64').write_text(base64.b64encode(zlib.compress(update, 9)).decode()+'\n')


if __name__ == '__main__':
    generate()
