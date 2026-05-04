# Cocktail Study App

Mobile-first cocktail study app focused on the Korean bartender certification exam.

## Current State

- `rcp.txt` is parsed into structured recipe data.
- A merged dataset is available at `data/korean-cert-dataset.json`.
- A Prisma seed preview is available at `data/korean-cert-seed-preview.json`.
- A Next.js app skeleton is included in `app/`.

## Setup

```bash
npm install
cp .env.example .env
node scripts/parse-rcp.mjs
node scripts/build-korean-cert-dataset.mjs
node scripts/build-prisma-seed-preview.mjs
npx prisma generate
npx prisma db push
npm run seed
npm run dev
```

## Important Notes

- `data/korean-cert-enrichment.json` is the manual enrichment source.
- Techniques and instructions are first-pass drafts and should be reviewed.
- Images are still missing.
