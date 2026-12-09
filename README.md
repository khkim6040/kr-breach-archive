# 한국 기업 보안 유출사고 아카이브 (KR Breach Archive)

한국 기업의 보안 침해·개인정보 유출 사고를 **발생일, 규모, 유출 항목, 사고 경위, 보상·대응**까지 한 건씩 기록하는 오픈 아카이브입니다.

- 사고 1건 = JSON 파일 1개 (`data/incidents/YYYY-MM-DD-slug.json`)
- 파일을 추가하고 커밋하면 사이트에 그대로 반영됩니다. (Next.js가 빌드 시점에 데이터를 읽습니다)
- 숫자와 항목은 기업 공지·보도로 **확인된 범위만** 적고, 확인 중인 사고는 `확인 중`으로 표시합니다.
- 웹: Next.js 16 (App Router, TypeScript, Tailwind CSS 4) · 다크/라이트 모드 지원 · Vercel 제로 설정 배포

## 수록 사고

| 발생일 | 기업 | 유출 규모 | 유출 항목(요약) |
| --- | --- | --- | --- |
| 2026-12-08 | 한국예탁결제원 | 확인 중 | 주소, 이름, 실명번호(암호화) |
| 2026-12-06 | 현대카드 | 약 80만 건(가맹점주) | 이름, 휴대전화·자택 전화, 주소, 이메일, 계좌번호 등 |
| 2026-11-29 | NHN페이코 | 약 606만 명 | 이름, 주소, 휴대전화번호, 계좌번호, 주민등록번호, CI 등 |
| 2026-11-28 | NH투자증권 | 7,961명 | 이름, 사번, 부서명, 고객관리번호, 계좌번호, 계좌 종류 |
| 2026-11-28 | 제주은행 | 약 30명 | 업무 문서(보안서약서 등), 가입 정보 |
| 2026-11-27 | 한국거래소 | 138명 | 이름, 회사 전화번호 |
| 2026-11-21 | 삼성증권 | 1만 3,895명 | 계좌비밀번호, 주민등록번호, 계좌번호, 거래내역, 잔고 등 16개 |
| 2026-11-04 | 미래에셋증권 | 고객 약 3,800명 + 임직원 3만 5,255명 | 계좌번호, 이름, 사번, 이메일, 휴대전화번호, 비밀번호(암호화) |
| 2026-10-17 | 대신증권 | 3만 8,490명 | 이름, 이메일, 주소, 통신ID, 계좌번호, 휴대전화번호 등 8개 |

> 2026년 금융권 연쇄 침해 사고를 중심으로 정리했습니다. 각 사고의 전체 경위·대응·출처는 사이트 카드와 해당 JSON에서 확인할 수 있습니다.

## 데이터 추가하기

1. `data/incidents/`에 파일을 하나 만듭니다. 파일명은 **발생일-슬러그** 형식입니다.

   ```
   data/incidents/2026-12-09-example-company.json
   ```

2. 아래 스키마로 작성합니다.

   ```json
   {
     "id": "2026-12-09-example-company",
     "company": "기업명",
     "sector": "금융",
     "incidentDate": "2026-12-09",
     "disclosedDate": "2026-12-10",
     "updatedAt": "2026-12-10",
     "affectedCount": 13895,
     "affectedText": "1만 3,895명",
     "severity": "critical",
     "leakedItems": ["이름", "계좌번호", "주민등록번호"],
     "summary": "1~2줄 요약.",
     "timeline": [
       { "date": "2026-12-09", "description": "사고 발생·인지" },
       { "date": "2026-12-10", "description": "회사 공지·당국 신고" }
     ],
     "response": "보상안·조치 현황.",
     "sources": [
       {
         "title": "기사 제목",
         "publisher": "언론사",
         "url": "https://example.com/article",
         "date": "2026-12-10"
       }
     ]
   }
   ```

3. 검증하고 커밋합니다.

   ```bash
   npm install        # 처음 한 번
   npm run validate   # 스키마·날짜·URL·id 중복 검사
   git add data/incidents && git commit -m "data: add example company incident"
   git push
   ```

### 필드

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | string | 파일명(확장자 제외)과 같아야 합니다. |
| `company` | string | 기업명 |
| `sector` | string | 산업군 (`금융`, `핀테크`, `커머스`, `IT`, `금융 인프라` 등) |
| `incidentDate` | `YYYY-MM-DD` | 사고(침해) 발생일 |
| `disclosedDate` | `YYYY-MM-DD` | 최초 공지·보도일 |
| `updatedAt` | `YYYY-MM-DD` | 마지막 확인·갱신일 |
| `affectedCount` | number \| null | 숫자로 확인된 피해 규모. 미확정이면 `null` |
| `affectedText` | string | 화면에 보여줄 규모 표기 (`"약 606만 명"`, `"확인 중"` 등) |
| `severity` | `critical` \| `high` \| `medium` | 심각도 |
| `leakedItems` | string[] | 유출 항목. 필터 태그로 그대로 쓰입니다. |
| `summary` | string | 1~2줄 요약 |
| `timeline` | `{ date, description }[]` | 발생·인지·추가 확인·당국 조치 등 경위 |
| `response` | string | 보상안·조치 현황 |
| `sources` | `{ title, publisher, url, date }[]` | **실제로 확인한 URL만** |

유출 항목은 같은 뜻이면 같은 표기로 통일해 주세요(예: `성명`·`고객명` → `이름`, `휴대폰번호` → `휴대전화번호`). 그래야 태그 필터가 정확히 동작합니다.

## 로컬 실행

Node.js 20 이상이 필요합니다.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 프로덕션 빌드 검증
npm start
```

## Vercel 배포

1. [vercel.com/new](https://vercel.com/new)에서 이 GitHub 저장소를 import합니다.
2. Framework Preset이 **Next.js**로 자동 인식됩니다. 별도 설정 없이 **Deploy**를 누르면 됩니다.
3. 이후 `main` 브랜치에 푸시할 때마다 자동으로 재배포됩니다.

```bash
# CLI로 배포하려면
npm i -g vercel
vercel --prod
```

## 데이터 정확성

- 모든 수치는 기업 공지와 언론 보도로 확인된 값만 적습니다. 기사에 없는 추정치는 넣지 않습니다.
- 같은 사고라도 발표 시점마다 피해 규모가 늘어날 수 있어, `timeline`에 발표 단계별 수치를 남깁니다.
- 정정이 필요하면 JSON을 고치고 `updatedAt`을 갱신한 뒤 커밋합니다.

## 정정과 갱신

정정이 필요하면 JSON을 고치고 `updatedAt`을 갱신한 뒤 커밋합니다. 이슈로 알려주셔도 됩니다.
