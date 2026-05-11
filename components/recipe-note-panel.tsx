"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppSettings } from "@/components/app-settings-provider";
import { TranslatedInline } from "@/components/translated-inline";

function createStorageKey(source: string, slug: string) {
  return `cocktail-note:${source}:${slug}`;
}

export function RecipeNotePanel({
  source,
  slug,
}: {
  source: string;
  slug: string;
}) {
  const {
    settings: { language },
  } = useAppSettings();
  const storageKey = useMemo(() => createStorageKey(source, slug), [slug, source]);
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    setValue(stored ?? "");
  }, [storageKey]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, value);
    setSaved(true);
    const timer = window.setTimeout(() => setSaved(false), 1200);
    return () => window.clearTimeout(timer);
  }, [storageKey, value]);

  return (
    <section className="detail-group">
      <div className="section-header">
        <h3><TranslatedInline ko="메모" en="Notes" /></h3>
        <span className="filter-meta">
          {saved ? (
            <TranslatedInline ko="저장됨" en="Saved" />
          ) : (
            <TranslatedInline ko={`${value.length}자`} en={`${value.length} chars`} />
          )}
        </span>
      </div>
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="note-textarea"
        placeholder={language === "ko" ? "이 칵테일 메모를 적어두세요" : "Write notes for this cocktail"}
        aria-label={language === "ko" ? "칵테일 메모" : "Cocktail notes"}
      />
    </section>
  );
}
