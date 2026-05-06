import { RecipeBrowserPage } from "@/components/recipe-browser-page";
import { getKoreanCertRecipes } from "@/lib/korean-cert-data";

export default async function RecipesPage({
  searchParams,
}: {
  searchParams?: Promise<{
    open?: string;
    base?: string;
    glass?: string;
    technique?: string;
    garnish?: string;
    view?: string;
    q?: string;
  }>;
}) {
  const recipes = await getKoreanCertRecipes();

  return RecipeBrowserPage({
    recipes,
    basePath: "/recipes",
    titleKo: "조주기능사 레시피",
    titleEn: "Certification Recipes",
    currentPath: "/recipes",
    searchParams,
  });
}
