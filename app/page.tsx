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
        <h1 className="home-title">
          <TranslatedInline ko="보고, 외우고, 바로 연습하기" en="Review, memorize, and practice" />
        </h1>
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
            <span><TranslatedInline ko="공식 레시피 기준으로 보기" en="Browse official classics" /></span>
          </Link>
          <Link href="/recipes" className="mode-card home-mode-card cert-mode-card">
            <strong><TranslatedInline ko="조주기능사 레시피" en="Certification Recipes" /></strong>
            <span><TranslatedInline ko="시험 중심 레시피 정리" en="Study the exam set" /></span>
          </Link>
          <Link href="/practice" className="mode-card home-mode-card study-mode-card">
            <strong><TranslatedInline ko="조주기능사 암기 모드" en="Memorization Mode" /></strong>
            <span><TranslatedInline ko="외운 상태와 메모까지 기록" en="Track memory status and notes" /></span>
          </Link>
        </div>
      </div>

      <div className="home-language-toggle-wrap">
        <LanguageToggle />
      </div>
    </MobileShell>
  );
}
