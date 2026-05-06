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

## GitHub Pages Deployment

This project can be deployed as a static export through GitHub Actions.

```bash
npm run build:pages
```

- The export output is written to `out/`.
- The workflow file is at `.github/workflows/deploy-pages.yml`.
- In the repository settings, set GitHub Pages to use `GitHub Actions` as the source.
- The workflow automatically uses the repository name as the base path for project pages, and uses `/` for `<user>.github.io` repositories.

## Important Notes

- `data/korean-cert-enrichment.json` is the manual enrichment source.
- Techniques and instructions are first-pass drafts and should be reviewed.
- Images are still missing.
