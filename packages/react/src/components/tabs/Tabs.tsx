import { createContext, isValidElement, useContext, useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from 'react-aria-components'
import { unwrapFragments } from '../selection-children'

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

function validateTabPairs(children: ReactNode) {
  const tabIds = new Set<string>()
  const panelIds = new Set<string>()
  let hasTabList = false

  for (const child of unwrapFragments(children)) {
    if (isValidElement<TabListProps>(child) && child.type === TabList && !hasTabList) {
      hasTabList = true
      for (const tab of unwrapFragments(child.props.children)) {
        if (!isValidElement<TabProps>(tab) || tab.type !== Tab) {
          throw new Error('TabList children must be Tab elements')
        }
        if (tabIds.has(tab.props.id)) throw new Error('Tab ids must be unique')
        tabIds.add(tab.props.id)
      }
    } else if (isValidElement<TabPanelProps>(child) && child.type === TabPanel) {
      if (panelIds.has(child.props.id)) throw new Error('TabPanel ids must be unique')
      panelIds.add(child.props.id)
    } else {
      throw new Error('Tabs children must be one TabList and its TabPanel elements')
    }
  }

  for (const id of tabIds) {
    if (!panelIds.has(id)) throw new Error(`Tab "${id}" requires a matching TabPanel`)
  }
  for (const id of panelIds) {
    if (!tabIds.has(id)) throw new Error(`TabPanel "${id}" requires a matching Tab`)
  }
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
 *
 * ### 제약
 * - 하나의 {@link TabList}와 대응하는 {@link TabPanel}을 자식으로 구성한다. Fragment로 묶을 수 있다.
 * - 각 {@link Tab}은 같은 `id`의 TabPanel 하나와 연결한다. 짝이 없거나 같은 쪽에서 `id`가 겹치면 오류가 난다(throw).
 * - `value`와 `defaultValue`는 함께 쓸 수 없다(throw). 제어 방식의 `value`에는 `onValueChange`가 필요하다(throw).
 * - 포커스가 이동하면 탭을 자동으로 선택한다. 모든 패널은 계속 마운트한다.
 *
 * ### 예시
 * ```tsx
 * <Tabs defaultValue="summary">
 *   <TabList aria-label="프로젝트">
 *     <Tab id="summary">요약</Tab>
 *     <Tab id="history">변경 이력</Tab>
 *   </TabList>
 *   <TabPanel id="summary">프로젝트 요약</TabPanel>
 *   <TabPanel id="history">최근 변경 사항</TabPanel>
 * </Tabs>
 * ```
 */
export function Tabs({ children, size = 'md', value, defaultValue, onValueChange }: TabsProps) {
  const id = useId()
  if (value !== undefined && defaultValue !== undefined) {
    throw new Error('Tabs cannot use value and defaultValue together')
  }
  if (value !== undefined && typeof onValueChange !== 'function') {
    throw new Error('Controlled Tabs requires onValueChange')
  }
  validateTabPairs(children)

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

/**
 * Tabs 안에서 같은 패널 영역을 제어하는 탭을 묶는다.
 *
 * ### 제약
 * - {@link Tabs} 안에 하나만 둔다. 자식은 {@link Tab}으로 구성한다(throw).
 */
export function TabList(props: TabListProps) {
  return <AriaTabList {...props} className="canon-tab-list" />
}

/**
 * 같은 id를 가진 TabPanel을 여는 탭이다.
 *
 * ### 제약
 * - `id`는 공백 없는 문자열이고 목록에서 고유해야 한다(throw).
 * - `children`은 비어 있지 않은 보이는 이름이다(throw).
 */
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

/**
 * 같은 id를 가진 Tab을 선택하면 나타나는 내용이다.
 *
 * ### 제약
 * - 같은 `id`의 {@link Tab}이 하나 있어야 한다(throw).
 */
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
