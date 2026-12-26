# UI 및 회귀 검증

## 로컬 Storage 시작 문제 및 첨부 재검증

전역 Firebase CLI 15.15.0에서 재현했다. Firestore는 시작됐지만 Storage 규칙 런타임의 긴 JSON 응답이 stdout에서 나뉘어 왔고, CLI가 조각을 각각 파싱하다 버렸다. 규칙 로딩 응답을 기다리면서 Storage 9199가 열리지 않았다. 저장소에 고정된 CLI 15.32.1은 줄 단위로 응답을 모아 처리한다. 같은 Storage Rules와 런타임으로 9199가 열리고 테스트까지 실행됐다.

저장소 루트에서 아래 명령으로 재현한다. 이 테스트는 Firestore와 Storage가 각각 127.0.0.1:8080 및 127.0.0.1:9199에 있고 데모 프로젝트를 사용할 때만 거래를 실행한다.

```powershell
npm exec --yes --package=firebase-tools@15.32.1 -- firebase emulators:exec --only firestore,storage --project demo-yj-documents "node --test --test-name-pattern=real.Storage functions/business-documents.integration.test.js"
```

권한 테스트를 함께 재현하려면 같은 PowerShell에서 `$env:YJ_STORAGE_TEST_PROJECT = 'demo-yj-documents'`를 설정하고 위 명령의 테스트 부분을 아래로 바꾼다. 이 값을 데모 프로젝트와 맞추지 않으면 Storage Rules의 Firestore 교차 조회와 테스트 데이터의 프로젝트가 달라 정상 권한도 거부된다. 테스트는 고정 데이터가 겹치지 않도록 순서대로 실행한다.

```text
node --test --test-timeout=90000 --test-concurrency=1 tests/rules/storage.test.mjs functions/business-documents.storage.test.js functions/business-documents.integration.test.js
```

테스트 문서는 첨부 객체가 없으면 제출이 거부됐다. 테스트 바이트 5개를 업로드한 후에는 제출 및 문서 상세 조회가 성공했고 첨부 경로, MIME 유형, 크기와 다운로드 바이트가 일치했다. 운영 설정, Rules, 사용자 및 주문 데이터에는 변경이 없다.

최종 회귀는 42개 통과, 실패 0개다. Cloud Storage 규칙 테스트 25개에서 요청자의 업로드·다운로드, 관리자 조회, 무관 직원·비로그인 접근 거부, 등록 메타와 객체 일치 조건을 확인했다. Firestore 첨부 경로의 청크·매니페스트·조회 테스트 5개와 문서 거래 통합 테스트 12개도 통과했다. 테스트 종료 후 로컬 에뮬레이터를 종료했다. 이 검증은 샘플 데이터를 이용한 SDK·규칙 테스트다.

## Draft PR #209 최종 검증 결과

| 범위 | 결과 |
| --- | --- |
| 기본 회귀 | 173개 통과 |
| Chromium 업무 화면 | 기존 결재·문서 17개와 신규 거래명세서 인쇄 1개 통과. 공통 CSS를 불러오고 외부 네트워크를 차단한 테스트에서 문서 초안·제출, 회계 분류·ERP 출력, 결재 목록, 역할 전환을 확인했다. |
| 로컬 Firestore 거래 | 구매 요청 → 지출결의 → 부분 지급 → 완납을 포함해 문서 거래 11개 통과. 별도 Rules 실행에서 회계 지급·ERP·증빙 기록 9개 통과. 독립 재실행에서 수금 28개, 생산·재고 8개 통과. |
| 인쇄 | Chromium PDF를 Poppler로 렌더링해 표준 지출결의서 A4 1쪽, 최장 상세본 A4 12쪽, 거래명세서 A4 1쪽을 확인했다. 최장 상세본에 빈 쪽이나 눈에 띄는 가로 잘림이 없었다. 거래명세서에서 15,000원 + 1,500원 = 16,500원과 인쇄 종료 후 DOM 정리를 확인했다. |

첫 거래 실행은 동일 에뮬레이터의 고정 주문 데이터를 다른 테스트가 사용하는 동안 완납·취소·정정 3개가 실패했다. 해당 테스트를 단독으로 다시 실행해 통과를 확인했다. 당시 보류한 로컬 Storage 검증은 위 재검증에서 확인했다. 운영 로그인, 브라우저에서 화면 전체를 잇는 실데이터 저장 흐름과 실물 프린터 출력은 확인 대상에 남아 있다.

‘회계 현황’과 ‘미수금 현황’으로 화면 제목을 변경했다. 운영 데이터와 Firebase 설정·규칙에는 변경이 없으며 Draft 상태를 유지했다.

## 업무 화면 확장 검증

PC 회계·미수금·생산·재고·결재 화면에서 769·1024·1366·1920px의 20개 조합을 렌더링했다. 본문 가로 넘침은 0px이었다. 결재 행 스타일 수정 후 769px에서도 다시 0px을 확인했다. 동일한 샘플 또는 빈 데이터로 전후를 비교했다. 실제 계정 권한, 결재·청구·생산·출고 저장, 실데이터 렌더링 및 인쇄는 이 격리 검증의 범위 밖이다.

로컬 서버에서 `?screen=accounting`, `receivables`, `factory`, `inventory`, `approval`로 해당 PC 화면을 열고 `&version=before`로 직전 버전을 비교할 수 있다.

2차 PC 업무 홈은 769·1024·1366·1920px에서 다시 렌더링했다. 격리 미리보기에서 네 폭 모두 본문 가로 넘침은 0px이었다. 1366×900px에서 최근 업무는 화면 상단 기준 559px, 거래처 검색은 682px에서 시작한다. [2차 화면 비교](YJ_FLOW_UI_COMPARISON_v1.0.md#pc-업무-홈-2차-검토)

- `node --test tests/*.test.mjs`로 저장소 루트 테스트를 실행했다. 173개 통과, 실패 0개.
- Chromium 기반 브라우저에서 360·390·430·768px의 모바일 수주와 769·1024·1366·1920px의 PC 업무 홈을 렌더링했다. 페이지 본문의 가로 넘침이 모두 0px였다. 769px에서 발견한 차트 넘침은 단일 열 배치 및 캔버스 너비 제약을 적용해 재검증했다.
- 격리 미리보기는 기존 마크업을 렌더링하며 앱 스크립트, 인라인 이벤트, 외부 데이터 요청을 차단한다. 따라서 캡처는 레이아웃 증거에 해당한다. [전후 및 반응형 캡처](YJ_FLOW_UI_COMPARISON_v1.0.md)
- 별도 Firebase 환경이 제공되면 Google 로그인, 전체·7일·지난달·올해 조회, 상태·차트 필터, 역할별 이동, 신규 수주 전송·실패 메시지·PC 동기화를 확인해야 한다. 장문 거래처명·큰 금액·모달·스크린리더를 포함한 WCAG AA 종합 판정 및 평가 점수는 보류했다.

로컬 미리보기 명령은 `node tests/ui-preview-server.cjs`이다. [PC 업무 홈](http://127.0.0.1:8765/?screen=desktop)과 [모바일 수주](http://127.0.0.1:8765/?screen=mobile)를 열고 비교하려면 `&version=before`를 덧붙인다. 모바일 화면을 보려면 브라우저 폭을 768px 이하로 설정한다. 서버는 Ctrl+C로 종료할 수 있다.
