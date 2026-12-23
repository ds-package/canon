export const fieldPlaygroundStates = {
  basic: { title: '기본' },
  description: { title: '설명', description: '회사 이메일을 입력해 주세요.' },
  error: { title: '오류', invalid: true, errorMessage: '이메일 주소의 형식을 확인해 주세요.' },
  disabled: { title: '비활성', disabled: true },
}

export function getFieldPlaygroundModel(state, dark = false) {
  const { title, ...stateProps } = fieldPlaygroundStates[state]
  const fieldProps = { label: '이메일', ...stateProps }
  const defaultValue = fieldProps.invalid ? 'lou@' : ''
  const attributes = Object.entries(fieldProps).map(([name, value]) => (
    value === true ? name : `${name}=${JSON.stringify(value)}`
  )).join(' ')
  const inputValue = defaultValue ? ` defaultValue=${JSON.stringify(defaultValue)}` : ''
  return {
    fieldProps,
    defaultValue,
    theme: dark ? 'dark' : 'light',
    jsx: [
      `<Field ${attributes}>`,
      `  {(controlProps) => <input {...controlProps} type="email" placeholder="lou@example.com"${inputValue} />}`,
      '</Field>',
    ].join('\n'),
  }
}
