# UI Polish 1차 변경 기록

## 업무 화면 확장

PC 회계·미수금·생산·재고·결재 처리와 내 결재문서에 공통 패널, 지표, 표, 입력 규격을 적용했다. 회계 청구 대기와 생산 주문 필터를 먼저 배치하고 결재 목록의 정보 위계를 정리했다. 적용 범위는 `index.html`과 `ui-polish.css`의 화면 표현, 격리 검증 도구, 비교·검증 자료다. [화면별 전후 비교](YJ_FLOW_UI_COMPARISON_v1.0.md#회계미수금생산재고결재-확장)

기준은 `a8e3e50`, 대상 브랜치는 `codex/yj-flow-ui-polish`다. UI 검토와 GATE 4 Draft PR 제출을 위한 변경이다.

| 문제·원인 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 화면마다 스타일이 다름 | 개별 Tailwind 유틸리티 중심 | `ui-polish.css`에 공통 색상·여백과 컨트롤 규격 적용 |
| 모바일 필드의 맥락이 입력 후 사라짐 | `#clientName` 등 플레이스홀더 중심 | `label for`와 필수 상태 보강 |
| 작은 PC 화면에서 차트가 넘침 | 3열 차트 배치와 캔버스 기본 너비 | 작은 PC 폭에서 단일 열과 `canvas { max-width: 100%; }` 적용 |

변경 파일은 `index.html`, `ui-polish.css`, `tests/work66-ui-polish.test.mjs`, `tests/ui-preview-server.cjs`, `docs/operations`의 보고서와 캡처다. 제출 핸들러, 인증·권한·데이터 계층은 기존 코드 그대로다. 수량 계산과 집계 불일치는 별도 기능 결함으로 남긴다.

[회귀 검증 및 미해결 항목](YJ_FLOW_UI_TEST_REPORT_v1.0.md) · [검토용 화면 비교](YJ_FLOW_UI_COMPARISON_v1.0.md)

커밋 메시지는 `feat(ui): refine dashboard and mobile order interface with shared design tokens`다. Gene은 1366px의 업무 우선순위, 390px의 필수 입력과 전송 버튼, 768/769px 전환을 검토한다.
