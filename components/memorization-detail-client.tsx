"use client";

import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { formatMeasureEn, formatMeasureKo } from "@/components/measure-inline";
import { TranslatedInline } from "@/components/translated-inline";
import type { RecipeRecord } from "@/lib/types";

type ChoiceOption = {
  id: string;
  ko: string;
  en: string;
};

type ChoiceAnswerSummary = {
  total: number;
  answered: number;
  correct: number;
};

function uniqOptions(options: ChoiceOption[]) {
  return Array.from(new Map(options.map((option) => [option.id, option])).values());
}

function sortOptions(options: ChoiceOption[], counts: Map<string, number>) {
  return [...options].sort((left, right) => {
    const countDiff = (counts.get(right.id) ?? 0) - (counts.get(left.id) ?? 0);

    if (countDiff !== 0) {
      return countDiff;
    }

    return `${left.ko}|${left.en}|${left.id}`.localeCompare(`${right.ko}|${right.en}|${right.id}`, "ko");
  });
}

function buildOptionSet(options: ChoiceOption[]) {
  const counts = new Map<string, number>();

  for (const option of options) {
    counts.set(option.id, (counts.get(option.id) ?? 0) + 1);
  }

  return {
    options: uniqOptions(options),
    counts,
  };
}

function pickOptions(correct: ChoiceOption, pool: ChoiceOption[], counts: Map<string, number>, count = 6) {
  const sortedPool = sortOptions(pool, counts);
  const rest = sortedPool.filter((option) => option.id !== correct.id);
  return sortOptions([correct, ...rest.slice(0, Math.max(0, count - 1))], counts);
}

function buildFieldOptions(recipes: RecipeRecord[], field: "technique" | "glass" | "garnish") {
  return buildOptionSet(
    recipes.map((recipe) => {
      if (field === "technique") {
        return {
          id: recipe.technique.normalizedKey ?? recipe.technique.en ?? recipe.technique.ko ?? "technique",
          ko: recipe.technique.ko ?? "기법 없음",
          en: recipe.technique.en ?? "Method",
        };
      }

      if (field === "glass") {
        return {
          id: recipe.glass.normalizedKey,
          ko: recipe.glass.ko ?? recipe.glass.raw,
          en: recipe.glass.raw,
        };
      }

      return {
        id: recipe.garnish.normalizedKey,
        ko: recipe.garnish.ko ?? recipe.garnish.raw,
        en: recipe.garnish.raw,
      };
    }),
  );
}

function buildIngredientNameOptions(recipes: RecipeRecord[]) {
  return buildOptionSet(
    recipes.flatMap((recipe) =>
      recipe.ingredients.map((ingredient) => ({
        id: ingredient.raw,
        ko: ingredient.nameKo ?? ingredient.name,
        en: ingredient.nameEn ?? ingredient.raw,
      })),
    ),
  );
}

function buildAmountOptions(recipes: RecipeRecord[]) {
  return buildOptionSet(
    recipes
      .flatMap((recipe) => recipe.ingredients)
      .map((ingredient) => ingredient.amountText)
      .filter((value): value is string => Boolean(value))
      .map((value) => ({
        id: value,
        ko: formatMeasureKo(value, null) || value,
        en: formatMeasureEn(value, null) || value,
      })),
  );
}

function buildUnitOptions(recipes: RecipeRecord[]) {
  return buildOptionSet(
    recipes
      .flatMap((recipe) => recipe.ingredients)
      .map((ingredient) => ingredient.unit)
      .filter((value): value is string => value !== null)
      .map((value) => ({
        id: value,
        ko: formatMeasureKo(null, value) || value,
        en: formatMeasureEn(null, value) || value,
      })),
  );
}

function RevealButton({
  label,
  ko,
  en,
}: {
  label: ReactNode;
  ko?: string | null;
  en?: string | null;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <button
      type="button"
      className={`memorization-item memorization-choice-button${revealed ? " revealed-memorization-button" : ""}`}
      onClick={() => setRevealed((current) => !current)}
    >
      {revealed ? (
        <strong><TranslatedInline ko={ko} en={en} /></strong>
      ) : (
        <>
          <span>{label}</span>
          <strong className="empty-memorization-answer" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

function RevealStepButton({
  placeholder,
  ko,
  en,
}: {
  placeholder: ReactNode;
  ko?: string | null;
  en?: string | null;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <button
      type="button"
      className={`memorization-step-part${revealed ? " revealed-memorization-button" : ""}`}
      onClick={() => setRevealed((current) => !current)}
    >
      {revealed ? (
        <strong><TranslatedInline ko={ko} en={en} /></strong>
      ) : (
        <>
          <span>{placeholder}</span>
          <strong className="empty-memorization-answer" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

function ChoiceDropdown({
  titleKo,
  titleEn,
  options,
  onSelect,
  onClose,
  style,
}: {
  titleKo: string;
  titleEn: string;
  options: ChoiceOption[];
  onSelect: (option: ChoiceOption) => void;
  onClose: () => void;
  style?: CSSProperties;
}) {
  return (
    <div className="choice-dropdown" style={style}>
      <div className="choice-sheet-head">
        <h3><TranslatedInline ko={titleKo} en={titleEn} /></h3>
        <button type="button" className="choice-sheet-close" onClick={onClose}>
          <TranslatedInline ko="닫기" en="Close" />
        </button>
      </div>
      <div className="choice-sheet-list">
        {options.map((option) => (
          <button
            key={`${titleKo}-${option.id}`}
            type="button"
            className="choice-sheet-option"
            onClick={() => onSelect(option)}
          >
            <TranslatedInline ko={option.ko} en={option.en} />
          </button>
        ))}
      </div>
    </div>
  );
}

function ChoiceField({
  fieldKey,
  titleKo,
  titleEn,
  placeholder,
  selected,
  options,
  openKey,
  onOpen,
  onSelect,
  onClose,
  submitted = false,
  correctOption,
}: {
  fieldKey: string;
  titleKo: string;
  titleEn: string;
  placeholder: ReactNode;
  selected?: ChoiceOption;
  options: ChoiceOption[];
  openKey: string | null;
  onOpen: (key: string) => void;
  onSelect: (key: string, option: ChoiceOption) => void;
  onClose: () => void;
  submitted?: boolean;
  correctOption: ChoiceOption;
}) {
  const isOpen = openKey === fieldKey;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties>();

  useEffect(() => {
    if (!isOpen || !triggerRef.current) {
      return;
    }

    const buttonRect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const dropdownWidth = Math.min(240, viewportWidth - 24);
    const left = Math.min(
      Math.max(12, buttonRect.left),
      Math.max(12, viewportWidth - dropdownWidth - 12),
    );
    const estimatedHeight = Math.min(320, Math.max(140, options.length * 42 + 56));
    const belowTop = buttonRect.bottom + 6;
    const aboveTop = buttonRect.top - estimatedHeight - 6;
    const top = belowTop + estimatedHeight <= viewportHeight - 12
      ? belowTop
      : Math.max(12, aboveTop);

    setDropdownStyle({
      position: "fixed",
      top,
      left,
      width: dropdownWidth,
      maxWidth: dropdownWidth,
      zIndex: 50,
    });
  }, [isOpen, options.length]);

  const isCorrect = selected?.id === correctOption.id;
  const resultClass = submitted
    ? isCorrect
      ? " correct-choice-part"
      : " incorrect-choice-part"
    : "";

  return (
    <div className="choice-field">
      <button
        ref={triggerRef}
        type="button"
        className={`memorization-step-part fixed-choice-part${selected ? " revealed-memorization-button" : ""}${resultClass}`}
        onClick={() => (isOpen ? onClose() : onOpen(fieldKey))}
      >
        {selected ? (
          <strong><TranslatedInline ko={selected.ko} en={selected.en} /></strong>
        ) : (
          <>
            <span>{placeholder}</span>
            <strong className="empty-memorization-answer" aria-hidden="true" />
          </>
        )}
      </button>
      {isOpen ? (
        <ChoiceDropdown
          titleKo={titleKo}
          titleEn={titleEn}
          options={options}
          style={dropdownStyle}
          onClose={onClose}
          onSelect={(option) => onSelect(fieldKey, option)}
        />
      ) : null}
    </div>
  );
}

function RevealMode({
  recipe,
}: {
  recipe: RecipeRecord;
}) {
  return (
    <>
      <div className="memorization-grid">
        <RevealButton label={<TranslatedInline ko="기법" en="Method" />} ko={recipe.technique.ko} en={recipe.technique.en} />
        <RevealButton label={<TranslatedInline ko="글라스" en="Glass" />} ko={recipe.glass.ko} en={recipe.glass.raw} />
        <RevealButton label={<TranslatedInline ko="가니쉬" en="Garnish" />} ko={recipe.garnish.ko} en={recipe.garnish.raw} />
      </div>

      <div className="detail-group">
        <h3><TranslatedInline ko="재료 채우기" en="Fill Ingredients" /></h3>
        <div className="step-list">
          {recipe.ingredients.map((ingredient) => (
            <div key={`${recipe.slug}-${ingredient.orderIndex}`} className="step-item memorization-step-row">
              <span className="memorization-step-order">{ingredient.orderIndex}.</span>
              <div className="memorization-step-fields">
                <RevealStepButton
                  placeholder={<TranslatedInline ko="재료" en="Ingredient" />}
                  ko={ingredient.nameKo ?? ingredient.name}
                  en={ingredient.nameEn ?? ingredient.raw}
                />
                <RevealStepButton
                  placeholder={<TranslatedInline ko="용량" en="Amount" />}
                  ko={formatMeasureKo(ingredient.amountText, null) || "없음"}
                  en={formatMeasureEn(ingredient.amountText, null) || "None"}
                />
                <RevealStepButton
                  placeholder={<TranslatedInline ko="단위" en="Unit" />}
                  ko={formatMeasureKo(null, ingredient.unit) || "없음"}
                  en={formatMeasureEn(null, ingredient.unit) || "None"}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ChoiceMode({
  recipe,
  optionRecipes,
  submitted = false,
  onAnswerStateChange,
}: {
  recipe: RecipeRecord;
  optionRecipes: RecipeRecord[];
  submitted?: boolean;
  onAnswerStateChange?: (slug: string, summary: ChoiceAnswerSummary) => void;
}) {
  const [selectedValues, setSelectedValues] = useState<Record<string, ChoiceOption>>({});
  const [openKey, setOpenKey] = useState<string | null>(null);

  const fieldOptions = useMemo(
    () => ({
      technique: buildFieldOptions(optionRecipes, "technique"),
      glass: buildFieldOptions(optionRecipes, "glass"),
      garnish: buildFieldOptions(optionRecipes, "garnish"),
      ingredientNames: buildIngredientNameOptions(optionRecipes),
      amounts: buildAmountOptions(optionRecipes),
      units: buildUnitOptions(optionRecipes),
    }),
    [optionRecipes],
  );

  function handleSelect(key: string, option: ChoiceOption) {
    setSelectedValues((current) => ({
      ...current,
      [key]: option,
    }));
    setOpenKey(null);
  }

  const summary = useMemo<ChoiceAnswerSummary>(() => {
    const correctChecks = [
      {
        key: "technique",
        correctId: recipe.technique.normalizedKey ?? recipe.technique.en ?? recipe.technique.ko ?? "technique",
      },
      {
        key: "glass",
        correctId: recipe.glass.normalizedKey,
      },
      {
        key: "garnish",
        correctId: recipe.garnish.normalizedKey,
      },
      ...recipe.ingredients.flatMap((ingredient, index) => [
        { key: `ingredient-name-${index}`, correctId: ingredient.raw },
        { key: `ingredient-amount-${index}`, correctId: ingredient.amountText ?? "none" },
        { key: `ingredient-unit-${index}`, correctId: ingredient.unit ?? "none" },
      ]),
    ];

    return correctChecks.reduce(
      (acc, check) => {
        const value = selectedValues[check.key];
        const answered = Boolean(value);
        const correct = value?.id === check.correctId;

        return {
          total: acc.total + 1,
          answered: acc.answered + (answered ? 1 : 0),
          correct: acc.correct + (correct ? 1 : 0),
        };
      },
      { total: 0, answered: 0, correct: 0 },
    );
  }, [recipe, selectedValues]);

  useEffect(() => {
    onAnswerStateChange?.(recipe.slug, summary);
  }, [onAnswerStateChange, recipe.slug, summary]);

  return (
    <>
      <div className="memorization-grid">
        <ChoiceField
          fieldKey="technique"
          titleKo="기법 선택"
          titleEn="Choose Method"
          placeholder={<TranslatedInline ko="기법" en="Method" />}
          selected={selectedValues.technique}
          options={pickOptions(
            {
              id: recipe.technique.normalizedKey ?? recipe.technique.en ?? recipe.technique.ko ?? "technique",
              ko: recipe.technique.ko ?? "기법 없음",
              en: recipe.technique.en ?? "Method",
            },
            fieldOptions.technique.options,
            fieldOptions.technique.counts,
          )}
          openKey={openKey}
          onOpen={setOpenKey}
          onClose={() => setOpenKey(null)}
          onSelect={handleSelect}
          submitted={submitted}
          correctOption={{
            id: recipe.technique.normalizedKey ?? recipe.technique.en ?? recipe.technique.ko ?? "technique",
            ko: recipe.technique.ko ?? "기법 없음",
            en: recipe.technique.en ?? "Method",
          }}
        />
        <ChoiceField
          fieldKey="glass"
          titleKo="글라스 선택"
          titleEn="Choose Glass"
          placeholder={<TranslatedInline ko="글라스" en="Glass" />}
          selected={selectedValues.glass}
          options={pickOptions(
            {
              id: recipe.glass.normalizedKey,
              ko: recipe.glass.ko ?? recipe.glass.raw,
              en: recipe.glass.raw,
            },
            fieldOptions.glass.options,
            fieldOptions.glass.counts,
          )}
          openKey={openKey}
          onOpen={setOpenKey}
          onClose={() => setOpenKey(null)}
          onSelect={handleSelect}
          submitted={submitted}
          correctOption={{
            id: recipe.glass.normalizedKey,
            ko: recipe.glass.ko ?? recipe.glass.raw,
            en: recipe.glass.raw,
          }}
        />
        <ChoiceField
          fieldKey="garnish"
          titleKo="가니쉬 선택"
          titleEn="Choose Garnish"
          placeholder={<TranslatedInline ko="가니쉬" en="Garnish" />}
          selected={selectedValues.garnish}
          options={pickOptions(
            {
              id: recipe.garnish.normalizedKey,
              ko: recipe.garnish.ko ?? recipe.garnish.raw,
              en: recipe.garnish.raw,
            },
            fieldOptions.garnish.options,
            fieldOptions.garnish.counts,
          )}
          openKey={openKey}
          onOpen={setOpenKey}
          onClose={() => setOpenKey(null)}
          onSelect={handleSelect}
          submitted={submitted}
          correctOption={{
            id: recipe.garnish.normalizedKey,
            ko: recipe.garnish.ko ?? recipe.garnish.raw,
            en: recipe.garnish.raw,
          }}
        />
      </div>

      <div className="detail-group">
        <h3><TranslatedInline ko="재료 채우기" en="Fill Ingredients" /></h3>
        <div className="step-list">
          {recipe.ingredients.map((ingredient, index) => (
            <div key={`${recipe.slug}-${ingredient.orderIndex}`} className="step-item memorization-step-row">
              <span className="memorization-step-order">{ingredient.orderIndex}.</span>
              <div className="memorization-step-fields">
                <ChoiceField
                  fieldKey={`ingredient-name-${index}`}
                  titleKo="재료 선택"
                  titleEn="Choose Ingredient"
                  placeholder={<TranslatedInline ko="재료" en="Ingredient" />}
                  selected={selectedValues[`ingredient-name-${index}`]}
                  options={pickOptions(
                    {
                      id: ingredient.raw,
                      ko: ingredient.nameKo ?? ingredient.name,
                      en: ingredient.nameEn ?? ingredient.raw,
                    },
                    fieldOptions.ingredientNames.options,
                    fieldOptions.ingredientNames.counts,
                  )}
                  openKey={openKey}
                  onOpen={setOpenKey}
                  onClose={() => setOpenKey(null)}
                  onSelect={handleSelect}
                  submitted={submitted}
                  correctOption={{
                    id: ingredient.raw,
                    ko: ingredient.nameKo ?? ingredient.name,
                    en: ingredient.nameEn ?? ingredient.raw,
                  }}
                />
                <ChoiceField
                  fieldKey={`ingredient-amount-${index}`}
                  titleKo="용량 선택"
                  titleEn="Choose Amount"
                  placeholder={<TranslatedInline ko="용량" en="Amount" />}
                  selected={selectedValues[`ingredient-amount-${index}`]}
                  options={pickOptions(
                    {
                      id: ingredient.amountText ?? "none",
                      ko: formatMeasureKo(ingredient.amountText, null) || "없음",
                      en: formatMeasureEn(ingredient.amountText, null) || "None",
                    },
                    [{ id: "none", ko: "없음", en: "None" }, ...fieldOptions.amounts.options],
                    new Map([["none", 1], ...fieldOptions.amounts.counts.entries()]),
                  )}
                  openKey={openKey}
                  onOpen={setOpenKey}
                  onClose={() => setOpenKey(null)}
                  onSelect={handleSelect}
                  submitted={submitted}
                  correctOption={{
                    id: ingredient.amountText ?? "none",
                    ko: formatMeasureKo(ingredient.amountText, null) || "없음",
                    en: formatMeasureEn(ingredient.amountText, null) || "None",
                  }}
                />
                <ChoiceField
                  fieldKey={`ingredient-unit-${index}`}
                  titleKo="단위 선택"
                  titleEn="Choose Unit"
                  placeholder={<TranslatedInline ko="단위" en="Unit" />}
                  selected={selectedValues[`ingredient-unit-${index}`]}
                  options={pickOptions(
                    {
                      id: ingredient.unit ?? "none",
                      ko: formatMeasureKo(null, ingredient.unit) || "없음",
                      en: formatMeasureEn(null, ingredient.unit) || "None",
                    },
                    [{ id: "none", ko: "없음", en: "None" }, ...fieldOptions.units.options],
                    new Map([["none", 1], ...fieldOptions.units.counts.entries()]),
                  )}
                  openKey={openKey}
                  onOpen={setOpenKey}
                  onClose={() => setOpenKey(null)}
                  onSelect={handleSelect}
                  submitted={submitted}
                  correctOption={{
                    id: ingredient.unit ?? "none",
                    ko: formatMeasureKo(null, ingredient.unit) || "없음",
                    en: formatMeasureEn(null, ingredient.unit) || "None",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function MemorizationDetailClient({
  recipe,
  optionRecipes,
  mode = "reveal",
  submitted = false,
  onAnswerStateChange,
}: {
  recipe: RecipeRecord;
  optionRecipes?: RecipeRecord[];
  mode?: "reveal" | "choices";
  submitted?: boolean;
  onAnswerStateChange?: (slug: string, summary: ChoiceAnswerSummary) => void;
}) {
  if (mode === "choices") {
    return (
      <ChoiceMode
        recipe={recipe}
        optionRecipes={optionRecipes?.length ? optionRecipes : [recipe]}
        submitted={submitted}
        onAnswerStateChange={onAnswerStateChange}
      />
    );
  }

  return <RevealMode recipe={recipe} />;
}
