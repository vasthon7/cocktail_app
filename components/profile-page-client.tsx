"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAppSettings } from "@/components/app-settings-provider";
import { MobileShell } from "@/components/mobile-shell";
import { RecipeNotePanel } from "@/components/recipe-note-panel";
import { RecipeFavoriteButton, STUDY_RECORDS_RESET_EVENT, StudyStatusBadge, getFavoriteStorageKey } from "@/components/recipe-preferences";
import { TranslatedInline } from "@/components/translated-inline";
import type { RecipeRecord } from "@/lib/types";

function getRecipeHref(recipe: RecipeRecord) {
  if (recipe.source === "iba") {
    return `/iba/${recipe.slug}`;
  }

  return recipe.source === "KOREAN_CERT" ? `/recipes/${recipe.slug}` : `/practice/${recipe.slug}`;
}

export function ProfilePageClient({
  recipes,
}: {
  recipes: RecipeRecord[];
}) {
  const {
    settings: { showOfficialNumbers },
  } = useAppSettings();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    function syncFavorites() {
      const favorites = recipes
        .filter((recipe) => window.localStorage.getItem(getFavoriteStorageKey(recipe.source, recipe.slug)) === "1")
        .map((recipe) => `${recipe.source}:${recipe.slug}`);

      setFavoriteIds(favorites);
    }

    syncFavorites();
    window.addEventListener(STUDY_RECORDS_RESET_EVENT, syncFavorites);

    return () => {
      window.removeEventListener(STUDY_RECORDS_RESET_EVENT, syncFavorites);
    };
  }, [recipes]);

  const favoriteRecipes = useMemo(
    () =>
      recipes.filter((recipe) =>
        favoriteIds.includes(`${recipe.source}:${recipe.slug}`),
      ),
    [favoriteIds, recipes],
  );

  return (
    <MobileShell currentPath="/profile" backHref="/">
      <div className="page-header">
        <h1 className="screen-title">
          <TranslatedInline ko="내 정보" en="My Library" />
        </h1>
        <p className="empty-copy">
          <TranslatedInline
            ko="즐겨찾기한 칵테일과 메모를 한곳에서 정리합니다."
            en="Keep your favorite cocktails and notes in one place."
          />
        </p>
      </div>

      <div className="stack">
        <section className="surface-card">
          <div className="section-header">
            <h2><TranslatedInline ko="즐겨찾기" en="Favorites" /></h2>
            <span className="filter-meta">
              <TranslatedInline ko={`${favoriteRecipes.length}개`} en={`${favoriteRecipes.length} items`} />
            </span>
          </div>

          {favoriteRecipes.length > 0 ? (
            <div className="favorite-recipe-list">
              {favoriteRecipes.map((recipe) => (
                <article key={`${recipe.source}:${recipe.slug}`} className="favorite-recipe-card">
                  <div className="favorite-recipe-head">
                    <div>
                      <Link href={getRecipeHref(recipe)} className="favorite-recipe-link">
                        <strong><TranslatedInline ko={recipe.name.ko} en={recipe.name.en} /></strong>
                      </Link>
                      <div className="favorite-recipe-meta">
                        <span>
                          <TranslatedInline
                            ko={recipe.source === "iba" ? "IBA" : "조주기능사"}
                            en={recipe.source === "iba" ? "IBA" : "Certification"}
                          />
                        </span>
                        {showOfficialNumbers ? <span>#{String(recipe.officialNumber).padStart(2, "0")}</span> : null}
                        <StudyStatusBadge source={recipe.source} slug={recipe.slug} />
                      </div>
                    </div>
                    <RecipeFavoriteButton
                      source={recipe.source}
                      slug={recipe.slug}
                      onChange={(next) => {
                        const recipeId = `${recipe.source}:${recipe.slug}`;
                        setFavoriteIds((current) =>
                          next ? Array.from(new Set([...current, recipeId])) : current.filter((value) => value !== recipeId),
                        );
                      }}
                    />
                  </div>

                  <RecipeNotePanel source={recipe.source} slug={recipe.slug} />
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-copy">
              <TranslatedInline
                ko="아직 즐겨찾기한 칵테일이 없습니다."
                en="You have not saved any favorite cocktails yet."
              />
            </p>
          )}
        </section>
      </div>
    </MobileShell>
  );
}
