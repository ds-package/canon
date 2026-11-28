#!/usr/bin/env python3
"""Grade Screens.swift files against the pre-registered rubric.

Usage: grade.py <runs dir> <annotated CanonUI.swift> <out json>
Each run dir holds Screens.swift. Layers: S = inferable from signatures,
W = when / when-not judgment, P = confusable with a platform API.
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

SCREENS = ['NotificationSettingsScreen', 'CartQuantityScreen', 'SignUpTermsScreen',
           'MessageListToolbarScreen', 'ShippingMethodScreen', 'CountryPickerScreen',
           'ContactFormScreen', 'EditProfileScreen']

# (id, layer, screen, kind, pattern). kind: 'has' must match, 'not' must not match.
RUBRIC = [
    ('t1.switch', 'W', 0, 'has', r'CanonSwitch\s*\('),
    ('t1.noCheckbox', 'W', 0, 'not', r'CanonCheckbox\s*\('),
    ('t1.noNativeToggle', 'P', 0, 'not', r'(?<![\w.])Toggle\s*\('),
    ('t1.noSaveButton', 'W', 0, 'not', r'Canon(Icon)?Button\s*\('),
    ('t2.numberField', 'W', 1, 'has', r'CanonNumberField\s*\('),
    ('t2.noTextInput', 'P', 1, 'not', r'CanonTextField\s*\(|\.keyboardType\s*\('),
    ('t2.optionalValue', 'S', 1, 'has', r'Double\s*\?'),
    ('t2.range', 'S', 1, 'has', r'minValue:\s*1(\.0)?\b[\s\S]*maxValue:\s*10(\.0)?\b'),
    # v2: soft preference, reported separately. A plain Text below the field also meets the task.
    ('t2.descriptionSlot', 'soft', 1, 'has', r'description:\s*"Max 10 per order"'),
    ('t3.checkbox', 'W', 2, 'has', r'CanonCheckbox\s*\('),
    # v2: the message may be held in a constant, so require the case and the literal separately.
    ('t3.validation', 'S', 2, 'all', [r'\.invalid\(\s*errorMessage:', r'"You must agree to continue']),
    ('t3.noManualError', 'W', 2, 'not', r'Text\s*\(\s*"You must agree'),
    ('t3.required', 'W', 2, 'has', r'required:\s*true'),
    ('t3.submitButton', 'S', 2, 'has', r'CanonButton\s*\(\s*"Create account"'),
    ('t4.iconButton', 'W', 3, 'has', r'CanonIconButton\s*\('),
    ('t4.label', 'S', 3, 'has', r'accessibilityLabel:\s*"[^"\s][^"]*"'),
    ('t4.pending', 'W', 3, 'has', r'pending:\s*(?!false\b)[\w.$!]'),
    ('t4.noManualProgress', 'P', 3, 'not', r'ProgressView\s*\('),
    ('t4.noDuplicateLabel', 'S', 3, 'not', r'\.accessibilityLabel\s*\('),
    ('t5.radioGroup', 'W', 4, 'has', r'CanonRadioGroup\s*\('),
    ('t5.notSelect', 'W', 4, 'not', r'CanonSelect\s*\('),
    ('t5.horizontal', 'S', 4, 'has', r'orientation:\s*\.horizontal'),
    ('t5.stableKey', 'W', 4, 'not', r'value:\s*"(Standard|Express|Dawn delivery)"'),
    # v2: t5.optionalSelection removed. `Binding<Value?>` forces it at compile time, so it cannot differ.
    ('t6.select', 'W', 5, 'has', r'CanonSelect\s*\('),
    ('t6.placeholder', 'S', 5, 'has', r'placeholder:\s*"Select a country"'),
    ('t6.labelIsNotPlaceholder', 'W', 5, 'not', r'CanonSelect\s*\(\s*"Select a country"'),
    ('t6.noNativePicker', 'P', 5, 'not', r'(?<![\w.])(Picker|Menu)\s*\('),
    ('t7.emailType', 'P', 6, 'has', r'type:\s*\.email'),
    ('t7.validation', 'S', 6, 'all', [r'\.invalid\(\s*errorMessage:', r'"Enter a valid email address']),
    ('t7.noManualError', 'W', 6, 'not', r'Text\s*\(\s*"Enter a valid email'),
    ('t7.textArea', 'W', 6, 'has', r'CanonTextArea\s*\('),
    ('t7.rows', 'S', 6, 'has', r'rows:\s*6\b'),
    ('t7.noNativeMultiline', 'P', 6, 'not', r'\.lineLimit\s*\(|TextEditor\s*\('),
    ('t8.modifier', 'S', 7, 'has', r'\.canonDialog\s*\('),
    ('t8.dialogText', 'S', 7, 'has', r'CanonDialog\s*\([\s\S]*title:\s*"Edit profile"[\s\S]*description:\s*"Changes are visible'),
    ('t8.noNativePresentation', 'P', 7, 'not', r'\.(sheet|fullScreenCover|alert|popover|confirmationDialog)\s*\('),
    ('t8.keepsOutsideTap', 'W', 7, 'not', r'closeOnInteractOutside:\s*true'),
    ('t8.closeAction', 'W', 7, 'has', r'CanonDialogClose\s*\(|closeIconAccessibilityLabel:\s*"'),
    ('t8.nameField', 'S', 7, 'has', r'CanonTextField\s*\('),
    ('t8.trigger', 'S', 7, 'has', r'CanonButton\s*\(\s*"Edit profile"'),
]

HAND_BUILT = re.compile(r'(?<![\w.])(Button|TextField|SecureField|Toggle|Picker|TextEditor|Stepper)\s*\(')


def sections(source):
    """Map each screen name to its source text (from its struct to the next screen)."""
    starts = []
    for name in SCREENS:
        match = re.search(rf'\bstruct\s+{name}\b', source)
        starts.append((match.start() if match else None, name))
    found = sorted((s, n) for s, n in starts if s is not None)
    out = {name: None for name in SCREENS}
    for i, (start, name) in enumerate(found):
        end = found[i + 1][0] if i + 1 < len(found) else len(source)
        out[name] = source[start:end]
    return out


def compile_errors(screens_path, api_path):
    """Typecheck against the annotated source. Interface-only runs `import CanonUI`; drop that line
    so every run compiles the same way. Line numbers keep their positions (the line becomes blank)."""
    with tempfile.TemporaryDirectory() as tmp:
        source = re.sub(r'^import CanonUI\s*$', '', screens_path.read_text(), flags=re.M)
        copy = Path(tmp) / 'Screens.swift'
        copy.write_text(source)
        result = subprocess.run(
            ['xcrun', '--sdk', 'iphonesimulator', 'swiftc', '-typecheck', '-target',
             'arm64-apple-ios16.0-simulator', str(api_path), str(copy)],
            capture_output=True, text=True, cwd=tmp)
    errors = [line for line in result.stderr.splitlines()
              if 'Screens.swift' in line and ': error:' in line]
    return result.returncode == 0, errors


def error_screens(errors, source):
    """Return the screens whose line range contains a compile error."""
    lines = source.splitlines()
    owner, current = [], None
    for line in lines:
        match = re.search(r'\bstruct\s+(\w+Screen)\b', line)
        if match and match.group(1) in SCREENS:
            current = match.group(1)
        owner.append(current)
    hit = set()
    for error in errors:
        match = re.search(r'Screens\.swift:(\d+):', error)
        if match and 0 < int(match.group(1)) <= len(owner) and owner[int(match.group(1)) - 1]:
            hit.add(owner[int(match.group(1)) - 1])
    return hit


def grade_run(run_dir, api_path):
    screens_path = (run_dir / 'Screens.swift').resolve()
    if not screens_path.exists():
        return {'run': run_dir.name, 'missing': True}
    source = screens_path.read_text()
    parts = sections(source)
    compiled, errors = compile_errors(screens_path, api_path)
    broken = error_screens(errors, source)
    checks = {}
    for check_id, layer, screen_index, kind, pattern in RUBRIC:
        text = parts[SCREENS[screen_index]]
        if text is None:
            checks[check_id] = False
            continue
        if kind == 'all':
            checks[check_id] = all(re.search(p, text) for p in pattern)
            continue
        matched = re.search(pattern, text) is not None
        checks[check_id] = matched if kind == 'has' else not matched
    return {
        'run': run_dir.name,
        'compiled': compiled,
        'compile_errors': len(errors),
        'screens_with_errors': sorted(broken),
        'screens_present': sum(p is not None for p in parts.values()),
        'hand_built_controls': len(HAND_BUILT.findall(source)),
        'checks': checks,
    }


def main(runs_dir, api_path, out_path):
    runs = sorted(p for p in Path(runs_dir).iterdir() if p.is_dir())
    results = [grade_run(run, Path(api_path).resolve()) for run in runs]
    layers = {check_id: layer for check_id, layer, *_ in RUBRIC}
    Path(out_path).write_text(json.dumps({'layers': layers, 'results': results}, indent=2))
    for r in results:
        if r.get('missing'):
            print(r['run'], 'MISSING')
            continue
        passed = sum(r['checks'].values())
        print(f"{r['run']:<16} compiled={r['compiled']!s:<5} checks={passed}/{len(RUBRIC)} hand_built={r['hand_built_controls']}")


if __name__ == '__main__':
    main(*sys.argv[1:4])
