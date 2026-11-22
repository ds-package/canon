// 문서 검증기가 읽는 저장소 경로다. 검증기의 로컬 절대 경로 검사 대상과 Claude Code hook의 감시 경로가 함께 쓴다.
// 이 모듈은 의존성이 없어야 한다. hook은 typescript가 없는 checkout에서도 이 파일을 읽는다.

// `/`로 끝나는 항목은 디렉터리 접두사, 나머지는 정확한 파일 경로다. `*`는 경로 segment 하나와 맞는다.
export const CHECKED_PATHS = [
  'DESIGN.md',
  '.claude/settings.json',
  '.github/',
  'docs/',
  'scripts/',
  'apps/docs/',
  'evals/agent-usage/',
  'packages/*/src/',
  'packages/*/scripts/',
  'packages/react/styles.css',
  'packages/tokens/tokens/',
]

// 이 이름의 segment 아래는 생성물, 설치 디렉터리, 작업 상태라 읽지 않는다.
export const SKIPPED_SEGMENTS = new Set(['node_modules', 'dist', '.next', 'out', '.omc', '.git', 'worktrees', '__pycache__'])

const matches = (pattern, segments) => {
  const parts = pattern.replace(/\/$/, '').split('/')
  if (pattern.endsWith('/') ? segments.length <= parts.length : segments.length !== parts.length) return false
  return parts.every((part, index) => part === '*' || part === segments[index])
}

// 저장소 상대 경로(`/` 구분)가 검사 대상인지 돌려준다. 모든 `AGENTS.md`도 대상이다.
export function isCheckedPath(relativePath) {
  const normalized = relativePath.split('\\').join('/')
  if (!normalized || normalized.startsWith('../') || normalized.startsWith('/')) return false
  const segments = normalized.split('/')
  if (segments.some((segment) => SKIPPED_SEGMENTS.has(segment))) return false
  if (segments.at(-1) === 'AGENTS.md') return true
  return CHECKED_PATHS.some((pattern) => matches(pattern, segments))
}
