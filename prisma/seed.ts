import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const seedPath = resolve(process.cwd(), "data", "korean-cert-seed-preview.json");
const ibaCsvPath = resolve(process.cwd(), "iba_official_cocktails_wide_2026-04-23.csv");

type SeedPreview = {
  tables: {
    recipes: Array<{
      slug: string;
      source: string;
      officialNumber: number;
      sortOrder: number;
      nameKo: string | null;
      nameEn: string | null;
      descriptionKo: string | null;
      descriptionEn?: string | null;
      instructionsKo: string | null;
      instructionsEn?: string | null;
      imageUrl: string | null;
      sourceRef?: string | null;
      glassSlug: string;
      techniqueSlug: string;
      isAlcoholic: boolean;
      notes: string | null;
    }>;
    glasses: Array<{
      slug: string;
      nameKo: string;
      nameEn: string | null;
    }>;
    techniques: Array<{
      slug: string;
      nameKo: string;
      nameEn: string | null;
    }>;
    garnishes: Array<{
      slug: string;
      nameKo: string;
      nameEn: string | null;
    }>;
    ingredients: Array<{
      slug: string;
      nameKo: string | null;
      nameEn: string | null;
      category: string | null;
      isAlcoholic: boolean;
    }>;
    tags: Array<{
      kind: string;
      slug: string;
      nameKo: string;
      nameEn: string | null;
    }>;
    recipeIngredients: Array<{
      recipeSlug: string;
      ingredientSlug: string;
      orderIndex: number;
      amountText: string | null;
      unit: string | null;
      note: string | null;
      isOptional: boolean;
    }>;
    recipeGarnishes: Array<{
      recipeSlug: string;
      garnishSlug: string;
      orderIndex: number;
      note: string | null;
    }>;
    recipeTags: Array<{
      recipeSlug: string;
      tagSlug: string;
    }>;
    recipeSteps: Array<{
      recipeSlug: string;
      stepNumber: number;
      textKo: string;
      textEn: string | null;
    }>;
  };
};

type CsvRow = Record<string, string>;

type ParsedIngredient = {
  name: string;
  amountText: string | null;
  unit: string | null;
  isOptional: boolean;
};

const baseTagDefinitions = [
  { slug: "whiskey", nameKo: "위스키", nameEn: "Whiskey" },
  { slug: "vodka", nameKo: "보드카", nameEn: "Vodka" },
  { slug: "gin", nameKo: "진", nameEn: "Gin" },
  { slug: "rum", nameKo: "럼", nameEn: "Rum" },
  { slug: "tequila", nameKo: "데킬라", nameEn: "Tequila" },
  { slug: "wine", nameKo: "와인", nameEn: "Wine" },
  { slug: "traditional-liquor", nameKo: "전통주", nameEn: "Traditional Liquor" },
  { slug: "brandy", nameKo: "브랜디", nameEn: "Brandy" },
  { slug: "liqueur", nameKo: "리큐르", nameEn: "Liqueur" },
  { slug: "non-alcoholic", nameKo: "논알코올", nameEn: "Non-alcoholic" },
];

const baseKeywordMatchers: Array<{ slug: string; patterns: string[] }> = [
  { slug: "whiskey", patterns: ["whiskey", "whisky", "bourbon", "scotch", "rye"] },
  { slug: "vodka", patterns: ["vodka"] },
  { slug: "gin", patterns: ["gin"] },
  { slug: "rum", patterns: ["rum", "cachaça", "cachaca"] },
  { slug: "tequila", patterns: ["tequila", "mezcal"] },
  { slug: "wine", patterns: ["wine", "prosecco", "champagne", "vermouth", "port"] },
  { slug: "brandy", patterns: ["brandy", "cognac", "calvados", "armagnac", "pisco"] },
  {
    slug: "liqueur",
    patterns: [
      "liqueur",
      "amaro",
      "aperol",
      "campari",
      "curacao",
      "crème",
      "creme",
      "cassis",
      "maraschino",
      "schnapps",
      "drambuie",
      "frangelico",
      "sambuca",
      "amaretto",
      "triple sec",
      "benedictine",
      "chartreuse",
      "cointreau",
      "midori",
      "grand marnier",
      "baileys",
      "kahlúa",
      "kahlua",
    ],
  },
];

const techniqueDefinitions = [
  { slug: "SHAKE", nameKo: "셰이크", nameEn: "Shake" },
  { slug: "STIR", nameKo: "스터", nameEn: "Stir" },
  { slug: "BUILD", nameKo: "빌드", nameEn: "Build" },
  { slug: "FLOAT", nameKo: "플로트", nameEn: "Float" },
  { slug: "BLEND", nameKo: "블렌드", nameEn: "Blend" },
  { slug: "SHAKE_BUILD", nameKo: "셰이크/빌드", nameEn: "Shake/Build" },
];

const glassDefinitions: Record<string, { nameKo: string; nameEn: string }> = {
  "cocktail-glass": { nameKo: "칵테일 글라스", nameEn: "Cocktail Glass" },
  "old-fashioned-glass": { nameKo: "올드 패션드 글라스", nameEn: "Old-fashioned Glass" },
  "highball-glass": { nameKo: "하이볼 글라스", nameEn: "Highball Glass" },
  "collins-glass": { nameKo: "콜린스 글라스", nameEn: "Collins Glass" },
  "champagne-flute": { nameKo: "샴페인 플루트", nameEn: "Champagne Flute" },
  "wine-glass": { nameKo: "와인 글라스", nameEn: "Wine Glass" },
  "mug": { nameKo: "머그", nameEn: "Mug" },
  "hurricane-glass": { nameKo: "허리케인 글라스", nameEn: "Hurricane Glass" },
  "coupe-glass": { nameKo: "쿠페 글라스", nameEn: "Coupe Glass" },
  "sour-glass": { nameKo: "사워 글라스", nameEn: "Sour Glass" },
  "glass": { nameKo: "글라스", nameEn: "Glass" },
};

const garnishKoMap: Record<string, string> = {
  "Lemon Zest": "레몬 제스트",
  "Lime Slice": "라임 슬라이스",
  "Orange Zest": "오렌지 제스트",
  "Orange Slice": "오렌지 슬라이스",
  "Maraschino Cherry": "마라스키노 체리",
  "Mint Sprigs": "민트 스프리그",
  "Mint Leaves": "민트 잎",
  Nutmeg: "넛맥",
  "Celery + Lemon Wedge": "셀러리와 레몬 웨지",
  "Lime Wedge": "라임 웨지",
  "Lemon Slice": "레몬 슬라이스",
  "Orange Peel": "오렌지 필",
  "Lemon Peel": "레몬 필",
  Salt: "소금",
};

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function parseCsv(content: string): CsvRow[] {
  const normalizedContent = content.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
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
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      continue;
    }

    if (char !== "\r") {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const [headerRow, ...dataRows] = rows;

  return dataRows
    .filter((dataRow) => dataRow.some((value) => value.trim().length > 0))
    .map((dataRow) =>
      Object.fromEntries(headerRow.map((header, index) => [header, dataRow[index] ?? ""])),
    );
}

function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function stripParenthetical(value: string) {
  return value.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

function parseIngredientEntry(value: string): ParsedIngredient {
  const raw = normalizeText(value);
  const isOptional = /\(optional\)/i.test(raw);
  const cleaned = normalizeText(raw.replace(/\(optional\)/gi, ""));

  const specialPatterns: Array<[RegExp, (match: RegExpMatchArray) => ParsedIngredient]> = [
    [/^A splash of (.+)$/i, ([, name]) => ({ name, amountText: "1", unit: "splash", isOptional })],
    [/^Splash of (.+)$/i, ([, name]) => ({ name, amountText: "1", unit: "splash", isOptional })],
    [/^A dash of (.+)$/i, ([, name]) => ({ name, amountText: "1", unit: "dash", isOptional })],
    [/^Dash of (.+)$/i, ([, name]) => ({ name, amountText: "1", unit: "dash", isOptional })],
    [/^A few dashes of (.+)$/i, ([, name]) => ({ name, amountText: "few", unit: "dash", isOptional })],
    [/^Few Dashes? (?:of )?(.+)$/i, ([, name]) => ({ name, amountText: "few", unit: "dash", isOptional })],
    [/^Few Drops? (?:of )?(.+)$/i, ([, name]) => ({ name, amountText: "few", unit: "drop", isOptional })],
    [/^A pinch of (.+)$/i, ([, name]) => ({ name, amountText: "1", unit: "pinch", isOptional })],
    [/^Fill up with (.+)$/i, ([, name]) => ({ name, amountText: "fill", unit: null, isOptional })],
    [/^Fill up (.+)$/i, ([, name]) => ({ name, amountText: "fill", unit: null, isOptional })],
    [/^Top up with (.+)$/i, ([, name]) => ({ name, amountText: "top", unit: null, isOptional })],
    [/^Top up (.+)$/i, ([, name]) => ({ name, amountText: "top", unit: null, isOptional })],
    [/^Top with (.+)$/i, ([, name]) => ({ name, amountText: "top", unit: null, isOptional })],
  ];

  for (const [pattern, transform] of specialPatterns) {
    const match = cleaned.match(pattern);
    if (match) {
      return transform(match);
    }
  }

  const quantifiedMatch = cleaned.match(
    /^([\d./]+)\s+(ml|cl|oz|tsp|teaspoon|teaspoons|tablespoon|tablespoons|bar spoon|bar spoons|dash|dashes|drop|drops|pcs|pc)\s+(.+)$/i,
  );

  if (quantifiedMatch) {
    const [, amountText, unit, name] = quantifiedMatch;
    return {
      name,
      amountText: amountText.toLowerCase(),
      unit: unit.toLowerCase(),
      isOptional,
    };
  }

  return {
    name: cleaned,
    amountText: null,
    unit: null,
    isOptional,
  };
}

function inferTechnique(method: string) {
  const lowered = method.toLowerCase();

  if (lowered.includes("float")) {
    return "FLOAT";
  }

  if (lowered.includes("blend")) {
    return "BLEND";
  }

  if (lowered.includes("shake") && (lowered.includes("top with") || lowered.includes("top up"))) {
    return "SHAKE_BUILD";
  }

  if (lowered.includes("shake")) {
    return "SHAKE";
  }

  if (lowered.includes("stir")) {
    return "STIR";
  }

  return "BUILD";
}

function inferGlass(method: string) {
  const lowered = method.toLowerCase();

  if (lowered.includes("cocktail glass")) return "cocktail-glass";
  if (lowered.includes("old fashioned glass")) return "old-fashioned-glass";
  if (lowered.includes("highball glass")) return "highball-glass";
  if (lowered.includes("collins glass")) return "collins-glass";
  if (lowered.includes("champagne flute") || lowered.includes("flute glass") || lowered.includes("flute")) return "champagne-flute";
  if (lowered.includes("wine glass")) return "wine-glass";
  if (lowered.includes("hurricane glass")) return "hurricane-glass";
  if (lowered.includes("coupe glass")) return "coupe-glass";
  if (lowered.includes("sour glass")) return "sour-glass";
  if (lowered.includes("mug")) return "mug";

  return "glass";
}

function normalizeGarnish(garnishText: string) {
  const normalized = normalizeText(garnishText).replace(/\.$/, "");

  if (!normalized || /^n\/a\.?$/i.test(normalized)) {
    return null;
  }

  const replacements: Array<[RegExp, string]> = [
    [/^garnish with /i, ""],
    [/^optionally garnish with /i, ""],
    [/^optionally /i, ""],
    [/^sprinkle /i, ""],
    [/^rub /i, "Orange Peel"],
    [/ on top$/i, ""],
    [/ around the rim.*$/i, ""],
  ];

  let cleaned = normalized;
  for (const [pattern, replacement] of replacements) {
    cleaned = cleaned.replace(pattern, replacement);
  }

  cleaned = cleaned
    .replace(/fresh ground /i, "")
    .replace(/fresh /i, "")
    .replace(/grated /i, "")
    .replace(/half /gi, "")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/a slice of /gi, "")
    .replace(/a /gi, "")
    .replace(/an /gi, "")
    .replace(/ and /gi, " + ")
    .replace(/\s*,\s*/g, " + ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    return null;
  }

  const title = cleaned
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const mappedKo = garnishKoMap[title] ?? null;

  return {
    slug: slugify(title),
    nameKo: mappedKo ?? title,
    nameEn: title,
  };
}

function inferBaseTag(ingredientNames: string[]) {
  const joined = ingredientNames.map((name) => stripParenthetical(name).toLowerCase());

  for (const matcher of baseKeywordMatchers) {
    if (joined.some((name) => matcher.patterns.some((pattern) => name.includes(pattern)))) {
      return matcher.slug;
    }
  }

  return "non-alcoholic";
}

function isAlcoholicIngredient(name: string) {
  const lowered = stripParenthetical(name).toLowerCase();

  if (
    lowered.includes("juice") ||
    lowered.includes("water") ||
    lowered.includes("syrup") ||
    lowered.includes("cream") ||
    lowered.includes("milk") ||
    lowered.includes("egg") ||
    lowered.includes("sugar") ||
    lowered.includes("salt") ||
    lowered.includes("pepper") ||
    lowered.includes("cola") ||
    lowered.includes("ginger beer") ||
    lowered.includes("soda")
  ) {
    return false;
  }

  return baseKeywordMatchers.some((matcher) =>
    matcher.patterns.some((pattern) => lowered.includes(pattern)),
  );
}

function mergeBySlug<T extends { slug: string }>(items: T[], merge: (current: T, next: T) => T) {
  const map = new Map<string, T>();

  for (const item of items) {
    const existing = map.get(item.slug);
    map.set(item.slug, existing ? merge(existing, item) : item);
  }

  return Array.from(map.values());
}

function buildIbaSeedData(): SeedPreview {
  const rows = parseCsv(readFileSync(ibaCsvPath, "utf8"));
  const glasses = new Map<string, SeedPreview["tables"]["glasses"][number]>();
  const ingredients = new Map<string, SeedPreview["tables"]["ingredients"][number]>();
  const garnishes = new Map<string, SeedPreview["tables"]["garnishes"][number]>();

  for (const definition of Object.entries(glassDefinitions)) {
    const [slug, labels] = definition;
    glasses.set(slug, { slug, nameKo: labels.nameKo, nameEn: labels.nameEn });
  }

  const recipes: SeedPreview["tables"]["recipes"] = [];
  const recipeIngredients: SeedPreview["tables"]["recipeIngredients"] = [];
  const recipeGarnishes: SeedPreview["tables"]["recipeGarnishes"] = [];
  const recipeTags: SeedPreview["tables"]["recipeTags"] = [];
  const recipeSteps: SeedPreview["tables"]["recipeSteps"] = [];

  const tags: SeedPreview["tables"]["tags"] = [
    ...baseTagDefinitions.map((tag) => ({
      kind: "base",
      slug: tag.slug,
      nameKo: tag.nameKo,
      nameEn: tag.nameEn,
    })),
    {
      kind: "source",
      slug: "iba",
      nameKo: "IBA",
      nameEn: "IBA",
    },
    {
      kind: "iba-category",
      slug: "iba-category-the-unforgettables",
      nameKo: "The unforgettables",
      nameEn: "The unforgettables",
    },
    {
      kind: "iba-category",
      slug: "iba-category-contemporary-classics",
      nameKo: "Contemporary Classics",
      nameEn: "Contemporary Classics",
    },
    {
      kind: "iba-category",
      slug: "iba-category-new-era",
      nameKo: "New Era",
      nameEn: "New Era",
    },
  ];

  rows.forEach((row, index) => {
    const slug = `iba-${slugify(row.name)}`;
    const techniqueSlug = inferTechnique(row.method);
    const glassSlug = inferGlass(row.method);
    const garnish = normalizeGarnish(row.garnish);
    const ingredientEntries = Array.from({ length: Number(row.ingredient_count || "0") }, (_, ingredientIndex) =>
      parseIngredientEntry(row[`ingredient_${ingredientIndex + 1}`] ?? ""),
    ).filter((ingredient) => ingredient.name);

    const baseTagSlug = inferBaseTag(ingredientEntries.map((ingredient) => ingredient.name));
    const categorySlug = `iba-category-${slugify(row.category)}`;

    recipes.push({
      slug,
      source: "iba",
      sourceRef: row.source_url || null,
      officialNumber: index + 1,
      sortOrder: index + 1,
      nameKo: row.name,
      nameEn: row.name,
      descriptionKo: row.category,
      descriptionEn: row.category,
      instructionsKo: row.method,
      instructionsEn: row.method,
      imageUrl: null,
      glassSlug,
      techniqueSlug,
      isAlcoholic: true,
      notes: row.notes || null,
    });

    recipeSteps.push({
      recipeSlug: slug,
      stepNumber: 1,
      textKo: row.method,
      textEn: row.method,
    });

    recipeTags.push({ recipeSlug: slug, tagSlug: "iba" });
    recipeTags.push({ recipeSlug: slug, tagSlug: categorySlug });
    recipeTags.push({ recipeSlug: slug, tagSlug: baseTagSlug });

    ingredientEntries.forEach((ingredient, ingredientIndex) => {
      const ingredientSlug = slugify(stripParenthetical(ingredient.name));

      ingredients.set(ingredientSlug, {
        slug: ingredientSlug,
        nameKo: stripParenthetical(ingredient.name),
        nameEn: stripParenthetical(ingredient.name),
        category: null,
        isAlcoholic: isAlcoholicIngredient(ingredient.name),
      });

      recipeIngredients.push({
        recipeSlug: slug,
        ingredientSlug,
        orderIndex: ingredientIndex + 1,
        amountText: ingredient.amountText,
        unit: ingredient.unit,
        note: null,
        isOptional: ingredient.isOptional,
      });
    });

    if (garnish) {
      garnishes.set(garnish.slug, garnish);
      recipeGarnishes.push({
        recipeSlug: slug,
        garnishSlug: garnish.slug,
        orderIndex: 1,
        note: null,
      });
    }
  });

  return {
    tables: {
      recipes,
      glasses: Array.from(glasses.values()),
      techniques: techniqueDefinitions.map((technique) => ({
        slug: technique.slug,
        nameKo: technique.nameKo,
        nameEn: technique.nameEn,
      })),
      garnishes: Array.from(garnishes.values()),
      ingredients: Array.from(ingredients.values()),
      tags,
      recipeIngredients,
      recipeGarnishes,
      recipeTags,
      recipeSteps,
    },
  };
}

function mergeSeedData(koreanSeedData: SeedPreview, ibaSeedData: SeedPreview): SeedPreview {
  const recipes = [...koreanSeedData.tables.recipes, ...ibaSeedData.tables.recipes];
  const recipeIngredients = [...koreanSeedData.tables.recipeIngredients, ...ibaSeedData.tables.recipeIngredients];
  const recipeGarnishes = [...koreanSeedData.tables.recipeGarnishes, ...ibaSeedData.tables.recipeGarnishes];
  const recipeTags = [...koreanSeedData.tables.recipeTags, ...ibaSeedData.tables.recipeTags];
  const recipeSteps = [...koreanSeedData.tables.recipeSteps, ...ibaSeedData.tables.recipeSteps];

  return {
    tables: {
      recipes,
      glasses: mergeBySlug(
        [...koreanSeedData.tables.glasses, ...ibaSeedData.tables.glasses],
        (current, next) => ({
          ...current,
          nameKo: current.nameKo || next.nameKo,
          nameEn: current.nameEn || next.nameEn,
        }),
      ),
      techniques: mergeBySlug(
        [...koreanSeedData.tables.techniques, ...ibaSeedData.tables.techniques],
        (current, next) => ({
          ...current,
          nameKo: current.nameKo || next.nameKo,
          nameEn: current.nameEn || next.nameEn,
        }),
      ),
      garnishes: mergeBySlug(
        [...koreanSeedData.tables.garnishes, ...ibaSeedData.tables.garnishes],
        (current, next) => ({
          ...current,
          nameKo: current.nameKo || next.nameKo,
          nameEn: current.nameEn || next.nameEn,
        }),
      ),
      ingredients: mergeBySlug(
        [...koreanSeedData.tables.ingredients, ...ibaSeedData.tables.ingredients],
        (current, next) => ({
          ...current,
          nameKo: current.nameKo || next.nameKo,
          nameEn: current.nameEn || next.nameEn,
          category: current.category || next.category,
          isAlcoholic: current.isAlcoholic || next.isAlcoholic,
        }),
      ),
      tags: mergeBySlug(
        [...koreanSeedData.tables.tags, ...ibaSeedData.tables.tags],
        (current, next) => ({
          ...current,
          nameKo: current.nameKo || next.nameKo,
          nameEn: current.nameEn || next.nameEn,
        }),
      ),
      recipeIngredients,
      recipeGarnishes,
      recipeTags,
      recipeSteps,
    },
  };
}

async function main() {
  const koreanSeedData = JSON.parse(readFileSync(seedPath, "utf8")) as SeedPreview;
  const ibaSeedData = buildIbaSeedData();
  const seedData = mergeSeedData(koreanSeedData, ibaSeedData);

  await clearExistingData();
  await createReferenceData(seedData);
  await createRecipes(seedData);
  await createRecipeRelations(seedData);
}

async function clearExistingData() {
  await prisma.studyAnswer.deleteMany();
  await prisma.studyQuestion.deleteMany();
  await prisma.studySession.deleteMany();
  await prisma.recipeNote.deleteMany();
  await prisma.favoriteRecipe.deleteMany();
  await prisma.userInventoryItem.deleteMany();
  await prisma.recipeStep.deleteMany();
  await prisma.recipeTag.deleteMany();
  await prisma.recipeGarnish.deleteMany();
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.garnish.deleteMany();
  await prisma.technique.deleteMany();
  await prisma.glass.deleteMany();
  await prisma.ingredient.deleteMany();
}

async function createReferenceData(seedData: SeedPreview) {
  await prisma.glass.createMany({ data: seedData.tables.glasses });
  await prisma.technique.createMany({ data: seedData.tables.techniques });
  await prisma.garnish.createMany({ data: seedData.tables.garnishes });
  await prisma.ingredient.createMany({ data: seedData.tables.ingredients });
  await prisma.tag.createMany({ data: seedData.tables.tags });
}

async function createRecipes(seedData: SeedPreview) {
  for (const recipe of seedData.tables.recipes) {
    const glass = await prisma.glass.findUniqueOrThrow({
      where: { slug: recipe.glassSlug },
      select: { id: true },
    });

    const technique = await prisma.technique.findUniqueOrThrow({
      where: { slug: recipe.techniqueSlug },
      select: { id: true },
    });

    await prisma.recipe.create({
      data: {
        source: recipe.source,
        sourceRef: recipe.sourceRef ?? null,
        slug: recipe.slug,
        officialNumber: recipe.officialNumber,
        sortOrder: recipe.sortOrder,
        nameKo: recipe.nameKo ?? recipe.nameEn ?? recipe.slug,
        nameEn: recipe.nameEn,
        descriptionKo: recipe.descriptionKo,
        descriptionEn: recipe.descriptionEn ?? null,
        instructionsKo: recipe.instructionsKo,
        instructionsEn: recipe.instructionsEn ?? null,
        imageUrl: recipe.imageUrl,
        isAlcoholic: recipe.isAlcoholic,
        glassId: glass.id,
        techniqueId: technique.id,
      },
    });
  }
}

async function createRecipeRelations(seedData: SeedPreview) {
  const recipeIdBySlug = await buildIdMap("recipe");
  const ingredientIdBySlug = await buildIdMap("ingredient");
  const garnishIdBySlug = await buildIdMap("garnish");
  const tagIdBySlug = await buildIdMap("tag");

  await prisma.recipeIngredient.createMany({
    data: seedData.tables.recipeIngredients.map((item) => ({
      recipeId: recipeIdBySlug.get(item.recipeSlug)!,
      ingredientId: ingredientIdBySlug.get(item.ingredientSlug)!,
      orderIndex: item.orderIndex,
      amountText: item.amountText,
      unit: item.unit,
      note: item.note,
      isOptional: item.isOptional,
    })),
  });

  if (seedData.tables.recipeGarnishes.length > 0) {
    await prisma.recipeGarnish.createMany({
      data: seedData.tables.recipeGarnishes.map((item) => ({
        recipeId: recipeIdBySlug.get(item.recipeSlug)!,
        garnishId: garnishIdBySlug.get(item.garnishSlug)!,
        orderIndex: item.orderIndex,
        note: item.note,
      })),
    });
  }

  await prisma.recipeTag.createMany({
    data: seedData.tables.recipeTags.map((item) => ({
      recipeId: recipeIdBySlug.get(item.recipeSlug)!,
      tagId: tagIdBySlug.get(item.tagSlug)!,
    })),
  });

  await prisma.recipeStep.createMany({
    data: seedData.tables.recipeSteps.map((item) => ({
      recipeId: recipeIdBySlug.get(item.recipeSlug)!,
      stepNumber: item.stepNumber,
      textKo: item.textKo,
      textEn: item.textEn,
    })),
  });
}

async function buildIdMap(
  model: "recipe" | "ingredient" | "garnish" | "tag",
): Promise<Map<string, string>> {
  const rows =
    model === "recipe"
      ? await prisma.recipe.findMany({ select: { id: true, slug: true } })
      : model === "ingredient"
        ? await prisma.ingredient.findMany({ select: { id: true, slug: true } })
        : model === "garnish"
          ? await prisma.garnish.findMany({ select: { id: true, slug: true } })
          : await prisma.tag.findMany({ select: { id: true, slug: true } });

  return new Map(rows.map((row) => [row.slug, row.id]));
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
