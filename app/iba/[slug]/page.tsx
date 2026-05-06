import { RecipeDetailPage } from "@/components/recipe-detail-page";
import {
  getRecipeBySlugAndSource,
  getRecipeNeighborsBySource,
} from "@/lib/korean-cert-data";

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
    titlePrefix: "IBA",
  });
}
