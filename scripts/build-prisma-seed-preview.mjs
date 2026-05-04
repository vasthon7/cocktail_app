import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const DATASET_PATH = resolve("data", "korean-cert-dataset.json");
const OUTPUT_PATH = resolve("data", "korean-cert-seed-preview.json");

const dataset = JSON.parse(readFileSync(DATASET_PATH, "utf8"));

const glasses = new Map();
const garnishes = new Map();
const techniques = new Map();
const ingredients = new Map();
const tags = new Map();

const recipes = [];
const recipeIngredients = [];
const recipeGarnishes = [];
const recipeTags = [];
const recipeSteps = [];

for (const recipe of dataset.recipes) {
  const glassKey = recipe.glass.normalizedKey || slugish(recipe.glass.raw);
  const garnishKey = recipe.garnish.normalizedKey || "none";
  const techniqueKey = recipe.technique.normalizedKey || "unknown";

  addUnique(glasses, glassKey, {
    slug: glassKey,
    nameKo: toGlassKo(recipe.glass.raw),
    nameEn: recipe.glass.raw,
  });

  addUnique(techniques, techniqueKey, {
    slug: techniqueKey,
    nameKo: toTechniqueKo(recipe.technique.raw),
    nameEn: toTechniqueEn(recipe.technique.raw),
  });

  if (garnishKey !== "none") {
    addUnique(garnishes, garnishKey, {
      slug: garnishKey,
      nameKo: toGarnishKo(recipe.garnish.raw),
      nameEn: recipe.garnish.raw,
    });
  }

  recipes.push({
    slug: recipe.slug,
    source: recipe.source,
    officialNumber: recipe.officialNumber,
    sortOrder: recipe.officialNumber,
    nameKo: recipe.name.ko,
    nameEn: recipe.name.en,
    descriptionKo: null,
    instructionsKo: recipe.instructions.join("\n"),
    imageUrl: recipe.imageUrl,
    glassSlug: glassKey,
    techniqueSlug: techniqueKey,
    isAlcoholic: !recipe.slug.startsWith("virgin-") && recipe.slug !== "fresh-lemon-squash",
    notes: recipe.notes,
  });

  recipe.ingredients.forEach((ingredient, index) => {
    const ingredientSlug = slugish(ingredient.name);
    addUnique(ingredients, ingredientSlug, {
      slug: ingredientSlug,
      nameKo: null,
      nameEn: ingredient.name,
      category: null,
      isAlcoholic: isAlcoholicIngredient(ingredient.name),
    });

    recipeIngredients.push({
      recipeSlug: recipe.slug,
      ingredientSlug,
      orderIndex: index + 1,
      amountText: ingredient.amountText,
      unit: ingredient.unit,
      note: null,
      isOptional: false,
    });
  });

  if (garnishKey !== "none") {
    recipeGarnishes.push({
      recipeSlug: recipe.slug,
      garnishSlug: garnishKey,
      orderIndex: 1,
      note: null,
    });
  }

  recipe.instructions.forEach((textKo, index) => {
    recipeSteps.push({
      recipeSlug: recipe.slug,
      stepNumber: index + 1,
      textKo,
      textEn: null,
    });
  });

  recipe.tags.forEach((value) => {
    const [kind, rawName] = value.includes(":")
      ? value.split(":", 2)
      : ["label", value];
    const slug = value;

    addUnique(tags, slug, {
      kind,
      slug,
      nameKo: rawName,
      nameEn: rawName,
    });

    recipeTags.push({
      recipeSlug: recipe.slug,
      tagSlug: slug,
    });
  });
}

writeFileSync(
  OUTPUT_PATH,
  `${JSON.stringify(
    {
      source: dataset.source,
      generatedAt: new Date().toISOString(),
      counts: {
        recipes: recipes.length,
        glasses: glasses.size,
        techniques: techniques.size,
        garnishes: garnishes.size,
        ingredients: ingredients.size,
        tags: tags.size,
        recipeIngredients: recipeIngredients.length,
        recipeGarnishes: recipeGarnishes.length,
        recipeTags: recipeTags.length,
        recipeSteps: recipeSteps.length,
      },
      tables: {
        recipes,
        glasses: [...glasses.values()],
        techniques: [...techniques.values()],
        garnishes: [...garnishes.values()],
        ingredients: [...ingredients.values()],
        tags: [...tags.values()],
        recipeIngredients,
        recipeGarnishes,
        recipeTags,
        recipeSteps,
      },
    },
    null,
    2,
  )}\n`,
);

console.log(`Wrote seed preview to ${OUTPUT_PATH}`);

function addUnique(map, key, value) {
  if (!map.has(key)) {
    map.set(key, value);
  }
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

function toTechniqueKo(value) {
  const map = {
    STIR: "스터",
    SHAKE: "셰이크",
    BUILD: "빌드",
    FLOAT: "플로트",
    SHAKE_BUILD: "셰이크/빌드",
    BLEND: "블렌드",
  };

  return map[value] ?? value;
}

function toTechniqueEn(value) {
  const map = {
    STIR: "Stir",
    SHAKE: "Shake",
    BUILD: "Build",
    FLOAT: "Float",
    SHAKE_BUILD: "Shake/Build",
    BLEND: "Blend",
  };

  return map[value] ?? value;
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

function isAlcoholicIngredient(name) {
  const lowered = name.toLowerCase();
  const keywords = [
    "gin",
    "vodka",
    "rum",
    "tequila",
    "bourbon",
    "scotch",
    "brandy",
    "liqueur",
    "vermouth",
    "campari",
    "cassis",
    "wine",
    "soju",
    "bokbunja",
    "hongju",
    "insamju",
    "grand marnier",
    "drambuie",
    "midori",
    "baileys",
    "benedictine",
    "curacao",
    "gam hong ro",
  ];

  return keywords.some((keyword) => lowered.includes(keyword));
}
