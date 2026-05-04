import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const SOURCE_PATH = resolve("rcp.txt");
const OUTPUT_PATH = resolve("data", "korean-cert-recipes.json");
const ENRICHMENT_PATH = resolve("data", "korean-cert-enrichment-template.json");

const sectionPattern = /^\d+\s*[–-]\s*\d+$/;

const lines = readFileSync(SOURCE_PATH, "utf8")
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean);

const recipes = lines
  .filter((line) => !sectionPattern.test(line))
  .map((line, index) => parseRecipeLine(line, index + 1));

const enrichmentTemplate = recipes.map((recipe) => ({
  officialNumber: recipe.officialNumber,
  slug: recipe.slug,
  nameKo: null,
  technique: null,
  tags: [],
  instructions: [],
  imageUrl: null,
  notes: "",
}));

writeFileSync(
  OUTPUT_PATH,
  `${JSON.stringify(
    {
      source: "KOREAN_CERT",
      generatedAt: new Date().toISOString(),
      recipeCount: recipes.length,
      recipes,
    },
    null,
    2,
  )}\n`,
);

writeFileSync(
  ENRICHMENT_PATH,
  `${JSON.stringify(
    {
      source: "KOREAN_CERT",
      generatedAt: new Date().toISOString(),
      recipeCount: enrichmentTemplate.length,
      recipes: enrichmentTemplate,
    },
    null,
    2,
  )}\n`,
);

console.log(`Wrote ${recipes.length} recipes to ${OUTPUT_PATH}`);
console.log(`Wrote ${enrichmentTemplate.length} template rows to ${ENRICHMENT_PATH}`);

function parseRecipeLine(line, officialNumber) {
  const [nameEn, glassName, garnishName, ingredientsRaw] = line
    .split("—")
    .map((part) => part.trim());

  const ingredients = ingredientsRaw.split(/\s+\/\s+/).map((part, index) => {
    const parsed = parseIngredientPart(part.trim());

    return {
      orderIndex: index + 1,
      ...parsed,
    };
  });

  return {
    officialNumber,
    slug: slugify(nameEn),
    source: "KOREAN_CERT",
    sourceLine: line,
    name: {
      en: nameEn,
      ko: null,
    },
    glass: {
      raw: glassName,
      ko: null,
      normalizedKey: slugify(glassName),
    },
    garnish: {
      raw: garnishName,
      ko: garnishName === "없음" ? "없음" : null,
      normalizedKey: slugify(garnishName),
    },
    technique: {
      raw: null,
      normalizedKey: null,
      needsReview: true,
    },
    ingredientsRaw,
    ingredients,
    metadata: {
      sourcePriority: "PRIMARY_FROM_RCP_TXT",
      needsTechniqueReview: true,
      needsInstructionReview: true,
      needsKoreanNameReview: true,
    },
  };
}

function parseIngredientPart(part) {
  const amountMatch = part.match(
    /^(?<name>.+?)\s+(?<amount>(?:\d+(?:\.\d+)?)|(?:\d+\/\d+)|fill|top)\s*(?<unit>oz|tsp|dash|ea)?$/i,
  );

  if (!amountMatch?.groups) {
    return {
      raw: part,
      name: part,
      amountText: null,
      unit: null,
    };
  }

  const { name, amount, unit } = amountMatch.groups;

  return {
    raw: part,
    name: name.trim(),
    amountText: amount.trim(),
    unit: unit ? unit.trim() : null,
  };
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}
