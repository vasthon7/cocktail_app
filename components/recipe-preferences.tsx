"use client";

import { useEffect, useMemo, useState } from "react";
import { TranslatedInline } from "@/components/translated-inline";

export type StudyStatus = "" | "mastered" | "difficult";
export const STUDY_RECORDS_RESET_EVENT = "cocktail-study-records-reset";

function createRecipePreferenceId(source: string, slug: string) {
  return `${source}:${slug}`;
}

export function getFavoriteStorageKey(source: string, slug: string) {
  return `cocktail-favorite:${createRecipePreferenceId(source, slug)}`;
}

export function getStudyStatusStorageKey(source: string, slug: string) {
  return `cocktail-study-status:${createRecipePreferenceId(source, slug)}`;
}

export function getRecipeNoteStorageKey(source: string, slug: string) {
  return `cocktail-note:${createRecipePreferenceId(source, slug)}`;
}

function readFavorite(source: string, slug: string) {
  return window.localStorage.getItem(getFavoriteStorageKey(source, slug)) === "1";
}

function writeFavorite(source: string, slug: string, value: boolean) {
  if (value) {
    window.localStorage.setItem(getFavoriteStorageKey(source, slug), "1");
    return;
  }

  window.localStorage.removeItem(getFavoriteStorageKey(source, slug));
}

function readStudyStatus(source: string, slug: string): StudyStatus {
  const value = window.localStorage.getItem(getStudyStatusStorageKey(source, slug));
  return value === "mastered" || value === "difficult" ? value : "";
}

function writeStudyStatus(source: string, slug: string, value: StudyStatus) {
  if (!value) {
    window.localStorage.removeItem(getStudyStatusStorageKey(source, slug));
    return;
  }

  window.localStorage.setItem(getStudyStatusStorageKey(source, slug), value);
}

export function notifyStudyRecordsReset() {
  window.dispatchEvent(new Event(STUDY_RECORDS_RESET_EVENT));
}

export function useRecipeFavorite(source: string, slug: string) {
  const [isFavorite, setIsFavorite] = useState(false);
  const storageKey = useMemo(() => getFavoriteStorageKey(source, slug), [slug, source]);

  useEffect(() => {
    function syncFavorite() {
      setIsFavorite(readFavorite(source, slug));
    }

    syncFavorite();
    window.addEventListener(STUDY_RECORDS_RESET_EVENT, syncFavorite);

    return () => {
      window.removeEventListener(STUDY_RECORDS_RESET_EVENT, syncFavorite);
    };
  }, [source, slug, storageKey]);

  function toggleFavorite() {
    setIsFavorite((current) => {
      const next = !current;
      writeFavorite(source, slug, next);
      return next;
    });
  }

  return {
    isFavorite,
    toggleFavorite,
  };
}

export function useRecipeStudyStatus(source: string, slug: string) {
  const [status, setStatus] = useState<StudyStatus>("");
  const storageKey = useMemo(() => getStudyStatusStorageKey(source, slug), [slug, source]);

  useEffect(() => {
    function syncStatus() {
      setStatus(readStudyStatus(source, slug));
    }

    syncStatus();
    window.addEventListener(STUDY_RECORDS_RESET_EVENT, syncStatus);

    return () => {
      window.removeEventListener(STUDY_RECORDS_RESET_EVENT, syncStatus);
    };
  }, [source, slug, storageKey]);

  function updateStatus(next: StudyStatus) {
    setStatus(next);
    writeStudyStatus(source, slug, next);
  }

  return {
    status,
    setStatus: updateStatus,
  };
}

export function RecipeFavoriteButton({
  source,
  slug,
  onChange,
  compact = false,
}: {
  source: string;
  slug: string;
  onChange?: (next: boolean) => void;
  compact?: boolean;
}) {
  const { isFavorite, toggleFavorite } = useRecipeFavorite(source, slug);

  function handleToggle() {
    const next = !isFavorite;
    toggleFavorite();
    onChange?.(next);
  }

  return (
    <button
      type="button"
      className={`favorite-button${compact ? " compact-favorite-button" : ""}${isFavorite ? " active-favorite-button" : ""}`}
      onClick={handleToggle}
      aria-pressed={isFavorite}
    >
      <span aria-hidden="true">{isFavorite ? "★" : "☆"}</span>
      {compact ? null : (
        <span>
          {isFavorite ? (
            <TranslatedInline ko="즐겨찾기됨" en="Saved" />
          ) : (
            <TranslatedInline ko="즐겨찾기" en="Favorite" />
          )}
        </span>
      )}
    </button>
  );
}

function getNextStudyStatus(status: StudyStatus): StudyStatus {
  if (status === "") {
    return "mastered";
  }

  if (status === "mastered") {
    return "difficult";
  }

  return "";
}

function getStudyStatusSymbol(status: StudyStatus) {
  if (status === "mastered") {
    return "V";
  }

  if (status === "difficult") {
    return "X";
  }

  return "○";
}

export function StudyStatusButton({
  source,
  slug,
  compact = false,
}: {
  source: string;
  slug: string;
  compact?: boolean;
}) {
  const { status, setStatus } = useRecipeStudyStatus(source, slug);
  const nextStatus = getNextStudyStatus(status);

  return (
    <button
      type="button"
      className={`study-status-button single-study-status-button${compact ? " compact-study-status-button" : ""}${status === "mastered" ? " active-study-status-success" : ""}${status === "difficult" ? " active-study-status-danger" : ""}`}
      onClick={() => setStatus(nextStatus)}
      aria-label={`Study status ${getStudyStatusSymbol(status)}`}
      title={nextStatus === "mastered" ? "V" : nextStatus === "difficult" ? "X" : "○"}
    >
      {getStudyStatusSymbol(status)}
    </button>
  );
}

export function StudyStatusBadge({
  source,
  slug,
}: {
  source: string;
  slug: string;
}) {
  const { status } = useRecipeStudyStatus(source, slug);

  if (!status) {
    return <span className="study-status-badge neutral-study-status-badge">○</span>;
  }

  return (
    <span className={`study-status-badge${status === "mastered" ? " success-study-status-badge" : " danger-study-status-badge"}`}>
      {status === "mastered" ? "V" : "X"}
    </span>
  );
}
