import Link from "next/link";
import { LanguageToggle } from "@/components/language-toggle";
import { MobileShell } from "@/components/mobile-shell";
import { TranslatedInline } from "@/components/translated-inline";

export default function HomePage() {
  return (
    <MobileShell currentPath="/">
      <section className="hero-card">
        <div className="hero-topline">
          <LanguageToggle />
        </div>
        <h1 className="hero-title">
          <TranslatedInline ko="칵테일 학습 모드" en="Cocktail Study Modes" />
        </h1>
        <p className="hero-copy">
          <TranslatedInline
            ko="IBA 레시피, 조주기능사 레시피, 조주기능사 암기 모드로 바로 들어갈 수 있게 정리했습니다."
            en="Choose between IBA recipes, bartender certification recipes, and memorization mode."
          />
        </p>
      </section>

      <div className="stack">
        <div className="mode-grid">
          <Link href="/iba" className="mode-card">
            <strong><TranslatedInline ko="IBA 레시피" en="IBA Recipes" /></strong>
            <span><TranslatedInline ko="레시피 보기" en="Browse recipes" /></span>
          </Link>
          <Link href="/recipes" className="mode-card">
            <strong><TranslatedInline ko="조주기능사 레시피" en="Certification Recipes" /></strong>
            <span><TranslatedInline ko="레시피 보기" en="Browse recipes" /></span>
          </Link>
          <Link href="/practice" className="mode-card accent-mode-card">
            <strong><TranslatedInline ko="조주기능사 암기 모드" en="Memorization Mode" /></strong>
            <span><TranslatedInline ko="빈칸 카드 · 시험 연습" en="Fill-in cards · Exam drills" /></span>
          </Link>
        </div>
      </div>
    </MobileShell>
  );
}
