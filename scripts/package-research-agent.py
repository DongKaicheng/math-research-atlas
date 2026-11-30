#!/usr/bin/env python3
"""Freeze or verify an immutable, source-complete research-runtime release."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'packages/research-agent'
def digest(data): return hashlib.sha256(data).hexdigest()
def files(directory):
    return {p.relative_to(directory).as_posix():p.read_bytes() for p in sorted(directory.rglob('*'))
            if p.is_file() and not any(part.startswith('.') or part in {'node_modules','__pycache__'} for part in p.relative_to(directory).parts)}

def verify(directory, source=None):
    manifest=json.loads((directory/'manifest.json').read_text())
    assert manifest['schema_version']=='openmath-research-agent-release/v1'
    package=(directory/manifest['archive']).read_bytes()
    assert digest(package)==manifest['archive_sha256'] and len(package)==manifest['archive_bytes']
    with zipfile.ZipFile(directory/manifest['archive']) as archive:
        members={n:archive.read(n) for n in archive.namelist() if not n.endswith('/')}
    expected={f'openmath-research-agent/{name}' for name in manifest['files']}
    assert set(members)==expected, 'Archive member mismatch'
    for name, record in manifest['files'].items():
        data=(directory/name).read_bytes()
        assert digest(data)==record['sha256'] and len(data)==record['bytes'], name
        assert members['openmath-research-agent/'+name]==data, name
        if source is not None: assert source.get(name)==data, 'Working source differs: '+name
    if source is not None: assert set(source)==set(manifest['files']), 'Source file inventory differs'
    print(f"Verified Research Agent {manifest['version']}: {len(manifest['files'])} files, {manifest['archive_bytes']} archive bytes")

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--verify',action='store_true');parser.add_argument('--version');args=parser.parse_args()
    package=json.loads((SOURCE/'package.json').read_text());version=args.version or package['version']
    if not all(c in '0123456789.' for c in version) or version.count('.')!=2: raise SystemExit('Expected a semver version')
    destination=ROOT/'public/agents/research-agent'/('v'+version)
    source=files(SOURCE)
    if args.verify: verify(destination,source if version==package['version'] else None);return
    if destination.exists(): raise SystemExit('Released directories are immutable; use a new version.')
    for required in ['cli.mjs','README.md','LICENSE','NOTICE','src/protocol.mjs','src/runtime.mjs','src/mcp.mjs','src/sync.mjs']:
        if required not in source: raise SystemExit('Missing release source: '+required)
    with tempfile.TemporaryDirectory(prefix='openmath-agent-release-') as temp:
        candidate=Path(temp)/('v'+version);candidate.mkdir()
        archive_name='openmath-research-agent.zip'
        with zipfile.ZipFile(candidate/archive_name,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
            for name,data in sorted(source.items()):
                target=candidate/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
                item=zipfile.ZipInfo('openmath-research-agent/'+name,date_time=(2026,11,30,0,0,0))
                item.compress_type=zipfile.ZIP_DEFLATED;item.external_attr=0o100644<<16
                archive.writestr(item,data)
        zipped=(candidate/archive_name).read_bytes()
        manifest={'schema_version':'openmath-research-agent-release/v1','version':version,'license':'MIT','license_scope':'New software only; mathematical sources and third-party material retain their own terms.','source':'https://github.com/DongKaicheng/math-research-atlas/tree/main/packages/research-agent','archive':archive_name,'archive_bytes':len(zipped),'archive_sha256':digest(zipped),'files':{name:{'sha256':digest(data),'bytes':len(data)} for name,data in sorted(source.items())}}
        (candidate/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
        verify(candidate,source);destination.parent.mkdir(parents=True,exist_ok=True);shutil.copytree(candidate,destination)

if __name__=='__main__': main()
