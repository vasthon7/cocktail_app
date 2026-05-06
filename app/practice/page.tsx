import { PracticePageClient } from "@/components/practice-page-client";
import { getKoreanCertRecipes } from "@/lib/korean-cert-data";

export default async function PracticePage() {
  const recipes = await getKoreanCertRecipes();

  return <PracticePageClient recipes={recipes} />;
}
