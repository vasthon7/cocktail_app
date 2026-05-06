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
          <TranslatedInline ko="Cocktail Study" en="Cocktail Study" />
        </h1>
      </section>

      <div className="stack">
        <div className="mode-grid">
          <Link href="/iba" className="mode-card">
            <strong><TranslatedInline ko="IBA 레시피" en="IBA Recipes" /></strong>
            <span><TranslatedInline ko="IBA" en="IBA" /></span>
          </Link>
          <Link href="/recipes" className="mode-card">
            <strong><TranslatedInline ko="조주기능사 레시피" en="Certification Recipes" /></strong>
            <span><TranslatedInline ko="기능사" en="Certification" /></span>
          </Link>
          <Link href="/practice" className="mode-card accent-mode-card">
            <strong><TranslatedInline ko="조주기능사 암기 모드" en="Memorization Mode" /></strong>
            <span><TranslatedInline ko="암기" en="Memorization" /></span>
          </Link>
        </div>
      </div>
    </MobileShell>
  );
}
