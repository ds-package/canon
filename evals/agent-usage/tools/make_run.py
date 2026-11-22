#!/usr/bin/env python3
"""eval 실행 하나에 쓸 독립된 Canon 저장소 복사본을 만든다.

사용법: make_run.py <설치된 저장소 복사본> <실행 디렉터리> <종류: use|use-b|build>

실행 디렉터리는 복사본 안이나 복사본을 담는 위치에 둘 수 없다. 이미 있으면 이 도구가 만든 표식(.eval-run)이 있을 때만 지운다.

파일은 복사하고(node_modules, .next, out, evals 제외) node_modules는 APFS clone으로 넣는다.
pnpm의 상대 링크가 그대로 남으므로 `@canon/*`는 실행 디렉터리 자신의 패키지를 가리킨다. 그래서
실행 안의 빌드와 테스트가 agent의 수정을 본다. use는 apps/sample-app fixture를 추가한다.
use-b는 use에 더해 세트 B의 legacy 화면(fixtures/legacy/*.tsx)을 apps/sample-app/src/legacy/에 복사한다.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

PACKAGE_DIRS = ['packages/react', 'packages/tokens', 'packages/cli', 'apps/docs']
FIXTURES = Path(__file__).resolve().parent.parent / 'fixtures'
KINDS = ('use', 'use-b', 'build')
# 이 도구가 만든 실행 디렉터리라는 표식이다. 표식이 없는 디렉터리는 지우지 않는다.
MARKER = '.eval-run'


def link(target, at):
    at.parent.mkdir(parents=True, exist_ok=True)
    os.symlink(os.path.relpath(target, at.parent), at)


def add_sample_app(run_root):
    app = run_root / 'apps/sample-app'
    (app / 'src').mkdir(parents=True)
    (app / 'package.json').write_text(json.dumps({
        'name': 'sample-app', 'private': True, 'type': 'module',
        'scripts': {'typecheck': 'tsc --noEmit -p .'},
        'dependencies': {'@canon/react': 'workspace:*', '@canon/tokens': 'workspace:*',
                         '@phosphor-icons/react': '2.1.10', 'react': '19.3.1', 'react-dom': '19.3.1'},
    }, indent=2) + '\n')
    (app / 'tsconfig.json').write_text(json.dumps({
        'compilerOptions': {'target': 'ES2022', 'module': 'ESNext', 'moduleResolution': 'Bundler',
                            'jsx': 'react-jsx', 'strict': True, 'noEmit': True, 'skipLibCheck': True,
                            'lib': ['DOM', 'DOM.Iterable', 'ES2022']},
        'include': ['src'],
    }, indent=2) + '\n')
    (app / 'src/global.d.ts').write_text("declare module '*.css'\n")
    (app / 'src/main.tsx').write_text(
        "import { createRoot } from 'react-dom/client'\n"
        "import '@canon/tokens/css'\n"
        "import '@canon/react/styles.css'\n"
        "import { App } from './App'\n\n"
        "createRoot(document.getElementById('root')!).render(<App />)\n")
    (app / 'src/App.tsx').write_text(
        "export function App() {\n"
        "  return <main><h1>Sample app</h1></main>\n"
        "}\n")
    # sample-app은 workspace 설치 없이 실행 디렉터리의 패키지와 공유 설치를 링크로 본다.
    react_nm = run_root / 'packages/react/node_modules'
    nm = app / 'node_modules'
    link(run_root / 'packages/react', nm / '@canon/react')
    link(run_root / 'packages/tokens', nm / '@canon/tokens')
    for name in ['react', 'react-dom', '@types/react', '@types/react-dom', '@phosphor-icons/react']:
        (nm / name).parent.mkdir(parents=True, exist_ok=True)
        link(Path(os.path.realpath(react_nm / name)), nm / name)


def main(shared, run, kind):
    if kind not in KINDS:
        sys.exit(f'kind must be one of {", ".join(KINDS)}: {kind}')
    shared, run = Path(shared).resolve(), Path(run).resolve()
    if not (shared / 'package.json').is_file():
        sys.exit(f'not a Canon checkout with package.json: {shared}')
    # 복사본 안에 실행 디렉터리를 두면 rsync가 자기 자신을 복사하고, 반대면 rmtree가 복사본을 지운다.
    if run == shared or shared in run.parents or run in shared.parents:
        sys.exit(f'run directory must be outside the shared checkout and must not contain it: {run}')
    if run.exists():
        if not (run / MARKER).is_file():
            sys.exit(f'refusing to delete {run}: it has no {MARKER} marker from make_run.py')
        shutil.rmtree(run)
    # evals/에는 참조 해답과 이전 실행 결과가 있으므로 측정 대상 agent가 보면 안 된다.
    subprocess.run(['rsync', '-a', '--exclude', 'node_modules', '--exclude', '.next', '--exclude', 'out',
                    '--exclude', '.omc', '--exclude', 'evals', f'{shared}/', f'{run}/'], check=True)
    (run / MARKER).write_text('make_run.py\n')
    # symlink가 아니라 clone을 쓰는 이유: Turbopack은 프로젝트 밖을 가리키는 symlink를 거부한다.
    for rel in ['.', *PACKAGE_DIRS]:
        subprocess.run(['cp', '-cR', str(shared / rel / 'node_modules'), str(run / rel / 'node_modules')], check=True)
    if kind in ('use', 'use-b'):
        add_sample_app(run)
    if kind == 'use-b':
        # 세트 B의 이전·오용 수정 과제가 읽을 legacy 화면이다. 참조 해답은 복사하지 않는다.
        legacy = run / 'apps/sample-app/src/legacy'
        legacy.mkdir()
        for path in sorted((FIXTURES / 'legacy').glob('*.tsx')):
            shutil.copy(path, legacy / path.name)
    print(run)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='eval 실행 하나에 쓸 Canon 저장소 복사본을 만든다.')
    parser.add_argument('shared', help='의존성이 설치된 저장소 복사본')
    parser.add_argument('run', help='만들 실행 디렉터리')
    parser.add_argument('kind', choices=KINDS, help='과제 종류')
    args = parser.parse_args()
    main(args.shared, args.run, args.kind)
