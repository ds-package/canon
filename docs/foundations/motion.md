---
verified: 2026-12-19
navigation: foundation
navigationOrder: 5
---
# Motion

움직임의 길이, 곡선, 거리를 정한 문서입니다. 짧게, 조금만 움직여서 무엇이 바뀌었는지만 알립니다.

## 1. Measured values

지금 구현에 들어 있는 값입니다. 아직 토큰은 없고 각 구현에 숫자로 적혀 있습니다.

| 쓰임 | 길이 | 곡선 | 움직이는 것 | 근거 |
| --- | --- | --- | --- | --- |
| 상태가 바뀜 | 120ms | ease-out | 배경색, 위치 | Switch. React, SwiftUI, Compose가 같습니다. React Band, SegmentedControl, TabBar도 같은 값을 씁니다 |
| 새로 나타남 | 160ms | ease-out | 뒤 막의 투명도, 8px(`spacing/100`) 위로 이동 | React Dialog. React BottomSheet의 뒤 막도 같은 값으로 나타납니다 |
| 아래 시트가 올라옴 | 240ms | ease-out | 시트 높이만큼 위로 이동 | React BottomSheet. 화면 높이만큼 움직여서 160ms로는 튀어 보입니다 |
| 시트가 내려감 | 160ms | ease-out | 아래로 이동, 뒤 막의 투명도 | React BottomSheet. 닫을 때는 하던 일로 빨리 돌아갑니다 |
| 시트 높이 단계가 바뀜(medium, large) | 240ms | ease-out | 높이는 바로 바꾸고 위 가장자리만 `transform`으로 이동 | React BottomSheet. 크기를 움직이지 않습니다(규칙 4) |
| 끌던 시트가 제자리로 돌아감 | 120ms | ease-out | 위치 | React BottomSheet |
| 기다림 | 640ms | linear, 반복 | 한 바퀴 회전 | Button의 대기 표시. React, SwiftUI, Compose가 같습니다 |
| hover, pressed | 없음 | 없음 | 바로 바뀝니다 | React Button, Select 항목 |

## 2. Rules

1. **길이는 위 표에서 고른다.** 새 길이와 곡선을 화면마다 정하지 않는다.
   - 이유: 같은 일이 화면마다 다른 빠르기로 일어나면 한 제품으로 느껴지지 않는다.
2. **hover와 pressed는 바로 바꾼다.** 크기를 줄이거나 투명도를 낮추지 않고 `overlay/*`를 얹는다([color.md](./color.md) 「2. Semantic naming rules」).
   - 이유: 누른 반응이 늦으면 눌리지 않은 것으로 보인다.
3. **나타나는 요소는 조금만 움직인다.** 8px 떠오르며 나타난다. 튀거나 늘어나는 곡선은 쓰지 않는다.
4. **`transform`과 `opacity`를 먼저 쓴다.** 상태를 나타내는 배경색은 함께 바꿀 수 있다. 크기와 여백은 움직이지 않는다.
   - 이유: 크기와 여백을 움직이면 주변 글이 밀린다.
5. **움직임 줄이기를 켜면 바로 바꾼다.** 정보와 동작은 그대로 남긴다. 기다림 표시는 멈춘 모양으로 보인다.
6. **움직임만으로 알리지 않는다.** 바뀐 결과는 글자나 상태로도 보여야 한다.

## 3. Proposed for drafts

Canon 컴포넌트에는 없고 앱 시안을 그리며 정한 값입니다. 확정된 규칙이 아니며, 해당 부품이 Canon에 들어올 때 다시 정합니다.

| 쓰임 | 제안 | 이유 |
| --- | --- | --- |
| 화면과 단계 넘김 | 160ms, ease-out, 24px(`spacing/300`) 옆으로 이동 | 앞뒤 방향만 알리면 된다 |
| 사라지는 알림 | 120ms, ease-out, 투명도 | 나타날 때보다 조용하게 끝낸다 |
| 파형 | 640ms, ease-in-out, 반복 | 기다림과 같은 박자를 쓴다 |

## 4. Open decisions

- 움직임 토큰을 만들지, 만든다면 이름과 Figma 변수 대응을 어떻게 할지 정하지 않았습니다.
- Dialog, Select, Tooltip이 닫힐 때의 움직임을 정하지 않았습니다. 지금은 바로 사라집니다.
