import { TranslatedInline } from "@/components/translated-inline";

const amountKoMap: Record<string, string> = {
  fill: "채우기",
  top: "채우기",
  few: "약간",
};

const unitKoMap: Record<string, string> = {
  oz: "oz",
  tsp: "tsp",
  teaspoon: "teaspoon",
  teaspoons: "teaspoons",
  tablespoon: "tablespoon",
  tablespoons: "tablespoons",
  dash: "dash",
  dashes: "dashes",
  drop: "drop",
  drops: "drops",
  "bar spoon": "bar spoon",
  "bar spoons": "bar spoons",
  splash: "splash",
  pinch: "pinch",
  ml: "ml",
  cl: "cl",
  pc: "개",
  ea: "개",
  pcs: "개",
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
