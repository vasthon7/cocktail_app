import { RecipeDetailPage } from "@/components/recipe-detail-page";
import {
  getKoreanCertRecipeNeighbors,
  getRecipeBySlugAndSource,
} from "@/lib/korean-cert-data";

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
    titlePrefix: "기능사",
  });
}
