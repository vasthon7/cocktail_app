import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const outputPath = path.join(projectRoot, "data", "cocktail-image-map.json");

const searchOverrides = {
  "B-52": "B-52",
  "Dry Martini": "Martini",
  "Old Fashioned": "Old Fashioned",
  "Whiskey Sour": "Whiskey Sour",
  "Pina Colada": "Pina Colada",
  "Sea Breeze": "Sea Breeze",
  "Pousse Cafe": "Pousse Cafe",
  "French 75": "French 75",
  "Irish Coffee": "Irish Coffee",
  "Gin Fizz": "Gin Fizz",
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeName(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "cocktail-study-app-image-fetcher/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed ${response.status} for ${url}`);
  }

  return response.json();
}

async function loadRecipes() {
  const mod = await import(pathToFileURL(path.join(projectRoot, "lib", "korean-cert-data.ts")).href);
  return [
    ...(await mod.getKoreanCertRecipes()),
    ...(await mod.getIbaRecipes()),
  ];
}

function pickDrinkMatch(recipeName, drinks = []) {
  const normalizedTarget = normalizeName(recipeName);

  const exact =
    drinks.find((drink) => normalizeName(drink.strDrink ?? "") === normalizedTarget) ??
    drinks.find((drink) => normalizeName(drink.strDrinkAlternate ?? "") === normalizedTarget);

  return exact ?? drinks[0] ?? null;
}

async function resolveImage(recipeName) {
  const query = encodeURIComponent(searchOverrides[recipeName] ?? recipeName);
  const url = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${query}`;
  const json = await fetchJson(url);
  const drink = pickDrinkMatch(recipeName, json?.drinks ?? []);

  if (!drink?.strDrinkThumb) {
    return null;
  }

  return {
    title: drink.strDrink,
    imageUrl: drink.strDrinkThumb,
    attribution: drink.strImageAttribution ?? "TheCocktailDB.com",
    source: drink.strImageSource ?? "https://www.thecocktaildb.com/",
  };
}

async function main() {
  const recipes = await loadRecipes();
  const uniqueBySlug = new Map(recipes.map((recipe) => [recipe.slug, recipe]));
  const imageMap = {};

  for (const recipe of uniqueBySlug.values()) {
    const recipeName = recipe.name.en ?? recipe.name.ko ?? recipe.slug;

    try {
      const result = await resolveImage(recipeName);
      imageMap[recipe.slug] = result;
      console.log(`${recipe.slug}\t${recipeName}\t${result?.imageUrl ?? "NO_IMAGE"}`);
      await sleep(120);
    } catch (error) {
      imageMap[recipe.slug] = null;
      console.error(`${recipe.slug}\tFAILED\t${error.message}`);
      await sleep(350);
    }
  }

  await fs.writeFile(outputPath, `${JSON.stringify(imageMap, null, 2)}\n`, "utf8");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
