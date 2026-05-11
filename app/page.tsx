import Link from "next/link";
import { LanguageToggle } from "@/components/language-toggle";
import { MobileShell } from "@/components/mobile-shell";
import { TranslatedInline } from "@/components/translated-inline";

export default function HomePage() {
  return (
    <MobileShell currentPath="/">
      <div className="page-header home-header">
        <p className="home-kicker">
          <TranslatedInline ko="칵테일 공부" en="Cocktail Study" />
        </p>
        <p className="empty-copy">
          <TranslatedInline
            ko="레시피 확인, 암기, 시험 연습까지 한 흐름으로 볼 수 있습니다."
            en="Review recipes, memorize them, and practice exam drills in one flow."
          />
        </p>
      </div>

      <div className="stack home-stack">
        <div className="mode-grid">
          <Link href="/iba" className="mode-card home-mode-card iba-mode-card">
            <strong><TranslatedInline ko="IBA 레시피" en="IBA Recipes" /></strong>
            <span><TranslatedInline ko="IBA" en="IBA" /></span>
          </Link>
          <Link href="/recipes" className="mode-card home-mode-card cert-mode-card">
            <strong><TranslatedInline ko="조주기능사 레시피" en="Certification Recipes" /></strong>
            <span><TranslatedInline ko="기능사" en="Certification" /></span>
          </Link>
          <Link href="/practice" className="mode-card home-mode-card study-mode-card">
            <strong><TranslatedInline ko="조주기능사 암기 모드" en="Memorization Mode" /></strong>
            <span><TranslatedInline ko="암기" en="Memorization" /></span>
          </Link>
        </div>
      </div>

      <div className="home-language-toggle-wrap">
        <LanguageToggle />
      </div>
    </MobileShell>
  );
}
