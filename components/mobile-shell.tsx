import Link from "next/link";
import { BottomTabbar } from "@/components/bottom-tabbar";
import { TranslatedInline } from "@/components/translated-inline";

export function MobileShell({
  currentPath,
  backHref,
  children,
}: {
  currentPath: string;
  backHref?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="app-shell">
      <div className="phone-frame">
        <section className="screen">
          <div className="status-row">
            <span>Cocktail Study</span>
          </div>
          {backHref ? (
            <div className="top-nav-row">
              <Link href={backHref} className="back-link">
                <span className="lang-ko">&lt; 뒤로</span>
                <span className="lang-en">&lt; Back</span>
              </Link>
            </div>
          ) : null}
          {children}
        </section>
        <BottomTabbar currentPath={currentPath} />
      </div>
    </main>
  );
}
