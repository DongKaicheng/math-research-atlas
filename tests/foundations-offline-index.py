"""Check the companion alongside the immutable offline HTML edition."""
from functools import lru_cache
from html.parser import HTMLParser
from io import BytesIO
import re
import sys
from urllib.parse import urlsplit
from zipfile import ZipFile


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'a' and 'href' in attrs:
            self.hrefs.append(urlsplit(attrs['href']))
        if 'id' in attrs:
            self.ids.add(attrs['id'])


with ZipFile(BytesIO(sys.stdin.buffer.read())) as companion, ZipFile(sys.argv[1]) as book:
    assert companion.namelist() == ['Foundations-v3-reading-companion.html']
    text = companion.read(companion.namelist()[0]).decode()
    document = Links()
    document.feed(text)

    @lru_cache(maxsize=None)
    def chapter_ids(path):
        return set(re.findall(rb'\bid="([^"]+)"', book.read(path)))

    for url in document.hrefs:
        if not url.path:
            assert url.fragment in document.ids, url
        elif url.path == 'Foundations-v3-indexed.pdf':
            assert re.fullmatch(r'page=\d+', url.fragment) and 1 <= int(url.fragment[5:]) <= 1938
        else:
            assert url.path.startswith('chapters/') and url.path in book.namelist(), url
            assert not url.fragment or url.fragment.encode() in chapter_ids(url.path), url
    sys.stdout.write(text)
