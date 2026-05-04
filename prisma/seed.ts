import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const seedPath = resolve(process.cwd(), "data", "korean-cert-seed-preview.json");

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
      instructionsKo: string | null;
      imageUrl: string | null;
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

async function main() {
  const seedData = JSON.parse(readFileSync(seedPath, "utf8")) as SeedPreview;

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
        slug: recipe.slug,
        officialNumber: recipe.officialNumber,
        sortOrder: recipe.sortOrder,
        nameKo: recipe.nameKo ?? recipe.nameEn ?? recipe.slug,
        nameEn: recipe.nameEn,
        descriptionKo: recipe.descriptionKo,
        instructionsKo: recipe.instructionsKo,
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

  await prisma.recipeGarnish.createMany({
    data: seedData.tables.recipeGarnishes.map((item) => ({
      recipeId: recipeIdBySlug.get(item.recipeSlug)!,
      garnishId: garnishIdBySlug.get(item.garnishSlug)!,
      orderIndex: item.orderIndex,
      note: item.note,
    })),
  });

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
