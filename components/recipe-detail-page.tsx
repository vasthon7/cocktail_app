import { notFound } from "next/navigation";
import { CocktailImage } from "@/components/cocktail-image";
import { MeasureInline } from "@/components/measure-inline";
import { MobileShell } from "@/components/mobile-shell";
import { RecipeNotePanel } from "@/components/recipe-note-panel";
import { RecipeFavoriteButton } from "@/components/recipe-preferences";
import { SwipeNavigator } from "@/components/swipe-navigator";
import { TranslatedInline } from "@/components/translated-inline";
import type { RecipeRecord } from "@/lib/types";

function isMissingGlass(value: { raw: string | null; ko: string | null; normalizedKey: string | null }) {
  const raw = value.raw?.trim().toLowerCase();
  return !raw || raw === "glass" || value.normalizedKey === "glass";
}

function isMissingGarnish(value: { raw: string | null; ko: string | null; normalizedKey: string | null }) {
  const raw = value.raw?.trim().toLowerCase();
  const ko = value.ko?.trim().toLowerCase();
  return !raw || raw === "none" || raw === "없음" || ko === "없음" || value.normalizedKey === "none";
}

export function RecipeDetailPage({
  recipe,
  neighbors,
  basePath,
  currentPath,
  titlePrefixKo,
  titlePrefixEn,
}: {
  recipe: RecipeRecord | null;
  neighbors: {
    prev: RecipeRecord | null;
    next: RecipeRecord | null;
  };
  basePath: string;
  currentPath: string;
  titlePrefixKo?: string;
  titlePrefixEn?: string;
}) {
  if (!recipe) {
    notFound();
  }

  const showGlass = !isMissingGlass(recipe.glass);
  const garnishKo = isMissingGarnish(recipe.garnish) ? "없음" : recipe.garnish.ko;
  const garnishEn = isMissingGarnish(recipe.garnish) ? "No garnish" : recipe.garnish.raw;

  return (
    <MobileShell currentPath={currentPath} backHref={basePath}>
      <SwipeNavigator
        prevHref={neighbors.prev ? `${basePath}/${neighbors.prev.slug}` : null}
        nextHref={neighbors.next ? `${basePath}/${neighbors.next.slug}` : null}
      >
        <section className="detail-card">
          <div className="detail-header-actions">
            <RecipeFavoriteButton source={recipe.source} slug={recipe.slug} />
          </div>

          <CocktailImage
            imageUrl={recipe.imageUrl}
            nameKo={recipe.name.ko}
            nameEn={recipe.name.en}
            variant="detail"
          />

          <div className="recipe-topline">
            <div>
              <h1 className="detail-title">
                <TranslatedInline ko={recipe.name.ko} en={recipe.name.en} />
              </h1>
              <p className="detail-subtitle">
                {(titlePrefixKo || titlePrefixEn) ? (
                  <>
                    <TranslatedInline ko={titlePrefixKo} en={titlePrefixEn} /> ·{" "}
                  </>
                ) : null}
                #{String(recipe.officialNumber).padStart(2, "0")} ·{" "}
                <TranslatedInline ko={recipe.name.ko} en={recipe.name.en} />
              </p>
            </div>
          </div>

          <div className="fact-grid">
            {showGlass ? (
              <div className="fact-box fact-box-glass">
                <span><TranslatedInline ko="글라스" en="Glass" /></span>
                <strong><TranslatedInline ko={recipe.glass.ko} en={recipe.glass.raw} /></strong>
              </div>
            ) : null}
            <div className="fact-box fact-box-garnish">
              <span><TranslatedInline ko="가니쉬" en="Garnish" /></span>
              <strong><TranslatedInline ko={garnishKo} en={garnishEn} /></strong>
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

          <RecipeNotePanel source={recipe.source} slug={recipe.slug} />
        </section>
      </SwipeNavigator>
    </MobileShell>
  );
}
