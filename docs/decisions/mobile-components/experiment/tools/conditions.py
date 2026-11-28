#!/usr/bin/env python3
"""Build the three experimental conditions from one annotated Swift API file.

A  signatures only: every doc comment removed.
B  in-code docs: the annotated file unchanged.
C  separate guide: file from A plus a Markdown guide holding the same doc text, keyed by declaration.

Usage: conditions.py <annotated CanonUI.swift> <out dir>
"""
import re
import sys
from pathlib import Path

DOC_LINE = re.compile(r'^\s*///')
BLOCK_START = re.compile(r'^\s*/\*\*')


def split_docs(lines):
    """Yield (doc_lines, decl_line_or_None, code_line) and the stripped source."""
    stripped, entries, pending, in_block = [], [], [], False
    for line in lines:
        if in_block:
            pending.append(line.strip().lstrip('*').strip())
            if '*/' in line:
                in_block = False
                pending[-1] = pending[-1].replace('*/', '').strip()
            continue
        if BLOCK_START.match(line):
            body = line.split('/**', 1)[1]
            if '*/' in body:
                pending.append(body.replace('*/', '').strip())
            else:
                pending.append(body.strip())
                in_block = True
            continue
        if DOC_LINE.match(line):
            pending.append(line.strip()[3:].removeprefix(' '))
            continue
        if pending and line.strip() and not line.strip().startswith('@'):
            entries.append((pending, line.strip().rstrip('{').strip()))
            pending = []
        stripped.append(line)
    return stripped, entries


def collapse_blank_runs(lines):
    out = []
    for line in lines:
        if not line.strip() and out and not out[-1].strip():
            continue
        out.append(line)
    return out


def main(source, out_dir):
    lines = Path(source).read_text().splitlines()
    stripped, entries = split_docs(lines)
    out = Path(out_dir)
    for name in ('A', 'B', 'C'):
        (out / name).mkdir(parents=True, exist_ok=True)
    signatures = '\n'.join(collapse_blank_runs(stripped)) + '\n'
    (out / 'A' / 'CanonUI.swift').write_text(signatures)
    (out / 'B' / 'CanonUI.swift').write_text('\n'.join(lines) + '\n')
    (out / 'C' / 'CanonUI.swift').write_text(signatures)
    guide = ['# CanonUI guide', '', 'Usage guide for the declarations in `CanonUI.swift`.', '']
    for doc, decl in entries:
        guide += [f'## `{decl}`', '', *doc, '']
    (out / 'C' / 'CanonUI-Guide.md').write_text('\n'.join(guide))
    doc_lines = sum(len(d) for d, _ in entries)
    print(f'declarations documented: {len(entries)}, doc lines: {doc_lines}')
    print(f'A/C swift lines: {len(signatures.splitlines())}, B swift lines: {len(lines)}')


if __name__ == '__main__':
    main(*sys.argv[1:3])
