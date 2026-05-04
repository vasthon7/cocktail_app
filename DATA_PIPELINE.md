# Data Pipeline

이 문서는 `rcp.txt`를 앱 데이터로 변환하는 현재 규칙을 설명한다.

## Source Files

- `rcp.txt`
  - 조주기능사 레시피 원본
  - 형식: `이름 — 글라스 — 가니쉬 — 재료`
- `scripts/parse-rcp.mjs`
  - 원본 텍스트를 정규화 JSON으로 변환하는 스크립트

## Generated Files

- `data/korean-cert-recipes.json`
  - 목록/상세 화면에 바로 연결할 수 있는 기본 구조
- `data/korean-cert-enrichment.json`
  - 수작업으로 채우는 보강 원본
- `data/korean-cert-enrichment-template.json`
  - `rcp.txt`에 없는 필드를 나중에 채우기 위한 보강 템플릿
- `data/korean-cert-dataset.json`
  - 기본 구조와 보강 데이터를 병합한 최종 앱용 데이터셋
- `data/korean-cert-seed-preview.json`
  - Prisma 스키마 기준으로 펼쳐본 시드 프리뷰
- `prisma/seed.ts`
  - 실제 DB 시드를 넣기 위한 Prisma seed 초안

## Current Parsing Rules

### Recipe Level

각 레시피는 아래 정보를 가진다.

- `officialNumber`
- `slug`
- `source`
- `sourceLine`
- `name.en`
- `name.ko`
- `glass.raw`
- `garnish.raw`
- `ingredientsRaw`
- `ingredients[]`

### Ingredient Level

재료는 아래처럼 분해한다.

- `name`
- `amountText`
- `unit`
- `raw`
- `orderIndex`

예:

```json
{
  "name": "Sweet Vermouth",
  "amountText": "0.75",
  "unit": "oz"
}
```

## What Comes Directly From rcp.txt

- 영어 레시피명
- 글라스
- 가니쉬
- 재료 문자열
- 레시피 순서

## What Still Needs Manual Enrichment

- 이미지
- 추가 메모

현재는 아래 항목이 1차 채워져 있다.

- 기법
- 한글 이름
- 제조 순서 초안
- 기본 태그

이 중 기법과 제조 순서는 초안이므로 `data/korean-cert-enrichment.json`에서 계속 검토하면 된다.

## Run Command

```bash
node scripts/parse-rcp.mjs
node scripts/build-korean-cert-dataset.mjs
node scripts/build-prisma-seed-preview.mjs
```

## Recommended Next Step

다음 작업은 아래 순서가 자연스럽다.

1. `data/korean-cert-enrichment.json`의 기법 검토
2. 제조 순서 문구를 레시피별로 더 구체화
3. 이미지 정보 추가
4. `prisma/seed.ts`를 실제 프로젝트 런타임과 연결
