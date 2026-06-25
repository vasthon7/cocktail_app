import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const dataPath = path.join(projectRoot, "data", "iba-gpt-image-generation.json");
const promptPath = path.join(projectRoot, "image_generation.prompt");

function parseArgs(argv) {
  const options = {
    count: 1,
    dryRun: false,
    force: false,
    model: "gpt-image-2",
    quality: "medium",
    size: "1024x1024",
    slug: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (value === "--dry-run") {
      options.dryRun = true;
      continue;
    }

    if (value === "--force") {
      options.force = true;
      continue;
    }

    if (value === "--next-missing") {
      options.slug = null;
      continue;
    }

    if (value === "--slug") {
      options.slug = argv[index + 1] ?? null;
      index += 1;
      continue;
    }

    if (value === "--count") {
      options.count = Number.parseInt(argv[index + 1] ?? "1", 10);
      index += 1;
      continue;
    }

    if (value === "--model") {
      options.model = argv[index + 1] ?? options.model;
      index += 1;
      continue;
    }

    if (value === "--quality") {
      options.quality = argv[index + 1] ?? options.quality;
      index += 1;
      continue;
    }

    if (value === "--size") {
      options.size = argv[index + 1] ?? options.size;
      index += 1;
      continue;
    }
  }

  if (!Number.isInteger(options.count) || options.count < 1) {
    throw new Error("--count must be a positive integer.");
  }

  return options;
}

async function loadEnvFile() {
  const envFilePath = path.join(projectRoot, ".env");

  try {
    const raw = await fs.readFile(envFilePath, "utf8");

    for (const line of raw.split(/\r?\n/u)) {
      const trimmed = line.trim();

      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const separatorIndex = trimmed.indexOf("=");

      if (separatorIndex === -1) {
        continue;
      }

      const key = trimmed.slice(0, separatorIndex).trim();
      const value = trimmed.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/gu, "");

      if (!(key in process.env)) {
        process.env[key] = value;
      }
    }
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

async function loadGenerationData() {
  const [rawData, rawPrompt] = await Promise.all([
    fs.readFile(dataPath, "utf8"),
    fs.readFile(promptPath, "utf8"),
  ]);

  return {
    data: JSON.parse(rawData),
    globalPrompt: rawPrompt.trim(),
  };
}

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function selectCocktails(cocktails, options) {
  if (options.slug) {
    const match = cocktails.find((cocktail) => cocktail.slug === options.slug);

    if (!match) {
      throw new Error(`Unknown slug: ${options.slug}`);
    }

    return [match];
  }

  const missing = [];

  for (const cocktail of cocktails) {
    if (options.force || !(await fileExists(path.join(projectRoot, cocktail.output.path)))) {
      missing.push(cocktail);
    }

    if (missing.length >= options.count) {
      break;
    }
  }

  if (missing.length === 0) {
    throw new Error("No matching cocktails to generate.");
  }

  return missing;
}

function buildPrompt(globalPrompt, cocktail) {
  return [globalPrompt, "", cocktail.prompt].join("\n").trim();
}

async function ensureOutputDirectory(outputPath) {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
}

async function generateImageBuffer({
  apiKey,
  model,
  prompt,
  quality,
  size,
}) {
  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      prompt,
      size,
      quality,
    }),
  });

  const requestId = response.headers.get("x-request-id");
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = payload?.error?.message ?? `Request failed with status ${response.status}`;
    const requestSuffix = requestId ? ` (request id: ${requestId})` : "";
    throw new Error(`${detail}${requestSuffix}`);
  }

  const imageBase64 = payload?.data?.[0]?.b64_json;

  if (!imageBase64) {
    const requestSuffix = requestId ? ` (request id: ${requestId})` : "";
    throw new Error(`Image response did not contain b64_json.${requestSuffix}`);
  }

  return Buffer.from(imageBase64, "base64");
}

async function writeFinalAsset(buffer, outputPath) {
  await ensureOutputDirectory(outputPath);
  await sharp(buffer)
    .resize(200, 200, {
      fit: "cover",
      position: "centre",
    })
    .webp({ quality: 82 })
    .toFile(outputPath);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  await loadEnvFile();

  const { data, globalPrompt } = await loadGenerationData();
  const selectedCocktails = await selectCocktails(data.cocktails, options);

  for (const cocktail of selectedCocktails) {
    const outputPath = path.join(projectRoot, cocktail.output.path);
    const prompt = buildPrompt(globalPrompt, cocktail);

    console.log(`slug: ${cocktail.slug}`);
    console.log(`name: ${cocktail.name}`);
    console.log(`output: ${cocktail.output.path}`);
    console.log(`needsWebSearchIfUnclear: ${cocktail.needsWebSearchIfUnclear}`);

    if (options.dryRun) {
      console.log("prompt:");
      console.log(prompt);
      console.log("");
      continue;
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set. Add it to the environment or .env before generating images.");
    }

    console.log(`generating with model=${options.model} quality=${options.quality} size=${options.size}`);
    const imageBuffer = await generateImageBuffer({
      apiKey,
      model: options.model,
      prompt,
      quality: options.quality,
      size: options.size,
    });

    await writeFinalAsset(imageBuffer, outputPath);
    console.log(`saved: ${cocktail.output.path}`);
    console.log("");
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
