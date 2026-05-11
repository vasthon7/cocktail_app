import { RecipeDetailPage } from "@/components/recipe-detail-page";
import {
  getKoreanCertRecipes,
  getKoreanCertRecipeNeighbors,
  getRecipeBySlugAndSource,
} from "@/lib/korean-cert-data";

export const dynamicParams = false;

export async function generateStaticParams() {
  const recipes = await getKoreanCertRecipes();

  return recipes.map((recipe) => ({
    slug: recipe.slug,
  }));
}

export default async function RecipeDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [recipe, neighbors] = await Promise.all([
    getRecipeBySlugAndSource(slug, "KOREAN_CERT"),
    getKoreanCertRecipeNeighbors(slug),
  ]);

  return RecipeDetailPage({
    recipe,
    neighbors,
    basePath: "/recipes",
    currentPath: "/recipes",
    titlePrefixKo: "기능사",
    titlePrefixEn: "Certification",
  });
}
