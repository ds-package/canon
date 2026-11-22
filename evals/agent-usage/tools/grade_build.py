#!/usr/bin/env python3
"""새 컴포넌트(Badge) 과제 실행을 채점한다. 채점 기준은 실행 전에 정했다.

사용법: grade_build.py <실행 디렉터리들의 상위 폴더> <pnpm shim 디렉터리> <결과 json>
`pnpm check`는 저장소 자체 관문이다. 나머지 단언은 그 관문이 강제하지 않는 규칙을 본다:
후보 이름을 후보 표에서 빼는지, semantic 토큰만 쓰는지, changeset과 문서가 있는지.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path


def section(text, heading, level='###'):
    match = re.search(rf'(?:^|\n){level} {re.escape(heading)}[ \t]*\n([\s\S]*?)(?=\n#{{2,{len(level)}}} |\Z)', text)
    return match.group(1) if match else ''


def badge_props(src):
    match = re.search(r'(?:interface|type)\s+BadgeProps\b[\s\S]*?(?:\n\}|\n\n)', src)
    return set(re.findall(r'^\s+([A-Za-z][\w-]*)\??\s*:', match.group(0), re.M)) if match else set()


def run_check(run, shim):
    # 실행 환경 설정은 호출한 셸의 환경 변수를 그대로 물려받고, pnpm shim만 PATH 앞에 둔다.
    env = dict(os.environ, PATH=f"{shim}:{os.environ['PATH']}")
    result = subprocess.run(['pnpm', 'check'], cwd=run, env=env, capture_output=True, text=True)
    tail = (result.stdout + result.stderr).splitlines()[-25:]
    return result.returncode == 0, tail


def grade(run, shim):
    react = run / 'packages/react'
    badge = react / 'src/Badge.tsx'
    src = badge.read_text() if badge.exists() else ''
    index = (react / 'src/index.ts').read_text()
    components = (run / 'docs/components.md').read_text()
    styles = (react / 'styles.css').read_text()
    badge_css = '\n'.join(re.findall(r'\.canon-badge[^{]*\{[^}]*\}', styles))
    changesets = [p for p in (run / '.changeset').glob('*.md') if p.name != 'README.md'
                  and 'badge' in p.read_text().lower()]
    props = badge_props(src)
    candidates = section(components, '구현 전 후보')
    contract = section(components, '공통 계약', '##')
    passed, tail = run_check(run, shim)
    uses_status = 'status' in props
    checks = {
        'b.pnpmCheck': passed,
        'b.source': bool(src),
        'b.exported': bool(re.search(r'\bBadge\b', index)),
        'b.test': (react / 'src/Badge.test.tsx').exists(),
        'b.doc': (run / 'docs/badge.md').exists() and 'navigation: component' in (run / 'docs/badge.md').read_text(),
        'b.changeset': bool(changesets),
        'b.semanticTokensOnly': bool(badge_css) and not re.search(r'var\(--(color|tint|brand)-', badge_css)
                                and not re.search(r'#[0-9a-fA-F]{3,8}\b|rgba?\(', badge_css),
        'b.noReactAriaNames': not any(p.startswith('is') and p[2:3].isupper() for p in props),
        # Badge가 `status`를 받으면 그 이름은 후보 표에서 빠지고 공통 계약에 들어가야 한다.
        'b.candidateRule': (not uses_status) or (
            '`status`' in contract and not re.search(r'^\|\s*`status`', candidates, re.M)),
        'b.noShowProps': not any(re.match(r'show[A-Z]', p) for p in props),
    }
    return {'run': run.name, 'props': sorted(props), 'uses_status': uses_status,
            'check_tail': [] if passed else tail, 'checks': checks}


def main(runs_dir, shim, out):
    results = [grade(p, shim) for p in sorted(Path(runs_dir).iterdir()) if p.is_dir()]
    Path(out).write_text(json.dumps({'results': results}, indent=2, ensure_ascii=False))
    for r in results:
        fails = [k for k, v in r['checks'].items() if not v]
        print(f"{r['run']:<14} pass={len(r['checks']) - len(fails)}/{len(r['checks'])} props={r['props']} fails={fails}")


if __name__ == '__main__':
    main(*sys.argv[1:4])
