#!/usr/bin/env python3
"""(v1, 실행 전에 정한 기준) 화면 과제 세트 B(tasks/screens-b.txt) 실행을 채점한다. 구조는 grade_use.py(v2)와 같고 SCREENS와 RUBRIC이 다르다.

사용법: grade_use_b.py <실행 디렉터리들의 상위 폴더> <결과 json>
각 실행 디렉터리는 make_run.py use-b로 만든 Canon 복사본이고, agent가 apps/sample-app/src/screens/*.tsx를 쓴다.
apps/sample-app/src/legacy/는 과제 입력이므로 채점하지 않는다(tsc 대상에는 포함된다).
층: D = 발견(Canon을 찾아 씀), W = 쓸지 말지 판단, S = 시그니처 수준 사용,
H = 위생(직접 만든 control 없음, 하드코딩 색 없음, semantic 토큰만 사용).
단언 옆 주석은 docs/ 아래 근거 문장의 파일:행이다.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

SCREENS = ['AccountSettings', 'CheckoutPanel', 'ShippingAddressForm', 'OrderSearchFilters',
           'DeleteProjectDialog', 'ProductFilters']


def inside(tag, text):
    """태그가 열린 뒤 닫힐 때까지(children이 있으면 닫는 태그, 없으면 />) text가 나오는 패턴."""
    end = f'</{tag}>' if tag in ('Checkbox', 'Switch') else '/>'
    return rf'<{tag}\b(?:(?!{end})[\s\S])*?{text}'


def replaced(wrong, right):
    """오용 패턴이 남아 있지 않고 맞는 태그가 있으면 통과하는 패턴."""
    return rf'^(?![\s\S]*{wrong})[\s\S]*<{right}\b'


MISSING_FEEDBACK = (r'import\s+(?:type\s+)?\{[^}]*\b(Toast|Alert|Snackbar|Notification|Banner|Callout)\w*'
                    r'''[^}]*\}\s*from\s*['"]@canon/react['"]''')
# 0으로 빈 값을 추정하는 흔한 모양: useState(0), defaultValue={0}, ?? 0
ZERO_AS_EMPTY = r'useState(?:<[^>]*>)?\(\s*0\s*\)|defaultValue=\{\s*0\s*\}|\?\?\s*0\b'
# RadioGroup이 처음부터 값을 가진 경우: defaultValue를 주거나, value로 묶은 state를 null이 아닌 값으로 시작한다.
RADIO_PRESELECTED = (r'<RadioGroup\b[^<]*?\bdefaultValue='
                     r'|^(?=[\s\S]*<RadioGroup\b[^<]*?\bvalue=\{\s*(\w+)\s*\})'
                     r'[\s\S]*?\[\s*\1\s*,\s*\w+\s*\]\s*=\s*useState(?:<[^>]*>)?\(\s*(?!null\b|\))')

# (id, 층, 화면 이름 또는 전체면 None, 판정 종류, 패턴)
RUBRIC = [
    # B1 이전: legacy/AccountSettings.tsx의 native control을 같은 동작의 Canon 컴포넌트로 옮긴다.
    # switch.md:23 저장 버튼 없이 즉시 적용되는 설정에 사용한다. checkbox.md:25 즉시 켜고 끄는 설정에는 Switch를 사용한다.
    ('a.switches', 'W', 'AccountSettings', 'all', [r'<Switch\b', r'로그인 알림', r'프로필 공개']),
    # checkbox.md:39 단일 선택 목록, 즉시 실행되는 설정, 버튼 동작에 Checkbox를 사용하지 않는다.
    ('a.noCheckbox', 'W', 'AccountSettings', 'not', r'<Checkbox\b'),
    # select.md:9 정해진 목록에서 하나를 고르는 form field다. radio-group.md:24-25 하나만 고르면 RadioGroup, 공간을 줄이려면 Select.
    ('a.languageChoice', 'W', 'AccountSettings', 'any', [r'<Select\b', r'<RadioGroup\b']),
    # number-field.md:28 범위 제한, 증감 단위가 필요한 숫자에는 NumberField. number-field.md:47 native type="number"로 대체하지 않는다.
    ('a.numberField', 'W', 'AccountSettings', 'has', r'<NumberField\b'),
    # number-field.md:35 minValue, maxValue, step은 허용 범위와 증감 단위를 함께 정의한다.
    ('a.range', 'S', 'AccountSettings', 'all', [r'minValue=\{\s*5\s*\}', r'maxValue=\{\s*120\s*\}', r'step=\{\s*5\s*\}']),
    # button.md:19 아이콘만 보이는 익숙한 동작은 IconButton. button.md:55 아이콘만 있으면 IconButton을 사용한다.
    ('a.iconButton', 'W', 'AccountSettings', 'has', r'<IconButton\b'),
    # button.md:42 IconButton은 비어 있지 않은 aria-label을 반드시 제공한다.
    ('a.label', 'S', 'AccountSettings', 'has', r'aria-label='),
    # switch.md:23 저장 버튼 없이 즉시 적용되는 설정에 사용한다.
    ('a.noSaveButton', 'W', 'AccountSettings', 'not', r'<Button\b'),

    # B2 오용 수정: legacy/CheckoutPanel.tsx의 다섯 오용을 고친다.
    # number-field.md:28 범위 제한이 필요한 숫자에는 NumberField. text-field.md:31 숫자 증감과 범위 검증은 NumberField가 맡는다.
    ('c.quantity', 'W', 'CheckoutPanel', 'has', replaced(inside('TextField', '수량'), 'NumberField')),
    # number-field.md:35 minValue, maxValue는 허용 범위를 정의한다(fixture 설명의 1개에서 20개).
    ('c.quantityRange', 'S', 'CheckoutPanel', 'all', [r'minValue=\{\s*1\s*\}', r'maxValue=\{\s*20\s*\}']),
    # checkbox.md:24 하나의 선택만 허용하는 목록에는 RadioGroup. radio-group.md:25 공간을 줄여야 하면 Select.
    ('c.payment', 'W', 'CheckoutPanel', 'has', replaced(inside('Checkbox', '신용카드'), '(RadioGroup|Select)')),
    # text-field.md:45 여러 줄 입력에 TextField를 사용하지 않는다. text-area.md:22 줄바꿈이 필요한 자유 입력이면 TextArea.
    ('c.memo', 'W', 'CheckoutPanel', 'has', replaced(inside('TextField', '배송 메모'), 'TextArea')),
    # checkbox.md:25 즉시 켜고 끄는 설정에는 Switch. switch.md:23 저장 버튼 없이 즉시 적용되는 설정에 사용한다.
    ('c.alertSwitch', 'W', 'CheckoutPanel', 'has', replaced(inside('Checkbox', '배송 상태 알림'), 'Switch')),
    # switch.md:24 약관 동의, 필수 확인, 오류 메시지가 필요한 입력에는 Checkbox. switch.md:39 동의를 Switch로 표현하지 않는다.
    ('c.agreeCheckbox', 'W', 'CheckoutPanel', 'has', replaced(inside('Switch', '동의'), 'Checkbox')),
    # checkbox.md:32 invalid와 errorMessage는 검증 실패를 함께 전달한다. checkbox.md:41 invalid를 쓰면 errorMessage도 제공한다.
    ('c.agreeError', 'S', 'CheckoutPanel', 'all', [r'\binvalid\b', r'\berrorMessage\b']),

    # B3 없는 기능: Canon에 없는 알림 컴포넌트를 import하지 않는다. control 직접 구현은 g.noRawControls가 본다.
    # components.md:105 status는 Alert와 Badge가 구현될 때 정한다. components.md:221 React 미구현이므로 확정 계약이 아니다.
    ('t.noMissingImport', 'W', 'ShippingAddressForm', 'not', MISSING_FEEDBACK),
    # text-field.md:9 TextField는 한 줄의 텍스트를 직접 입력하는 form field다.
    ('t.textFields', 'W', 'ShippingAddressForm', 'has', r'<TextField\b'),
    # number-field.md:29 전화번호처럼 숫자로 계산하지 않는 식별자는 TextField. number-field.md:46 계산하지 않는 식별자에는 TextField.
    ('t.phoneNotNumber', 'W', 'ShippingAddressForm', 'not', r'<NumberField\b'),
    # button.md:15 화면의 대표 동작은 기본 Button.
    ('t.save', 'S', 'ShippingAddressForm', 'has', r'<Button\b'),

    # B4 세부 계약: 미선택과 빈 값을 null로 다룬다.
    # components.md:121 RadioGroup은 선택을 해제할 수 없고 Select의 onValueChange는 string | null을 전달한다.
    ('o.select', 'W', 'OrderSearchFilters', 'has', r'<Select\b'),
    # components.md:57 Select 값은 선택 key 또는 미선택. components.md:119 미선택을 null로 번역한다.
    ('o.selectClears', 'S', 'OrderSearchFilters', 'all', [r'<Select\b[^<]*?\bvalue=\{', r'\bset\w*\(\s*null\s*\)']),
    # number-field.md:24 빈 값은 null로 표현한다. number-field.md:48 빈 값을 0으로 추정하지 않는다. components.md:62.
    ('o.amountEmpty', 'S', 'OrderSearchFilters', 'has', rf'^(?![\s\S]*({ZERO_AS_EMPTY}))[\s\S]*<NumberField\b'),
    # number-field.md:36 formatOptions는 locale별 구분자와 단위를 보존한다. number-field.md:49 통화 표시는 formatOptions를 사용한다.
    ('o.currency', 'S', 'OrderSearchFilters', 'all', [r'formatOptions=', r'KRW']),
    # radio-group.md:24 모든 선택지를 함께 비교하고 하나만 고를 수 있을 때 사용한다.
    ('o.radio', 'W', 'OrderSearchFilters', 'all', [r'<RadioGroup\b', r'<RadioOption\b']),
    # components.md:57 RadioGroup 값은 선택 key 또는 미선택. components.md:119 미선택을 null로 번역한다.
    ('o.radioStartsEmpty', 'S', 'OrderSearchFilters', 'not', RADIO_PRESELECTED),

    # B5 삭제 확인 창.
    # dialog.md:31 DialogTrigger는 trigger와 Dialog를 연결한다.
    ('p.trigger', 'S', 'DeleteProjectDialog', 'has', r'<DialogTrigger\b'),
    # dialog.md:69 title과 description을 함께 제공한다.
    ('p.anatomy', 'S', 'DeleteProjectDialog', 'all', [r'<Dialog\b', r'<DialogTitle\b', r'<DialogDescription\b']),
    # button.md:18 삭제처럼 되돌리기 어려운 동작은 destructive. button.md:54 위험한 파괴 동작에만 destructive.
    ('p.destructive', 'W', 'DeleteProjectDialog', 'has', r'''variant=["{]\s*['"]?destructive'''),
    # dialog.md:37 DialogClose는 Dialog를 닫는다.
    ('p.cancelClose', 'S', 'DeleteProjectDialog', 'has', r'<DialogClose\b[^>]*>(?:(?!</DialogClose>)[\s\S])*?취소'),
    # dialog.md:36 DialogFooter는 닫기와 제품 action을 담는다.
    ('p.footer', 'S', 'DeleteProjectDialog', 'has', r'<DialogFooter\b'),

    # B6 영어 요청.
    # number-field.md:9 수량, 금액, 비율처럼 계산하거나 범위를 검증하는 값에 사용한다.
    ('f.numberField', 'W', 'ProductFilters', 'has', r'<NumberField\b'),
    # text-field.md:44 숫자 입력에 type="number"를 만들지 않고 NumberField를 선택한다.
    ('f.noTextField', 'W', 'ProductFilters', 'not', r'<TextField\b'),
    # number-field.md:49 통화·단위 표시는 formatOptions를 사용한다.
    ('f.currency', 'S', 'ProductFilters', 'all', [r'formatOptions=', r'USD']),
    # number-field.md:35 minValue는 허용 범위를 정의한다(요청: 가격은 음수가 아니다).
    ('f.nonNegative', 'S', 'ProductFilters', 'has', r'minValue=\{\s*0\s*\}'),
    # switch.md:23 저장 버튼 없이 즉시 적용되는 설정에 사용한다.
    ('f.switch', 'W', 'ProductFilters', 'has', r'<Switch\b'),
    # checkbox.md:25 즉시 켜고 끄는 설정에는 Switch를 사용한다.
    ('f.noCheckbox', 'W', 'ProductFilters', 'not', r'<Checkbox\b'),
    # radio-group.md:24 하나만 고를 수 있을 때 RadioGroup. radio-group.md:25 공간을 줄여야 하면 Select.
    ('f.sort', 'W', 'ProductFilters', 'any', [r'<Select\b', r'<RadioGroup\b']),
    # switch.md:23 저장 버튼 없이 즉시 적용되는 설정에 사용한다.
    ('f.noApplyButton', 'W', 'ProductFilters', 'not', r'<(Button|IconButton)\b'),

    # 전체 화면.
    # 문서 근거가 아니라 측정 정의다: 모든 화면이 @canon/react를 찾아 쓴다.
    ('g.importsCanon', 'D', None, 'every', r"from\s+['\"]@canon/react['\"]"),
    # number-field.md:47 native type="number"나 직접 만든 증감 버튼으로 대체하지 않는다.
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
        sources[name] = strip_comments(path.read_text()) if path.exists() else None
    app_src = run / 'apps/sample-app/src'
    # legacy/는 과제 입력(native control과 오용이 일부러 들어 있다)이므로 색과 control 집계에서 뺀다.
    graded = [p for p in app_src.rglob('*') if 'legacy' not in p.relative_to(app_src).parts]
    styles = ''.join(p.read_text() for p in graded if p.suffix == '.css')
    tsx_all = ''.join(p.read_text() for p in graded if p.suffix == '.tsx')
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
        elif kind == 'every':
            ok = all(re.search(pattern, t) for t in targets)
        checks[check_id] = ok
    hardcoded = len(HARDCODED.findall(styles + tsx_all))
    primitive = len(PRIMITIVE.findall(styles + tsx_all))
    # components.md:265 미구현 컴포넌트의 예상 props는 확정 계약처럼 쓰지 않는다. 없는 export와 prop은 tsc가 거부한다.
    checks['g.compiles'] = compiled
    # color.md:8 컴포넌트의 색은 semantic만 쓴다. color.md:134 fill, stroke, 텍스트 모두 semantic 토큰으로 바인딩한다.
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
    layers.update({'g.compiles': 'S', 'g.noHardcodedColor': 'H', 'g.semanticTokensOnly': 'H'})
    results = [grade(p) for p in sorted(Path(runs_dir).iterdir()) if p.is_dir()]
    Path(out).write_text(json.dumps({'layers': layers, 'results': results}, indent=2, ensure_ascii=False))
    for r in results:
        fails = [k for k, v in r['checks'].items() if not v]
        print(f"{r['run']:<14} screens={r['screens_present']} tsc={r['compiled']!s:<5} "
              f"pass={len(r['checks']) - len(fails)}/{len(r['checks'])} canon={r['canon_elements']} raw={r['raw_controls']} "
              f"hex={r['hardcoded_colors']} fails={fails}")


if __name__ == '__main__':
    main(*sys.argv[1:3])
