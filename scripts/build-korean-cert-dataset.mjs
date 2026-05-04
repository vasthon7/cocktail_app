import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const BASE_PATH = resolve("data", "korean-cert-recipes.json");
const ENRICHMENT_PATH = resolve("data", "korean-cert-enrichment.json");
const NAME_MAP_PATH = resolve("data", "korean-cert-name-map.json");
const OUTPUT_PATH = resolve("data", "korean-cert-dataset.json");

const baseData = JSON.parse(readFileSync(BASE_PATH, "utf8"));
const enrichmentData = JSON.parse(readFileSync(ENRICHMENT_PATH, "utf8"));
const nameMap = JSON.parse(readFileSync(NAME_MAP_PATH, "utf8"));

const enrichmentBySlug = new Map(
  enrichmentData.recipes.map((recipe) => [recipe.slug, recipe]),
);

const recipes = baseData.recipes.map((recipe) => {
  const enrichment = enrichmentBySlug.get(recipe.slug);
  const glassLabelKo = toGlassKo(recipe.glass.raw);
  const garnishLabelKo = toGarnishKo(recipe.garnish.raw);

  return {
    ...recipe,
    name: {
      ...recipe.name,
      ko: enrichment?.nameKo ?? nameMap[recipe.slug] ?? recipe.name.ko,
    },
    technique: {
      raw: enrichment?.technique ?? recipe.technique.raw,
      normalizedKey: normalizeTechnique(enrichment?.technique),
      needsReview: enrichment?.technique ? false : recipe.technique.needsReview,
    },
    tags: buildTags(recipe, enrichment),
    instructions: buildInstructions(recipe, enrichment, glassLabelKo, garnishLabelKo),
    imageUrl: enrichment?.imageUrl ?? null,
    notes: enrichment?.notes ?? "",
    metadata: {
      ...recipe.metadata,
      needsTechniqueReview: !enrichment?.technique,
      needsInstructionReview: false,
      needsKoreanNameReview: !(enrichment?.nameKo ?? nameMap[recipe.slug]),
    },
  };
});

writeFileSync(
  OUTPUT_PATH,
  `${JSON.stringify(
    {
      source: baseData.source,
      generatedAt: new Date().toISOString(),
      recipeCount: recipes.length,
      recipes,
    },
    null,
    2,
  )}\n`,
);

console.log(`Wrote merged dataset with ${recipes.length} recipes to ${OUTPUT_PATH}`);

function normalizeTechnique(value) {
  if (!value) {
    return null;
  }

  return value.toLowerCase().replace(/_/g, "-");
}

function buildInstructions(recipe, enrichment, glassLabelKo, garnishLabelKo) {
  if (enrichment?.instructions?.length > 0) {
    return enrichment.instructions;
  }

  const technique = enrichment?.technique ?? recipe.technique.raw;
  const garnish = garnishLabelKo;
  const garnishInstruction = buildGarnishInstruction(recipe.garnish.raw, garnish);
  const glass = glassLabelKo;

  const templates = {
    STIR: [
      "믹싱 글라스에 얼음과 재료를 넣고 충분히 스터한다.",
      `${glass}에 따라 서비스 잔에 따라낸다.`,
      garnishInstruction,
    ],
    SHAKE: [
      "셰이커에 얼음과 재료를 넣고 충분히 셰이크한다.",
      `${glass}에 따라 서비스 잔에 따라낸다.`,
      garnishInstruction,
    ],
    BUILD: [
      `${glass}에 얼음을 채운 뒤 재료를 순서대로 넣는다.`,
      "필요하면 가볍게 저어 맛을 정리한다.",
      garnishInstruction,
    ],
    FLOAT: [
      `${glass}에 재료를 층이 무너지지 않도록 순서대로 조심스럽게 띄운다.`,
      "각 층이 분리되도록 천천히 완성한다.",
      garnishInstruction,
    ],
    SHAKE_BUILD: [
      "셰이커에 얼음과 기본 재료를 넣고 충분히 셰이크한다.",
      `${glass}에 따라 서비스 잔에 따른 뒤 탄산 또는 보충 재료를 더한다.`,
      garnishInstruction,
    ],
    BLEND: [
      "블렌더에 얼음과 재료를 넣고 곱게 블렌드한다.",
      `${glass}에 따라 서비스 잔에 붓는다.`,
      garnishInstruction,
    ],
  };

  return templates[technique] ?? ["제조법 확인 필요"];
}

function buildTags(recipe, enrichment) {
  const technique = enrichment?.technique ?? recipe.technique.raw;
  const customTags = enrichment?.tags ?? [];
  const tags = [
    "korean-cert",
    `glass:${recipe.glass.normalizedKey || slugish(recipe.glass.raw)}`,
    `garnish:${recipe.garnish.normalizedKey || slugish(recipe.garnish.raw || "none") || "none"}`,
  ];

  if (technique) {
    tags.push(`technique:${normalizeTechnique(technique)}`);
  }

  const primaryIngredient = pickBaseIngredient(recipe.ingredients);
  if (primaryIngredient) {
    tags.push(`base:${slugish(primaryIngredient)}`);
  }

  for (const tag of customTags) {
    if (tag && !tags.includes(tag)) {
      tags.push(tag);
    }
  }

  return tags;
}

function pickBaseIngredient(ingredients) {
  const spiritKeywords = [
    "gin",
    "vodka",
    "rum",
    "tequila",
    "bourbon",
    "scotch",
    "brandy",
    "liqueur",
    "vermouth",
    "wine",
    "soju",
    "bokbunja",
    "hongju",
    "insamju",
    "gam hong ro",
  ];

  const found = ingredients.find((item) =>
    spiritKeywords.some((keyword) => item.name.toLowerCase().includes(keyword)),
  );

  return found?.name ?? ingredients[0]?.name ?? null;
}

function toGlassKo(value) {
  const map = {
    "Stemmed Liqueur Glass": "스템드 리큐어 글라스",
    "Cocktail Glass": "칵테일 글라스",
    "Old-fashioned Glass": "올드 패션드 글라스",
    "Footed Pilsner Glass": "필스너 글라스",
    "Sour Glass": "사워 글라스",
    "Sherry Glass": "셰리 글라스",
    "Collins Glass": "콜린스 글라스",
    "Highball Glass": "하이볼 글라스",
    "Champagne Glass (Saucer)": "샴페인 소서 글라스",
    "White Wine Glass": "화이트 와인 글라스",
    "Flute Champagne Glass": "플루트 샴페인 글라스",
  };

  return map[value] ?? value;
}

function toGarnishKo(value) {
  const map = {
    "없음": "가니쉬 없이",
    Cherry: "체리",
    "Green Olive": "그린 올리브",
    "Orange + Cherry": "오렌지와 체리",
    Nutmeg: "넛맥",
    "Salt Rim": "소금 리밍",
    "Lemon + Cherry": "레몬과 체리",
    "Lemon Twist": "레몬 트위스트",
    "Pineapple + Cherry": "파인애플과 체리",
    "Lemon Wedge": "레몬 웨지",
    "Lime/Lemon": "라임 또는 레몬",
    "Apple Slice": "사과 슬라이스",
    "Lemon/Lime Twist": "레몬 또는 라임 트위스트",
    "Orange Twist": "오렌지 트위스트",
    "Lemon Slice": "레몬 슬라이스",
  };

  return map[value] ?? value;
}

function buildGarnishInstruction(raw, ko) {
  if (raw === "없음") {
    return "가니쉬 없이 제공한다.";
  }

  const custom = {
    Nutmeg: "넛맥을 가볍게 뿌려 가니시한다.",
    "Salt Rim": "잔 가장자리에 소금 리밍 후 제공한다.",
    "Orange + Cherry": "오렌지와 체리로 가니시한다.",
    "Lemon + Cherry": "레몬과 체리로 가니시한다.",
    "Pineapple + Cherry": "파인애플과 체리로 가니시한다.",
    "Lime/Lemon": "라임 또는 레몬으로 가니시한다.",
    "Lemon/Lime Twist": "레몬 또는 라임 트위스트로 가니시한다.",
  };

  return custom[raw] ?? `${ko}로 가니시한다.`;
}

function slugish(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}
