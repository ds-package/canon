export const appearanceOptions = {
  theme: { system: '시스템', light: '라이트', dark: '다크' },
  shape: { default: '기본', sharp: 'Sharp' },
}

export function applyAppearance(axis, value) {
  document.documentElement.dataset[axis] = value
}

// 저장된 값을 스타일이 적용되기 전에 html에 반영한다.
export const appearanceScript = `(() => {
  const applyAppearance = ${applyAppearance.toString()};
  for (const [axis, values] of Object.entries(${JSON.stringify(appearanceOptions)})) {
    let saved;
    try { saved = localStorage.getItem('canon-docs-' + axis); } catch {}
    applyAppearance(axis, Object.hasOwn(values, saved) ? saved : Object.keys(values)[0]);
  }
})()`
