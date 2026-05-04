import { MobileShell } from "@/components/mobile-shell";
import { TranslatedInline } from "@/components/translated-inline";

export default function IbaPage() {
  return (
    <MobileShell currentPath="/iba" backHref="/">
      <section className="surface-card">
        <h1 className="screen-title">
          <TranslatedInline ko="IBA 레시피" en="IBA Recipes" />
        </h1>
        <p className="empty-copy">
          <TranslatedInline ko="아직 레시피를 연결하지 않았습니다." en="Recipes have not been connected yet." />
        </p>
      </section>
    </MobileShell>
  );
}
