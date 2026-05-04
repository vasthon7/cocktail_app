import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { RecipeDataset, RecipeRecord } from "@/lib/types";

export type RecipeGroupKey = "base" | "glass" | "technique" | "garnish";

const techniqueKoMap: Record<string, string> = {
  STIR: "스터",
  SHAKE: "셰이크",
  BUILD: "빌드",
  FLOAT: "플로트",
  SHAKE_BUILD: "셰이크/빌드",
  BLEND: "블렌드",
};

const techniqueEnMap: Record<string, string> = {
  STIR: "Stir",
  SHAKE: "Shake",
  BUILD: "Build",
  FLOAT: "Float",
  SHAKE_BUILD: "Shake/Build",
  BLEND: "Blend",
};

const glassKoMap: Record<string, string> = {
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

const garnishKoMap: Record<string, string> = {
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

const ingredientKoMap: Record<string, string> = {
  Grenadine: "그레나딘",
  "Crème de Menthe": "크렘 드 민트",
  Brandy: "브랜디",
  Bourbon: "버번",
  "Sweet Vermouth": "스위트 베르무트",
  Bitters: "비터스",
  Gin: "진",
  "Dry Vermouth": "드라이 베르무트",
  Sugar: "설탕",
  Soda: "소다",
  "Crème de Cacao": "크렘 드 카카오",
  Milk: "우유",
  Lemon: "레몬",
  "Cherry Brandy": "체리 브랜디",
  Vodka: "보드카",
  "Coffee Liqueur": "커피 리큐르",
  Tequila: "데킬라",
  "Triple Sec": "트리플 섹",
  Lime: "라임",
  Scotch: "스카치",
  Drambuie: "드람뷔",
  Rum: "럼",
  Baileys: "베일리스",
  "Grand Marnier": "그랑 마르니에",
  Midori: "미도리",
  "Coconut Rum": "코코넛 럼",
  "Banana Liqueur": "바나나 리큐르",
  Pineapple: "파인애플",
  "Sour Mix": "사워 믹스",
  Cola: "콜라",
  Cranberry: "크랜베리",
  Grapefruit: "자몽",
  "Apple Liqueur": "애플 리큐르",
  Vermouth: "베르무트",
  Campari: "캄파리",
  Sour: "사워",
  Orange: "오렌지",
  "Pina Mix": "피냐 믹스",
  "Ginger Ale": "진저에일",
  "Apricot Brandy": "애프리콧 브랜디",
  "Apple Brandy": "애플 브랜디",
  Benedictine: "베네딕틴",
  "Blue Curacao": "블루 큐라소",
  "White Wine": "화이트 와인",
  Cassis: "카시스",
  "Orange Juice": "오렌지 주스",
  "Gam Hong Ro": "감홍로",
  Hongju: "홍주",
  "Grape Juice": "포도 주스",
  Raspberry: "라즈베리",
  Soju: "소주",
  Insamju: "인삼주",
  Bokbunja: "복분자주",
  Sprite: "스프라이트",
};

function normalizeBaseMeta(rawBaseKey: string | null) {
  if (!rawBaseKey) {
    return null;
  }

  if (rawBaseKey.includes("rum")) {
    return { key: "rum", label: "럼" };
  }

  if (rawBaseKey.includes("brandy")) {
    return { key: "brandy", label: "브랜디" };
  }

  if (rawBaseKey.includes("wine")) {
    return { key: "wine", label: "와인" };
  }

  if (
    rawBaseKey.includes("liqueur") ||
    rawBaseKey.includes("creme") ||
    rawBaseKey.includes("curacao") ||
    rawBaseKey.includes("cassis")
  ) {
    return { key: "liqueur", label: "리큐르" };
  }

  if (rawBaseKey === "gin") {
    return { key: "gin", label: "진" };
  }

  if (rawBaseKey === "vodka") {
    return { key: "vodka", label: "보드카" };
  }

  if (rawBaseKey === "tequila") {
    return { key: "tequila", label: "데킬라" };
  }

  if (rawBaseKey === "bourbon" || rawBaseKey === "scotch" || rawBaseKey === "whiskey") {
    return { key: "whiskey", label: "위스키" };
  }

  if (
    rawBaseKey === "soju" ||
    rawBaseKey === "bokbunja" ||
    rawBaseKey === "hongju" ||
    rawBaseKey === "insamju" ||
    rawBaseKey === "gam-hong-ro"
  ) {
    return { key: "traditional-liquor", label: "전통주" };
  }

  if (rawBaseKey === "lemon" || rawBaseKey === "orange") {
    return { key: "non-alcoholic", label: "논알코올" };
  }

  return { key: rawBaseKey, label: rawBaseKey.replaceAll("-", " ") };
}

const recipeInclude = {
  glass: true,
  technique: true,
  ingredients: {
    include: {
      ingredient: true,
    },
    orderBy: {
      orderIndex: "asc",
    },
  },
  garnishes: {
    include: {
      garnish: true,
    },
    orderBy: {
      orderIndex: "asc",
    },
  },
  tags: {
    include: {
      tag: true,
    },
    orderBy: {
      tag: {
        sortOrder: "asc",
      },
    },
  },
  steps: {
    orderBy: {
      stepNumber: "asc",
    },
  },
} satisfies Prisma.RecipeInclude;

type RecipeWithRelations = Prisma.RecipeGetPayload<{
  include: typeof recipeInclude;
}>;

function createFallbackLabel(raw: string | null | undefined, normalizedKey: string) {
  return raw ?? normalizedKey;
}

function toTechniqueKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return techniqueKoMap[value] ?? value;
}

function toTechniqueEn(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return techniqueEnMap[value] ?? value;
}

function toGlassKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return glassKoMap[value] ?? value;
}

function toGarnishKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return garnishKoMap[value] ?? value;
}

function toIngredientKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return ingredientKoMap[value] ?? value;
}

function mapRecipe(recipe: RecipeWithRelations): RecipeRecord {
  const primaryGarnish = recipe.garnishes[0];
  const baseTag = recipe.tags.find((entry) => entry.tag.kind === "base");
  const rawBaseKey = baseTag?.tag.slug ?? null;
  const garnishKo = primaryGarnish?.garnish.nameKo ?? "없음";
  const garnishRaw = primaryGarnish
    ? createFallbackLabel(
        primaryGarnish.garnish.nameEn ?? primaryGarnish.garnish.nameKo,
        primaryGarnish.garnish.slug,
      )
    : "없음";
  const glassKo = recipe.glass?.nameKo ?? toGlassKo(recipe.glass?.nameEn ?? recipe.glass?.slug ?? null);
  const glassRaw = createFallbackLabel(recipe.glass?.nameEn ?? recipe.glass?.nameKo, recipe.glass?.slug ?? "glass");
  const techniqueEn = toTechniqueEn(recipe.technique?.nameEn ?? recipe.technique?.slug ?? null);
  const techniqueKo = recipe.technique?.nameKo ?? toTechniqueKo(recipe.technique?.nameEn ?? recipe.technique?.slug ?? null);
  const techniqueRaw = createFallbackLabel(
    techniqueEn ?? recipe.technique?.nameKo,
    recipe.technique?.slug ?? "technique",
  );

  return {
    officialNumber: recipe.officialNumber ?? recipe.sortOrder ?? 0,
    slug: recipe.slug,
    source: recipe.source,
    sourceLine: recipe.sourceRef ?? recipe.source,
    base: {
      raw: rawBaseKey,
      key: normalizeBaseMeta(rawBaseKey)?.key ?? null,
      label: normalizeBaseMeta(rawBaseKey)?.label ?? null,
    },
    name: {
      en: recipe.nameEn,
      ko: recipe.nameKo,
    },
    glass: {
      raw: glassRaw,
      ko: glassKo,
      normalizedKey: recipe.glass?.slug ?? "glass",
    },
    garnish: {
      raw: garnishRaw,
      ko: primaryGarnish ? (primaryGarnish.garnish.nameKo ?? toGarnishKo(garnishRaw)) : garnishKo,
      normalizedKey: primaryGarnish?.garnish.slug ?? "none",
    },
    technique: {
      raw: techniqueRaw,
      ko: techniqueKo,
      en: techniqueEn,
      normalizedKey: recipe.technique?.slug ?? "technique",
      needsReview: false,
    },
    ingredientsRaw: recipe.ingredients
      .map((ingredient) => ingredient.ingredient.nameKo ?? ingredient.ingredient.nameEn ?? ingredient.ingredient.slug)
      .join(", "),
    ingredients: recipe.ingredients.map((ingredient) => ({
      orderIndex: ingredient.orderIndex,
      raw: ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug,
      name: ingredient.ingredient.nameKo ?? toIngredientKo(ingredient.ingredient.nameEn) ?? ingredient.ingredient.slug,
      nameKo: ingredient.ingredient.nameKo ?? toIngredientKo(ingredient.ingredient.nameEn),
      nameEn: ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug,
      amountText: ingredient.amountText,
      unit: ingredient.unit,
    })),
    metadata: {
      sourcePriority: recipe.source,
      needsTechniqueReview: false,
      needsInstructionReview: false,
      needsKoreanNameReview: false,
    },
    tags: recipe.tags.map((tag) => tag.tag.nameKo ?? tag.tag.nameEn ?? tag.tag.slug),
    instructions: recipe.steps.map((step) => step.textKo),
    imageUrl: recipe.imageUrl,
    notes: recipe.descriptionKo ?? recipe.descriptionEn ?? "",
  };
}

export async function getKoreanCertDataset(): Promise<RecipeDataset> {
  const recipes = await getKoreanCertRecipes();

  return {
    source: "prisma",
    generatedAt: new Date().toISOString(),
    recipeCount: recipes.length,
    recipes,
  };
}

export async function getKoreanCertRecipes(): Promise<RecipeRecord[]> {
  const recipes = await prisma.recipe.findMany({
    include: recipeInclude,
    orderBy: [{ sortOrder: "asc" }, { officialNumber: "asc" }, { nameKo: "asc" }],
  });

  return recipes.map(mapRecipe);
}

export async function getRecipeBySlug(slug: string): Promise<RecipeRecord | null> {
  const recipe = await prisma.recipe.findUnique({
    where: { slug },
    include: recipeInclude,
  });

  return recipe ? mapRecipe(recipe) : null;
}

export async function getFeaturedRecipe(): Promise<RecipeRecord | null> {
  const featured = await prisma.recipe.findFirst({
    include: recipeInclude,
    orderBy: [{ sortOrder: "asc" }, { officialNumber: "asc" }, { nameKo: "asc" }],
    skip: 2,
  });

  return featured ? mapRecipe(featured) : null;
}

export async function getKoreanCertRecipeNeighbors(slug: string) {
  const recipes = await getKoreanCertRecipes();
  const index = recipes.findIndex((recipe) => recipe.slug === slug);

  if (index === -1) {
    return {
      prev: null,
      next: null,
    };
  }

  return {
    prev: recipes[index - 1] ?? null,
    next: recipes[index + 1] ?? null,
  };
}

export async function getTechniqueCount(): Promise<number> {
  return prisma.technique.count();
}

export function getRecipeBaseTag(recipe: RecipeRecord): string | null {
  return recipe.base.raw ? `base:${recipe.base.raw}` : null;
}

export function getRecipeBaseKey(recipe: RecipeRecord): string | null {
  return recipe.base.key;
}

export function getRecipeBaseLabel(recipe: RecipeRecord): string {
  return recipe.base.label ?? "기주 미분류";
}

export function getRecipeGroupValue(recipe: RecipeRecord, group: RecipeGroupKey): string | null {
  if (group === "base") {
    return getRecipeBaseKey(recipe);
  }

  if (group === "glass") {
    return recipe.glass.normalizedKey || null;
  }

  if (group === "technique") {
    return recipe.technique.normalizedKey || null;
  }

  return recipe.garnish.normalizedKey || null;
}

export function getRecipeGroupLabel(recipe: RecipeRecord, group: RecipeGroupKey): string {
  if (group === "base") {
    return getRecipeBaseLabel(recipe);
  }

  if (group === "glass") {
    return recipe.glass.ko ?? recipe.glass.raw;
  }

  if (group === "technique") {
    return recipe.technique.ko ?? recipe.technique.en ?? "기법 미분류";
  }

  return recipe.garnish.ko ?? recipe.garnish.raw;
}

export function isRecipeGroupKey(value: string | undefined): value is RecipeGroupKey {
  return value === "base" || value === "glass" || value === "technique" || value === "garnish";
}

export function getCategoryGroups() {
  return [
    {
      title: "기주별",
      description: "Gin, Rum, Vodka...",
      href: "/recipes?group=base",
    },
    {
      title: "글라스별",
      description: "Cocktail, Highball...",
      href: "/recipes?group=glass",
    },
    {
      title: "기법별",
      description: "Stir, Shake, Build...",
      href: "/recipes?group=technique",
    },
    {
      title: "가니쉬별",
      description: "Cherry, Olive, Twist...",
      href: "/recipes?group=garnish",
    },
  ];
}
