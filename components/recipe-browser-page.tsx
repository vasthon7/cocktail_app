"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAppSettings, type AppLanguage } from "@/components/app-settings-provider";
import { MobileShell } from "@/components/mobile-shell";
import { RecipeCard } from "@/components/recipe-card";
import { TranslatedInline } from "@/components/translated-inline";
import { withBasePath } from "@/lib/base-path";
import {
  getRecipeGroupLabel,
  getRecipeGroupValue,
  type RecipeGroupKey,
} from "@/lib/recipe-groups";
import type { RecipeRecord } from "@/lib/types";

const groupTitles: Record<RecipeGroupKey, string> = {
  base: "기주",
  glass: "글라스",
  technique: "기법",
  garnish: "가니쉬",
};

const groupTitlesEn: Record<RecipeGroupKey, string> = {
  base: "Base",
  glass: "Glass",
  technique: "Method",
  garnish: "Garnish",
};

const groupKeys = Object.keys(groupTitles) as RecipeGroupKey[];

type SearchParamsLike = Pick<URLSearchParams, "get">;

function createQueryString(
  basePath: string,
  activeFilters: Partial<Record<RecipeGroupKey, string>>,
  openGroup?: RecipeGroupKey | null,
  view?: "cards" | "names",
  query?: string,
) {
  const params = new URLSearchParams();

  for (const group of groupKeys) {
    const value = activeFilters[group];

    if (value) {
      params.set(group, value);
    }
  }

  if (openGroup) {
    params.set("open", openGroup);
  }

  if (view && view !== "cards") {
    params.set("view", view);
  }

  if (query?.trim()) {
    params.set("q", query.trim());
  }

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function getToggledGroupHref(
  basePath: string,
  group: RecipeGroupKey,
  activeFilters: Partial<Record<RecipeGroupKey, string>>,
  openGroup: RecipeGroupKey | null,
  view: "cards" | "names",
  query: string,
) {
  return createQueryString(basePath, activeFilters, openGroup === group ? null : group, view, query);
}

function matchesRecipeSearch(recipe: RecipeRecord, query: string) {
  const keyword = query.trim().toLowerCase();

  if (!keyword) {
    return true;
  }

  const haystacks = [
    recipe.name.ko,
    recipe.name.en,
    recipe.ingredientsRaw,
    ...recipe.ingredients.map((ingredient) => ingredient.name),
    ...recipe.ingredients.map((ingredient) => ingredient.raw),
    ...recipe.ingredients.map((ingredient) => ingredient.nameKo),
    ...recipe.ingredients.map((ingredient) => ingredient.nameEn),
  ];

  return haystacks.some((value) => value?.toLowerCase().includes(keyword));
}

function getSelectedGroupLabel(recipes: RecipeRecord[], group: RecipeGroupKey, value: string) {
  const matchedRecipe = recipes.find((recipe) => getRecipeGroupValue(recipe, group) === value);
  return matchedRecipe ? getRecipeGroupLabel(matchedRecipe, group) : value;
}

function getBaseLabelEn(recipe: RecipeRecord) {
  if (recipe.base.key === "traditional-liquor") {
    return "Traditional Liquor";
  }

  if (recipe.base.key === "non-alcoholic") {
    return "Non-alcoholic";
  }

  return recipe.base.label ?? recipe.base.key ?? "Uncategorized";
}

function getRecipeGroupLabelByLanguage(recipe: RecipeRecord, group: RecipeGroupKey, language: AppLanguage) {
  if (language === "ko") {
    return getRecipeGroupLabel(recipe, group);
  }

  if (group === "base") {
    return getBaseLabelEn(recipe);
  }

  if (group === "glass") {
    return recipe.glass.raw || "Unspecified";
  }

  if (group === "technique") {
    return recipe.technique.en ?? recipe.technique.raw ?? "Unspecified";
  }

  return recipe.garnish.raw || "No garnish";
}

function getSelectedGroupLabelByLanguage(
  recipes: RecipeRecord[],
  group: RecipeGroupKey,
  value: string,
  language: AppLanguage,
) {
  const matchedRecipe = recipes.find((recipe) => getRecipeGroupValue(recipe, group) === value);
  return matchedRecipe ? getRecipeGroupLabelByLanguage(matchedRecipe, group, language) : value;
}

function RecipeBrowserPageContent({
  recipes,
  basePath,
  titleKo,
  titleEn,
  currentPath,
  searchParams,
}: {
  recipes: RecipeRecord[];
  basePath: string;
  titleKo: string;
  titleEn: string;
  currentPath: string;
  searchParams: SearchParamsLike;
}) {
  const {
    settings: { language, showOfficialNumbers },
  } = useAppSettings();
  const query = searchParams.get("q")?.trim() ?? "";
  const listView = searchParams.get("view") === "names" ? "names" : "cards";
  const openValue = searchParams.get("open") ?? undefined;
  const openGroup = groupKeys.includes(openValue as RecipeGroupKey) ? (openValue as RecipeGroupKey) : null;
  const activeFilters = Object.fromEntries(
    groupKeys
      .map((group) => [group, searchParams.get(group)])
      .filter((entry): entry is [RecipeGroupKey, string] => Boolean(entry[1])),
  ) as Partial<Record<RecipeGroupKey, string>>;

  const filteredRecipes = recipes.filter((recipe) =>
    matchesRecipeSearch(recipe, query) &&
      groupKeys.every((group) => {
        const selectedValue = activeFilters[group];
        return !selectedValue || getRecipeGroupValue(recipe, group) === selectedValue;
      }),
  );

  const groupOptions =
    openGroup === null
      ? []
      : Array.from(
          new Map(
            recipes
              .filter((recipe) =>
                matchesRecipeSearch(recipe, query) &&
                  groupKeys.every((group) => {
                    if (group === openGroup) {
                      return true;
                    }

                    const selectedValue = activeFilters[group];
                    return !selectedValue || getRecipeGroupValue(recipe, group) === selectedValue;
                  }),
              )
              .map((recipe) => {
                const value = getRecipeGroupValue(recipe, openGroup);

                if (!value) {
                  return null;
                }

                return [value, getRecipeGroupLabelByLanguage(recipe, openGroup, language)] as const;
              })
              .filter((entry): entry is readonly [string, string] => entry !== null),
          ).entries(),
        ).map(([value, label]) => ({
          value,
          label,
          count: recipes.filter((recipe) =>
            matchesRecipeSearch(recipe, query) &&
              groupKeys.every((group) => {
                const selectedValue = group === openGroup ? value : activeFilters[group];
                return !selectedValue || getRecipeGroupValue(recipe, group) === selectedValue;
              }),
          ).length,
        }));

  const activeFilterSummary = groupKeys
    .filter((group) => activeFilters[group])
    .map((group) =>
      `${language === "ko" ? groupTitles[group] : groupTitlesEn[group]} · ${
        getSelectedGroupLabelByLanguage(recipes, group, activeFilters[group]!, language)
      }`,
    )
    .join(" / ");

  return (
    <MobileShell currentPath={currentPath} backHref="/">
      <div className="page-header">
        <h1 className="screen-title">
          <TranslatedInline ko={titleKo} en={titleEn} />
        </h1>
        <p className="empty-copy">
          {activeFilterSummary ? (
            <TranslatedInline
              ko={`${activeFilterSummary} 조건의 교집합 레시피를 보고 있습니다.`}
              en={`Showing recipes matching the intersection of ${activeFilterSummary}.`}
            />
          ) : (
            <TranslatedInline ko="전체 레시피를 보고 있습니다." en="Showing all recipes." />
          )}
        </p>
      </div>

      <div className="stack">
        <section className="surface-card filter-panel filter-tool-panel">
          <form action={withBasePath(basePath)} className="search-form">
            {groupKeys.map((group) =>
              activeFilters[group] ? <input key={group} type="hidden" name={group} value={activeFilters[group]} /> : null,
            )}
            {openGroup ? <input type="hidden" name="open" value={openGroup} /> : null}
            {listView !== "cards" ? <input type="hidden" name="view" value={listView} /> : null}
            <input
              type="search"
              name="q"
              defaultValue={query}
              className="search-input"
              placeholder={language === "ko" ? "칵테일 이름, 재료 검색" : "Search cocktails or ingredients"}
              aria-label={language === "ko" ? "칵테일 이름 또는 재료 검색" : "Search cocktails or ingredients"}
            />
            <button type="submit" className="search-submit">
              <TranslatedInline ko="검색" en="Search" />
            </button>
          </form>

          <div className="filter-head">
            <h2><TranslatedInline ko="분류 선택" en="Filter Groups" /></h2>
            <div className="filter-actions">
              <span className="filter-meta">
                {activeFilterSummary || (
                  openGroup ? (
                    <TranslatedInline ko={`${groupTitles[openGroup]} 선택 중`} en={`${groupTitlesEn[openGroup]} selected`} />
                  ) : (
                    <TranslatedInline ko="전체" en="All" />
                  )
                )}
              </span>
              <Link href={basePath} className="clear-filter-link">
                <TranslatedInline ko="초기화" en="Clear" />
              </Link>
            </div>
          </div>

          <div className="filter-grid">
            {(Object.entries(groupTitles) as Array<[RecipeGroupKey, string]>).map(([group, label]) => (
              <Link
                key={group}
                href={getToggledGroupHref(basePath, group, activeFilters, openGroup, listView, query)}
                className={`filter-card${activeFilters[group] || openGroup === group ? " active-filter-card" : ""}`}
              >
                <strong><TranslatedInline ko={label} en={groupTitlesEn[group]} /></strong>
              </Link>
            ))}
          </div>
        </section>

        {openGroup ? (
          <section className="surface-card subfilter-panel filter-tool-panel">
            <div className="filter-head">
              <h2><TranslatedInline ko={`${groupTitles[openGroup]} 선택`} en={`${groupTitlesEn[openGroup]} Options`} /></h2>
              <span className="filter-meta">
                <TranslatedInline ko={`${groupOptions.length}개`} en={`${groupOptions.length} items`} />
              </span>
            </div>

            <div className="subfilter-grid">
              {groupOptions.map((option) => {
                const href = createQueryString(
                  basePath,
                  {
                    ...activeFilters,
                    [openGroup]: option.value,
                  },
                  openGroup,
                  listView,
                  query,
                );

                return (
                  <Link
                    key={`${openGroup}-${option.value}`}
                    href={href}
                    className={`subfilter-card${activeFilters[openGroup] === option.value ? " active-subfilter-card" : ""}`}
                  >
                    <strong>{option.label}</strong>
                    <span>{option.count}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        <section className="surface-card recipe-list-panel">
          <div className="section-header">
            <h2><TranslatedInline ko="레시피 목록" en="Recipes" /></h2>
            <div className="view-toggle" role="group" aria-label="View toggle">
              <Link
                href={createQueryString(basePath, activeFilters, openGroup, "cards", query)}
                className={`chip${listView === "cards" ? " active-chip" : ""}`}
              >
                <TranslatedInline ko="카드" en="Cards" />
              </Link>
              <Link
                href={createQueryString(basePath, activeFilters, openGroup, "names", query)}
                className={`chip${listView === "names" ? " active-chip" : ""}`}
              >
                <TranslatedInline ko="이름" en="Names" />
              </Link>
            </div>
          </div>

          {filteredRecipes.length > 0 ? (
            listView === "names" ? (
              <div className="memorization-name-list">
                {filteredRecipes.map((recipe) => (
                  <Link key={recipe.slug} href={`${basePath}/${recipe.slug}`} className="memorization-name-link">
                    <strong><TranslatedInline ko={recipe.name.ko} en={recipe.name.en} /></strong>
                    {showOfficialNumbers ? <span>#{String(recipe.officialNumber).padStart(2, "0")}</span> : null}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="recipe-list">
                {filteredRecipes.map((recipe) => (
                  <RecipeCard key={recipe.slug} recipe={recipe} hrefBase={basePath} />
                ))}
              </div>
            )
          ) : (
            <p className="empty-copy">
              <TranslatedInline
                ko="현재 검색어와 분류 조건에 맞는 레시피가 없습니다."
                en="No recipes match the current filters and search term."
              />
            </p>
          )}
        </section>
      </div>
    </MobileShell>
  );
}

function RecipeBrowserSearchParams(props: {
  recipes: RecipeRecord[];
  basePath: string;
  titleKo: string;
  titleEn: string;
  currentPath: string;
}) {
  const searchParams = useSearchParams();

  return <RecipeBrowserPageContent {...props} searchParams={searchParams} />;
}

export function RecipeBrowserPage(props: {
  recipes: RecipeRecord[];
  basePath: string;
  titleKo: string;
  titleEn: string;
  currentPath: string;
}) {
  return (
    <Suspense
      fallback={
        <RecipeBrowserPageContent
          {...props}
          searchParams={new URLSearchParams()}
        />
      }
    >
      <RecipeBrowserSearchParams {...props} />
    </Suspense>
  );
}
