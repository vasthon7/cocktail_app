"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppSettings } from "@/components/app-settings-provider";
import { MemorizationDetailClient } from "@/components/memorization-detail-client";
import type { RecipeRecord } from "@/lib/types";
import { TranslatedInline } from "@/components/translated-inline";

const EXAM_DURATION = 7 * 60;

function pickRandomRecipes<T>(items: T[], count: number) {
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function ExamDrillClient({
  recipes,
  mode,
}: {
  recipes: RecipeRecord[];
  mode: "timer" | "cards";
}) {
  const {
    settings: { showOfficialNumbers },
  } = useAppSettings();
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION);
  const [running, setRunning] = useState(false);
  const [selectedRecipes, setSelectedRecipes] = useState(() => pickRandomRecipes(recipes, 3));

  useEffect(() => {
    if (!running || mode !== "timer") {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode, running]);

  const timeLabel = useMemo(() => {
    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const seconds = String(secondsLeft % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }, [secondsLeft]);

  function rerollRecipes() {
    setSelectedRecipes(pickRandomRecipes(recipes, 3));
  }

  return (
    <div className="stack">
      <section className="surface-card">
        <div className="section-header">
          <h2>
            <TranslatedInline
              ko={mode === "timer" ? "7분 타이머 실습" : "랜덤 3종 빈칸"}
              en={mode === "timer" ? "7-Min Timer Drill" : "Random 3 Fill-in"}
            />
          </h2>
        </div>

        {mode === "timer" ? (
          <div className={`timer-display${secondsLeft <= 60 ? " timer-display-warning" : ""}`}>
            {timeLabel}
          </div>
        ) : null}

        <div className="exam-mode-grid">
          {mode === "timer" ? (
            <button type="button" className="action-card compact-action-card" onClick={() => setRunning((value) => !value)}>
              <TranslatedInline ko={running ? "일시정지" : "타이머 시작"} en={running ? "Pause" : "Start Timer"} />
            </button>
          ) : null}
          <button
            type="button"
            className="action-card accent compact-action-card"
            onClick={() => {
              if (mode === "timer") {
                setRunning(false);
                setSecondsLeft(EXAM_DURATION);
              }

              rerollRecipes();
            }}
          >
            <TranslatedInline
              ko={mode === "timer" ? "리셋 + 새 3종" : "새 3종 뽑기"}
              en={mode === "timer" ? "Reset + New 3" : "New Random 3"}
            />
          </button>
        </div>
      </section>

      <section className="surface-card">
        <div className="section-header">
          <h2>
            <TranslatedInline
              ko={mode === "timer" ? "랜덤 3종" : "빈칸 카드 3종"}
              en={mode === "timer" ? "Random 3" : "3 Fill-in Cards"}
            />
          </h2>
        </div>

        {mode === "timer" ? (
          <div className="memorization-name-list">
            {selectedRecipes.map((recipe) => (
              <article key={recipe.slug} className="memorization-name-link static-exam-card">
                <strong><TranslatedInline ko={recipe.name.ko} en={recipe.name.en} /></strong>
                {showOfficialNumbers ? <span>#{String(recipe.officialNumber).padStart(2, "0")}</span> : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="memorization-list">
            {selectedRecipes.map((recipe) => (
              <section key={recipe.slug} className="memorization-card">
                <div className="memorization-head">
                  <strong><TranslatedInline ko={recipe.name.ko} en={recipe.name.en} /></strong>
                  {showOfficialNumbers ? <span>#{String(recipe.officialNumber).padStart(2, "0")}</span> : null}
                </div>
                <MemorizationDetailClient recipe={recipe} optionRecipes={recipes} mode="choices" />
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
