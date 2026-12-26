---
verified: 2026-12-25
---
# Component authoring rules

이 문서는 컴포넌트의 공통 의미를 코드와 Figma에 옮길 때 적용하는 내부 규칙입니다. 공통 property 계약은 [Component Properties](../../foundations/properties.md)에서 확인합니다. 현재 React 사용법은 [Components](../../components/README.md), 제품 상황별 선택은 [Component selection guide](../../guides/README.md)에서 확인합니다.

## Property decisions

1. property 하나에는 의미 축 하나만 둡니다.
   - `variant`는 스타일을 정합니다. 동작 컴포넌트에서는 쓰임을, 상태 표시 컴포넌트에서는 면 처리를 뜻합니다.
   - `tone`은 상태 표시 컴포넌트의 의미색을 정합니다.
   - `size`는 밀도를 정합니다.
   - `shape`는 외곽 형태를 정합니다.
   - interaction 상태는 property로 만들지 않습니다.
2. property와 값을 추가하기 전에 제품 사용 사례와 각 값의 시각 차이를 확인합니다.
3. 기본값은 컴포넌트별로 정하고 모든 조합을 자동으로 만들지 않습니다.
4. 실제 디자인과 runtime에 있는 조합만 허용합니다.
   - Button과 IconButton은 `variant` 하나만 씁니다. 값은 `primary`, `secondary`, `quiet`, `destructive`이고 IconButton은 `destructive`를 두지 않습니다. 기본값은 `variant=secondary`, `size=lg`입니다.
   - 스타일 축 규칙은 [Component Properties](../../foundations/properties.md)를 따릅니다.
5. 콘텐츠의 존재 여부는 콘텐츠로 표현합니다. `showLeadingIcon`처럼 중복 boolean을 추가하지 않습니다.
6. hover, pressed, focus, filled는 runtime에서 파생합니다. public `state` prop으로 복사하지 않습니다.
7. React public API는 구현 파일, export, CSS, component 문서가 같은 값을 가리키는지 확인합니다. React Aria 전체 props를 상속하지 않습니다.
8. 컴포넌트 선택 기준은 `docs/components/<component>.md`의 `## 선택` 절이 정본입니다. 생성 대상은 절 안의 `### 언제 쓰나`, `### 쓰지 않는 경우` 한 줄 목록뿐입니다. 원천이 있는 기준만 쓰며, `### 쓰지 않는 경우`는 생략할 수 있습니다. `@canon/react` JSDoc의 `<!-- canon:selection -->` 영역은 이 절에서 생성한 사본이므로 손으로 고치지 않고 문서를 고친 뒤 `pnpm sync:comments`를 실행합니다. 문서가 있는 공개 컴포넌트는 이 영역이 있어야 `pnpm test:docs`를 통과합니다.

## Figma component set structure

- 가로축은 `size`이며 `xl`, `lg`, `md`, `sm`, `xs` 순으로 놓습니다.
- 세로축은 `default`, `hover`, `pressed`, `focus`, `disabled` 순입니다.
- disabled 행은 `interaction=default`, `disabled=true`로 둡니다. 나머지 interaction은 `disabled=false`입니다.
- 각 variant의 interaction 묶음을 마친 뒤 다음 variant를 놓습니다. Button 순서는 `primary`, `secondary`, `quiet`, `destructive`입니다.
- `tone`이 있는 상태 표시 컴포넌트는 tone을 variant 그룹 바깥에 둡니다.
- 실제 조합만 나열합니다. 빈 상태를 채우려고 존재하지 않는 variant를 만들지 않습니다.

## Figma layer naming

Figma의 이름은 코드의 이름을 그대로 옮깁니다. 표기가 같아야 Figma 레이어와 React 구현을 서로 찾을 수 있습니다.

### Components and properties

- component와 component set 이름은 React export 이름을 PascalCase 그대로 씁니다. 예: `ListItem`, `AccordionItem`.
- property 이름은 React prop 이름을 camelCase 그대로 씁니다. 값은 코드 값을 그대로 씁니다. 예: `variant=primary`, `size=lg`, `disabled=false`.
- 글자를 바꾸는 TEXT property도 그 글자를 채우는 prop 이름을 씁니다. 예: `children`, `label`, `errorMessage`.

### Layers

- 내용이 들어가는 레이어는 React prop 이름을 camelCase 그대로 씁니다. 예: `leadingIcon`, `children`, `description`.
- 그 밖의 구조 레이어는 CSS 파트 이름을 camelCase로 씁니다. 파트 이름은 `canon-<component>-<part>` 클래스의 `<part>`입니다. 예: `canon-button-label`은 `label`, `canon-progress-bar-indicator`는 `indicator`.
- 다른 컴포넌트의 클래스를 빌려 쓴 요소도 그 클래스의 `<part>`만 씁니다. 예: `canon-text-field-input`은 `input`.
- 레이어를 묶는 구조는 TSX의 DOM 구조를 따릅니다. 코드에 없는 묶음 레이어를 만들지 않습니다.
- `Frame 1`, `Rectangle`처럼 Figma가 붙인 기본 이름을 남기지 않습니다.
- kebab-case, 공백, 대문자로 시작하는 레이어 이름을 쓰지 않습니다. 다른 컴포넌트 인스턴스만 예외입니다.

### When the code has no part name

| 경우 | 이름 | 예 |
| --- | --- | --- |
| 클래스 없는 글자이고 prop이 채운다 | 그 prop 이름 | Breadcrumb의 `current` |
| 클래스 없는 글자이고 prop에서 계산한 값이다 | 코드에서 그 값을 담는 변수 이름 | Avatar의 `initials` |
| 클래스 없는 글자이고 prop도 변수도 없다 | 부모 레이어 이름에 `Label`을 붙인다 | Pagination의 `ellipsis` 안 `ellipsisLabel` |
| 클래스 없는 표 요소 | HTML 태그 이름 | Table의 `thead`, `tr`, `th`, `td` |
| 의사 요소(pseudo-element) | 표준 이름의 마지막 낱말 | Slider의 `track`, `thumb` |
| 다른 컴포넌트 인스턴스 | 그 컴포넌트 이름 그대로 | `IconButton`, `Link`, `AccordionItem` |
| 인스턴스가 CSS 파트 자리에 놓인다 | 파트 이름 | ComboBox의 `trigger`, Accordion의 `icon` |
| CSS 속성 하나를 레이어로 나눠 그려야 한다 | 그 속성 이름을 camelCase로 | Spinner의 `borderBlockStart` |

### Unique names inside a frame

- 부모와 자식의 이름이 같아지면 글자 레이어 쪽에 `Label`을 붙입니다. 예: Stepper의 `item` 안 글자는 `itemLabel`, Table의 `caption` 안 글자는 `captionLabel`입니다.
- 목록에서 반복하는 형제 레이어는 같은 이름을 씁니다. 예: Pagination의 `page`, Table의 `tr`. 번호를 붙여 구분하지 않습니다.

### Figma-only properties

prop이 아닌 property는 아래 경우에만 둡니다. 그 밖의 property는 만들지 않습니다.

| 경우 | 이름과 형식 | 예 |
| --- | --- | --- |
| 코드가 `data-*` 속성으로 드러내는 상태이고 모양이 바뀐다 | 그 속성 이름의 VARIANT | AccordionItem의 `expanded`, ProgressBar의 `indeterminate` |
| overlay가 열린 모습을 보여야 한다 | `open`의 VARIANT | Select, ComboBox |
| hover, pressed, focus를 보여야 한다 | `interaction`의 VARIANT. 코드에 스타일이 있는 값만 둔다 | Link는 `default`, `focus` |
| 선택 내용이 있고 없음만 달라진다 | 그 prop 이름의 BOOLEAN | Banner의 `onDismiss` |
| 선택 내용이 있고 없음에 따라 여백이나 구조도 달라진다 | 그 prop 이름의 VARIANT, 값은 `false`와 `true` | Tag의 `onDismiss` |
| 같은 prop 이름의 TEXT property가 이미 있다 | `show`를 붙인 BOOLEAN | Blockquote의 `showSource` |
| 숫자 prop의 대표 값만 보인다 | 그 prop 이름의 VARIANT | Pagination의 `page` |

- Figma 전용 property는 component 설명에 코드의 어떤 상태인지 적습니다.
- React API에는 이 property를 추가하지 않습니다. 「Property decisions」 5번과 6번이 React의 기준입니다.

## Component set alignment

[component-set-layout plugin](../../tools/figma-plugins/component-set-layout/)이 아래 규칙을 실행합니다. 손으로 정리할 때도 같은 규칙을 따릅니다.

### Scope

- component set 내부의 variant를 정리합니다.
- set 자체의 캔버스 위치는 바꾸지 않습니다.

### Padding

- 내부 variant 전체의 좌측 상단을 set 기준 `X=200`, `Y=200`에 맞춥니다.
- 오른쪽과 아래쪽도 variant 전체 영역의 끝에서 200px 여백을 둡니다.
- 200px은 variant 사이 간격이 아니라 set 안쪽 여백입니다.
- variant를 하나씩 (200, 200)에 놓지 않습니다. 전체 배치를 한 묶음으로 옮깁니다.

### Keep the internal layout

- 기존 행·열 순서와 크기별 정렬 방식을 유지합니다.
- variant 사이의 가로·세로 간격을 유지합니다.
- 스타일·상태·형태별 그룹 구분과 그룹 사이 간격을 유지합니다.
- 크기가 다른 variant를 일괄 상단 정렬하거나 등간격으로 다시 놓지 않습니다.

### Resize the set

- 이동한 뒤 variant 전체 영역에 맞춰 set 크기를 조정합니다.
  - set 너비 = 가장 오른쪽 variant의 끝 X + 200
  - set 높이 = 가장 아래쪽 variant의 끝 Y + 200
- 외곽의 불필요한 빈 공간은 없애고, 그룹 사이 여백은 유지합니다.

### Do not change

- 개별 variant의 크기, 디자인, 텍스트, 이름을 바꾸지 않습니다.
- variant property, component 연결, variable과 style binding을 유지합니다.
- variant를 추가·삭제하거나 연결을 끊지 않습니다.
- 정리 대상이 아닌 요소는 바꾸지 않습니다.

## React source layout

- `packages/react/src/components/<kebab-name>/`에 함께 바뀌는 컴포넌트의 PascalCase 구현과 테스트, 전용 CSS를 둡니다.
- [React 공개 export](../../../packages/react/src/index.ts)는 공개 이름을 구현에 연결합니다.
- [공유 CSS](../../../packages/react/src/styles/)에는 여러 컴포넌트가 쓰는 폼 배치, 컨트롤 크기, 메시지 스타일, 상태색(`feedback.css`), 공통 모션(`motion.css`)과 모션 감소 규칙을 둡니다.
- [공개 CSS 진입점](../../../packages/react/styles.css)은 패키지에 포함된 파일을 기존 적용 순서로 읽습니다.
- Select는 [공통 property 계약](../../foundations/properties.md)에서 시작해 [구현·테스트·CSS](../../../packages/react/src/components/select/)를 확인합니다.
- Select의 폼 사용 예시와 설치 검증은 [패키지 소비 테스트](../../../scripts/package-consumption.test.mjs)에서 확인합니다.
- 전체 확인 명령은 [Getting started의 Local verification](../../README.md#local-verification)에 있습니다.

## Overlay

Menu, Popover, Dialog처럼 화면 위에 여는 컴포넌트를 만들 때 적용합니다.
무엇을 고를지는 [Overlay selection guide](../../guides/overlays.md)에서 확인합니다.
이 절은 새 컴포넌트나 API를 약속하지 않습니다.

- 검색 입력과 보조 버튼은 `menu` role 밖에 둡니다.
- Tab과 방향키의 책임은 실제 패턴에 맞게 정합니다. 예를 들어 영역 사이는 Tab, 메뉴 항목 사이는 방향키가 맡습니다.
- modal 여부도 실제 패턴에 맞게 정합니다. 모든 오버레이를 modal로 만들거나 모두 non-modal로 만들지 않습니다.
- 오버레이가 겹쳐 있으면 Escape는 가장 위의 것이 먼저 받고 그것만 닫습니다.
- modal을 취소하면 포커스를 다시 쓸 원래 트리거로 돌립니다. 행의 더보기 메뉴에서 연 Dialog라면 그 행의 더보기 버튼입니다.
- 삭제처럼 동작의 결과로 트리거가 없어지면 포커스를 다음 행처럼 작업 흐름이 이어지는 위치로 옮깁니다.
- 근거는 [WAI-ARIA APG Dialog (Modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)과 [Astryx v0.7.0: Menus and overlays](https://astryx.atmeta.com/blog/astryx-v0-7-0#menus-and-overlays)입니다.

## Comparing code and Figma

1. 공통 계약은 [Component Properties](../../foundations/properties.md), 현재 React API와 시각값은 위 「React source layout」에서 확인합니다.
2. 토큰값은 `packages/tokens/tokens/` 원문과 빌드된 CSS 변수를 대조합니다.
3. Figma current 값과 제품 목표 계약을 구분해 기록합니다. Figma inventory를 React API의 근거로 쓰지 않습니다.
4. Figma component set의 property, 기본값, 실제 조합과 React의 prop, 기본값, CSS 상태를 항목별로 비교합니다.
5. light와 dark, enabled와 disabled, hover, pressed, focus의 결과를 확인합니다. 아이콘 크기와 label, 접근 가능한 이름도 검토합니다.
6. 공개 표의 React props와 exported TypeScript 타입은 docs validator가 대조합니다. 변경 후에는 관련 문서 검증과 component interaction 검증을 계획에 포함합니다.
7. 라이브러리 publish 전에는 instance와 override 영향, 외부 소비 파일의 미확인 범위를 별도로 확인합니다.
