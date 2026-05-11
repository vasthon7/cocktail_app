import { TranslatedInline } from "@/components/translated-inline";

export function CocktailImage({
  imageUrl,
  nameKo,
  nameEn,
  variant = "card",
}: {
  imageUrl?: string | null;
  nameKo?: string | null;
  nameEn?: string | null;
  variant?: "card" | "detail";
}) {
  const className = variant === "detail" ? "cocktail-image detail-cocktail-image" : "cocktail-image";

  if (imageUrl) {
    return (
      <div className={className}>
        <img src={imageUrl} alt={nameEn ?? nameKo ?? "Cocktail"} className="cocktail-image-tag" />
      </div>
    );
  }

  return (
    <div className={`${className} placeholder-cocktail-image`} aria-hidden="true">
      <div className="placeholder-cocktail-glow" />
      <div className="placeholder-cocktail-cup" />
      <div className="placeholder-cocktail-copy">
        <strong><TranslatedInline ko={nameKo} en={nameEn} /></strong>
        <span><TranslatedInline ko="이미지 준비중" en="Image coming soon" /></span>
      </div>
    </div>
  );
}
