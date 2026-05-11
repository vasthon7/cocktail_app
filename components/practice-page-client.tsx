"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAppSettings } from "@/components/app-settings-provider";
import { MobileShell } from "@/components/mobile-shell";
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
        <form action={withBasePath("/practice")} className="search-form">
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
      </section>

      <div className="stack">
        <section className="surface-card">
          <div className="section-header">
            <h2><TranslatedInline ko="시험 연습 모드" en="Exam Drill Mode" /></h2>
          </div>

          <div className="exam-mode-grid">
            <Link href="/practice/exam?mode=cards" className="action-card">
              <TranslatedInline ko="랜덤 3종" en="Random 3" />
            </Link>
            <Link href="/practice/exam?mode=timer" className="action-card accent">
              <TranslatedInline ko="7분 연습 시작" en="Start 7-Min Drill" />
            </Link>
          </div>

          <div className="step-list">
            <div className="step-item">
              <TranslatedInline
                ko="기법, 글라스, 가니쉬, 재료를 순서대로 떠올리는 연습용입니다."
                en="Use this to recall the method, glass, garnish, and ingredients in order."
              />
            </div>
            <div className="step-item">
              <TranslatedInline
                ko="왼쪽은 빈칸 카드 3종, 오른쪽은 7분 타이머 실습 모드로 들어갑니다."
                en="The left button opens 3 fill-in cards, and the right button opens the 7-minute timer drill."
              />
            </div>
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
              <Link key={recipe.slug} href={`/practice/${recipe.slug}`} className="memorization-name-link">
                <strong><TranslatedInline ko={recipe.name.ko} en={recipe.name.en} /></strong>
                {showOfficialNumbers ? <span>#{String(recipe.officialNumber).padStart(2, "0")}</span> : null}
              </Link>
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
