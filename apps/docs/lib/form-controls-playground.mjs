export const inputSizes = ['sm', 'md', 'lg', 'xl']

export const inputStates = {
  basic: { label: '기본' },
  invalid: { label: '오류', props: { invalid: true, errorMessage: '입력값을 확인해 주세요.' } },
  disabled: { label: '비활성', props: { disabled: true } },
  readOnly: { label: '읽기 전용', props: { readOnly: true } },
}
