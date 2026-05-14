"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAppSettings } from "@/components/app-settings-provider";
import { MobileShell } from "@/components/mobile-shell";
import { SearchForm } from "@/components/search-form";
import { StudyStatusButton } from "@/components/recipe-preferences";
import { TranslatedInline } from "@/components/translated-inline";
import { withBasePath } from "@/lib/base-path";
import type { RecipeRecord } from "@/lib/types";

function matchesPracticeSearch(recipe: RecipeRecord, query: string) {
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

function PracticePageContent({
  recipes,
  query,
}: {
  recipes: RecipeRecord[];
  query: string;
}) {
  const {
    settings: { language, showOfficialNumbers },
  } = useAppSettings();
  const filteredRecipes = recipes.filter((recipe) => matchesPracticeSearch(recipe, query));

  return (
    <MobileShell currentPath="/practice" backHref="/">
      <section className="surface-card">
        <h1 className="screen-title">
          <TranslatedInline ko="조주기능사 암기 모드" en="Memorization Mode" />
        </h1>
        <p className="empty-copy">
          <TranslatedInline
            ko="칵테일 이름을 눌러 빈칸 카드 화면으로 들어가고, 시험 연습 모드로 이어갈 수 있습니다."
            en="Select a cocktail name to open the fill-in card view and continue to exam drills."
          />
        </p>
        <SearchForm action={withBasePath("/practice")} defaultValue={query} />
      </section>

      <div className="stack">
        <section className="surface-card">
          <div className="section-header">
            <h2><TranslatedInline ko="시험 연습 모드" en="Exam Drill Mode" /></h2>
          </div>

          <div className="exam-mode-grid">
            <Link href="/practice/exam?mode=cards" className="action-card">
              <strong><TranslatedInline ko="랜덤 3종 빈칸 연습" en="Random 3 Fill-in" /></strong>
            </Link>
            <Link href="/practice/exam?mode=timer" className="action-card accent">
              <strong><TranslatedInline ko="7분 타이머 연습" en="7-Min Timer Drill" /></strong>
            </Link>
          </div>
        </section>

        <section className="surface-card">
          <div className="section-header">
            <h2><TranslatedInline ko="칵테일 목록" en="Cocktail List" /></h2>
            <Link href="/recipes" className="section-link">
              <TranslatedInline ko="레시피 보기" en="View recipes" />
            </Link>
          </div>

          <div className="memorization-name-list">
            {filteredRecipes.map((recipe) => (
              <article key={recipe.slug} className="memorization-name-row">
                <Link href={`/practice/${recipe.slug}`} className="memorization-name-link">
                  <strong><TranslatedInline ko={recipe.name.ko} en={recipe.name.en} /></strong>
                  <div className="memorization-name-meta">
                    {showOfficialNumbers ? <span>#{String(recipe.officialNumber).padStart(2, "0")}</span> : null}
                  </div>
                </Link>
                <StudyStatusButton source={recipe.source} slug={recipe.slug} compact />
              </article>
            ))}
          </div>
        </section>
      </div>
    </MobileShell>
  );
}

function PracticePageSearchParams({
  recipes,
}: {
  recipes: RecipeRecord[];
}) {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  return <PracticePageContent recipes={recipes} query={query} />;
}

export function PracticePageClient({
  recipes,
}: {
  recipes: RecipeRecord[];
}) {
  return (
    <Suspense fallback={<PracticePageContent recipes={recipes} query="" />}>
      <PracticePageSearchParams recipes={recipes} />
    </Suspense>
  );
}
