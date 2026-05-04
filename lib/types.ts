export type RecipeRecord = {
  officialNumber: number;
  slug: string;
  source: string;
  sourceLine: string;
  base: {
    raw: string | null;
    key: string | null;
    label: string | null;
  };
  name: {
    en: string | null;
    ko: string | null;
  };
  glass: {
    raw: string;
    ko: string | null;
    normalizedKey: string;
  };
  garnish: {
    raw: string;
    ko: string | null;
    normalizedKey: string;
  };
  technique: {
    raw: string | null;
    ko: string | null;
    en: string | null;
    normalizedKey: string | null;
    needsReview: boolean;
  };
  ingredientsRaw: string;
  ingredients: Array<{
    orderIndex: number;
    raw: string;
    name: string;
    nameKo: string | null;
    nameEn: string | null;
    amountText: string | null;
    unit: string | null;
  }>;
  metadata: {
    sourcePriority: string;
    needsTechniqueReview: boolean;
    needsInstructionReview: boolean;
    needsKoreanNameReview: boolean;
  };
  tags: string[];
  instructions: string[];
  imageUrl: string | null;
  notes: string;
};

export type RecipeDataset = {
  source: string;
  generatedAt: string;
  recipeCount: number;
  recipes: RecipeRecord[];
};
