import Link from "next/link";
import { MobileShell } from "@/components/mobile-shell";
import { RecipeCard } from "@/components/recipe-card";
import { TranslatedInline } from "@/components/translated-inline";
import {
  getRecipeGroupLabel,
  getRecipeGroupValue,
  type RecipeGroupKey,
} from "@/lib/korean-cert-data";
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

export async function RecipeBrowserPage({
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
  searchParams?: Promise<{
    open?: string;
    base?: string;
    glass?: string;
    technique?: string;
    garnish?: string;
    view?: string;
    q?: string;
  }>;
}) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const query = resolvedSearchParams.q?.trim() ?? "";
  const listView = resolvedSearchParams.view === "names" ? "names" : "cards";
  const openGroup = groupKeys.includes(resolvedSearchParams.open as RecipeGroupKey)
    ? (resolvedSearchParams.open as RecipeGroupKey)
    : null;
  const activeFilters = Object.fromEntries(
    groupKeys
      .map((group) => [group, resolvedSearchParams[group]])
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

                return [value, getRecipeGroupLabel(recipe, openGroup)] as const;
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
    .map((group) => `${groupTitles[group]} · ${getSelectedGroupLabel(recipes, group, activeFilters[group]!)}`)
    .join(" / ");

  return (
    <MobileShell currentPath={currentPath} backHref="/">
      <section className="surface-card">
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
        <form action={basePath} className="search-form">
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
            placeholder="칵테일 이름, 재료 검색"
            aria-label="칵테일 이름 또는 재료 검색"
          />
          <button type="submit" className="search-submit">
            <TranslatedInline ko="검색" en="Search" />
          </button>
        </form>
      </section>

      <div className="stack">
        <section className="surface-card filter-panel">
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
          <section className="surface-card subfilter-panel">
            <div className="filter-head">
              <h2><TranslatedInline ko={`${groupTitles[openGroup]} 선택`} en={`${groupTitlesEn[openGroup]} Options`} /></h2>
              <span className="filter-meta">
                <TranslatedInline ko={`${groupOptions.length}개`} en={`${groupOptions.length} items`} />
              </span>
            </div>

            <div className="subfilter-grid">
              {groupOptions.map((option) => (
                <Link
                  key={option.value}
                  href={createQueryString(
                    basePath,
                    {
                      ...activeFilters,
                      [openGroup]: activeFilters[openGroup] === option.value ? undefined : option.value,
                    },
                    openGroup,
                    listView,
                    query,
                  )}
                  className={`subfilter-card${activeFilters[openGroup] === option.value ? " active-subfilter-card" : ""}`}
                >
                  <strong>{option.label}</strong>
                  <span>{option.count}개 레시피</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {filteredRecipes.length > 0 ? (
          <section className="surface-card">
            <div className="section-header">
              <h2><TranslatedInline ko="레시피 목록" en="Recipe List" /></h2>
              <Link
                href={createQueryString(basePath, activeFilters, openGroup, listView === "cards" ? "names" : "cards", query)}
                className="view-toggle-link"
              >
                <TranslatedInline
                  ko={listView === "cards" ? "이름만 보기" : "레시피 보기"}
                  en={listView === "cards" ? "Names Only" : "Recipe Cards"}
                />
              </Link>
            </div>

            {listView === "cards" ? (
              <div className="recipe-list">
                {filteredRecipes.map((recipe) => (
                  <RecipeCard key={recipe.slug} recipe={recipe} hrefBase={basePath} />
                ))}
              </div>
            ) : (
              <div className="memorization-name-list">
                {filteredRecipes.map((recipe) => (
                  <Link key={recipe.slug} href={`${basePath}/${recipe.slug}`} className="memorization-name-link">
                    <strong><TranslatedInline ko={recipe.name.ko} en={recipe.name.en} /></strong>
                    <span>#{String(recipe.officialNumber).padStart(2, "0")}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="surface-card">
            <p className="empty-copy">
              <TranslatedInline ko="조건에 맞는 레시피가 없습니다." en="No recipes match the selected filters." />
            </p>
          </section>
        )}
      </div>
    </MobileShell>
  );
}
