import { RecipeBrowserPage } from "@/components/recipe-browser-page";
import { getKoreanCertRecipes } from "@/lib/korean-cert-data";

export default async function RecipesPage() {
  const recipes = await getKoreanCertRecipes();

  return (
    <RecipeBrowserPage
      recipes={recipes}
      basePath="/recipes"
      titleKo="조주기능사 레시피"
      titleEn="Certification Recipes"
      currentPath="/recipes"
    />
  );
}
