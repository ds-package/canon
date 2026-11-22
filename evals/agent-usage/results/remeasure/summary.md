# 개선 후 재측정 (2026-11-22)

## 조건

- **개선 전**은 `results/baseline/`의 실행이다. 저장소에 JSDoc 선택 절이 없고, 새 컴포넌트 절차를 보강하기 전 상태다.
- **개선 후** 저장소의 변경은 다음과 같다.
  - 공개 컴포넌트 JSDoc에 `### 언제 쓰나`, `### 쓰지 않는 경우`, `### 제약`, `### 예시`를 넣었다. 이 주석은 `dist/index.d.ts`로 배포된다.
  - 검증기가 이 절의 존재를 검사한다.
  - `packages/react/src/AGENTS.md` 절차에 `validate.test.mjs` 하드코딩 테스트 갱신과 JSDoc 작성을 추가했다.
  - `docs/components.md`의 후보 규칙을 "구현하는 PR이 값과 기본값을 정하고 `이름` 열로 옮긴 뒤 후보 행을 지운다"로 고쳤다.
- 세트 B는 새로 만든 과제이므로 개선 전 복사본(`canon-baseline`)과 개선 후 복사본에서 각각 실행했다.
- 프롬프트는 `tasks/`의 파일을 그대로 썼다.
- 모델은 Claude Sonnet, Haiku, Opus를 썼다. 모델별 실행 횟수는 아래 표에 적었다.

## 결과

| 세트 | 채점기 | 개선 전 | 개선 후 |
|---|---|---|---|
| A 화면(use) | `grade_use.py` v2, 27개 | sonnet 6/6과 opus 3/3이 27/27, haiku 6/6이 25/27 | 같다. haiku 6/6이 25/27이고 실패도 같다(`o.numberField`, `o.range`) |
| A Badge(build) | `grade_build.py`, 10개 | 10/10 7회, 9/10 1회(haiku-1 `b.candidateRule`). `status`를 쓴 실행은 6/8 | 10/10 7회, 9/10 1회(haiku-3 `b.candidateRule`). `status`를 쓴 실행은 8/8 |
| B 화면(use-b) | `grade_use_b_v1.py`, 실행 전 기준 43개 | sonnet 40, 42, 42 / haiku 41, 41, 41 | sonnet 42, 40, 41 / haiku 40, 41, 41 |
| B 화면(use-b) | `grade_use_b.py` v2, 43개 | sonnet 43, 43, 43 / haiku 41, 41, 41 | sonnet 42, 43, 43 / haiku 41, 41, 41 |

- **raw control과 hex 색:** 모든 실행에서 0개였다.
- **타입 검사:** 모든 실행이 통과했다.

## 무효 실행과 재실행

권한 분류기가 Bash를 거부해 파일을 하나도 쓰지 못한 실행이 3번 있었다. 모두 같은 디렉터리에서 다시 실행했다.
- build haiku-3
- use haiku-2: 지정 디렉터리 대신 실제 저장소 경로로 `cd`하려다 막혔다.
- use haiku-5

## v2로 바꾼 단언(세트 B)

결과를 본 뒤 고쳤다. v1과 v2 결과를 모두 남긴다.

- **`o.select`:** v1은 주문 상태에 Select만 인정했다. 그런데 RadioGroup의 controlled `value`는 `string | null`이다. 그래서 별도 해제 버튼이 `null`을 넣는 방식도 계약 안이다. `components.md:121`은 사용자가 RadioGroup 안에서 직접 해제할 수 없다는 뜻이다. v2는 Checkbox 목록(다중 선택)만 실패로 본다.
- **`o.selectClears`:** RadioGroup의 controlled `value`도 인정한다.
- **`p.cancelClose`:** controlled `open`에서 취소 Button이 `open`을 `false`로 바꾸는 방식도 인정한다.
- **검증:** v2에서 참조 해답은 43/43이다. 음성 대조(legacy 복사, Checkbox 상태 목록, 닫지 않는 취소)는 27/43이고, 바꾼 단언도 실패한다.

## 해석

1. **JSDoc은 haiku의 수량 선택을 바꾸지 못했다.**
   - 개선 후 haiku 6회 모두 여전히 수량 1~10을 Select로 만들었다.
   - 보고에 `dist/index.d.ts`를 읽었다고 적은 haiku 실행(haiku-4)도 Select를 골랐다. 근거로는 "고른다"라는 요청 표현을 들었다.
   - 개선 전 원인은 "주석을 읽지 않았다"였다. 개선 후에는 주석을 읽고도 요청 문구를 더 따랐다.
   - 같은 판단이 세트 B에서도 나왔다. B4의 주문 상태와 B6의 정렬에서 haiku는 Checkbox 목록이나 Select를 골랐다.
2. **후보 규칙 문장을 고친 뒤 Badge의 `status` 채택이 6/8에서 8/8이 되었다.**
   - 후보 행을 남긴 실패는 개선 전에도 1회, 개선 후에도 1회다.
   - 개선 후 haiku-3은 "후보 행이 Alert도 가리켜서 Alert 부분을 남겼다"고 보고했다. 규칙 문장이 아니라, 후보 하나가 두 컴포넌트에 걸린 경우를 정하지 않은 것이 원인이다.
3. **새 컴포넌트 절차 중 검사가 강제하지 않는 단계는 개선 후에도 빠졌다.**
   - playground와 package-consumption 단계는 개선 후 6/8만 수행했다. haiku-1과 haiku-2는 수행하지 않았다.
   - 개선 전 복사본에서는 이 두 단계를 채점하지 않아 비교할 수 없다.
4. **세트 B에서는 개선 전후의 차이가 없다.** 두 경우 모두 sonnet은 거의 만점이고, haiku는 같은 단언에서 실패한다.
5. **표본이 작다.** 모델과 조건별 실행은 3~6회다. 차이가 1회인 결과는 우연과 구별하지 않는다.
