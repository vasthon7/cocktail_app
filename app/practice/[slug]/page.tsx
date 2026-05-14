import { notFound } from "next/navigation";
import { MemorizationDetailClient } from "@/components/memorization-detail-client";
import { MobileShell } from "@/components/mobile-shell";
import { RecipeNotePanel } from "@/components/recipe-note-panel";
import { StudyStatusButton } from "@/components/recipe-preferences";
import { SwipeNavigator } from "@/components/swipe-navigator";
import { TranslatedInline } from "@/components/translated-inline";
import {
  getKoreanCertRecipeNeighbors,
  getKoreanCertRecipes,
  getRecipeBySlug,
} from "@/lib/korean-cert-data";

export const dynamicParams = false;

export async function generateStaticParams() {
  const recipes = await getKoreanCertRecipes();

  return recipes.map((recipe) => ({
    slug: recipe.slug,
  }));
}

export default async function PracticeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [recipe, neighbors] = await Promise.all([
    getRecipeBySlug(slug),
    getKoreanCertRecipeNeighbors(slug),
  ]);

  if (!recipe) {
    notFound();
  }

  return (
    <MobileShell currentPath="/practice" backHref="/practice">
      <SwipeNavigator
        prevHref={neighbors.prev ? `/practice/${neighbors.prev.slug}` : null}
        nextHref={neighbors.next ? `/practice/${neighbors.next.slug}` : null}
      >
        <section className="detail-card">
          <div className="recipe-topline">
            <div>
              <h1 className="detail-title">
                <TranslatedInline ko={recipe.name.ko} en={recipe.name.en} />
              </h1>
              <p className="detail-subtitle">
                #{String(recipe.officialNumber).padStart(2, "0")} ·{" "}
                <TranslatedInline ko="빈칸 카드" en="Fill-in Card" />
              </p>
            </div>
            <div className="detail-action-group">
              <StudyStatusButton source={recipe.source} slug={recipe.slug} />
            </div>
          </div>

          <MemorizationDetailClient recipe={recipe} mode="reveal" />
          <RecipeNotePanel source={recipe.source} slug={recipe.slug} />
        </section>
      </SwipeNavigator>
    </MobileShell>
  );
}
