export function TranslatedInline({
  ko,
  en,
  fallback = "—",
}: {
  ko?: string | null;
  en?: string | null;
  fallback?: string;
}) {
  const koText = ko ?? en ?? fallback;
  const enText = en ?? ko ?? fallback;

  return (
    <>
      <span className="lang-ko">{koText}</span>
      <span className="lang-en">{enText}</span>
    </>
  );
}
