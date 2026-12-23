export const fieldPlaygroundStates = {
  basic: { title: '기본' },
  description: { title: '설명', description: '회사 이메일을 입력해 주세요.' },
  error: { title: '오류', invalid: true, errorMessage: '이메일 주소의 형식을 확인해 주세요.' },
  disabled: { title: '비활성', disabled: true },
}

export function getFieldPlaygroundModel(state) {
  const { title, ...fieldProps } = fieldPlaygroundStates[state]
  return {
    fieldProps,
    defaultValue: fieldProps.invalid ? 'lou@' : '',
  }
}
