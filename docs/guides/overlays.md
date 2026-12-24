---
verified: 2026-12-24
navigation: getting-started
navigationOrder: 3
---
# Overlay selection guide

이 가이드는 화면 위에 잠깐 여는 표면을 무엇으로 만들지 답한다.
근거는 공개 예제 하나와 가이드용으로 각색한 흐름 하나다.
Canon 제품에서 관측한 사용 사례가 아니므로 Canon이 채택한 규칙으로 읽지 않는다.

Menu, Tooltip, Popover는 `@canon/react`에서 제공한다.
이 가이드는 그 컴포넌트의 API나 일정을 약속하지 않는다.
현재 쓸 수 있는 컴포넌트는 [Components](../components/README.md)에서 확인한다.
만들 때 지킬 것은 [Component authoring rules](../maintainers/components/README.md)의 「Overlay」에 있다.

## Choosing an overlay

여는 표면 안에 무엇이 들어가는지로 고른다.

| 표면 안에 있는 것 | 고려할 것 | Canon 현재 |
| --- | --- | --- |
| 실행할 명령만 있다 | Menu | Menu |
| 명령 외에 검색 입력이나 별도 버튼이 있다 | 인터랙티브 패널 안에 의미에 맞는 목록 | Popover |
| 정해진 목록에서 값 하나를 고른다 | Select 등 목록 시맨틱 | Select |
| 컨트롤의 이름이나 짧은 보충 설명이다 | Tooltip | Tooltip |
| 진행하기 전에 별도 확인이 필요하다 | Dialog | Dialog |

- 명령 목록에 검색 입력이나 별도 버튼이 들어가면 더는 명령만 있는 Menu가 아니다.
- 표에 없는 상황은 추정하지 않고 미확인으로 남긴다.

## Example: assigning a reviewer

Astryx v0.7.0 글의 「Menus and overlays」에 있는 공개 예제다.
예제의 컴포넌트와 prop 이름은 Astryx의 것이며 Canon API가 아니다.

- Assign reviewer 버튼이 패널을 연다.
- 패널 위쪽에 Filter reviewers 입력이 있다.
- 가운데에 리뷰어 항목이 있다.
- 아래쪽에 Create team 버튼이 있다.
- 입력과 버튼은 메뉴의 항목 영역 밖에 있다.
- 글은 이렇게 해야 스크린 리더가 평범한 메뉴로 읽고 Tab이 각 영역에 순서대로 닿는다고 설명한다.
- 같은 글은 겹친 메뉴, popover, dialog에서 Escape가 가장 위의 것부터 닫는다고 적는다.

이후 변경 기록(0.7.1)은 같은 구성을 이렇게 바꿨다고 적는다.

- 위나 아래에 컨트롤이 있는 메뉴는 이름 있는 modal dialog가 menu를 감싼다.
- Tab과 Shift+Tab은 위 영역, 메뉴, 아래 영역을 순서대로 돌고 끝에서 처음으로 돌아간다.
- Escape는 패널을 닫고 포커스를 트리거로 돌려준다.

이 예제에서 가져갈 선택은 다음과 같다.

- 검색 입력과 보조 버튼이 필요해지면 Menu 하나로 만들지 않는다. 패널이 바깥 틀이 되고 목록은 그 안의 한 영역이 된다.
- 리뷰어 지정이 명령 실행이 아니라 값 선택이라면 menu보다 Select 같은 목록 시맨틱을 먼저 고려한다.
- 예제는 항목을 메뉴 명령으로 다룬다. Canon에서 리뷰어 지정을 어느 쪽으로 볼지는 정하지 않았다.

## Example: deleting a document

이 흐름은 Canon에서 관측한 사용 사례가 아니라 가이드용으로 각색한 예시다.
동작의 근거는 WAI-ARIA APG의 Dialog (Modal) 패턴이다.

1. 문서 행의 더보기 버튼이 메뉴를 연다.
2. 메뉴에서 삭제 명령을 고른다.
3. Dialog가 열려 삭제할 대상과 삭제의 영향을 알려 준다.
4. 취소하거나 삭제한다.

이 흐름에서 가져갈 선택은 다음과 같다.

- 더보기 메뉴에는 명령만 있으므로 Menu다.
- 이 예시는 삭제를 되돌릴 수 없다고 가정한다.
- 그래서 메뉴 명령이 바로 실행하지 않고 Dialog로 확인을 받는다.
- 삭제 버튼은 `variant="destructive"`를 쓴다([Button](../components/button.md)).
- APG는 되돌리기 어려운 마지막 단계에서는 처음 포커스를 가장 덜 파괴적인 동작에 두는 것이 좋을 수 있다고 적는다.
- 취소하거나 삭제한 뒤 포커스를 둘 위치는 [Component authoring rules](../maintainers/components/README.md)의 「Overlay」를 따른다.

## Touch

- Astryx v0.7.0 글의 예제에서 하위 메뉴는 터치로 열면 옆으로 펼쳐지지 않고 현재 항목 자리를 대체한다.
- 대체된 목록의 첫 행은 돌아갈 메뉴의 이름을 단 Back 행이다.
- 같은 하위 메뉴가 마우스에서는 옆으로 펼쳐진다.
- Canon의 모바일 오버레이 선택은 정하지 않았다. 범위는 [Mobile foundation 결정](../decisions/mobile-foundation.md)에서 확인한다.

## Unconfirmed

- Canon 제품이나 Canon 예제에서 관측한 오버레이 사용 사례는 없다.
- Canon Figma에 Menu, Tooltip, Popover component가 있는지 확인하지 않았다.
- 현재 `DialogTrigger`는 버튼 trigger를 자식으로 받는다. 메뉴 명령에서 Dialog를 여는 구성과 그때의 포커스 복귀는 Canon React에서 확인하지 않았다.
- 작은 화면에서 패널을 tray나 bottom sheet로 바꾸는 기준은 확인한 공개 원문이 없어 적지 않았다.
- 삭제 확인의 문구 예시는 확인한 공개 원문이 없어 적지 않았다.

## Sources

- Astryx, [Astryx v0.7.0: Menus and overlays](https://astryx.atmeta.com/blog/astryx-v0-7-0#menus-and-overlays) (2026-12-24 확인)
- Astryx, [core changelog 0.7](https://astryx.atmeta.com/changelog/core/7)의 0.7.1 항목 (2026-12-24 확인)
- W3C, [WAI-ARIA APG Dialog (Modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)의 Keyboard Interaction (2026-12-24 확인)
