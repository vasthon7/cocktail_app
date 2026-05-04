import { notFound } from "next/navigation";
import { MeasureInline } from "@/components/measure-inline";
import { MobileShell } from "@/components/mobile-shell";
import { SwipeNavigator } from "@/components/swipe-navigator";
import { TranslatedInline } from "@/components/translated-inline";
import { getKoreanCertRecipeNeighbors, getRecipeBySlug } from "@/lib/korean-cert-data";

export default async function RecipeDetailPage({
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
    <MobileShell currentPath="/recipes" backHref="/recipes">
      <SwipeNavigator
        prevHref={neighbors.prev ? `/recipes/${neighbors.prev.slug}` : null}
        nextHref={neighbors.next ? `/recipes/${neighbors.next.slug}` : null}
      >
        <section className="detail-card">
          <div className="recipe-topline">
            <div>
              <h1 className="detail-title">
                <TranslatedInline ko={recipe.name.ko} en={recipe.name.en} />
              </h1>
              <p className="detail-subtitle">
                #{String(recipe.officialNumber).padStart(2, "0")} ·{" "}
                <TranslatedInline ko={recipe.name.ko} en={recipe.name.en} />
              </p>
            </div>
            <span className="pill-badge">
              <TranslatedInline ko={recipe.technique.ko} en={recipe.technique.en} />
            </span>
          </div>

          <div className="fact-grid">
            <div className="fact-box">
              <span><TranslatedInline ko="글라스" en="Glass" /></span>
              <strong><TranslatedInline ko={recipe.glass.ko} en={recipe.glass.raw} /></strong>
            </div>
            <div className="fact-box">
              <span><TranslatedInline ko="가니쉬" en="Garnish" /></span>
              <strong><TranslatedInline ko={recipe.garnish.ko} en={recipe.garnish.raw} /></strong>
            </div>
            <div className="fact-box">
              <span><TranslatedInline ko="기법" en="Method" /></span>
              <strong><TranslatedInline ko={recipe.technique.ko} en={recipe.technique.en} /></strong>
            </div>
          </div>

          <div className="detail-group">
            <h3><TranslatedInline ko="재료" en="Ingredients" /></h3>
            <div className="ingredient-list">
              {recipe.ingredients.map((ingredient) => (
                <div key={`${recipe.slug}-${ingredient.orderIndex}`} className="list-pill">
                  <TranslatedInline ko={ingredient.name} en={ingredient.raw} />
                  {(ingredient.amountText || ingredient.unit) ? (
                    <>
                      {" "}
                      <MeasureInline amountText={ingredient.amountText} unit={ingredient.unit} />
                    </>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="detail-group">
            <h3><TranslatedInline ko="제조 순서" en="Instructions" /></h3>
            <div className="step-list">
              {recipe.instructions.map((step, index) => (
                <div key={`${recipe.slug}-step-${index + 1}`} className="step-item">
                  {index + 1}. {step}
                </div>
              ))}
            </div>
          </div>
        </section>
      </SwipeNavigator>
    </MobileShell>
  );
}
