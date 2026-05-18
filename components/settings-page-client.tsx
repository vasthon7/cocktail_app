"use client";

import { useState } from "react";
import { notifyStudyRecordsReset } from "@/components/recipe-preferences";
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
  } = useAppSettings();
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [resetMessage, setResetMessage] = useState<"idle" | "done">("idle");

  function clearStoredStudyRecords() {
    const removablePrefixes = [
      "cocktail-favorite:",
      "cocktail-study-status:",
      "cocktail-note:",
    ];

    const keysToRemove: string[] = [];

    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);

      if (key && removablePrefixes.some((prefix) => key.startsWith(prefix))) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    notifyStudyRecordsReset();
    setResetMessage("done");
    setIsResetConfirmOpen(false);
  }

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
        </section>

        <section className="surface-card settings-section">
          <div className="section-header">
            <h2><TranslatedInline ko="기록 초기화" en="Clear Records" /></h2>
          </div>
          <div className="settings-row settings-reset-row">
            <div>
              <strong><TranslatedInline ko="학습 기록 전부 지우기" en="Erase all study records" /></strong>
              <span>
                <TranslatedInline
                  ko="즐겨찾기, 메모, 외움 체크를 한 번에 초기화합니다."
                  en="Clear favorites, notes, and memory status in one action."
                />
              </span>
            </div>
            <button
              type="button"
              className="danger-action-button"
              onClick={() => {
                setResetMessage("idle");
                setIsResetConfirmOpen(true);
              }}
            >
              <TranslatedInline ko="전체 초기화" en="Clear All" />
            </button>
          </div>

          {isResetConfirmOpen ? (
            <div className="reset-confirm-card">
              <strong><TranslatedInline ko="정말 초기화할까요?" en="Clear everything?" /></strong>
              <span>
                <TranslatedInline
                  ko="이 작업은 되돌릴 수 없습니다. 메모, 즐겨찾기, 외움 체크가 모두 지워집니다."
                  en="This cannot be undone. Notes, favorites, and memory status will all be removed."
                />
              </span>
              <div className="reset-confirm-actions">
                <button type="button" className="secondary-action-button" onClick={() => setIsResetConfirmOpen(false)}>
                  <TranslatedInline ko="취소" en="Cancel" />
                </button>
                <button type="button" className="danger-action-button" onClick={clearStoredStudyRecords}>
                  <TranslatedInline ko="초기화 확인" en="Confirm Clear" />
                </button>
              </div>
            </div>
          ) : null}

          {resetMessage === "done" ? (
            <p className="reset-done-copy">
              <TranslatedInline ko="기록을 초기화했습니다." en="Study records were cleared." />
            </p>
          ) : null}
        </section>
      </div>
    </MobileShell>
  );
}
