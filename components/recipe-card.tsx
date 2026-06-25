"use client";

import Link from "next/link";
import { useAppSettings } from "@/components/app-settings-provider";
import { CocktailImage } from "@/components/cocktail-image";
import { MeasureInline } from "@/components/measure-inline";
import { RecipeFavoriteButton } from "@/components/recipe-preferences";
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

export function RecipeCard({
  recipe,
  hrefBase = "/recipes",
}: {
  recipe: RecipeRecord;
  hrefBase?: string;
}) {
  const {
    settings: { showOfficialNumbers },
  } = useAppSettings();
  const showGlass = !isMissingGlass(recipe.glass);
  const garnishKo = isMissingGarnish(recipe.garnish) ? "없음" : recipe.garnish.ko;
  const garnishEn = isMissingGarnish(recipe.garnish) ? "No garnish" : recipe.garnish.raw;

  return (
    <article className="recipe-card">
      <div className="recipe-card-favorite">
        <RecipeFavoriteButton source={recipe.source} slug={recipe.slug} compact />
      </div>
      <Link href={`${hrefBase}/${recipe.slug}`} className="recipe-card-link">
        <div className="recipe-card-body">
          <div className="recipe-topline">
            <div>
              <h3>
                <TranslatedInline ko={recipe.name.ko} en={recipe.name.en} />
              </h3>
              {showOfficialNumbers ? (
                <div className="recipe-meta">
                  #{String(recipe.officialNumber).padStart(2, "0")}
                </div>
              ) : null}
            </div>
          </div>
          <div className="recipe-card-main">
            <div className="recipe-card-media">
              <CocktailImage
                imageUrl={recipe.imageUrl}
                nameKo={recipe.name.ko}
                nameEn={recipe.name.en}
              />
            </div>
            <div className="recipe-card-ingredients">
              {recipe.ingredients.map((ingredient) => (
                <div key={`${recipe.slug}-${ingredient.orderIndex}`} className="recipe-ingredient-line">
                  <strong className="recipe-ingredient-name">
                    <TranslatedInline ko={ingredient.name} en={ingredient.raw} />
                  </strong>
                  {ingredient.amountText || ingredient.unit ? (
                    <span className="recipe-ingredient-measure">
                      <MeasureInline amountText={ingredient.amountText} unit={ingredient.unit} />
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
          <div className="recipe-summary-meta">
            <p className="recipe-summary">
              <span className="meta-label">
                <TranslatedInline ko="기법" en="Method" />
              </span>{" "}
              <TranslatedInline ko={recipe.technique.ko} en={recipe.technique.en} />
            </p>
            {showGlass ? (
              <p className="recipe-summary">
                <span className="meta-label meta-label-glass">
                  <TranslatedInline ko="글라스" en="Glass" />
                </span>{" "}
                <TranslatedInline ko={recipe.glass.ko} en={recipe.glass.raw} />
              </p>
            ) : null}
            <p className="recipe-summary">
              <span className="meta-label meta-label-garnish">
                <TranslatedInline ko="가니쉬" en="Garnish" />
              </span>{" "}
              <TranslatedInline ko={garnishKo} en={garnishEn} />
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}
