import { RecipeBrowserPage } from "@/components/recipe-browser-page";
import { getIbaRecipes } from "@/lib/korean-cert-data";

export default async function IbaPage({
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
  const recipes = await getIbaRecipes();

  return RecipeBrowserPage({
    recipes,
    basePath: "/iba",
    titleKo: "IBA 레시피",
    titleEn: "IBA Recipes",
    currentPath: "/iba",
    searchParams,
  });
}
