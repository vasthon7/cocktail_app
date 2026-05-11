"use client";

import { useAppSettings } from "@/components/app-settings-provider";

export function LanguageToggle() {
  const {
    settings: { language },
    setLanguage,
  } = useAppSettings();

  return (
    <div className="language-toggle" role="group" aria-label="Language toggle">
      <button
        type="button"
        className={`language-toggle-button${language === "ko" ? " active-language-toggle-button" : ""}`}
        onClick={() => setLanguage("ko")}
      >
        한
      </button>
      <button
        type="button"
        className={`language-toggle-button${language === "en" ? " active-language-toggle-button" : ""}`}
        onClick={() => setLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}
