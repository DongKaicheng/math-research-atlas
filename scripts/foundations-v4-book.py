"""Expand the fixed English reading and extract each admitted chapter passage."""
import json
import re
import sys
import zipfile
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath


class Passages(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.offsets = [0]
        self.offsets.extend(match.end() for match in re.finditer("\n", source))
        self.fragments = {}
        self.ids = set()
        self.current = None
        self.depth = 0

    def position(self):
        line, column = self.getpos()
        return self.offsets[line - 1] + column

    def handle_starttag(self, name, attributes):
        attrs = dict(attributes)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if name != "section":
            return
        if self.current:
            self.depth += 1
        elif attrs.get("data-v4-tag"):
            tag = attrs["data-v4-tag"]
            if attrs.get("id") != "proof-" + tag or tag in self.fragments:
                raise ValueError("Invalid chapter proof anchor for " + tag)
            self.current = (tag, self.position())
            self.depth = 1

    def handle_endtag(self, name):
        if name == "section" and self.current:
            self.depth -= 1
            if not self.depth:
                tag, start = self.current
                self.fragments[tag] = self.source[start:self.source.index(">", self.position()) + 1]
                self.current = None


def main(archive, changes, output, fragments_path):
    entries = json.loads(changes.read_bytes())["entries"]
    all_fragments = {}
    with zipfile.ZipFile(archive) as book:
        for member in book.infolist():
            path = PurePosixPath(member.filename)
            if path.is_absolute() or ".." in path.parts or "\\" in member.filename:
                raise ValueError("Invalid book archive member")
            if member.is_dir():
                continue
            dest = output / path
            dest.parent.mkdir(parents=True, exist_ok=True)
            data = book.read(member)
            dest.write_bytes(data)
            if path.parent != PurePosixPath("chapters") or path.suffix != ".html":
                continue
            matching = {tag: row for tag, row in entries.items() if row["locator"].split("#")[0] == str(path)}
            if not matching:
                continue
            reader = Passages(data.decode())
            reader.feed(reader.source)
            if reader.current or reader.fragments.keys() != matching.keys():
                raise ValueError("Missing or extra accepted chapter proofs in " + str(path))
            for tag, row in matching.items():
                if row["locator"].split("#")[1] not in reader.ids:
                    raise ValueError("Missing original statement anchor " + tag)
            all_fragments.update(reader.fragments)
    if all_fragments.keys() != entries.keys():
        raise ValueError("Offline book and admitted changes differ")
    fragments_path.write_text(json.dumps(all_fragments, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main(*(Path(argument) for argument in sys.argv[1:]))
