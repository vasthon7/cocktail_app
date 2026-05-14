"use client";

import { useState } from "react";
import { useAppSettings } from "@/components/app-settings-provider";
import { TranslatedInline } from "@/components/translated-inline";

export function SearchForm({
  action,
  hiddenFields = [],
  defaultValue = "",
}: {
  action: string;
  hiddenFields?: Array<{ name: string; value: string }>;
  defaultValue?: string;
}) {
  const {
    settings: { language },
  } = useAppSettings();
  const [value, setValue] = useState(defaultValue);

  return (
    <form action={action} className="search-form">
      {hiddenFields.map((field) => (
        <input key={`${field.name}-${field.value}`} type="hidden" name={field.name} value={field.value} />
      ))}
      <div className="search-input-wrap">
        <input
          type="search"
          name="q"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="search-input"
          placeholder={language === "ko" ? "칵테일 이름, 재료 검색" : "Search cocktails or ingredients"}
          aria-label={language === "ko" ? "칵테일 이름 또는 재료 검색" : "Search cocktails or ingredients"}
        />
        {value ? (
          <button
            type="button"
            className="search-clear-button"
            onClick={() => setValue("")}
            aria-label={language === "ko" ? "검색어 지우기" : "Clear search"}
          >
            ×
          </button>
        ) : null}
      </div>
      <button type="submit" className="search-submit">
        <TranslatedInline ko="검색" en="Search" />
      </button>
    </form>
  );
}
