import { RecipeBrowserPage } from "@/components/recipe-browser-page";
import { getIbaRecipes } from "@/lib/korean-cert-data";

export default async function IbaPage() {
  const recipes = await getIbaRecipes();

  return (
    <RecipeBrowserPage
      recipes={recipes}
      basePath="/iba"
      titleKo="IBA 레시피"
      titleEn="IBA Recipes"
      currentPath="/iba"
    />
  );
}
