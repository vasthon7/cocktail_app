"use client";

import { useEffect } from "react";

export function LanguageInitializer() {
  useEffect(() => {
    const stored = window.localStorage.getItem("cocktail-language");
    document.body.dataset.lang = stored === "en" ? "en" : "ko";
  }, []);

  return null;
}
