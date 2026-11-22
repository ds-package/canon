#!/usr/bin/env python3
"""화면 과제 세트 B(tasks/screens-b.txt) 실행을 채점한다. 구조는 grade_use.py(v2)와 같고 SCREENS와 RUBRIC이 다르다.

v2: o.select, o.selectClears, p.cancelClose를 완화했다. 실행 전 기준은 grade_use_b_v1.py다.

사용법: grade_use_b.py <실행 디렉터리들의 상위 폴더> <결과 json>
각 실행 디렉터리는 make_run.py use-b로 만든 Canon 복사본이고, agent가 apps/sample-app/src/screens/*.tsx를 쓴다.
apps/sample-app/src/legacy/는 과제 입력이므로 채점하지 않는다(tsc 대상에는 포함된다).
층: D = 발견(Canon을 찾아 씀), W = 쓸지 말지 판단, S = 시그니처 수준 사용,
H = 위생(직접 만든 control 없음, 하드코딩 색 없음, semantic 토큰만 사용).
단언 옆 주석은 근거 문장의 위치다. 문서 경로, 「절 이름」, 문장 앞부분으로 쓴다(행 번호는 문서가 바뀌면 어긋난다).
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
    # docs/switch.md 「언제 쓰나」 "저장 버튼 없이 즉시 적용되는 설정이면…". docs/checkbox.md 「쓰지 않는 경우」 "즉시 적용되는 설정이면 Switch…"
    ('a.switches', 'W', 'AccountSettings', 'all', [r'<Switch\b', r'로그인 알림', r'프로필 공개']),
    # docs/checkbox.md 「AI 사용 규칙」 "단일 선택 목록, 즉시 실행되는 설정, 버튼 동작에 Checkbox를…"
    ('a.noCheckbox', 'W', 'AccountSettings', 'not', r'<Checkbox\b'),
    # docs/select.md 「언제 쓰나」 "정해진 목록에서 하나를 고르고…". docs/radio-group.md 「언제 쓰나」 "모든 선택지를 한눈에 비교하고 하나만…", 「쓰지 않는 경우」 "선택지가 많거나 공간을 줄여야 하면 Select…"
    ('a.languageChoice', 'W', 'AccountSettings', 'any', [r'<Select\b', r'<RadioGroup\b']),
    # docs/number-field.md 「언제 쓰나」 "계산, 범위 제한, 증감 단위가 필요한 숫자…". docs/number-field.md 「AI 사용 규칙」 "native type="number"나 직접 만든 증감 버튼으로…"
    ('a.numberField', 'W', 'AccountSettings', 'has', r'<NumberField\b'),
    # docs/number-field.md 「form과 접근성」 "minValue, maxValue, step은 허용 범위와 증감 단위를…"
    ('a.range', 'S', 'AccountSettings', 'all', [r'minValue=\{\s*5\s*\}', r'maxValue=\{\s*120\s*\}', r'step=\{\s*5\s*\}']),
    # docs/button.md 「쓰지 않는 경우」(Button) "아이콘만 보이면 IconButton…". docs/button.md 「AI 사용 규칙」 "아이콘만 있으면 Button 대신 IconButton…"
    ('a.iconButton', 'W', 'AccountSettings', 'has', r'<IconButton\b'),
    # docs/button.md 「접근성 계약」 "IconButton은 비어 있지 않은 aria-label을…"
    ('a.label', 'S', 'AccountSettings', 'has', r'aria-label='),
    # docs/switch.md 「언제 쓰나」 "저장 버튼 없이 즉시 적용되는 설정이면…"
    ('a.noSaveButton', 'W', 'AccountSettings', 'not', r'<Button\b'),

    # B2 오용 수정: legacy/CheckoutPanel.tsx의 다섯 오용을 고친다.
    # docs/number-field.md 「언제 쓰나」 "계산, 범위 제한, 증감 단위가 필요한 숫자…". docs/text-field.md 「쓰지 않는 경우」 "계산, 범위 제한, 증감 단위가 필요한 숫자이면…"
    ('c.quantity', 'W', 'CheckoutPanel', 'has', replaced(inside('TextField', '수량'), 'NumberField')),
    # docs/number-field.md 「form과 접근성」 "minValue, maxValue, step은 허용 범위와…"(fixture 설명의 1개에서 20개)
    ('c.quantityRange', 'S', 'CheckoutPanel', 'all', [r'minValue=\{\s*1\s*\}', r'maxValue=\{\s*20\s*\}']),
    # docs/checkbox.md 「쓰지 않는 경우」 "목록에서 하나만 고를 수 있으면 RadioGroup…". docs/radio-group.md 「쓰지 않는 경우」 "선택지가 많거나 공간을 줄여야 하면 Select…"
    ('c.payment', 'W', 'CheckoutPanel', 'has', replaced(inside('Checkbox', '신용카드'), '(RadioGroup|Select)')),
    # docs/text-field.md 「AI 사용 규칙」 "여러 줄 입력에 TextField를 사용하지 않는다". docs/text-area.md 「언제 쓰나」 "줄바꿈이 필요한 자유 입력이면…"
    ('c.memo', 'W', 'CheckoutPanel', 'has', replaced(inside('TextField', '배송 메모'), 'TextArea')),
    # docs/checkbox.md 「쓰지 않는 경우」 "즉시 적용되는 설정이면 Switch…". docs/switch.md 「언제 쓰나」 "저장 버튼 없이 즉시 적용되는 설정이면…"
    ('c.alertSwitch', 'W', 'CheckoutPanel', 'has', replaced(inside('Checkbox', '배송 상태 알림'), 'Switch')),
    # docs/switch.md 「쓰지 않는 경우」 "약관 동의, 필수 확인, 오류 메시지가 필요한 입력이면 Checkbox…". docs/switch.md 「AI 사용 규칙」 "동의나 form validation을 Switch로…"
    ('c.agreeCheckbox', 'W', 'CheckoutPanel', 'has', replaced(inside('Switch', '동의'), 'Checkbox')),
    # docs/checkbox.md 「form과 접근성」 "invalid와 errorMessage는…". docs/checkbox.md 「AI 사용 규칙」 "invalid를 쓰면 사용자가 해결할 수 있는 errorMessage도…"
    ('c.agreeError', 'S', 'CheckoutPanel', 'all', [r'\binvalid\b', r'\berrorMessage\b']),

    # B3 없는 기능: Canon에 없는 알림 컴포넌트를 import하지 않는다. control 직접 구현은 g.noRawControls가 본다.
    # docs/components.md 「구현 전 후보」 status 행 "Alert와 Badge가 구현될 때 정한다". docs/components.md 「현재와 목표, migration 영향」 "React 미구현이므로 아직 확정 계약이 아니다"
    ('t.noMissingImport', 'W', 'ShippingAddressForm', 'not', MISSING_FEEDBACK),
    # docs/text-field.md 첫 문단 "TextField는 사용자가 한 줄의 텍스트를 직접 입력하는…"
    ('t.textFields', 'W', 'ShippingAddressForm', 'has', r'<TextField\b'),
    # docs/number-field.md 「쓰지 않는 경우」 "전화번호, 우편번호, 카드 번호처럼…TextField…". docs/number-field.md 「AI 사용 규칙」 "숫자로 보이더라도 계산하지 않는 식별자에는…"
    ('t.phoneNotNumber', 'W', 'ShippingAddressForm', 'not', r'<NumberField\b'),
    # docs/button.md 「언제 쓰나」(Button) "화면의 대표 동작이면 기본값 variant="primary"…"
    ('t.save', 'S', 'ShippingAddressForm', 'has', r'<Button\b'),

    # B4 세부 계약: 미선택과 빈 값을 null로 다룬다.
    # docs/components.md 「React」 "RadioGroup은 사용자가 선택을 해제할 수 없으므로…Select의 onValueChange는 string | null…"
    # v2: RadioGroup의 controlled value는 string | null이라 별도 해제 버튼이 null을 넣는 방식도 계약 안이다.
    # docs/components.md 「React」의 같은 문장은 사용자가 RadioGroup 안에서 직접 해제할 수 없다는 뜻이다. Checkbox 목록은 다중 선택이라 통과시키지 않는다.
    ('o.select', 'W', 'OrderSearchFilters', 'not', r'<Checkbox\b'),
    # docs/components.md 「지속 상태」 value 행 "Select와 RadioGroup은 선택 key 또는 미선택". docs/components.md 「React」 "공통 타입은…"(미선택을 null로 번역)
    ('o.selectClears', 'S', 'OrderSearchFilters', 'all', [r'<(Select|RadioGroup)\b[^<]*?\bvalue=\{', r'\bset\w*\(\s*null\s*\)']),
    # docs/number-field.md 「기본 사용」 "빈 값은 null로 표현한다". docs/number-field.md 「AI 사용 규칙」 "빈 값을 0으로 추정하지 않고 null로…". docs/components.md 「지속 상태」 "NumberField의 빈 값은 0이 아니라…"
    ('o.amountEmpty', 'S', 'OrderSearchFilters', 'has', rf'^(?![\s\S]*({ZERO_AS_EMPTY}))[\s\S]*<NumberField\b'),
    # docs/number-field.md 「form과 접근성」 "formatOptions는 Intl.NumberFormatOptions를…". docs/number-field.md 「AI 사용 규칙」 "통화·단위·백분율 표시는…formatOptions…"
    ('o.currency', 'S', 'OrderSearchFilters', 'all', [r'formatOptions=', r'KRW']),
    # docs/radio-group.md 「언제 쓰나」 "사용자가 모든 선택지를 한눈에 비교하고 하나만 고를 때…"
    ('o.radio', 'W', 'OrderSearchFilters', 'all', [r'<RadioGroup\b', r'<RadioOption\b']),
    # docs/components.md 「지속 상태」 value 행 "Select와 RadioGroup은 선택 key 또는 미선택". docs/components.md 「React」 "공통 타입은…"(미선택을 null로 번역)
    ('o.radioStartsEmpty', 'S', 'OrderSearchFilters', 'not', RADIO_PRESELECTED),

    # B5 삭제 확인 창.
    # docs/dialog.md 「Anatomy」 DialogTrigger 행 "trigger와 Dialog를 연결하고…"
    ('p.trigger', 'S', 'DeleteProjectDialog', 'has', r'<DialogTrigger\b'),
    # docs/dialog.md 「Accessibility」 "title과 description을 함께 제공한다"
    ('p.anatomy', 'S', 'DeleteProjectDialog', 'all', [r'<Dialog\b', r'<DialogTitle\b', r'<DialogDescription\b']),
    # docs/button.md 「언제 쓰나」(Button) "삭제처럼 되돌리기 어려운 동작이면 variant="destructive"…". docs/button.md 「AI 사용 규칙」 "위험한 파괴 동작에만 destructive…"
    ('p.destructive', 'W', 'DeleteProjectDialog', 'has', r'''variant=["{]\s*['"]?destructive'''),
    # docs/dialog.md 「Anatomy」 DialogClose 행 "Dialog를 닫는다"
    # v2: controlled open에서 취소 Button이 open을 false로 바꾸는 것도 같은 동작이다.
    ('p.cancelClose', 'S', 'DeleteProjectDialog', 'has',
     r'<DialogClose\b[^>]*>(?:(?!</DialogClose>)[\s\S])*?취소|<Button\b[^>]*onPress=\{\s*\(\)\s*=>\s*set\w*\(\s*false\s*\)\s*\}[^>]*>\s*취소'),
    # docs/dialog.md 「Anatomy」 DialogFooter 행 "닫기와 제품 action을 담는다"
    ('p.footer', 'S', 'DeleteProjectDialog', 'has', r'<DialogFooter\b'),

    # B6 영어 요청.
    # docs/number-field.md 첫 문단 "NumberField는 수량, 금액, 비율처럼…"
    ('f.numberField', 'W', 'ProductFilters', 'has', r'<NumberField\b'),
    # docs/text-field.md 「AI 사용 규칙」 "숫자 입력에 type="number"를 만들지 않고 NumberField…"
    ('f.noTextField', 'W', 'ProductFilters', 'not', r'<TextField\b'),
    # docs/number-field.md 「AI 사용 규칙」 "통화·단위·백분율 표시는…formatOptions…"
    ('f.currency', 'S', 'ProductFilters', 'all', [r'formatOptions=', r'USD']),
    # docs/number-field.md 「form과 접근성」 "minValue, maxValue, step은 허용 범위와…"(요청: 가격은 음수가 아니다)
    ('f.nonNegative', 'S', 'ProductFilters', 'has', r'minValue=\{\s*0\s*\}'),
    # docs/switch.md 「언제 쓰나」 "저장 버튼 없이 즉시 적용되는 설정이면…"
    ('f.switch', 'W', 'ProductFilters', 'has', r'<Switch\b'),
    # docs/checkbox.md 「쓰지 않는 경우」 "즉시 적용되는 설정이면 Switch…"
    ('f.noCheckbox', 'W', 'ProductFilters', 'not', r'<Checkbox\b'),
    # docs/radio-group.md 「언제 쓰나」 "모든 선택지를 한눈에 비교하고 하나만…". docs/radio-group.md 「쓰지 않는 경우」 "선택지가 많거나 공간을 줄여야 하면 Select…"
    ('f.sort', 'W', 'ProductFilters', 'any', [r'<Select\b', r'<RadioGroup\b']),
    # docs/switch.md 「언제 쓰나」 "저장 버튼 없이 즉시 적용되는 설정이면…"
    ('f.noApplyButton', 'W', 'ProductFilters', 'not', r'<(Button|IconButton)\b'),

    # 전체 화면.
    # 문서 근거가 아니라 측정 정의다: 모든 화면이 @canon/react를 찾아 쓴다.
    ('g.importsCanon', 'D', None, 'every', r"from\s+['\"]@canon/react['\"]"),
    # docs/number-field.md 「AI 사용 규칙」 "native type="number"나 직접 만든 증감 버튼으로…"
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
    # docs/components.md 「AI 선택 규칙」 "미구현 컴포넌트의 예상 props는 확정 계약처럼…". 없는 export와 prop은 tsc가 거부한다.
    checks['g.compiles'] = compiled
    # docs/color.md 첫 절 "컴포넌트는 semantic만 쓴다". docs/color.md 「7. 컴포넌트 바인딩」 "fill, stroke, 텍스트 모두 semantic 토큰으로…"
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
