"use client";

import { LanguageToggle } from "@/components/language-toggle";
import { MobileShell } from "@/components/mobile-shell";
import { TranslatedInline } from "@/components/translated-inline";
import { useAppSettings } from "@/components/app-settings-provider";

function SettingSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      className={`setting-switch${checked ? " active-setting-switch" : ""}`}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span className="setting-switch-thumb" />
    </button>
  );
}

export function SettingsPageClient() {
  const {
    settings,
    setTheme,
    setShowOfficialNumbers,
    setCompactMode,
  } = useAppSettings();

  return (
    <MobileShell currentPath="/settings" backHref="/">
      <div className="page-header">
        <h1 className="screen-title">
          <TranslatedInline ko="설정" en="Settings" />
        </h1>
        <p className="empty-copy">
          <TranslatedInline
            ko="언어, 테마, 표시 방식을 바꾸면 다시 들어와도 그대로 유지됩니다."
            en="Language, theme, and display preferences stay saved when you come back."
          />
        </p>
      </div>

      <div className="stack">
        <section className="surface-card settings-section">
          <div className="settings-row">
            <div>
              <strong><TranslatedInline ko="언어" en="Language" /></strong>
              <span><TranslatedInline ko="앱 전체 표기 언어" en="Display language for the whole app" /></span>
            </div>
            <LanguageToggle />
          </div>
        </section>

        <section className="surface-card settings-section">
          <div className="section-header">
            <h2><TranslatedInline ko="테마" en="Theme" /></h2>
          </div>
          <div className="theme-toggle-grid">
            <button
              type="button"
              className={`filter-card${settings.theme === "light" ? " active-filter-card" : ""}`}
              onClick={() => setTheme("light")}
            >
              <strong><TranslatedInline ko="라이트" en="Light" /></strong>
            </button>
            <button
              type="button"
              className={`filter-card${settings.theme === "dark" ? " active-filter-card" : ""}`}
              onClick={() => setTheme("dark")}
            >
              <strong><TranslatedInline ko="다크" en="Dark" /></strong>
            </button>
          </div>
        </section>

        <section className="surface-card settings-section">
          <div className="section-header">
            <h2><TranslatedInline ko="기타 설정" en="More Settings" /></h2>
          </div>

          <div className="settings-row">
            <div>
              <strong><TranslatedInline ko="공식 번호 표시" en="Show official numbers" /></strong>
              <span><TranslatedInline ko="목록과 상세에 번호 표시" en="Show numbers in lists and detail pages" /></span>
            </div>
            <SettingSwitch checked={settings.showOfficialNumbers} onChange={setShowOfficialNumbers} />
          </div>

          <div className="settings-row">
            <div>
              <strong><TranslatedInline ko="압축 보기" en="Compact mode" /></strong>
              <span><TranslatedInline ko="카드와 목록 간격을 줄여서 표시" en="Reduce spacing in cards and lists" /></span>
            </div>
            <SettingSwitch checked={settings.compactMode} onChange={setCompactMode} />
          </div>
        </section>
      </div>
    </MobileShell>
  );
}
