import { createContext, useContext, useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from 'react-aria-components'

const TabsId = createContext('')

export type TabsProps = {
  children: ReactNode
  size?: 'sm' | 'md' | 'lg'
} & (
  | { value: string; defaultValue?: never; onValueChange: (value: string) => void }
  | { value?: never; defaultValue?: string; onValueChange?: (value: string) => void }
)

export interface TabListProps {
  children: ReactNode
  'aria-label'?: string
  'aria-labelledby'?: string
}

export interface TabProps {
  id: string
  children: string
  disabled?: boolean
}

export interface TabPanelProps {
  id: string
  children: ReactNode
}

/**
 * 선택된 탭에 연결된 내용 패널을 표시한다.
 *
 * <!-- canon:selection source=docs/components/tabs.md -->
 * ### 언제 쓰나
 * - 프로젝트의 요약과 변경 이력처럼 같은 자리에서 내용 패널을 전환할 때 씁니다.
 *
 * ### 쓰지 않는 경우
 * - 패널 없이 보기 방식이나 필터 값 하나를 고르면 {@link SegmentedControl}을 씁니다.
 * - 한 기능을 독립적으로 켜고 끄면 {@link ToggleButton}을 씁니다.
 * <!-- /canon:selection -->
 */
export function Tabs({ children, size = 'md', value, defaultValue, onValueChange }: TabsProps) {
  const id = useId()
  if (value !== undefined && defaultValue !== undefined) {
    throw new Error('Tabs cannot use value and defaultValue together')
  }
  if (value !== undefined && typeof onValueChange !== 'function') {
    throw new Error('Controlled Tabs requires onValueChange')
  }

  return (
    <AriaTabs
      className="canon-tabs"
      data-size={size}
      selectedKey={value}
      defaultSelectedKey={defaultValue}
      onSelectionChange={onValueChange && ((key) => onValueChange(String(key)))}
    >
      <TabsId.Provider value={id}>{children}</TabsId.Provider>
    </AriaTabs>
  )
}

/** Tabs 안에서 같은 패널 영역을 제어하는 탭을 묶는다. */
export function TabList(props: TabListProps) {
  return <AriaTabList {...props} className="canon-tab-list" />
}

/** 같은 id를 가진 TabPanel을 여는 탭이다. */
export function Tab({ id, children, disabled }: TabProps) {
  const tabsId = useContext(TabsId)
  if (typeof id !== 'string' || !id || /\s/.test(id)) {
    throw new Error('Tab requires a non-empty string id without whitespace')
  }
  if (typeof children !== 'string' || !children.trim()) {
    throw new Error('Tab requires a visible label')
  }

  return (
    <AriaTab
      className="canon-tab"
      id={id}
      isDisabled={disabled}
      render={(props) => (
        // Canon Tab은 href를 받지 않아 React Aria가 div props만 전달한다.
        <div
          {...props as ComponentPropsWithRef<'div'>}
          id={`${tabsId}-tab-${id}`}
          aria-controls={`${tabsId}-panel-${id}`}
        />
      )}
    >
      {children}
    </AriaTab>
  )
}

/** 같은 id를 가진 Tab을 선택하면 나타나는 내용이다. */
export function TabPanel({ id, children }: TabPanelProps) {
  const tabsId = useContext(TabsId)
  // 선택이 바뀌어도 모든 탭이 같은 패널 ID를 참조한다.
  return (
    <AriaTabPanel
      className="canon-tab-panel"
      id={id}
      shouldForceMount
      render={(props, { isInert }) => (
        <div {...props} id={`${tabsId}-panel-${id}`} role="tabpanel" aria-labelledby={`${tabsId}-tab-${id}`} hidden={isInert} />
      )}
    >
      {children}
    </AriaTabPanel>
  )
}
