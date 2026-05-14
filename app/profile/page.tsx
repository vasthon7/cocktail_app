import { ProfilePageClient } from "@/components/profile-page-client";
import { getIbaRecipes, getKoreanCertRecipes } from "@/lib/korean-cert-data";

export default async function ProfilePage() {
  const [certRecipes, ibaRecipes] = await Promise.all([
    getKoreanCertRecipes(),
    getIbaRecipes(),
  ]);

  return <ProfilePageClient recipes={[...certRecipes, ...ibaRecipes]} />;
}
