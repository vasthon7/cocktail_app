import { TranslatedInline } from "@/components/translated-inline";

const amountKoMap: Record<string, string> = {
  fill: "채우기",
  top: "채우기",
};

const unitKoMap: Record<string, string> = {
  oz: "온스",
  tsp: "티스푼",
  dash: "대시",
  ea: "개",
};

export function formatMeasureKo(amountText: string | null, unit: string | null) {
  const normalizedAmount = amountText?.trim().toLowerCase() ?? null;
  const translatedAmount = normalizedAmount ? (amountKoMap[normalizedAmount] ?? amountText) : null;
  const translatedUnit = unit ? (unitKoMap[unit.trim().toLowerCase()] ?? unit) : null;

  if (!translatedAmount && !translatedUnit) {
    return "";
  }

  if (!translatedUnit) {
    return translatedAmount ?? "";
  }

  return `${translatedAmount ?? ""} ${translatedUnit}`.trim();
}

export function formatMeasureEn(amountText: string | null, unit: string | null) {
  if (!amountText && !unit) {
    return "";
  }

  return `${amountText ?? ""} ${unit ?? ""}`.trim();
}

export function MeasureInline({
  amountText,
  unit,
}: {
  amountText: string | null;
  unit: string | null;
}) {
  return (
    <TranslatedInline
      ko={formatMeasureKo(amountText, unit)}
      en={formatMeasureEn(amountText, unit)}
      fallback=""
    />
  );
}
