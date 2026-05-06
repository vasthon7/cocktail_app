import type { RecipeRecord } from "@/lib/types";

export type RecipeGroupKey = "base" | "glass" | "technique" | "garnish";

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
