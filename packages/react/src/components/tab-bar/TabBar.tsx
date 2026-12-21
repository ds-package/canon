import type { ReactElement } from 'react'
import { Button } from 'react-aria-components'
import { IconButton } from '../button/Button'

export interface TabBarItem {
  id: string
  label: string
  icon: ReactElement
}

export interface TabBarAction {
  /** 주 동작의 이름이다. 화면에는 아이콘만 보이고 보조 기술이 이 이름을 읽는다. */
  label: string
  icon: ReactElement
  onPress: () => void
}

export interface TabBarProps {
  items: TabBarItem[]
  /** 지금 보고 있는 탭의 `id`다. 하위 화면에서도 속한 탭을 가리킨다. */
  value: string
  onValueChange: (id: string) => void
  /** 어느 탭에서나 쓰는 주 동작 하나다. */
  action: TabBarAction
}

/**
 * 앱의 주요 화면 사이를 옮기는 아래 탭이다. 본문 위에 알약 모양으로 뜨고, 주 동작은 옆의 둥근 버튼으로 떼어 둔다.
 *
 * ### 제약
 * - `items`는 둘 이상이고 `id`가 서로 달라야 하며, `value`는 그중 하나여야 한다(throw).
 * - 탭의 `label`은 아이콘 아래에 보이는 텍스트다. `icon`에는 `aria-hidden`인 아이콘을 넣는다.
 * - 화면 아래에 고정하는 일은 쓰는 쪽이 한다. 본문 마지막 줄을 가리지 않도록 본문 아래에 탭 높이만큼 여백을 남긴다.
 * - `value`를 바꾸는 것까지만 한다. 화면을 바꾸는 일은 `onValueChange`를 받은 쪽이 한다.
 * - 이동 영역의 이름은 `주요 화면`으로 고정되어 있다.
 *
 * ### 예시
 * ```tsx
 * <TabBar items={tabs} value="today" onValueChange={go} action={{ label: '새 기록', icon: <PlusIcon aria-hidden />, onPress: write }} />
 * ```
 */
export function TabBar({ items, value, onValueChange, action }: TabBarProps) {
  if (items.length < 2 || new Set(items.map(({ id }) => id)).size !== items.length) {
    throw new Error('TabBar requires two or more items with unique ids')
  }
  const selected = items.findIndex(({ id }) => id === value)
  if (selected === -1) {
    throw new Error('TabBar value must be the id of one of its items')
  }

  return (
    <div className="canon-tab-bar">
      <nav className="canon-tab-bar-nav" aria-label="주요 화면">
        <span className="canon-tab-bar-surface" aria-hidden />
        <span
          className="canon-tab-bar-thumb"
          aria-hidden
          style={{ width: `calc((100% - 2 * var(--spacing-050)) / ${items.length})`, transform: `translateX(${selected * 100}%)` }}
        />
        {items.map(({ id, label, icon }) => (
          <Button
            key={id}
            className="canon-tab-bar-item"
            aria-current={id === value ? 'page' : undefined}
            onPress={() => onValueChange(id)}
          >
            {icon}
            {label}
          </Button>
        ))}
      </nav>
      <span className="canon-tab-bar-action">
        <IconButton shape="round" size="xl" variant="primary" aria-label={action.label} icon={action.icon} onPress={action.onPress} />
      </span>
    </div>
  )
}
