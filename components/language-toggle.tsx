"use client";

import { useEffect, useState } from "react";

type Language = "ko" | "en";

export function LanguageToggle() {
  const [language, setLanguage] = useState<Language>("ko");

  useEffect(() => {
    const stored = window.localStorage.getItem("cocktail-language");
    const nextLanguage = stored === "en" ? "en" : "ko";
    setLanguage(nextLanguage);
    document.body.dataset.lang = nextLanguage;
  }, []);

  function updateLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);
    document.body.dataset.lang = nextLanguage;
    window.localStorage.setItem("cocktail-language", nextLanguage);
  }

  return (
    <div className="language-toggle" role="group" aria-label="Language toggle">
      <button
        type="button"
        className={`language-toggle-button${language === "ko" ? " active-language-toggle-button" : ""}`}
        onClick={() => updateLanguage("ko")}
      >
        한
      </button>
      <button
        type="button"
        className={`language-toggle-button${language === "en" ? " active-language-toggle-button" : ""}`}
        onClick={() => updateLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}
