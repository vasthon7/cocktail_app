import Link from "next/link";
import { TranslatedInline } from "@/components/translated-inline";

const tabs = [
  { href: "/", ko: "홈", en: "Home" },
  { href: "/iba", ko: "IBA", en: "IBA" },
  { href: "/recipes", ko: "기능사", en: "Cert" },
  { href: "/practice", ko: "암기", en: "Study" },
];

export function BottomTabbar({ currentPath }: { currentPath: string }) {
  return (
    <nav className="tabbar" aria-label="Primary">
      {tabs.map((tab) => {
        const isActive = currentPath === tab.href;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`tab-link${isActive ? " active" : ""}`}
          >
            <TranslatedInline ko={tab.ko} en={tab.en} />
          </Link>
        );
      })}
    </nav>
  );
}
