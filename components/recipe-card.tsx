import Link from "next/link";
import { MeasureInline } from "@/components/measure-inline";
import { TranslatedInline } from "@/components/translated-inline";
import type { RecipeRecord } from "@/lib/types";

export function RecipeCard({
  recipe,
  hrefBase = "/recipes",
}: {
  recipe: RecipeRecord;
  hrefBase?: string;
}) {
  return (
    <Link href={`${hrefBase}/${recipe.slug}`} className="recipe-card">
      <div className="recipe-topline">
        <div>
          <h3>
            <TranslatedInline ko={recipe.name.ko} en={recipe.name.en} />
          </h3>
          <div className="recipe-meta">
            #{String(recipe.officialNumber).padStart(2, "0")}
          </div>
        </div>
        <span className="pill-badge">
          <TranslatedInline ko={recipe.technique.ko} en={recipe.technique.en} />
        </span>
      </div>
      <p className="recipe-summary">
        <TranslatedInline ko={recipe.glass.ko} en={recipe.glass.raw} /> ·{" "}
        <TranslatedInline ko={recipe.garnish.ko} en={recipe.garnish.raw} />
      </p>
      <div className="ingredient-pills">
        {recipe.ingredients.slice(0, 3).map((ingredient) => (
          <span key={`${recipe.slug}-${ingredient.orderIndex}`} className="chip">
            <TranslatedInline ko={ingredient.name} en={ingredient.raw} />
            {ingredient.amountText || ingredient.unit ? (
              <>
                {" "}
                <MeasureInline amountText={ingredient.amountText} unit={ingredient.unit} />
              </>
            ) : null}
          </span>
        ))}
      </div>
    </Link>
  );
}
