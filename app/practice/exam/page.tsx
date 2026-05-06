import { PracticeExamPageClient } from "@/components/practice-exam-page-client";
import { getKoreanCertRecipes } from "@/lib/korean-cert-data";

export default async function PracticeExamPage() {
  const recipes = await getKoreanCertRecipes();

  return <PracticeExamPageClient recipes={recipes} />;
}
