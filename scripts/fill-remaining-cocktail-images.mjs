import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const mapPath = path.join(projectRoot, "data", "cocktail-image-map.json");

const searchOverrides = {
  "pousse-cafe": 'Pousse-café',
  seabreeze: 'Sea Breeze',
  'apple-martini': 'Appletini',
  honeymoon: 'Honeymoon cocktail',
  'blue-hawaiian': 'Blue Hawaiian',
  kir: 'Kir (cocktail)',
  'june-bug': 'June Bug cocktail',
  'apricot-cocktail': 'Apricot cocktail',
  healing: 'Cocktail',
  jindo: 'Cocktail',
  'puppy-love': 'Cocktail',
  geumsan: 'Cocktail',
  gochang: 'Cocktail',
  'fresh-lemon-squash': 'Lemon squash',
  'virgin-fruit-punch': 'Fruit punch',
  'bee-s-knees': "Bee's Knees",
  'brandy-crusta': 'Brandy Crusta',
  canchanchara: 'Canchánchara',
  cardinale: 'Cardinale cocktail',
  'chartreuse-swizzle': 'Chartreuse Swizzle',
  'corpse-reviver-2': 'Corpse Reviver No. 2',
  'dark-n-stormy': "Dark 'N' Stormy",
  'don-s-special-daiquiri': "Don's Special Daiquiri",
  fernandito: 'Fernandito',
  'grand-margarita': 'Margarita',
  'hanky-panky': 'Hanky Panky',
  'iba-tiki': 'Tiki cocktail',
  illegal: 'Illegal cocktail',
  'jungle-bird': 'Jungle Bird',
  'lemon-drop-martini': 'Lemon Drop Martini',
  'missionary-s-downfall': "Missionary's Downfall",
  'naked-and-famous': 'Naked and Famous cocktail',
  'paper-plane': 'Paper Plane cocktail',
  'pisco-punch': 'Pisco Punch',
  'porn-star-martini': 'Porn star martini',
  'rabo-de-galo': 'Rabo de Galo',
  'ramos-fizz': 'Ramos Gin Fizz',
  'remember-the-maine': 'Remember the Maine',
  'sherry-cobbler': 'Sherry Cobbler',
  'south-side': 'South Side cocktail',
  'spicy-fifty': 'Spicy Fifty',
  'suffering-bastard': 'Suffering Bastard',
  'three-dots-and-a-dash': 'Three Dots and a Dash',
  "tommy-s-margarita": "Tommy's Margarita",
  'trinidad-sour': 'Trinidad Sour',
  've-n-to': 'Ve.N.To',
  'vieux-carre': 'Vieux Carré',
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

async function searchWikipediaTitle(term) {
  const query = encodeURIComponent(term);
  const url =
    `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
    `&list=search&srlimit=5&srsearch=${query}`;
  const json = await fetchJson(url);
  const results = json?.query?.search ?? [];
  return results[0]?.title ?? null;
}

async function fetchPageImage(title) {
  const encodedTitle = encodeURIComponent(title);
  const url =
    `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
    `&prop=pageimages&piprop=thumbnail&pithumbsize=900&titles=${encodedTitle}`;
  const json = await fetchJson(url);
  const pages = json?.query?.pages ?? {};
  const page = Object.values(pages)[0];
  return page?.thumbnail?.source ?? null;
}

async function main() {
  const imageMap = JSON.parse(await fs.readFile(mapPath, "utf8"));
  const missing = Object.entries(imageMap).filter(([, value]) => !value || !value.imageUrl);

  for (const [slug] of missing) {
    const searchTerm = searchOverrides[slug.replace(/^iba-/, "")] ?? searchOverrides[slug] ?? slug.replace(/^iba-/, "").replaceAll("-", " ");

    try {
      const title = await searchWikipediaTitle(searchTerm);
      await sleep(1200);

      if (!title) {
        console.log(`${slug}\tNO_TITLE`);
        continue;
      }

      const imageUrl = await fetchPageImage(title);
      await sleep(1200);

      if (imageUrl) {
        imageMap[slug] = {
          title,
          imageUrl,
          attribution: "Wikipedia/Wikimedia",
          source: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(" ", "_"))}`,
        };
        console.log(`${slug}\t${title}\t${imageUrl}`);
      } else {
        console.log(`${slug}\t${title}\tNO_IMAGE`);
      }
    } catch (error) {
      console.log(`${slug}\tFAILED\t${error.message}`);
      await sleep(2000);
    }
  }

  await fs.writeFile(mapPath, `${JSON.stringify(imageMap, null, 2)}\n`, "utf8");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
