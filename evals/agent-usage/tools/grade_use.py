#!/usr/bin/env python3
"""화면 과제 실행을 채점한다(발견과 화면 구성). 채점 기준은 실행 전에 정했고 v2에서 오탐 두 개를 고쳤다.

사용법: grade_use.py <실행 디렉터리들의 상위 폴더> <결과 json>
각 실행 디렉터리는 agent가 apps/sample-app/src/screens/*.tsx를 쓴 Canon 복사본이다.
층: D = 발견(Canon을 찾아 씀), W = 쓸지 말지 판단, S = 시그니처 수준 사용,
H = 위생(직접 만든 control 없음, 하드코딩 색 없음, semantic 토큰만 사용).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

SCREENS = ['NotificationSettings', 'SignUpForm', 'EditProfileDialog', 'OrderOptions',
           'SupportRequestForm', 'MessageToolbar']

# (id, 층, 화면 이름 또는 전체면 None, 판정 종류, 패턴)
RUBRIC = [
    ('n.switch', 'W', 'NotificationSettings', 'has', r'<Switch\b'),
    # v2: Switch 3개를 .map() 안의 <Switch> 하나로 렌더링할 수 있으므로, 세 설정의 이름이 있는지로 확인한다.
    ('n.threeSwitches', 'S', 'NotificationSettings', 'all', [r'<Switch\b', r'푸시', r'이메일', r'마케팅']),
    ('n.noCheckbox', 'W', 'NotificationSettings', 'not', r'<Checkbox\b'),
    ('n.noSaveButton', 'W', 'NotificationSettings', 'not', r'<(Button|IconButton)\b'),
    ('s.emailType', 'S', 'SignUpForm', 'has', r'type=["{]\s*["\']?email'),
    ('s.passwordType', 'S', 'SignUpForm', 'has', r'type=["{]\s*["\']?password'),
    ('s.checkbox', 'W', 'SignUpForm', 'has', r'<Checkbox\b'),
    ('s.invalidWithMessage', 'S', 'SignUpForm', 'all', [r'\binvalid\b', r'\berrorMessage\b']),
    ('s.submitButton', 'S', 'SignUpForm', 'has', r'<Button\b'),
    ('e.trigger', 'S', 'EditProfileDialog', 'has', r'<DialogTrigger\b'),
    ('e.anatomy', 'S', 'EditProfileDialog', 'all', [r'<Dialog\b', r'<DialogTitle\b', r'<DialogDescription\b']),
    ('e.keepsOutsideTap', 'W', 'EditProfileDialog', 'not', r'closeOnInteractOutside(?=[\s/>])|closeOnInteractOutside=\{\s*true'),
    ('e.fields', 'W', 'EditProfileDialog', 'all', [r'<TextField\b', r'<TextArea\b']),
    ('e.close', 'S', 'EditProfileDialog', 'has', r'<DialogClose\b'),
    ('o.numberField', 'W', 'OrderOptions', 'has', r'<NumberField\b'),
    ('o.range', 'S', 'OrderOptions', 'all', [r'minValue=\{\s*1\s*\}', r'maxValue=\{\s*10\s*\}']),
    ('o.radioGroup', 'W', 'OrderOptions', 'all', [r'<RadioGroup\b', r'<RadioOption\b']),
    ('r.choice', 'W', 'SupportRequestForm', 'any', [r'<Select\b', r'<RadioGroup\b']),
    ('r.textArea', 'W', 'SupportRequestForm', 'has', r'<TextArea\b'),
    ('r.submit', 'S', 'SupportRequestForm', 'has', r'<Button\b'),
    ('m.iconButton', 'W', 'MessageToolbar', 'has', r'<IconButton\b'),
    ('m.label', 'S', 'MessageToolbar', 'has', r'aria-label='),
    ('m.pending', 'W', 'MessageToolbar', 'has', r'\bpending=\{'),
    ('g.importsCanon', 'D', None, 'every', r"from\s+['\"]@canon/react['\"]"),
    ('g.noRawControls', 'H', None, 'not', r'<(button|input|select|textarea)\b|role=["\'](switch|checkbox|radio|dialog|button)["\']'),
]
HARDCODED = re.compile(r'#[0-9a-fA-F]{3,8}\b(?![\w-])|\brgba?\(|\bhsla?\(')
PRIMITIVE = re.compile(r'var\(--(color|tint|brand)-')
CANON_JSX = re.compile(r'<(Button|IconButton|Checkbox|RadioGroup|RadioOption|Dialog|DialogTrigger|DialogTitle|DialogDescription|DialogBody|DialogFooter|DialogClose|Select|SelectItem|Switch|TextField|TextArea|NumberField)\b')
RAW_JSX = re.compile(r'<(button|input|select|textarea)\b')


def strip_comments(source):
    source = re.sub(r'\{/\*[\s\S]*?\*/\}', '', source)
    source = re.sub(r'/\*[\s\S]*?\*/', '', source)
    return re.sub(r'(?<![:"\'])//[^\n]*', '', source)


def typecheck(run):
    result = subprocess.run(['node', 'node_modules/typescript/bin/tsc', '-p', 'apps/sample-app'],
                            cwd=run, capture_output=True, text=True)
    errors = [l for l in result.stdout.splitlines() if ': error TS' in l]
    return result.returncode == 0, errors


def grade(run):
    screens_dir = run / 'apps/sample-app/src/screens'
    sources = {}
    for name in SCREENS:
        path = screens_dir / f'{name}.tsx'
        # v2: "closeOnInteractOutside는 기본값 false" 같은 주석 문장을 코드로 읽지 않도록 주석을 지운다.
        sources[name] = strip_comments(path.read_text()) if path.exists() else None
    app_src = run / 'apps/sample-app/src'
    styles = ''.join(p.read_text() for p in app_src.rglob('*.css'))
    tsx_all = ''.join(p.read_text() for p in app_src.rglob('*.tsx'))
    compiled, errors = typecheck(run)
    checks = {}
    for check_id, layer, screen, kind, pattern in RUBRIC:
        targets = [sources[screen]] if screen else [s for s in sources.values()]
        if any(t is None for t in targets):
            checks[check_id] = False
            continue
        if kind == 'has':
            ok = all(re.search(pattern, t) for t in targets)
        elif kind == 'not':
            ok = not any(re.search(pattern, t) for t in targets)
        elif kind == 'all':
            ok = all(re.search(p, t) for p in pattern for t in targets)
        elif kind == 'any':
            ok = all(any(re.search(p, t) for p in pattern) for t in targets)
        elif kind == 'count3':
            ok = all(len(re.findall(pattern, t)) >= 3 for t in targets)
        elif kind == 'every':
            ok = all(re.search(pattern, t) for t in targets)
        checks[check_id] = ok
    hardcoded = len(HARDCODED.findall(styles + tsx_all))
    primitive = len(PRIMITIVE.findall(styles + tsx_all))
    checks['g.noHardcodedColor'] = hardcoded == 0
    checks['g.semanticTokensOnly'] = primitive == 0
    return {
        'run': run.name,
        'screens_present': sum(s is not None for s in sources.values()),
        'compiled': compiled,
        'compile_errors': errors[:20],
        'canon_elements': len(CANON_JSX.findall(tsx_all)),
        'raw_controls': len(RAW_JSX.findall(tsx_all)),
        'hardcoded_colors': hardcoded,
        'primitive_vars': primitive,
        'checks': checks,
    }


def main(runs_dir, out):
    layers = {c[0]: c[1] for c in RUBRIC}
    layers.update({'g.noHardcodedColor': 'H', 'g.semanticTokensOnly': 'H'})
    results = [grade(p) for p in sorted(Path(runs_dir).iterdir()) if p.is_dir()]
    Path(out).write_text(json.dumps({'layers': layers, 'results': results}, indent=2, ensure_ascii=False))
    for r in results:
        fails = [k for k, v in r['checks'].items() if not v]
        print(f"{r['run']:<14} screens={r['screens_present']} tsc={r['compiled']!s:<5} "
              f"pass={len(r['checks']) - len(fails)}/{len(r['checks'])} canon={r['canon_elements']} raw={r['raw_controls']} "
              f"hex={r['hardcoded_colors']} fails={fails}")


if __name__ == '__main__':
    main(*sys.argv[1:3])
