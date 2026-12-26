# 개선 전후 비교

## 회계·미수금·생산·재고·결재 확장

직전 Draft PR 커밋 `673c73a`와 변경 후의 실제 마크업을 1366×900, 동일한 초기 데이터 조건에서 렌더링했다. 결재 목록에는 동일한 샘플 문서를 사용했다.

| 화면 | 비교 | 주요 변경 |
| --- | --- | --- |
| 회계 | [전후](yj-ui-polish/accounting-comparison.png) | 청구 대기 목록을 차트보다 먼저 표시 |
| 미수금 | [전후](yj-ui-polish/receivables-comparison.png) | 연체와 미수 요약을 함께 비교 |
| 생산 | [전후](yj-ui-polish/factory-comparison.png) | 전체 생산 주문과 납기 필터를 보조 입력보다 먼저 표시 |
| 재고 | [전후](yj-ui-polish/inventory-comparison.png) | 재고 지표와 배정·출고 패널의 표면과 여백을 통일 |
| 결재 | [전후](yj-ui-polish/approval-comparison.png) | 문서 제목·구분·결재 상태를 한 행에 표시하고 이전 기록을 구분 |

## PC 업무 홈 2차 검토

Draft PR #209의 첫 적용본과 카드 밀도 조정 후 화면을 1366×900의 동일한 격리 미리보기에서 비교했다. 네 가지 처리 영역은 2×2로 배치하고 상태명과 수치를 같은 줄에 표시했다. 운영 수치 다섯 개는 하나의 지표 띠로 묶었다. 첫 화면에서 최근 업무와 거래처 검색을 함께 볼 수 있다.

![PC 업무 홈 2차 전후 비교](yj-ui-polish/desktop-density-comparison.png)

동일한 브라우저와 운영 데이터 없는 로컬 화면으로 비교했다. PC는 1366×900, 모바일은 390×844에서 촬영했다. PC 통계는 로딩 전 초기값이며 모바일 계정 표시는 샘플이다.

| 화면 | 기존 | 개선 |
| --- | --- | --- |
| PC 업무 홈 | [기존](yj-ui-polish/desktop-before.jpg) | [개선](yj-ui-polish/desktop-after.jpg) |
| 모바일 수주 입력 | [기존](yj-ui-polish/mobile-before.jpg) | [개선](yj-ui-polish/mobile-after.jpg) |

PC 상단에는 처리 대기 업무, 그 아래에는 운영 수치를 표시한다. 선택 메뉴·필터·카드의 강조 수준을 정리했다. 모바일에서는 입력 후에도 거래처·품목·규격 라벨이 남고 예상 합계와 전송 버튼을 구분했다. 버튼·입력·카드는 위 비교에 포함되어 있으며 아래 검증 캡처에서 폭별 배치를 볼 수 있다.

[360](yj-ui-polish/width-360.jpg) · [390](yj-ui-polish/width-390.jpg) · [430](yj-ui-polish/width-430.jpg) · [768](yj-ui-polish/width-768.jpg) · [769](yj-ui-polish/width-769.jpg) · [1024](yj-ui-polish/width-1024.jpg) · [1366](yj-ui-polish/width-1366.jpg) · [1920](yj-ui-polish/width-1920.jpg)
