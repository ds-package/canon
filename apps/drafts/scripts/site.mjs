// `draft site`가 쓰는 조건과 번들 설정이다. 고른 방향과 고른 부품 후보만 결과에 들어가게 한다.
import { readFileSync } from 'node:fs'
import path from 'node:path'

/** 사이트를 만들 수 없는 이유를 돌려준다. 만들 수 있으면 빈 값이다. */
export function siteProblem({ isPart, config }) {
  if (isPart) return 'site는 화면 시안에 씁니다'
  if (!config.chosen) return '먼저 draft choose <시안> <방향>으로 고른 방향을 기록합니다'
  if (!config.site?.title || !config.site.description) return 'draft.json의 site에 title과 description이 필요합니다'
  return ''
}

/** 방향의 `meta`와 상태 이름은 내부 설명이라 넣지 않는다. */
export const siteEntry = ({ config, file }) => `import Page from ${JSON.stringify(file)}
import { mountSite } from './site'
mountSite(Page, ${JSON.stringify({ state: config.states[0].id, theme: config.theme })})`

/** 부품의 index를 고른 후보 하나로 바꾼다. 다른 후보의 코드와 설명이 번들에 남지 않는다. */
export const chosenParts = (partsDir) => ({
  name: 'chosen-parts',
  setup(build) {
    build.onLoad({ filter: /[\\/]index\.tsx$/ }, ({ path: file }) => {
      const dir = path.dirname(file)
      if (path.dirname(dir) !== partsDir) return undefined
      const { name, inline, chosen } = JSON.parse(readFileSync(path.join(dir, 'part.json'), 'utf8'))
      if (!chosen) return { errors: [{ text: `아직 고르지 않은 부품이 있습니다: ${path.basename(dir)}` }] }
      const [tag, display] = inline ? ['span', 'inline-flex'] : ['div', 'block']
      return {
        loader: 'tsx',
        resolveDir: dir,
        contents: `import Chosen from './${chosen}'
export const ${name} = (props) => <${tag} style={{ display: '${display}' }}><Chosen {...props} /></${tag}>`,
      }
    })
  },
})
