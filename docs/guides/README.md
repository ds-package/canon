---
verified: 2026-11-23
navigation: getting-started
navigationOrder: 2
---
# Component selection guide

가이드는 제품 상황에서 어떤 Canon 컴포넌트나 패턴을 선택할지 답한다. API 목록이나 일반 UX 지식을 다시 쓰는 문서가 아니다.

## Relation to other docs

| 문서 | 답하는 질문 |
| --- | --- |
| foundation | Canon 전체에 적용되는 시각·접근성 원리와 공통 property 계약은 무엇인가 |
| rule | 컴포넌트와 토큰을 만들 때 무엇을 지켜야 하는가 |
| component docs | 선택한 컴포넌트를 어떻게 구성하고 사용하는가 |
| decision | 왜 이 foundation과 구조를 선택했는가 |
| guide | 현재 제품 상황에서 무엇을 선택해야 하는가 |

## Current status

`@canon/react`는 Button, IconButton, Checkbox, Dialog, Field, Menu, NumberField, Popover, RadioGroup, SegmentedControl, Select, Switch, Tabs, TextArea, TextField, ToggleButton, Tooltip을 제공하지만, 컴포넌트 사이의 선택을 일반화할 만큼 확인된 제품 사용 사례는 아직 없다. 따라서 현재 확정된 컴포넌트 선택 가이드는 없다. 가이드가 없는 질문은 일반적인 관행이나 외부 디자인 시스템을 Canon 규칙으로 추정하지 않고 미확인으로 남긴다.

Button, Checkbox, Dialog, Field, NumberField, RadioGroup, SegmentedControl, Select, Switch, Tabs, TextArea, TextField, ToggleButton의 실제 사용 근거가 생기면 컴포넌트 이름 하나보다 선택 질문 단위로 가이드를 추가한다. 예를 들면 `overlays`, `selection`, `fields`처럼 여러 컴포넌트의 경계를 비교하는 문서다.

Blockquote, Code, Kbd, StatusDot의 사용 기준은 [Components](../components/README.md)의 각 문서에 있다.
Badge, Spinner, ToastProvider, Banner의 사용 기준은 [Components](../components/README.md)의 각 문서에 있다.

[Text](../components/text.md)는 본문, [Heading](../components/heading.md)은 문서 계층을 가진 제목에 쓴다.
[Stack](../components/stack.md)은 요소를 한 방향으로 쌓고 일정한 간격을 둘 때 쓴다.

[Link](../components/link.md)는 다른 위치로 이동할 때 쓴다.
[Divider](../components/divider.md)는 인접 영역을 선으로 가를 때 쓴다.
[Card](../components/card.md)는 관련 콘텐츠를 한 표면에 묶을 때 쓴다.
[ListItem](../components/list-item.md)은 List에서 표시용 목록을 구성할 때 쓴다.
[Table](../components/table.md)은 여러 행의 데이터를 공통 열로 비교할 때 쓴다.
[Pagination](../components/pagination.md)은 같은 화면의 결과를 페이지 단위로 넘길 때 쓴다.
[ProgressBar](../components/progress-bar.md)는 작업의 진행량을 가로 막대로 보여 줄 때 쓴다.
[EmptyState](../components/empty-state.md)는 내용이 비어 있는 이유와 다음 행동을 안내할 때 쓴다.

[Avatar](../components/avatar.md)는 사람이나 조직을 이미지나 머리글자로 표시할 때 쓴다.
[Skeleton](../components/skeleton.md)은 불러올 콘텐츠의 모양을 미리 알 때 자리를 표시하는 데 쓴다.
[Breadcrumb](../components/breadcrumb.md)은 계층형 사이트에서 현재 페이지와 상위 경로를 표시할 때 쓴다.
[Accordion](../components/accordion.md)은 같은 페이지의 구역을 제목으로 접거나 펼칠 때 쓴다.
[ButtonGroup](../components/button-group.md)은 관련 버튼을 한 줄에 붙여 표시할 때 쓴다.
[ToggleButtonGroup](../components/toggle-button-group.md)은 여러 표시 옵션을 독립적으로 켜고 끌 때 쓴다.
[AvatarGroup](../components/avatar-group.md)은 여러 사람이나 조직을 겹친 Avatar로 표시할 때 쓴다.
[VisuallyHidden](../components/visually-hidden.md)은 화면 배치에서 글자를 숨기고 보조 기술에 남길 때 쓴다.

[Tag](../components/tag.md)는 분류나 선택한 값을 표시한다.
[Slider](../components/slider.md)는 범위 안의 값 하나를 고를 때 쓴다.
[ComboBox](../components/combo-box.md)는 검색으로 목록을 좁혀 하나를 선택할 때 쓴다.
[Stepper](../components/stepper.md)는 절차의 현재 위치를 표시한다.

[ClickableCard](../components/clickable-card.md)는 카드 전체로 이동하거나 동작을 실행할 때 쓴다.
[SelectableCard](../components/selectable-card.md)는 카드 전체로 옵션을 고를 때 쓴다.
[SelectableCardGroup](../components/selectable-card-group.md)은 여러 카드의 선택을 함께 관리할 때 쓴다.
[InfoTip](../components/info-tip.md)은 정보 아이콘으로 짧은 보충 설명을 열 때 쓴다.
[AspectRatio](../components/aspect-ratio.md)는 미디어가 들어갈 영역의 비율을 고정할 때 쓴다.
[FormLayout](../components/form-layout.md)은 폼 필드와 마지막 동작 줄을 한 열로 배치할 때 쓴다.
[Grid](../components/grid.md)는 항목을 같은 너비의 열로 배치할 때 쓴다.
[Section](../components/section.md)은 제목과 본문을 페이지 구획으로 묶을 때 쓴다.
[Toolbar](../components/toolbar.md)는 관련 동작을 한 줄에 모아 화살표 키로 탐색할 때 쓴다.
[Outline](../components/outline.md)은 같은 페이지의 제목으로 이동할 때 쓴다.
[OverflowList](../components/overflow-list.md)는 가로 폭이 부족하면 뒤쪽 항목을 접을 때 쓴다.
[Thumbnail](../components/thumbnail.md)은 카드나 목록에서 이미지로 내용을 미리 보여 줄 때 쓴다.
[Timestamp](../components/timestamp.md)는 날짜와 시각을 기계가 읽을 수 있는 값과 함께 보여 줄 때 쓴다.
[HoverCard](../components/hover-card.md)는 링크에 포인터나 키보드 포커스를 두고 보충 내용을 볼 때 쓴다.
[MetadataList](../components/metadata-list.md)는 이름과 값의 쌍을 목록으로 보여 줄 때 쓴다.

## Guides

| 가이드 | 답하는 질문 | 근거 수준 |
| --- | --- | --- |
| [Overlay selection guide](./overlays.md) | Menu, 패널, Select, Tooltip, Dialog 중 무엇으로 여는가 | 확정 전. 공개 예제와 각색한 흐름으로 썼고 아래 「Sources」의 2번과 3번은 미확인 |

## Sources

가이드는 다음 근거를 함께 확인할 수 있을 때만 추가한다.

1. 현재 Canon component interface와 동작
2. Canon Figma component와 variant
3. 실제 제품 또는 Canon 예제에서 확인한 선택 맥락
4. 접근성 표준이나 foundation 공식 문서
5. 일반화하지 못한 예외와 미확인 범위

Props, 기본값, 토큰 값은 guide에 복제하지 않고 각 정본을 연결한다. 외부 디자인 시스템의 사례는 근거로 기록할 수 있지만 Canon의 규칙으로 자동 승격하지 않는다.
