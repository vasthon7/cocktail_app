"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MobileShell } from "@/components/mobile-shell";
import { ExamDrillClient } from "@/components/exam-drill-client";
import { TranslatedInline } from "@/components/translated-inline";
import type { RecipeRecord } from "@/lib/types";

function PracticeExamPageContent({
  recipes,
  mode,
}: {
  recipes: RecipeRecord[];
  mode: "timer" | "cards";
}) {
  return (
    <MobileShell currentPath="/practice" backHref="/practice">
      <section className="surface-card">
        <h1 className="screen-title">
          <TranslatedInline ko="시험 연습 모드" en="Exam Drill Mode" />
        </h1>
        <p className="empty-copy">
          {mode === "timer" ? (
            <TranslatedInline
              ko="랜덤 3개 칵테일과 7분 타이머를 켜놓고 실제 시험처럼 연습하는 모드입니다."
              en="Use 3 random cocktails with a live 7-minute timer to practice like the real exam."
            />
          ) : (
            <TranslatedInline
              ko="랜덤 3개 칵테일의 빈칸 카드를 한 화면에서 채워넣는 모드입니다."
              en="Fill in blank cards for 3 random cocktails on a single screen."
            />
          )}
        </p>
      </section>

      <ExamDrillClient recipes={recipes} mode={mode} />
    </MobileShell>
  );
}

function PracticeExamPageSearchParams({
  recipes,
}: {
  recipes: RecipeRecord[];
}) {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "cards" ? "cards" : "timer";

  return <PracticeExamPageContent recipes={recipes} mode={mode} />;
}

export function PracticeExamPageClient({
  recipes,
}: {
  recipes: RecipeRecord[];
}) {
  return (
    <Suspense fallback={<PracticeExamPageContent recipes={recipes} mode="timer" />}>
      <PracticeExamPageSearchParams recipes={recipes} />
    </Suspense>
  );
}
