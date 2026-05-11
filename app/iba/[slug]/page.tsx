import { RecipeDetailPage } from "@/components/recipe-detail-page";
import {
  getIbaRecipes,
  getRecipeBySlugAndSource,
  getRecipeNeighborsBySource,
} from "@/lib/korean-cert-data";

export const dynamicParams = false;

export async function generateStaticParams() {
  const recipes = await getIbaRecipes();

  return recipes.map((recipe) => ({
    slug: recipe.slug,
  }));
}

export default async function IbaRecipeDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [recipe, neighbors] = await Promise.all([
    getRecipeBySlugAndSource(slug, "iba"),
    getRecipeNeighborsBySource(slug, "iba"),
  ]);

  return RecipeDetailPage({
    recipe,
    neighbors,
    basePath: "/iba",
    currentPath: "/iba",
    titlePrefixKo: "IBA",
    titlePrefixEn: "IBA",
  });
}
