"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AppLanguage = "ko" | "en";
export type AppTheme = "light" | "dark";

type AppSettings = {
  language: AppLanguage;
  theme: AppTheme;
  showOfficialNumbers: boolean;
  compactMode: boolean;
};

type AppSettingsContextValue = {
  settings: AppSettings;
  setLanguage: (language: AppLanguage) => void;
  setTheme: (theme: AppTheme) => void;
  setShowOfficialNumbers: (value: boolean) => void;
  setCompactMode: (value: boolean) => void;
};

const STORAGE_KEY = "cocktail-app-settings";

const defaultSettings: AppSettings = {
  language: "ko",
  theme: "light",
  showOfficialNumbers: true,
  compactMode: false,
};

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

function applySettingsToDocument(settings: AppSettings) {
  document.body.dataset.lang = settings.language;
  document.body.dataset.theme = settings.theme;
  document.body.dataset.compact = settings.compactMode ? "true" : "false";
  document.body.dataset.showNumbers = settings.showOfficialNumbers ? "true" : "false";
}

export function AppSettingsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      applySettingsToDocument(defaultSettings);
      return;
    }

    try {
      const parsed = JSON.parse(stored) as Partial<AppSettings>;
      const nextSettings: AppSettings = {
        language: parsed.language === "en" ? "en" : "ko",
        theme: parsed.theme === "dark" ? "dark" : "light",
        showOfficialNumbers: parsed.showOfficialNumbers ?? true,
        compactMode: parsed.compactMode ?? false,
      };
      setSettings(nextSettings);
      applySettingsToDocument(nextSettings);
    } catch {
      applySettingsToDocument(defaultSettings);
    }
  }, []);

  useEffect(() => {
    applySettingsToDocument(settings);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const value = useMemo<AppSettingsContextValue>(() => ({
    settings,
    setLanguage: (language) => setSettings((current) => ({ ...current, language })),
    setTheme: (theme) => setSettings((current) => ({ ...current, theme })),
    setShowOfficialNumbers: (showOfficialNumbers) =>
      setSettings((current) => ({ ...current, showOfficialNumbers })),
    setCompactMode: (compactMode) => setSettings((current) => ({ ...current, compactMode })),
  }), [settings]);

  return (
    <AppSettingsContext.Provider value={value}>
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings() {
  const context = useContext(AppSettingsContext);

  if (!context) {
    throw new Error("useAppSettings must be used within AppSettingsProvider");
  }

  return context;
}
