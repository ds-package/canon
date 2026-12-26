---
verified: 2026-11-23
navigation: foundation
navigationOrder: 4
---
# Component Properties

이 문서의 공통 계약이 Canon 컴포넌트 property 의미의 정본입니다. React public interface와 Figma component property는 공통 계약을 각 표면에 옮긴 번역입니다.

현재 구현이 공통 계약과 다르면 공통 계약을 구현에 맞추지 않습니다. 차이는 아래 「React differences」 표에 migration으로 기록합니다. React에서 지금 쓸 수 있는 prop과 값은 각 컴포넌트 문서와 [Components](../components/README.md)의 coverage 표를 따릅니다.

## Shared contract

prop은 제품이 정하는 의미를 드러냅니다. interaction 중에 바뀌는 상태는 runtime이 계산하며 public prop으로 만들지 않습니다.

### Selection and structure

| 이름 | 뜻과 값 | 기본값 | 사용 | 사용하지 않는 조건 |
| --- | --- | --- | --- | --- |
| `variant` | 컴포넌트의 스타일. Button 계열은 `'primary' \| 'secondary' \| 'quiet' \| 'destructive'`, Card는 `'default' \| 'tinted'` | 컴포넌트별로 정합니다. | 동작 컴포넌트는 쓰임에 맞는 스타일 하나를 고릅니다. 상태 표시 컴포넌트는 면 처리를 고릅니다. Card는 표면을 고릅니다. | 외곽 형태와 interaction 상태를 값에 섞지 않습니다. |
| `tone` | 상태 표시 컴포넌트의 의미색. 값은 해당 컴포넌트를 만들 때 정합니다. | 컴포넌트별로 정합니다. | Badge, Tag, Alert처럼 면 처리와 의미색을 따로 고르는 컴포넌트에 씁니다. | Button과 IconButton에는 두지 않습니다. |
| `size` | 크기. Button과 IconButton은 `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`, TextField, TextArea, Select, NumberField는 `'sm' \| 'md' \| 'lg' \| 'xl'`, Tabs, SegmentedControl, ToggleButton은 `'sm' \| 'md' \| 'lg'`, Text는 `13 \| 14 \| 16 \| 18`, Heading은 `20 \| 24 \| 30 \| 36`, Thumbnail은 `'sm' \| 'md' \| 'lg'` | 컴포넌트별로 정합니다. | 컴포넌트가 제공하는 밀도나 글자 크기를 선택합니다. | 의미, 아이콘 모양, 반응형 breakpoint를 값에 넣지 않습니다. |
| `as` | Text를 렌더할 요소. `'span' \| 'p'` | `span` | 문단에서 `p`를 씁니다. | 제목 계층을 표현하는 데 쓰지 않습니다. |
| `color` | Text의 글자 색 역할. `'default' \| 'low'` | `default` | 일반 표면 위 본문과 보조 설명을 구분합니다. | 상태나 상호작용을 표현하는 데 쓰지 않습니다. |
| `weight` | Text의 굵기. `'regular' \| 'semibold'` | `regular` | `semibold`는 같은 크기의 Body SemiBold 스타일을 씁니다. | 글자 크기를 바꾸는 데 쓰지 않습니다. |
| `level` | Heading의 제목 계층. `1`부터 `6` | 필수 | 문서 구조에 맞는 제목 요소를 고릅니다. | 시각 크기를 정하는 데 쓰지 않습니다. |
| `level` | EmptyState 제목의 계층. `1`부터 `6` | 필수 | 문서 구조에 맞는 제목 요소를 고릅니다. | 제목의 시각 크기를 정하는 데 쓰지 않습니다. |
| `level` | Section 제목의 계층. `1`부터 `6` | 필수 | 문서 구조에 맞는 제목 요소를 고릅니다. | 제목의 시각 크기를 정하는 데 쓰지 않습니다. |
| `columns` | Table의 고유 id, 머리말, 정렬, 행 머리말 여부가 담긴 열 배열 | 필수 | 열의 순서와 의미를 지정합니다. | 본문 행을 넣는 데 쓰지 않습니다. |
| `ratio` | AspectRatio와 Thumbnail에서 사용할 가로세로 비율 | `1/1` | 미디어 영역의 비율을 예약합니다. | 원본 미디어를 변형하는 데 쓰지 않습니다. |
| `columns` | Grid의 같은 너비 열 수. `1`부터 `4` | `2` | 항목을 정해진 열 수에 맞춰 배치합니다. | 뷰포트에 따른 열 변경에 쓰지 않습니다. |
| `as` | Grid를 렌더할 요소. `'div' \| 'ul' \| 'ol'` | `div` | 목록이면 `ul` 또는 `ol`을 고릅니다. | ARIA grid 위젯에 쓰지 않습니다. |
| `actions` | FormLayout의 마지막 동작 줄 | 기본 없음 | 폼 동작을 필드 다음에 배치합니다. | 제출 처리를 설정하는 데 쓰지 않습니다. |
| `action` | Section의 머리말 동작 자리 | 기본 없음 | 구획 제목 곁에 동작을 배치합니다. | 구획 전체에 동작을 연결하는 데 쓰지 않습니다. |
| `direction` | Stack과 MetadataList의 배치 방향. `'vertical' \| 'horizontal'` | `vertical` | 자식을 한 방향으로 쌓습니다. | 키보드 이동 방향을 지정하는 데 쓰지 않습니다. |
| `gap` | Stack, FormLayout, Grid, Section, MetadataList 자식 사이 간격 토큰 단계 | `100` | 같은 Stack, FormLayout, Grid, Section, MetadataList 안에서 균일하게 간격을 둡니다. | 컨테이너 바깥 여백에 쓰지 않습니다. |
| `align` | Stack의 교차축 정렬. `'start' \| 'center' \| 'end' \| 'stretch'` | `stretch` | 배치 방향과 직교하는 축으로 맞춥니다. | 소스 순서를 바꾸는 데 쓰지 않습니다. |
| `orientation` | `'horizontal' \| 'vertical'` | RadioGroup은 `vertical`, Divider와 Toolbar는 `horizontal` | RadioGroup과 Toolbar의 배치와 키보드 이동 방향을 정합니다. 의미 있는 Divider의 방향은 `aria-orientation`으로 전달합니다. | 단순 정렬 전용 prop으로 쓰지 않습니다. |
| `items`, `current` | Outline의 중첩된 페이지 내 링크 목록과 현재 링크의 해시 | 목록은 필수입니다. 현재 위치는 선택입니다. | 한 페이지의 제목 계층과 현재 위치를 표시합니다. | 여러 페이지의 경로를 표시하는 데 쓰지 않습니다. |
| `items`, `overflowLabel` | OverflowList의 고유 id가 있는 항목과 `{count}`를 포함한 문구 | 둘 다 필수입니다. | 가용 폭에 따라 숨긴 항목의 수를 보조 기술에 전달합니다. | 전체 목록의 표시 상한을 정하지 않습니다. |
| `renderOverflow` | OverflowList의 숨긴 항목을 받는 렌더 함수 | 개수만 표시합니다. | 더 보기 버튼 등 숨긴 항목을 다루는 UI를 제공합니다. | 가로로 보이는 항목은 바꾸지 않습니다. |
| `shape` | `'square' \| 'round'` | `square` | IconButton의 외곽 형태를 정합니다. | 동작 의미나 아이콘 종류를 나타내지 않습니다. |
| `shape` | `'text' \| 'rectangle' \| 'circle'` | `text` | Skeleton이 차지할 콘텐츠의 모양을 정합니다. | 불러오기 상태를 바꾸는 데 쓰지 않습니다. |
| `maxVisible` | 표시 상한을 나타내는 양의 정수 | 모두 표시합니다. | AvatarGroup에서 앞에서부터 표시할 Avatar 수를 정합니다. | 사용자가 펼치는 동작을 설정하지 않습니다. |
| `value` | 묶음에서 버튼을 식별하는 고유하고 비어 있지 않은 문자열 | 단독 ToggleButton에서는 생략합니다. | Tooltip으로 감싼 경우에도 ToggleButtonGroup 안의 각 ToggleButton에 지정합니다. 값은 묶음 안에서 겹치지 않게 합니다. | 현재 선택 상태를 나타내지 않습니다. |
| `id` | 비어 있지 않고 목록에서 고유한 항목 key | 필수 | SelectItem과 MenuItem을 식별하고 Tab과 TabPanel을 연결합니다. | 표시 순서나 label로 대신하지 않습니다. |
| `alt` | Thumbnail 이미지의 대체 텍스트 | 필수 | 이미지가 전달하는 정보를 쓰고 장식용이면 빈 문자열을 명시합니다. | 파일 이름으로 대신하지 않습니다. |
| `fallback` | Thumbnail에 이미지가 없을 때 표시할 텍스트 | `alt` | 주소가 없거나 불러오기 실패 시 사용합니다. | 이미지 위에 덧붙이는 설명으로 쓰지 않습니다. |
| `date` | Timestamp가 표시할 Date 또는 ISO 문자열 | 필수 | 날짜 또는 시각을 지정합니다. | 지역화된 표시 문자열을 입력으로 쓰지 않습니다. |
| `format` | Timestamp의 날짜, 날짜와 시각, 상대 시간 형식 | `date` | 표시할 시간 정밀도와 기준을 고릅니다. | 기계가 읽는 날짜 값을 변경하지 않습니다. |
| `referenceTime` | Timestamp의 상대 시간 기준 날짜 또는 시각 | 상대 시간에 필수입니다. | 입력 시각과의 차이를 계산합니다. | 절대 시각 표시에 쓰지 않습니다. |
| `locale`, `timeZone` | Timestamp 표시의 로캘과 시간대 | `en-US`, `UTC` | 날짜와 시각을 읽는 지역과 기준 시간대를 지정합니다. | 입력의 시간대 오프셋을 대신하지 않습니다. |

스타일 축은 컴포넌트 종류에 따라 정합니다.

1. 동작 컴포넌트(Button, IconButton)는 `variant` 하나로 고릅니다. 값은 `primary`, `secondary`, `quiet`, `destructive`이며 `primary`는 한 영역에 하나만 둡니다. IconButton은 `destructive`를 두지 않습니다. 아이콘만 있는 위험 동작은 잘못 누르기 쉬워서 label이 있는 Button을 씁니다.
2. 상태 표시 컴포넌트(Badge, Tag, Alert)는 `variant`와 `tone`을 함께 씁니다. 면 처리와 의미색이 독립적으로 조합되기 때문입니다.
3. 색이 의미를 갖지 않는 컴포넌트(Checkbox, Radio, Switch)에는 색 축을 두지 않습니다.

새 값은 실제 화면 사례가 생겼을 때만 추가합니다. 결정 배경은 [Action style 결정](../decisions/action-style.md)에 있습니다.

컴포넌트마다 실제 사용 사례와 시각 정의가 있는 값과 조합만 공개합니다. 현재 React와 다른 값은 아래 「React differences」 표에 적습니다.

### Conditions and persistent state

| 이름 | 값과 기본값 | 사용 | 사용하지 않는 조건 |
| --- | --- | --- | --- |
| `disabled` | boolean, `false` | 사용할 수 없는 interactive component에 씁니다. | hover나 focus 같은 순간 상태를 대신하지 않습니다. |
| `readOnly` | boolean, `false` | 값을 바꾸지 못하지만 focus할 수 있는 field와 choice control에 씁니다. | 안정적인 read-only 동작이 없는 컴포넌트에는 추가하지 않습니다. |
| `required` | boolean, `false` | 제출 전에 값이 필요한 form control에 씁니다. | 즉시 적용되는 Switch, Button, Dialog에는 쓰지 않습니다. |
| `invalid` | boolean, `false` | 검증에 실패한 form control에 씁니다. | 시각적 강조나 warning status를 대신하지 않습니다. `errorMessage`와 함께 씁니다. |
| `pending` | boolean, `false` | 비동기 action 중인 Button과 IconButton에 씁니다. | 모든 loading 표현이나 field validation에 일반화하지 않습니다. |
| `urgent` | boolean, 기본 `false` | 즉시 알려야 하는 Banner와 Toast를 `alert`로 읽습니다. | 일반 안내에는 기본값을 유지합니다. |
| `indeterminate` | boolean, `false` | 일부 하위 항목만 선택된 Checkbox에 씁니다. | 별도 form value나 일반 mixed style로 쓰지 않습니다. |
| `value`, `onValueChange` | 값과 변경 알림 | text, NumberField, Select, RadioGroup, SegmentedControl, Tabs의 현재 값을 다룹니다. | boolean 선택이나 overlay 열림 상태에 쓰지 않습니다. |
| `value`, `maxValue` | ProgressBar의 현재 진행량과 양의 유한한 최댓값. 진행량 기본 없음, 최댓값 기본 `100` | 0부터 최댓값까지 작업의 진행량을 표시합니다. 진행량을 모르면 `value`를 생략합니다. | 입력값이나 변경 알림으로 쓰지 않습니다. |
| `page`, `pageCount`, `onPageChange` | Pagination의 1부터 시작하는 현재 페이지, 전체 페이지 수, 변경 알림 | 같은 영역에서 페이지 단위로 나눈 결과를 탐색합니다. | 결과가 비어 있거나 목적지가 별도 URL일 때는 쓰지 않습니다. |
| `value`, `onValueChange` | Slider는 숫자, ComboBox는 선택 항목의 ID 또는 `null` | 현재 값과 변경 알림을 연결합니다. | 여러 값을 한 번에 지정하지 않습니다. |
| `value`, `defaultValue`, `onValueChange` | 켜진 값의 배열과 변경 알림 | ToggleButtonGroup에서 여러 버튼의 선택을 관리합니다. | 버튼 하나의 선택 여부에는 checked를 씁니다. |
| `selectionMode` | `single`, `multiple`. 기본값 없음 | SelectableCardGroup에서 한 장 또는 여러 장을 고릅니다. | 단독 카드의 선택 여부에 쓰지 않습니다. |
| `value`, `defaultValue`, `onValueChange` | 단일 선택 값은 문자열 또는 `null`, 다중 선택 값은 문자열 배열 | SelectableCardGroup에서 선택을 관리합니다. 묶음 안의 SelectableCard는 자신의 문자열 `value`로 선택지를 식별합니다. | 단독 카드는 `checked`, `defaultChecked`, `onCheckedChange`를 씁니다. |
| `checked`, `onCheckedChange` | boolean과 변경 알림 | Checkbox, Switch, 단독 ToggleButton의 선택 여부를 다룹니다. | Select나 RadioGroup의 선택 key에 쓰지 않습니다. |
| `open`, `onOpenChange` | boolean과 변경 알림 | Dialog, Popover, Menu의 열림 여부를 다룹니다. | 단순 visibility나 interaction 상태에 쓰지 않습니다. |

NumberField의 빈 값은 `0`이 아니라 빈 값입니다. 선택 key는 SelectItem의 `id`와 RadioOption의 `value`로 정합니다.

### Content and accessibility

| 이름 | 값과 기본값 | 사용 | 사용하지 않는 조건 |
| --- | --- | --- | --- |
| `children` | 텍스트 또는 rich content | 각 컴포넌트가 허용하는 label과 콘텐츠에 씁니다. | 보임 여부를 위한 `showChildren`을 만들지 않습니다. |
| `label` | 필수 텍스트 또는 rich content | Field, Select, TextField, TextArea, NumberField, RadioGroup에 씁니다. | placeholder나 주변 문맥으로 대신하지 않습니다. |
| `labelHidden` | boolean, 기본 `false` | TextArea의 `label`을 화면에서 숨기고 접근 가능한 이름으로만 남깁니다. 마이크·보내기 버튼이 붙은 입력 막대처럼 둘레가 칸의 뜻을 보여 줄 때 씁니다. | `label`을 빼거나 `placeholder`로 이름을 대신하는 데 쓰지 않습니다. 칸이 여러 개인 form에서는 숨기지 않습니다. |
| `placeholder` | 텍스트, 기본 없음 | Select, TextField, TextArea의 입력 예시에 씁니다. | label이나 입력 조건 설명을 대신하지 않습니다. |
| `label` | FormLayoutGroup의 비어 있지 않은 텍스트 | 관련 필드를 묶는 이름을 지정합니다. | 개별 필드의 이름을 대신하지 않습니다. |
| `label` | MetadataListItem의 비어 있지 않은 텍스트 | 메타데이터 값에 이름을 지정합니다. | 값을 대신하지 않습니다. |
| `label` | Slider는 필수 텍스트 또는 rich content, ComboBox는 비어 있지 않은 텍스트 | 값 입력에 보이는 이름을 연결합니다. | placeholder로 대신하지 않습니다. |
| `placeholder` | ComboBox 검색 입력 예시, 기본 없음 | 입력 전에 예시를 보여 줍니다. | 필수 레이블로 쓰지 않습니다. |
| `emptyMessage` | 비어 있지 않은 필수 텍스트 | ComboBox에 검색 결과가 없을 때 표시합니다. | 입력 오류 메시지로 쓰지 않습니다. |
| `completeLabel` | 비어 있지 않은 필수 텍스트 | Stepper에서 완료한 단계의 이름 뒤에 보조 기술이 읽습니다. | 현재나 남은 단계에는 붙이지 않습니다. |
| `description` | rich content, ListItem과 SelectableCard는 `string`, 기본 없음 | field와 choice control의 설명, ListItem과 SelectableCard의 보조 설명에 씁니다. | 주 글자, label, 오류 메시지를 반복하지 않습니다. |
| `description` | EmptyState의 보조 설명 문자열, 기본 없음 | 콘텐츠가 비어 있는 이유나 다음 행동을 보충합니다. | 제목을 반복하지 않습니다. |
| `caption` | Table의 비어 있지 않은 제목 문자열 | 표와 스크롤 영역에 이름을 제공합니다. | 열 머리말을 대신하지 않습니다. |
| `previousLabel`, `nextLabel`, `getPageLabel` | Pagination 버튼 이름. 기본 `Previous`, `Next`, 번호를 받아 `Page 3`처럼 반환하는 함수 | 탐색 버튼의 이름을 서비스 언어에 맞춥니다. | 탐색 영역 자체의 이름을 대신하지 않습니다. |
| `description` | Section의 보조 설명 문자열, 기본 없음 | 구획 제목 아래에 설명을 표시합니다. | 제목을 반복하지 않습니다. |
| `title` | Section의 보이는 제목 문자열, 기본 없음 | 구획의 이름과 보이는 제목을 연결합니다. | 구획의 본문을 넣는 데 쓰지 않습니다. |
| `title` | EmptyState의 비어 있지 않은 제목 문자열 | 비어 있는 영역의 이유나 상태를 표시합니다. | 설명이나 행동을 대신하지 않습니다. |
| `errorMessage` | rich content, 기본 없음 | `invalid` 상태를 설명합니다. | `invalid` 없이 일반 helper text로 쓰지 않습니다. |
| `leading`, `trailing` | 표시용 콘텐츠, 기본 없음 | ListItem 글자의 앞이나 뒤에 배치합니다. | 줄에 동작을 연결하는 데 쓰지 않습니다. |
| `leadingIcon`, `trailingIcon` | 아이콘, 기본 없음 | Button label의 앞이나 뒤에 배치합니다. | 별도의 `show*` boolean으로 보임을 제어하지 않습니다. |
| `icon` | 필수 아이콘 | IconButton에 씁니다. | 접근 가능한 이름 없이 쓰지 않습니다. |
| `pendingLabel` | 비어 있지 않은 텍스트, 기본 `Loading` | Button 진행 상태의 이름으로 씁니다. | 보이는 Button label을 대체하지 않습니다. |
| `dismissLabel` | string | Banner와 Toast의 닫기 버튼 이름입니다. | 닫기 버튼이 없는 Banner에는 지정하지 않습니다. |
| `name` | 비어 있지 않은 텍스트 | Avatar의 접근 가능한 이름과 머리글자를 정합니다. | 이미지 주소를 넣는 데 쓰지 않습니다. |
| `src` | 이미지 URL, 기본 없음 | Avatar와 Thumbnail의 이미지 원천을 지정합니다. | 이동할 목적지를 넣는 데 쓰지 않습니다. |
| `items` | 상위 경로의 링크 데이터 배열 | Breadcrumb에 상위 경로를 바깥부터 안쪽 순서로 지정합니다. | 현재 페이지를 넣는 데 쓰지 않습니다. |
| `current` | 비어 있지 않은 텍스트 | Breadcrumb의 현재 페이지 이름을 표시합니다. | 링크의 목적지를 넣는 데 쓰지 않습니다. |
| `items`, `current` | 고유한 단계 이름 목록과 현재 단계 이름 | Stepper에서 순서와 현재 위치를 표시합니다. | 단계 이동 동작을 연결하지 않습니다. |
| `title` | 비어 있지 않은 텍스트 | AccordionItem의 보이는 제목과 버튼 이름을 정합니다. | 펼친 구역의 본문을 넣는 데 쓰지 않습니다. |
| 접근 가능한 이름 | 텍스트. IconButton은 필수 | Button 계열의 이름을 제공합니다. | 보이는 label이 있으면 이름을 중복하지 않습니다. |
| `overflowLabel` | 나머지 개수를 읽는 문구, `{count}`에 개수를 넣습니다. | AvatarGroup에 maxVisible을 지정할 때 서비스 언어로 제공합니다. | 화면에 보이는 +N 형식을 바꾸지 않습니다. |

Checkbox, Switch, RadioOption의 `children`은 보이는 단일 label이므로 텍스트를 씁니다. SelectItem의 rich content가 텍스트가 아니면 검색과 보조 기술용 `textValue`를 지정합니다.

서버 컴포넌트에서 전달할 수 있도록 AvatarGroup의 `overflowLabel`은 함수 대신 문자열로 받습니다.

### Action and interaction

| 이름 | 값과 기본값 | 사용 | 사용하지 않는 조건 |
| --- | --- | --- | --- |
| `onPress` | action, 기본 없음 | Button, IconButton, MenuItem, ClickableCard의 동작을 연결합니다. | 링크 이동에 쓰지 않습니다. |
| `onDismiss` | `() => void` | Banner에 닫기 버튼을 추가하고 닫기 요청을 전달합니다. | Banner가 닫힐 때만 호출합니다. |
| `onDismiss`, `dismissLabel` | 함수와 비어 있지 않은 지우기 버튼 이름 | Tag에서 지우기 요청을 처리할 때 함께 지정합니다. | 표시 전용 Tag에는 지정하지 않습니다. |
| `duration` | 밀리초, 기본 5,000 | Toast의 자동 닫힘 시간을 정합니다. | 보조 동작이 있는 Toast에는 적용하지 않습니다. |
| `action` | `{ label: string; onPress: () => void }`, 기본 없음 | Toast의 보조 동작을 연결합니다. | 닫기 버튼을 대신하지 않습니다. |
| `minValue`, `maxValue`, `step` | 숫자, 기본 없음 | NumberField의 입력 범위를 정합니다. | 식별자에 쓰지 않습니다. |
| `minValue`, `maxValue`, `step` | 숫자, Slider 기본값은 각각 `0`, `100`, `1` | Slider의 입력 범위와 값 간격을 정합니다. | 여러 값의 범위를 선택하는 데 쓰지 않습니다. |
| `formatOptions` | locale에 맞는 숫자 표시 규칙, 기본 없음 | NumberField의 숫자 표시를 정합니다. | 통화나 단위 문자열을 직접 붙이지 않습니다. |
| `rows` | 처음 표시할 줄 수, 기본 `4` | TextArea의 높이를 정합니다. | 입력 가능한 줄 수 제한으로 쓰지 않습니다. |
| `resize` | `'vertical' \| 'none'`, 기본 `vertical` | TextArea를 사용자가 끌어서 높이를 바꿀지 정합니다. 화면이 `rows`로 높이를 정하는 입력 막대나 시트에서는 `none`을 씁니다. | 입력 길이나 줄 수 제한으로 쓰지 않습니다. |
| `rows` | Table의 행 데이터 배열, 필수 | 행별 고유 id와 열 순서에 맞춘 셀을 지정합니다. | 표시할 행 수나 표 높이를 설정하는 데 쓰지 않습니다. |

- hover, pressed, focus, filled는 runtime이 계산합니다. public `state`나 상태별 boolean prop을 만들지 않습니다.
- TextField, TextArea, ComboBox의 입력과 NumberField의 숫자 입력에 초점이 들어오면 `border/selected` 테두리로 입력 중임을 표시합니다. NumberField는 입력을 둘러싼 그룹에 테두리를 그립니다.
- Select는 목록이 열려 있을 때 트리거에 `border/selected` 테두리를 그립니다. 이 상태는 옵션 선택 여부와 별개입니다.
- 오류가 있는 입력은 초점이 있거나 Select 목록이 열려 있을 때도 오류 테두리 색을 유지합니다. 입력 중 테두리 두께는 `border/width/selected`를 씁니다.
- Button, Select 트리거, NumberField의 증감 버튼, ComboBox 버튼처럼 글자를 입력하지 않는 조작 요소는 키보드 포커스에 `border/focus` 링을 표시합니다. 바깥 링의 간격은 `spacing/050`을 씁니다. 그룹에 잘리는 NumberField 증감 버튼의 링은 버튼 안쪽에 그립니다.
- TextField, TextArea, ComboBox의 입력과 NumberField의 그룹도 키보드로 초점이 들어오면 같은 `border/focus` 바깥 링을 표시합니다. 입력 중 테두리와 함께 보이며, 마우스로 누르거나 터치해 초점을 주면 링은 표시하지 않습니다. 키보드 포커스 판정은 React Aria를 따릅니다.
- SelectableCard도 키보드 포커스에 같은 `border/focus` 바깥 링을 표시합니다. 선택 테두리는 그대로 두고 링을 함께 보여 줍니다.
- `disabled`와 `pending` 상태에서는 action이 실행되지 않습니다.
- 위치에는 `leading`, `trailing`을 씁니다. `left`, `right`를 public prop으로 만들지 않습니다.

## Platform translations

### React

현재 public 구현은 `@canon/react`입니다. 각 component 문서가 실제로 지원하는 prop과 사용 예시를 설명합니다. React Aria Components의 전체 props를 그대로 상속하지 않습니다.

#### React differences

공통 계약을 아직 React에 옮기지 않은 항목입니다. 각 컴포넌트 문서는 현재 React 값을 설명합니다. 반경 단계는 [Color의 radius 표](./color.md)를 따릅니다. Button과 IconButton 행의 Figma 값은 2026-11-23에 Canon Figma 파일에서 직접 읽었습니다. 입력의 좌우 여백은 2026-12-25에 공유된 Figma 값을 기록합니다.

| 항목 | 공통 계약 | 현재 React | Figma | 상태 |
| --- | --- | --- | --- | --- |
| Button `variant` | `primary`, `secondary`, `quiet`, `destructive`. 기본 `secondary` | 계약과 같음 | 같은 네 값. 기본 `primary` | Figma 기본값만 다름 |
| IconButton `variant` | `primary`, `secondary`, `quiet`. 기본 `secondary` | 계약과 같음 | 계약과 같음. 기본 `primary` | Figma 기본값만 다름 |
| Button과 IconButton 기본 `size` | `lg` | 계약과 같음 | `xl` | Figma 기본값만 다름 |
| Button 아이콘 | `leadingIcon`, `trailingIcon` 콘텐츠로 표현 | 계약과 같음 | `showLeadingIcon`, `showTrailingIcon` boolean | Figma authoring 전용 |
| TextField, TextArea, Select의 `xl` 좌우 여백 | 컴포넌트별 크기 정의를 따름 | 16px | 12px | Figma 좌우 여백만 다름 |

Button과 IconButton 외 컴포넌트의 Figma는 Chakra UI에서 가져온 초안이며 디자인 정리 전입니다. 표에서 확인한 항목 외의 값은 아직 비교 기준으로 쓰지 않습니다.

React는 2026-11-23에 기본값을 반영했습니다. Figma도 같은 날 `tone`을 없애고 네 variant로 다시 묶었습니다. Figma 기본값은 component set의 왼쪽 위 variant로 정해지므로 정렬 규칙상 `primary`, `xl`로 표시됩니다.

- boolean prop은 `disabled`처럼 제품 의미를 쓰고, React Aria 이름인 `isDisabled`와 `isSelected`는 내부에서 처리합니다.
- action은 `onPress`로 노출합니다. native `onClick`은 공개하지 않습니다.
- 텍스트는 `string`, rich content는 `ReactNode`, 아이콘은 `ReactElement`를 사용합니다.
- React Aria의 선택·열림 상태 이름은 Canon prop으로 번역하며 원래 이름을 public interface로 노출하지 않습니다.

#### Initial values and state flow

| 이름 | 대응하는 현재 값과 변경 알림 | 생략 기본값 |
| --- | --- | --- |
| `defaultValue` | `value`, `onValueChange` | 빈 값 또는 미선택. Tabs는 첫 사용 가능한 탭입니다. |
| `defaultValue` (Accordion) | 없음 | 모든 구역을 접은 채로 시작합니다. |
| `defaultChecked` | `checked`, `onCheckedChange` | `false` |
| `defaultOpen` | `open`, `onOpenChange` | `false` |

controlled 값과 default 값은 함께 받지 않습니다. `readOnly`인 controlled field와 choice control은 변경 알림을 받지 않습니다.

#### Native form, focus, and extra props

| 이름 | 타입과 기본값 | 지원 범위와 조건 |
| --- | --- | --- |
| `type`, `form`, `name`, `value` | Button type은 `'button' \| 'submit' \| 'reset'`, 기본 `button`; 나머지는 `string \| undefined` | Button의 native form 연결입니다. submit일 때만 type을 바꿉니다. |
| `form`, `name` | `string \| undefined` | 검증된 form field와 choice control에서 지원합니다. |
| 제출용 `value` | `string \| undefined`, 생략하면 native 기본값 `on` | Checkbox와 Switch에 사용합니다. `checked`와 구분합니다. |
| `id` | `string \| undefined` | Button, IconButton, Heading의 DOM id입니다. |
| `autoFocus` | `boolean \| undefined`, 기본 `false` | Button, IconButton, Select, TextField에서 지원합니다. |
| `onFocus`, `onBlur` | React Aria focus handler | Select와 TextField에서 지원합니다. |
| `aria-label`, `aria-labelledby`, `aria-describedby` | `string \| undefined` | Button과 IconButton에서 지원합니다. IconButton은 `aria-label`이 필수입니다. TabList와 SegmentedControl은 `aria-label` 또는 `aria-labelledby`로 그룹 이름을 정하며 SegmentedControl은 둘 중 하나가 필수입니다. Popover는 트리거와 다른 패널 이름을 `aria-label`로 지정합니다. |
| `aria-label`, `aria-labelledby` | `string \| undefined` | ButtonGroup, ToggleButtonGroup, AvatarGroup의 이름으로 둘 중 하나가 필수입니다. |
| `className` | `string \| undefined` | Button과 IconButton에서 지원합니다. |
| `href` | 비어 있지 않은 문자열 | Link와 ClickableCard의 목적지를 지정합니다. |
| `target` | `'_self' \| '_blank'` | Link를 현재 탭이나 새 탭에서 엽니다. |
| `newWindowLabel` | 비어 있지 않은 문자열 | Link가 새 탭을 열 때 서비스 언어로 작성한 안내를 접근 가능한 이름에 덧붙입니다. |
| `source` | 비어 있지 않은 문자열 | Blockquote 인용문 뒤에 출처를 표시합니다. |
| `aria-label`, `aria-hidden` | 비어 있지 않은 문자열 또는 true | StatusDot의 이름을 지정하거나, 옆 글자가 같은 상태를 설명할 때 장식용으로 숨깁니다. 둘 중 하나가 필수입니다. |
| `aria-hidden` | boolean | 장식용 Spinner와 Divider의 보조 기술 노출을 막습니다. |
| `aria-hidden` | boolean | 같은 이름이 주변에 있는 장식용 Avatar를 보조 기술에서 숨깁니다. |
| `aria-label` | 비어 있지 않은 텍스트 | Breadcrumb의 내비게이션 이름으로 필수입니다. |
| `autoComplete`, `inputMode`, `pattern`, `minLength`, `maxLength` | native input props | TextField의 검증된 allowlist에서 지원합니다. |
| `type` | `'text' \| 'search' \| 'email' \| 'password' \| 'url' \| 'tel'`, 기본 `text` | TextField 입력 종류입니다. 숫자 입력에는 NumberField를 씁니다. |
| `textValue` | `string \| undefined` | 텍스트가 아닌 SelectItem 콘텐츠에 지정합니다. |
| `trigger` | React button element | Popover, Tooltip, Menu에 native button, Button 또는 IconButton을 연결합니다. Tooltip에는 ToggleButton도 연결할 수 있습니다. |
| `trigger` | href가 있는 HTML 링크 | HoverCard의 미리 보기를 여는 링크를 지정합니다. |
| `closeOnInteractOutside`, `closeOnEscape` | boolean, 각각 기본 `false`, `true` | Dialog 닫힘 동작을 정합니다. |

검증하지 않은 React Aria 또는 native prop은 지원 범위에 추가하지 않습니다.

#### Dialog composition

- `DialogTrigger`에는 트리거(native `button` 또는 Canon `Button`)와 `Dialog`를 이 순서로 넣습니다.
- Dialog의 제목, 설명, 본문, 푸터는 각각 rich `children`으로 구성합니다.
- `DialogClose`의 `children`은 선택 사항입니다. 생략하면 닫기 아이콘을 표시하며 `aria-label`을 지정합니다.

### iOS and Android

모바일은 Button, IconButton, Checkbox, Switch, TextField를 구현했습니다(SwiftUI `CanonUI`, Compose `canon.ui`). 번역 원칙은 [Mobile foundation 결정](../decisions/mobile-foundation.md)이 정하고, 아직 구현하지 않은 컴포넌트의 signature는 [Mobile components 결정](../decisions/mobile-components.md)이 정합니다. 컴포넌트를 구현하면 이 절에 표를 추가합니다.

- 지원 범위는 SwiftUI와 Compose이며 최소 버전은 iOS 16과 Android minSdk 26입니다.
- 잘못된 사용은 가능한 한 타입으로 막습니다. 런타임 검사는 debug assertion으로 두고 production crash를 만들지 않습니다.
- 컴포넌트는 [Mobile tokens 결정](../decisions/mobile-tokens.md)의 생성 토큰을 `CanonTheme` 진입점으로만 읽습니다.
- 모바일 구현의 치수, 상태 색, pending 표시, 아이콘, 필수 문구는 [Mobile components 결정](../decisions/mobile-components.md)의 Button 절, Checkbox와 Switch 절, TextField 절이 정합니다.
- Checkbox의 체크·혼합 아이콘은 모바일에서 Phosphor `bold`로 그립니다. [Icons](./icons.md)의 컨트롤 안 `bold` 규칙과 같습니다. React는 아직 regular weight로 그립니다.

#### Button

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `children` | `_ label: String` | `label: String` |
| `onPress` | trailing `action` closure | `onClick` |
| `variant` | `CanonButtonVariant` `.primary/.secondary/.quiet/.destructive`, 기본 `.secondary` | `CanonButtonVariant` `Primary/Secondary/Quiet/Destructive`, 기본 `Secondary` |
| `size` | `CanonButtonSize` `.sm/.md/.lg`, 기본 `.lg` | `CanonButtonSize` `Sm/Md/Lg`, 기본 `Lg` |
| `leadingIcon`, `trailingIcon` | `Image?` | `Painter?` |
| `disabled` | `.disabled()` | `enabled` |
| `pending`, `pendingLabel` | `Bool`, `String = "Loading"` | 같음 |

```swift
CanonButton(_ label: String, variant: CanonButtonVariant = .secondary, size: CanonButtonSize = .lg,
            leadingIcon: Image? = nil, trailingIcon: Image? = nil,
            pending: Bool = false, pendingLabel: String = "Loading", action: @escaping () -> Void)
```

```kotlin
@Composable fun CanonButton(onClick: () -> Unit, label: String, modifier: Modifier = Modifier,
    enabled: Boolean = true, variant: CanonButtonVariant = CanonButtonVariant.Secondary,
    size: CanonButtonSize = CanonButtonSize.Lg, leadingIcon: Painter? = null,
    trailingIcon: Painter? = null, pending: Boolean = false, pendingLabel: String = "Loading")
```

- 의도적으로 없는 것: rich children, `xs`, `xl`(모바일 제공 여부 미정), `type`·`form`·`name`·`value`, `className`, `id`, `autoFocus`, `aria-*`. 링크 이동은 Button이 아니라 navigation API가 맡습니다.
- debug assertion(Compose는 debug check): `label`이 비어 있거나, `pending`일 때 `pendingLabel`이 비어 있으면 실패합니다. [Mobile components 결정](../decisions/mobile-components.md) 결정 13의 빈 문자열 검사입니다.

#### IconButton

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `icon` | `_ icon: Image`, 필수 | `icon: Painter`, 필수 |
| 접근 가능한 이름 | `accessibilityLabel: String`, 필수 init 인자 | `contentDescription: String`, non-null 필수 |
| `variant` | `CanonIconButtonVariant` `.primary/.secondary/.quiet`, 기본 `.secondary` | `CanonIconButtonVariant` `Primary/Secondary/Quiet`, 기본 `Secondary` |
| `shape` | `CanonIconButtonShape` `.square/.round`, 기본 `.square` | `Square/Round`, 기본 `Square` |
| `size`, `disabled`, `pending`, `pendingLabel`, `onPress` | Button과 같습니다 | Button과 같습니다 |

```swift
CanonIconButton(_ icon: Image, accessibilityLabel: String, variant: CanonIconButtonVariant = .secondary,
                shape: CanonIconButtonShape = .square, size: CanonButtonSize = .lg,
                pending: Bool = false, pendingLabel: String = "Loading", action: @escaping () -> Void)
```

```kotlin
@Composable fun CanonIconButton(onClick: () -> Unit, icon: Painter, contentDescription: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, variant: CanonIconButtonVariant = CanonIconButtonVariant.Secondary,
    shape: CanonIconButtonShape = CanonIconButtonShape.Square, size: CanonButtonSize = CanonButtonSize.Lg,
    pending: Boolean = false, pendingLabel: String = "Loading")
```

- 이름 없는 IconButton은 init과 함수 signature에서 만들 수 없습니다. 빈 문자열과 공백만 있는 이름은 debug assertion입니다.
- 의도적으로 없는 것: 보이는 label, `leadingIcon`, `trailingIcon`, nullable 이름, `destructive`. 아이콘만 있는 위험 동작은 label이 있는 Button을 씁니다.

#### Checkbox

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `children` | `_ label: String` | `label: String` |
| `checked`, `onCheckedChange` | `checked: Binding<Bool>` | `checked: Boolean`, `onCheckedChange: (Boolean) -> Unit` |
| `indeterminate` | `Bool = false` | 같음 |
| `description` | `String?` | `String?` |
| `required` | `Bool = false` | 같음 |
| `invalid`, `errorMessage` | `validation: CanonValidation = .valid` | `validation: CanonValidation = CanonValidation.Valid` |
| `disabled` | `.disabled()` | `enabled` |
| `readOnly` | 없음 | 없음 |

```swift
CanonCheckbox(_ label: String, checked: Binding<Bool>, indeterminate: Bool = false,
              description: String? = nil, required: Bool = false, validation: CanonValidation = .valid)
```

```kotlin
@Composable fun CanonCheckbox(checked: Boolean, onCheckedChange: (Boolean) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, indeterminate: Boolean = false,
    description: String? = null, required: Boolean = false, validation: CanonValidation = CanonValidation.Valid)
```

- 탭은 `!checked`를 씁니다. `indeterminate` 해제와 하위 항목 갱신은 호출자가 합니다. 세 번째 값 타입(`ToggleableState`)을 public으로 받지 않습니다.
- 접근성: iOS는 [Mobile foundation 결정](../decisions/mobile-foundation.md)대로 button trait과 `accessibilityValue`(checked, unchecked, mixed)이고, Compose는 `triStateToggleable(role = Role.Checkbox)`입니다.
- 의도적으로 없는 것: `readOnly`, `name`·`value`·`form`, `defaultChecked`.

#### Switch

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `children` | `_ label: String` | `label: String` |
| `checked`, `onCheckedChange` | `checked: Binding<Bool>` | `checked`, `onCheckedChange` |
| `description` | `String?` | `String?` |
| `disabled` | `.disabled()` | `enabled` |

```swift
CanonSwitch(_ label: String, checked: Binding<Bool>, description: String? = nil)
```

```kotlin
@Composable fun CanonSwitch(checked: Boolean, onCheckedChange: (Boolean) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, description: String? = null)
```

- 의도적으로 없는 것: `required`, `validation`, `readOnly`. React의 `required`·`invalid`·`errorMessage` 미지원과 같고 `readOnly`는 [Mobile components 결정](../decisions/mobile-components.md) 결정 11에 따라 없습니다.

#### TextField

| 공통 계약 | SwiftUI | Compose |
| --- | --- | --- |
| `label`, `placeholder`, `description` | `String`, `String?`, `String?` | 같음 |
| `value`, `onValueChange` | `text: Binding<String>` | `value: String`, `onValueChange: (String) -> Unit` |
| (React 번역 차용) `type` | `type: CanonTextFieldType`, `.text/.search/.email/.password/.url/.tel` | `CanonTextFieldType`, `Text/Search/Email/Password/Url/Tel` |
| `size`, `required`, `invalid`·`errorMessage` | `CanonFieldSize`, `Bool`, `CanonValidation` | 같음 |
| `readOnly` | `readOnly: Bool = false` | `readOnly: Boolean = false` |
| `disabled` | `.disabled()` | `enabled` |
| React `autoComplete` | native `.textContentType()`(field에 붙입니다) | 미정 |

`type`은 공통 계약이 아니라 위 「Native form, focus, and extra props」 표에 있는 React prop입니다. 모바일도 keyboard 종류, 자동 수정, secure entry를 고를 입력 종류가 필요하고 React의 값 집합이 두 플랫폼 keyboard 유형에 그대로 대응하므로 이름과 값 집합을 빌립니다.

```swift
CanonTextField(_ label: String, text: Binding<String>, type: CanonTextFieldType = .text,
    placeholder: String? = nil, description: String? = nil, size: CanonFieldSize = .md,
    required: Bool = false, readOnly: Bool = false, validation: CanonValidation = .valid)
```

```kotlin
@Composable fun CanonTextField(value: String, onValueChange: (String) -> Unit, label: String,
    modifier: Modifier = Modifier, enabled: Boolean = true, readOnly: Boolean = false,
    type: CanonTextFieldType = CanonTextFieldType.Text, placeholder: String? = null,
    description: String? = null, size: CanonFieldSize = CanonFieldSize.Md, required: Boolean = false,
    validation: CanonValidation = CanonValidation.Valid,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default, keyboardActions: KeyboardActions = KeyboardActions.Default)
```

- `type`은 keyboard, 자동 수정, secure entry를 정합니다. Compose는 `keyboardOptions.keyboardType`이 `KeyboardType.Unspecified`일 때만 `type`으로 채웁니다.
- SwiftUI는 keyboard와 IME 특성을 native modifier(`.submitLabel`, `.onSubmit`, `.textInputAutocapitalization`)로 받고, Compose는 Material과 같은 `keyboardOptions`, `keyboardActions`로 받습니다. 각 플랫폼 관례가 다르므로 맞추지 않습니다. 2026-11-22 구현에서 SwiftUI `.textContentType`, `.submitLabel`, `.focused`가 Canon field 내부 입력에 전달되고, Compose `Modifier.focusRequester`가 내부 입력에 focus를 옮기는 것을 테스트로 확인했습니다.
- SwiftUI read-only는 SwiftUI `TextField`에 편집 불가 모드가 없어 field 모양 안에 `textSelection(.enabled)` 텍스트로 그립니다. Compose는 native `readOnly`를 씁니다.
- 의도적으로 없는 것: `pattern`, `minLength`, `maxLength`, `inputMode`, prefix·suffix, clear button, password reveal, `name`·`form`. 길이 제한은 호출자가 binding이나 callback에서 처리합니다.
