"""Locate version 3 index passages in the printed book and replace their old page labels."""
from collections import defaultdict
from urllib.parse import unquote, urlsplit
import unicodedata

import pymupdf


def normalized(text):
    return ''.join(c for c in unicodedata.normalize('NFKD', text).casefold() if c.isalnum())


def locate_passages(nodes, sections, pages, pdf):
    """Use the numbered statement, heading or equation adjacent to the HTML label."""
    if not nodes:
        return {}
    headings = {fragment: page for _, fragment, _, page in sections}
    bold = defaultdict(set)
    for page, _ in pages:
        for block in pdf[page - 1].get_text('dict', flags=pymupdf.TEXTFLAGS_TEXT)['blocks']:
            for line in block.get('lines', []):
                for span in line['spans']:
                    if 'Bold' in span['font']:
                        bold[span['text'].strip()].add(page)
    # Empty or inline labels with no numbered statement. Each phrase is printed
    # at the indicated HTML anchor and must be unique within this unit.
    passages = {
        'fnd:germtheorem': 'Reduction of strict analytic germs NAG-000186',
        'eq:plucker': 'Its quadratic form is (7.4.1)',
        'rem:matrix-normalization': 'Remark 7.2.1 (Matrix normalization)',
        'audit:cross': '14.2.1 The equality one wants to descend',
        'new:mixed_dimension_not_nonpurity': 'Remark 21.12.4 Dimension of a measure component',
        'new:bogomolov_reduced': 'Conditional argument Theorem 21.15.1 requires tropical equidistribution',
        'new:softmax_boundary_warning': 'Remark 21.7.1 Real smoothness and the analytic toric boundary',
    }
    result = {}
    for anchor, node in nodes.items():
        previous = node.getprevious()
        if node.tag == 'div' and previous is not None and previous.tag in ('h3', 'h4', 'h5', 'h6'):
            result[anchor] = headings[previous.get('id').split('--', 1)[1]]
            continue
        label = bytes.fromhex(anchor.split('--label-', 1)[1]).decode()
        if label in passages:
            needle = normalized(passages[label])
            matches = {page for page, text in pages if needle in text}
        else:
            paragraph = next(node.iterancestors('p'))
            marker = paragraph.xpath('./strong')[0].text_content().strip()
            matches = bold[marker]
        if len(matches) != 1:
            raise ValueError(f'Ambiguous subject index locator {label}: {matches}')
        result[anchor] = next(iter(matches))
    return result


def printed_index(copy, start, stop, locators):
    """Replace only digit glyphs on printed index pages and link them inside the PDF."""
    # Work in edition order: the same original anchor may occur under two terms.
    cursor = 0
    changed = {}
    for offset in range(start - 1, stop - 1):
        page = copy[offset]
        annotations = page.get_links()
        replacements = []
        for block in page.get_text('dict', flags=pymupdf.TEXTFLAGS_TEXT)['blocks']:
            for line in block.get('lines', []):
                for span in line['spans']:
                    if not (span['text'].isdigit() and span['font'] == 'SegoeUI'):
                        continue
                    rect = pymupdf.Rect(span['bbox'])
                    center = (rect.tl + rect.br) / 2
                    links = [a for a in annotations if center in a['from']]
                    if len(links) != 1:
                        raise ValueError(f'Ambiguous link on printed index page {offset + 1}')
                    link = links[0]
                    if 'nameddest' in link:
                        anchor = link['nameddest']
                    else:
                        address = urlsplit(link['uri'])
                        slug = address.path.rstrip('/').split('/')[-1]
                        anchor = 'book-' + slug + '--' + unquote(address.fragment)
                    old, expected_anchor, destination = locators[cursor]
                    if (span['text'], anchor) != (old, expected_anchor):
                        raise ValueError(f'Index entry {cursor}: expected {(old, expected_anchor)}, got {(span["text"], anchor)}')
                    cursor += 1
                    replacements.append((span, rect, link, destination))
        for span, rect, link, destination in replacements:
            page.delete_link(link)
            # Redaction needs to intersect each digit, not the surrounding punctuation.
            stripe = pymupdf.Rect(rect.x0 + .6, (rect.y0 + rect.y1)/2, rect.x1 - .6, (rect.y0 + rect.y1)/2 + .3)
            page.add_redact_annot(stripe, fill=None, cross_out=False)
        page.apply_redactions(images=0, graphics=0)
        for span, rect, link, destination in replacements:
            text = str(destination)
            width = pymupdf.get_text_length(text, fontname='helv', fontsize=span['size'])
            origin = pymupdf.Point(span['origin'])
            # A single old digit occasionally becomes two. Shift following digits
            # as little as possible by fitting to its original clickable box.
            scale = min(1, rect.width / width)
            color = pymupdf.sRGB_to_pdf(span['color'])
            page.insert_text(origin, text, fontsize=span['size'], fontname='helv', color=color,
                             morph=(origin, pymupdf.Matrix(scale, 1)))
            page.insert_link({'kind':pymupdf.LINK_GOTO, 'from':link['from'], 'page':destination-1,
                              'to':pymupdf.Point(0,0), 'zoom':0})
        changed[offset] = len(replacements)
    if cursor != len(locators):
        raise ValueError(f'Only {cursor} of {len(locators)} printed index labels found')
    return changed
