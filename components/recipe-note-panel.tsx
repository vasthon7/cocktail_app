"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppSettings } from "@/components/app-settings-provider";
import { STUDY_RECORDS_RESET_EVENT, getRecipeNoteStorageKey } from "@/components/recipe-preferences";
import { TranslatedInline } from "@/components/translated-inline";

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
  const storageKey = useMemo(() => getRecipeNoteStorageKey(source, slug), [slug, source]);
  const [value, setValue] = useState("");
  const [savedValue, setSavedValue] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    function syncNote() {
      const stored = window.localStorage.getItem(storageKey);
      const nextValue = stored ?? "";
      setValue(nextValue);
      setSavedValue(nextValue);
    }

    syncNote();
    window.addEventListener(STUDY_RECORDS_RESET_EVENT, syncNote);

    return () => {
      window.removeEventListener(STUDY_RECORDS_RESET_EVENT, syncNote);
    };
  }, [storageKey]);

  function handleSave() {
    window.localStorage.setItem(storageKey, value);
    setSavedValue(value);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1200);
  }

  const isDirty = value !== savedValue;

  return (
    <section className="detail-group">
      <div className="section-header">
        <h3><TranslatedInline ko="메모" en="Notes" /></h3>
        <div className="note-panel-actions">
          <span className="filter-meta">
            {saved ? (
              <TranslatedInline ko="저장됨" en="Saved" />
            ) : isDirty ? (
              <TranslatedInline ko="저장 안 됨" en="Unsaved" />
            ) : (
              <TranslatedInline ko={`${value.length}자`} en={`${value.length} chars`} />
            )}
          </span>
          <button type="button" className="note-save-button" onClick={handleSave}>
            <TranslatedInline ko="저장" en="Save" />
          </button>
        </div>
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
