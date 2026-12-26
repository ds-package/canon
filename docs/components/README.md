---
verified: 2026-11-23
navigation: component
---
# Components

Canon이 제공하는 React 컴포넌트와 공개 prop 목록입니다. prop의 공통 의미와 현재 React와 다른 계약은 [Component Properties](../foundations/properties.md)에서 확인합니다.

## Implementation coverage matrix

현재 React 컴포넌트와 앞으로 만들 후보를 한 표에 둡니다. Public type과 Public props가 있는 행은 React public interface의 전체 목록이며 validator가 TypeScript와 대조합니다. `-`인 행은 아직 구현하지 않은 후보이며 확정한 계획이 아닙니다.

상태:
- 문서 있음: 사용 문서와 Playground가 있습니다.
- 디자인 정리 필요: React 구현은 있지만 문서와 Figma가 없습니다.
- 예정: 기본은 먼저 만들 기본 컴포넌트, 화면·AI는 화면 단위와 AI 제품용 컴포넌트입니다.

| Component | Public type | Public props | 쓰임 | 상태 |
| --- | --- | --- | --- | --- |
| [Button](./button.md) | `ButtonProps` | `children`, `variant`, `size`, `leadingIcon`, `trailingIcon`, `disabled`, `pending`, `pendingLabel`, `className`, `id`, `form`, `name`, `value`, `type`, `autoFocus`, `onPress`, `aria-label`, `aria-labelledby`, `aria-describedby` | 현재 화면에서 동작을 실행합니다. | 디자인 정리 필요 |
| [IconButton](./icon-button.md) | `IconButtonProps` | `icon`, `aria-label`, `variant`, `shape`, `size`, `disabled`, `pending`, `pendingLabel`, `className`, `id`, `form`, `name`, `value`, `type`, `autoFocus`, `onPress`, `aria-labelledby`, `aria-describedby` | 아이콘만으로 동작을 실행합니다. | 디자인 정리 필요 |
| [Checkbox](./checkbox.md) | `CheckboxProps` | `children`, `description`, `errorMessage`, `indeterminate`, `disabled`, `required`, `invalid`, `name`, `value`, `form`, `checked`, `defaultChecked`, `onCheckedChange`, `readOnly` | 항목을 하나씩 선택하거나 해제합니다. | 문서 있음 |
| [RadioGroup](./radio-group.md) | `RadioGroupProps` | `children`, `label`, `description`, `errorMessage`, `orientation`, `disabled`, `required`, `invalid`, `name`, `form`, `value`, `defaultValue`, `onValueChange`, `readOnly` | 여러 선택지 중 하나를 고릅니다. | 문서 있음 |
| RadioOption | `RadioOptionProps` | `value`, `children`, `description`, `disabled` | RadioGroup의 선택지 하나입니다. | 문서 있음 |
| SelectItem | `SelectItemProps` | `id`, `children`, `textValue`, `disabled` | Select 목록의 항목 하나입니다. | 문서 있음 |
| [Select](./select.md) | `SelectProps` | `children`, `label`, `description`, `errorMessage`, `placeholder`, `size`, `disabled`, `required`, `invalid`, `name`, `form`, `autoFocus`, `onFocus`, `onBlur`, `value`, `defaultValue`, `onValueChange` | 정해진 목록에서 하나를 고릅니다. | 문서 있음 |
| [Switch](./switch.md) | `SwitchProps` | `children`, `description`, `disabled`, `name`, `value`, `form`, `checked`, `defaultChecked`, `onCheckedChange`, `readOnly` | 설정을 즉시 켜고 끕니다. | 문서 있음 |
| [TextField](./text-field.md) | `TextFieldProps` | `label`, `description`, `errorMessage`, `type`, `size`, `disabled`, `required`, `invalid`, `name`, `form`, `autoComplete`, `placeholder`, `autoFocus`, `onFocus`, `onBlur`, `inputMode`, `pattern`, `minLength`, `maxLength`, `value`, `defaultValue`, `onValueChange`, `readOnly` | 한 줄 텍스트를 입력합니다. | 문서 있음 |
| [TextArea](./text-area.md) | `TextAreaProps` | `label`, `labelHidden`, `description`, `errorMessage`, `placeholder`, `rows`, `resize`, `size`, `disabled`, `required`, `invalid`, `name`, `form`, `value`, `defaultValue`, `onValueChange`, `readOnly` | 여러 줄 텍스트를 입력합니다. | 문서 있음 |
| [NumberField](./number-field.md) | `NumberFieldProps` | `label`, `description`, `errorMessage`, `size`, `minValue`, `maxValue`, `step`, `formatOptions`, `disabled`, `required`, `invalid`, `name`, `form`, `value`, `defaultValue`, `onValueChange`, `readOnly` | 숫자를 입력합니다. | 문서 있음 |
| DialogClose | `DialogCloseProps` | `children`, `aria-label` | Dialog를 닫습니다. | 문서 있음 |
| [Dialog](./dialog.md) | `DialogProps` | `children`, `closeOnInteractOutside`, `closeOnEscape` | 화면 위에 열어 집중이 필요한 작업을 처리합니다. | 문서 있음 |
| DialogTrigger | `DialogTriggerProps` | `children`, `open`, `defaultOpen`, `onOpenChange` | 버튼과 Dialog를 연결합니다. | 문서 있음 |
| DialogTitle, DialogDescription, DialogBody, DialogFooter | 내부 공통 타입 | `children` | Dialog의 제목, 설명, 본문, 하단 action 영역을 구성합니다. | 문서 있음 |
| [Link](./link.md) | `LinkProps` | `children`, `href`, `target`, `newWindowLabel` | 다른 위치로 이동합니다. | 문서 있음 |
| [Field](./field.md) | `FieldProps` | `label`, `description`, `errorMessage`, `invalid`, `disabled`, `children` | 레이블과 설명, 오류 메시지를 폼 컨트롤에 연결합니다. | 문서 있음 |
| [Menu](./menu.md) | `MenuProps` | `trigger`, `children`, `open`, `defaultOpen`, `onOpenChange` | 명령 목록을 엽니다. | 문서 있음 |
| MenuItem | `MenuItemProps` | `id`, `children`, `disabled`, `onPress` | Menu 안에서 명령을 실행합니다. | 문서 있음 |
| [Tabs](./tabs.md) | `TabsProps` | `children`, `size`, `value`, `defaultValue`, `onValueChange` | 같은 자리의 내용 패널을 바꿉니다. | 문서 있음 |
| TabList | `TabListProps` | `children`, `aria-label`, `aria-labelledby` | Tabs 안의 Tab을 묶습니다. | 문서 있음 |
| Tab | `TabProps` | `id`, `children`, `disabled` | 연결된 TabPanel을 엽니다. | 문서 있음 |
| TabPanel | `TabPanelProps` | `id`, `children` | 연결된 탭의 내용을 표시합니다. | 문서 있음 |
| [SegmentedControl](./segmented-control.md) | `SegmentedControlProps` | `children`, `size`, `disabled`, `value`, `defaultValue`, `onValueChange`, `aria-label`, `aria-labelledby` | 패널 없이 보기나 값 하나를 고릅니다. | 문서 있음 |
| SegmentedControlOption | `SegmentedControlOptionProps` | `value`, `children`, `disabled` | SegmentedControl의 선택지 하나입니다. | 문서 있음 |
| [ToggleButton](./toggle-button.md) | `ToggleButtonProps` | `children`, `size`, `disabled`, `value`, `checked`, `defaultChecked`, `onCheckedChange` | 버튼으로 한 기능을 켜고 끕니다. | 문서 있음 |
| [Tooltip](./tooltip.md) | `TooltipProps` | `trigger`, `children` | 버튼에 짧은 설명을 보탭니다. | 문서 있음 |
| [Popover](./popover.md) | `PopoverProps` | `trigger`, `children`, `aria-label`, `open`, `defaultOpen`, `onOpenChange` | 버튼에 연결된 작은 패널을 엽니다. | 문서 있음 |
| [ToastProvider](./toast-provider.md) | `ToastProviderProps` | `children` | 동작 결과를 짧게 알립니다. | 문서 있음 |
| [Banner](./banner.md) | `BannerProps` | `children`, `tone`, `urgent`, `onDismiss`, `dismissLabel` | 페이지나 영역에 안내를 유지합니다. | 문서 있음 |
| [Badge](./badge.md) | `BadgeProps` | `children`, `tone`, `variant`, `aria-label` | 대상 옆에 상태나 개수를 표시합니다. | 문서 있음 |
| [Blockquote](./blockquote.md) | `BlockquoteProps` | `children`, `source` | 인용문과 출처를 한 묶음으로 표시합니다. | 문서 있음 |
| [Code](./code.md) | `CodeProps` | `children` | 문장 속 코드 조각을 표시합니다. | 문서 있음 |
| [Kbd](./kbd.md) | `KbdProps` | `children` | 사용자가 누르는 키를 표시합니다. | 문서 있음 |
| [StatusDot](./status-dot.md) | `StatusDotProps` | `tone`, `aria-label`, `aria-hidden` | 상태를 작은 점으로 표시합니다. | 문서 있음 |
| [Text](./text.md) | `TextProps` | `children`, `as`, `size`, `color`, `weight` | 본문의 글자 단계와 강조를 적용합니다. | 문서 있음 |
| [Heading](./heading.md) | `HeadingProps` | `children`, `level`, `size`, `id` | 문서의 제목 계층과 시각 크기를 지정합니다. | 문서 있음 |
| [AspectRatio](./aspect-ratio.md) | `AspectRatioProps` | `children`, `ratio` | 콘텐츠를 지정한 가로세로 비율에 담습니다. | 문서 있음 |
| [Grid](./grid.md) | `GridProps` | `children`, `as`, `columns`, `gap` | 자식을 같은 너비의 열에 배치합니다. | 문서 있음 |
| [FormLayout](./form-layout.md) | `FormLayoutProps` | `children`, `gap`, `actions` | 폼의 필드와 마지막 동작 줄을 한 열에 배치합니다. | 문서 있음 |
| FormLayoutGroup | `FormLayoutGroupProps` | `children`, `label` | 폼에서 관련된 필드를 묶습니다. | 문서 있음 |
| [Section](./section.md) | `SectionProps` | `children`, `title`, `description`, `level`, `action`, `gap`, `aria-label` | 제목과 설명, 내용을 페이지 구획으로 묶습니다. | 문서 있음 |
| [Stack](./stack.md) | `StackProps` | `children`, `direction`, `gap`, `align` | 자식을 한 방향으로 쌓고 Canon 간격을 적용합니다. | 문서 있음 |
| [Avatar](./avatar.md) | `AvatarProps` | `name`, `src`, `size`, `aria-hidden` | 사람이나 조직을 표시합니다. | 문서 있음 |
| [Spinner](./spinner.md) | `SpinnerProps` | `size`, `aria-label`, `aria-hidden` | 완료 시점을 알 수 없는 진행 상태를 표시합니다. | 문서 있음 |
| [ProgressBar](./progress-bar.md) | `ProgressBarProps` | `aria-label`, `value`, `maxValue` | 진행량을 표시합니다. | 문서 있음 |
| [Skeleton](./skeleton.md) | `SkeletonProps` | `shape` | 콘텐츠 자리를 먼저 보여 줍니다. | 문서 있음 |
| [ClickableCard](./clickable-card.md) | `ClickableCardProps` | `children`, `disabled`, `href`, `onPress`, `aria-label` | 카드 전체로 이동하거나 동작을 실행합니다. | 문서 있음 |
| [SelectableCard](./selectable-card.md) | `SelectableCardProps` | `children`, `description`, `disabled`, `value`, `checked`, `defaultChecked`, `onCheckedChange` | 카드 전체로 옵션을 선택합니다. | 문서 있음 |
| [SelectableCardGroup](./selectable-card-group.md) | `SelectableCardGroupProps` | `children`, `disabled`, `aria-label`, `aria-labelledby`, `selectionMode`, `value`, `defaultValue`, `onValueChange` | 카드 선택을 하나의 묶음으로 관리합니다. | 문서 있음 |
| [InfoTip](./info-tip.md) | `InfoTipProps` | `children`, `aria-label` | 정보 아이콘 버튼으로 짧은 설명을 엽니다. | 문서 있음 |
| [Card](./card.md) | `CardProps` | `children`, `variant` | 관련 콘텐츠를 한 단위로 묶습니다. | 문서 있음 |
| [Divider](./divider.md) | `DividerProps` | `orientation`, `aria-hidden` | 영역을 나눕니다. | 문서 있음 |
| [ListItem](./list-item.md) | `ListItemProps` | `children`, `description`, `leading`, `trailing` | 표시용 목록의 한 줄을 표시합니다. | 문서 있음 |
| [List](./list-item.md) | `ListProps` | `children` | 표시용 ListItem을 목록으로 묶습니다. | 문서 있음 |
| [EmptyState](./empty-state.md) | `EmptyStateProps` | `children`, `level`, `title`, `description` | 데이터가 없을 때 다음 행동을 안내합니다. | 문서 있음 |
| [ComboBox](./combo-box.md) | `ComboBoxProps` | `children`, `label`, `description`, `errorMessage`, `disabled`, `required`, `invalid`, `name`, `placeholder`, `emptyMessage`, `value`, `defaultValue`, `onValueChange` | 검색어를 입력해 목록에서 항목 하나를 고릅니다. | 문서 있음 |
| [Table](./table.md) | `TableProps` | `caption`, `columns`, `rows` | 여러 행의 데이터를 공통 열로 비교합니다. | 문서 있음 |
| [Pagination](./pagination.md) | `PaginationProps` | `aria-label`, `page`, `pageCount`, `onPageChange`, `previousLabel`, `nextLabel`, `getPageLabel` | 페이지 단위의 결과를 탐색합니다. | 문서 있음 |
| SideNav, AppShell | - | - | 앱의 기본 화면 구조와 이동을 만듭니다. | 예정: 화면·AI |
| [Breadcrumb](./breadcrumb.md) | `BreadcrumbProps` | `items`, `current`, `aria-label` | 현재 위치의 상위 경로를 보여 줍니다. | 문서 있음 |
| [Accordion](./accordion.md) | `AccordionProps` | `children`, `defaultValue` | 제목으로 구역을 접거나 펼칩니다. | 문서 있음 |
| [AccordionItem](./accordion.md) | `AccordionItemProps` | `id`, `title`, `level`, `children` | Accordion에서 한 구역을 구성합니다. | 문서 있음 |
| [Tag](./tag.md) | `TagProps` | `children`, `tone`, `variant`, `onDismiss`, `dismissLabel` | 분류나 선택한 값을 표시합니다. | 문서 있음 |
| [Slider](./slider.md) | `SliderProps` | `label`, `description`, `errorMessage`, `invalid`, `disabled`, `minValue`, `maxValue`, `step`, `name`, `value`, `defaultValue`, `onValueChange` | 범위 안에서 숫자 하나를 고릅니다. | 문서 있음 |
| [Stepper](./stepper.md) | `StepperProps` | `label`, `items`, `current`, `completeLabel` | 순서가 있는 절차에서 현재 단계를 표시합니다. | 문서 있음 |
| [ButtonGroup](./button-group.md) | `ButtonGroupProps` | `children`, `aria-label`, `aria-labelledby` | 관련 버튼을 한 줄에 붙입니다. | 문서 있음 |
| [ToggleButtonGroup](./toggle-button-group.md) | `ToggleButtonGroupProps` | `children`, `value`, `defaultValue`, `onValueChange`, `aria-label`, `aria-labelledby` | 여러 버튼을 각각 켜고 끕니다. | 문서 있음 |
| [AvatarGroup](./avatar-group.md) | `AvatarGroupProps` | `children`, `maxVisible`, `overflowLabel`, `aria-label`, `aria-labelledby` | 여러 사람이나 조직을 겹친 Avatar로 표시합니다. | 문서 있음 |
| [VisuallyHidden](./visually-hidden.md) | `VisuallyHiddenProps` | `children` | 화면 배치에서 글자를 숨기고 보조 기술에 남깁니다. | 문서 있음 |
| [Toolbar](./toolbar.md) | `ToolbarProps` | `children`, `orientation`, `aria-label`, `aria-labelledby` | 관련 동작을 한 줄에 모아 화살표 키로 탐색합니다. | 문서 있음 |
| [Outline](./outline.md) | `OutlineProps` | `items`, `current`, `aria-label` | 같은 페이지의 제목으로 이동하는 목차를 표시합니다. | 문서 있음 |
| [OverflowList](./overflow-list.md) | `OverflowListProps` | `items`, `overflowLabel`, `renderOverflow` | 가용 폭에 들어가는 항목과 숨긴 항목의 수를 표시합니다. | 문서 있음 |
| [Thumbnail](./thumbnail.md) | `ThumbnailProps` | `alt`, `src`, `fallback`, `size`, `ratio` | 콘텐츠 이미지를 작게 미리 보여 줍니다. | 문서 있음 |
| [Timestamp](./timestamp.md) | `TimestampProps` | `date`, `format`, `referenceTime`, `locale`, `timeZone` | 날짜나 시각을 표시합니다. | 문서 있음 |
| [HoverCard](./hover-card.md) | `HoverCardProps` | `trigger`, `children` | 링크에 연결된 미리 보기를 표시합니다. | 문서 있음 |
| [MetadataList](./metadata-list.md) | `MetadataListProps` | `children`, `direction`, `gap` | 이름과 값 쌍을 목록으로 표시합니다. | 문서 있음 |
| MetadataListItem | `MetadataListItemProps` | `label`, `children` | 메타데이터 목록의 이름과 값 한 쌍입니다. | MetadataList 문서 참조 |
| Drawer, BottomSheet | - | - | 화면 옆이나 아래에서 패널을 엽니다. | 예정: 화면·AI |
| DatePicker | - | - | 날짜를 고릅니다. | 예정: 화면·AI |
| CommandPalette | - | - | 키보드로 명령과 화면을 찾습니다. | 예정: 화면·AI |
| PromptInput, ChatMessage | - | - | AI에게 요청을 입력하고 응답을 표시합니다. | 예정: 화면·AI |
| CodeBlock, Markdown | - | - | AI 응답의 코드와 서식 텍스트를 표시합니다. | 예정: 화면·AI |

## Pattern roadmap

컴포넌트 하나로 끝나지 않는 화면 단위 규칙입니다. 확정한 계획이 아니라 후보입니다.

| 패턴 | 다룰 내용 |
| --- | --- |
| Forms | field 배치, 검증 시점, 오류 표시와 제출 |
| Loading | Skeleton, Spinner, ProgressBar 중 무엇을 쓸지 |
| Empty states | 첫 사용, 결과 없음, 오류 후 빈 화면 |
| Notification messaging | Toast, Banner, 인라인 메시지 중 무엇을 쓸지 |
| Saving | 자동 저장과 저장 버튼, 저장 결과 표시 |
| Destructive actions | 삭제 확인, `destructive` variant, 되돌리기 |
| Progressive disclosure | 고급 설정과 긴 내용을 나눠 보여 주기 |
| Navigation | 앱 구조, 현재 위치, 뒤로 가기 |
| AI response states | 생성 중, 중단, 오류, 재시도, 출처 표시 |
| Prompt shell | 입력창, 첨부, 제안 프롬프트, 전송과 중단, 모델·모드 선택을 한 영역에 배치 |
| Mobile safe area | 화면 가장자리와 하단 고정 요소 |
