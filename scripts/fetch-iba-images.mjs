import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const csvPath = path.join(projectRoot, "iba_official_cocktails_wide_2026-04-23.csv");
const mapPath = path.join(projectRoot, "data", "cocktail-image-map.json");

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function parseCsv(content) {
  const normalizedContent = content.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < normalizedContent.length; index += 1) {
    const char = normalizedContent[index];

    if (inQuotes) {
      if (char === '"') {
        if (normalizedContent[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }

    if (char === ",") {
      row.push(field);
      field = "";
      continue;
    }

    if (char === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
      continue;
    }

    field += char;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  const [header, ...body] = rows;
  return body
    .filter((cells) => cells.some((cell) => cell.trim().length > 0))
    .map((cells) => Object.fromEntries(header.map((key, index) => [key, cells[index] ?? ""])));
}

function sourceUrlToSlug(sourceUrl, fallbackName) {
  const match = sourceUrl.match(/\/iba-cocktail\/([^/]+)\/?$/);
  const aliasMap = {
    "bees-knees": "bee-s-knees",
    "dons-special-daiquiri": "don-s-special-daiquiri",
    "horses-neck": "horse-s-neck",
    "missionarys-downfall": "missionary-s-downfall",
    "tommys-margarita": "tommy-s-margarita",
  };

  if (match) {
    return `iba-${aliasMap[match[1]] ?? match[1]}`;
  }

  return `iba-${slugify(fallbackName)}`;
}

function extractImageUrl(html) {
  const targetedPatterns = [
    /<img[^>]+src="([^"]+\/wp-content\/uploads\/[^"]*iba-cocktail[^"]+)"[^>]*class="[^"]*attachment-medium_large[^"]*"/i,
    /<img[^>]+class="[^"]*attachment-medium_large[^"]*"[^>]+src="([^"]+\/wp-content\/uploads\/[^"]+)"/i,
    /<img[^>]+src="([^"]+\/wp-content\/uploads\/[^"]*iba-cocktail[^"]+)"/i,
  ];

  for (const pattern of targetedPatterns) {
    const match = html.match(pattern);

    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "cocktail-study-app-image-fetcher/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed ${response.status} for ${url}`);
  }

  return response.text();
}

async function main() {
  const csvRows = parseCsv(await fs.readFile(csvPath, "utf8"));
  const imageMap = JSON.parse(await fs.readFile(mapPath, "utf8"));
  let updatedCount = 0;
  let skippedCount = 0;

  for (const row of csvRows) {
    const sourceUrl = row.source_url?.trim();

    if (!sourceUrl) {
      continue;
    }

    const slug = sourceUrlToSlug(sourceUrl, row.name);
    const html = await fetchHtml(sourceUrl);
    const imageUrl = extractImageUrl(html);

    if (!imageUrl) {
      console.log(`${slug}\tNO_IMAGE\t${sourceUrl}`);
      continue;
    }

    imageMap[slug] = {
      title: row.name,
      imageUrl,
      attribution: "IBA",
      source: sourceUrl,
    };

    updatedCount += 1;
    console.log(`${slug}\t${imageUrl}`);
  }

  await fs.writeFile(mapPath, `${JSON.stringify(imageMap, null, 2)}\n`, "utf8");
  console.log(`UPDATED=${updatedCount}`);
  console.log(`SKIPPED=${skippedCount}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
