import fs from "node:fs";
import path from "node:path";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { RecipeDataset, RecipeRecord } from "@/lib/types";

export type RecipeGroupKey = "base" | "glass" | "technique" | "garnish";
export type RecipeSource = "KOREAN_CERT" | "iba";

const supportedImageExtensions = new Set([".avif", ".gif", ".jpeg", ".jpg", ".png", ".webp"]);

const localRecipeImageDirectories = [
  {
    absolutePath: path.join(process.cwd(), "public/images/cocktails"),
    publicPath: "/images/cocktails",
  },
  {
    absolutePath: path.join(process.cwd(), "public/image/cocktails"),
    publicPath: "/image/cocktails",
  },
  {
    absolutePath: path.join(process.cwd(), "public/images/iba"),
    publicPath: "/images/iba",
  },
  {
    absolutePath: path.join(process.cwd(), "public/image/iba"),
    publicPath: "/image/iba",
  },
  {
    absolutePath: path.join(process.cwd(), "public/images"),
    publicPath: "/images",
  },
  {
    absolutePath: path.join(process.cwd(), "public/image"),
    publicPath: "/image",
  },
] as const;

const localRecipeImageSlugAliases: Record<string, string[]> = {
  "iba-bees-knees": ["iba-bee-s-knees"],
  "iba-horses-neck": ["iba-horse-s-neck"],
  "iba-iba-tiki": ["iba-tiki"],
  "iba-tiki": ["iba-iba-tiki"],
};

function loadLocalRecipeImageMap() {
  const imageMap: Record<string, string> = {};

  for (const directory of localRecipeImageDirectories) {
    if (!fs.existsSync(directory.absolutePath)) {
      continue;
    }

    for (const entry of fs.readdirSync(directory.absolutePath, { withFileTypes: true })) {
      if (!entry.isFile()) {
        continue;
      }

      const extension = path.extname(entry.name).toLowerCase();

      if (!supportedImageExtensions.has(extension)) {
        continue;
      }

      const slug = entry.name.slice(0, -extension.length);

      if (!imageMap[slug]) {
        imageMap[slug] = `${directory.publicPath}/${entry.name}`;
      }
    }
  }

  return imageMap;
}

const localRecipeImageMap = loadLocalRecipeImageMap();

function resolveLocalRecipeImageUrl(slug: string) {
  const candidateSlugs = [slug, ...(localRecipeImageSlugAliases[slug] ?? [])];

  for (const candidateSlug of candidateSlugs) {
    const imageUrl = localRecipeImageMap[candidateSlug];

    if (imageUrl) {
      return imageUrl;
    }
  }

  return null;
}

const techniqueKoMap: Record<string, string> = {
  STIR: "스터",
  SHAKE: "셰이크",
  BUILD: "빌드",
  FLOAT: "플로트",
  SHAKE_BUILD: "셰이크/빌드",
  BLEND: "블렌드",
};

const techniqueEnMap: Record<string, string> = {
  STIR: "Stir",
  SHAKE: "Shake",
  BUILD: "Build",
  FLOAT: "Float",
  SHAKE_BUILD: "Shake/Build",
  BLEND: "Blend",
};

const glassKoMap: Record<string, string> = {
  "Stemmed Liqueur Glass": "스템드 리큐어 글라스",
  "Cocktail Glass": "칵테일 글라스",
  "Old-fashioned Glass": "올드 패션드 글라스",
  "Footed Pilsner Glass": "필스너 글라스",
  "Sour Glass": "사워 글라스",
  "Sherry Glass": "셰리 글라스",
  "Collins Glass": "콜린스 글라스",
  "Highball Glass": "하이볼 글라스",
  "Champagne Glass (Saucer)": "샴페인 소서 글라스",
  "White Wine Glass": "화이트 와인 글라스",
  "Flute Champagne Glass": "플루트 샴페인 글라스",
};

const garnishKoMap: Record<string, string> = {
  Cherry: "체리",
  "Green Olive": "그린 올리브",
  "Orange + Cherry": "오렌지와 체리",
  Nutmeg: "넛맥",
  "Salt Rim": "소금 리밍",
  "Lemon + Cherry": "레몬과 체리",
  "Lemon Twist": "레몬 트위스트",
  "Pineapple + Cherry": "파인애플과 체리",
  "Lemon Wedge": "레몬 웨지",
  "Lime/Lemon": "라임 또는 레몬",
  "Apple Slice": "사과 슬라이스",
  "Lemon/Lime Twist": "레몬 또는 라임 트위스트",
  "Orange Twist": "오렌지 트위스트",
  "Lemon Slice": "레몬 슬라이스",
};

const ingredientKoMap: Record<string, string> = {
  Grenadine: "그레나딘",
  "Crème de Menthe": "크렘 드 민트",
  Brandy: "브랜디",
  Bourbon: "버번",
  "Sweet Vermouth": "스위트 베르무트",
  Bitters: "비터스",
  Gin: "진",
  "Dry Vermouth": "드라이 베르무트",
  Sugar: "설탕",
  Soda: "소다",
  "Crème de Cacao": "크렘 드 카카오",
  Milk: "우유",
  Lemon: "레몬",
  "Cherry Brandy": "체리 브랜디",
  Vodka: "보드카",
  "Coffee Liqueur": "커피 리큐르",
  Tequila: "데킬라",
  "Triple Sec": "트리플 섹",
  Lime: "라임",
  Scotch: "스카치",
  Drambuie: "드람뷔",
  Rum: "럼",
  Baileys: "베일리스",
  "Grand Marnier": "그랑 마르니에",
  Midori: "미도리",
  "Coconut Rum": "코코넛 럼",
  "Banana Liqueur": "바나나 리큐르",
  Pineapple: "파인애플",
  "Sour Mix": "사워 믹스",
  Cola: "콜라",
  Cranberry: "크랜베리",
  Grapefruit: "자몽",
  "Apple Liqueur": "애플 리큐르",
  Vermouth: "베르무트",
  Campari: "캄파리",
  Sour: "사워",
  Orange: "오렌지",
  "Pina Mix": "피냐 믹스",
  "Ginger Ale": "진저에일",
  "Apricot Brandy": "애프리콧 브랜디",
  "Apple Brandy": "애플 브랜디",
  Benedictine: "베네딕틴",
  "Bénédictine": "베네딕틴",
  "Blue Curacao": "블루 큐라소",
  "White Wine": "화이트 와인",
  Cassis: "카시스",
  "Orange Juice": "오렌지 주스",
  "Gam Hong Ro": "감홍로",
  Hongju: "홍주",
  "Grape Juice": "포도 주스",
  Raspberry: "라즈베리",
  Soju: "소주",
  Insamju: "인삼주",
  Bokbunja: "복분자주",
  Sprite: "스프라이트",
};

const ibaCategoryKoMap: Record<string, string> = {
  "The unforgettables": "잊을 수 없는 클래식",
  "Contemporary Classics": "컨템퍼러리 클래식",
  "New Era": "뉴 에라",
};

function escapeSvgText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

function pickImagePalette(recipe: RecipeWithRelations) {
  const skyPalettes = [
    ["#d9f0ff", "#eff8ff", "#7fc6ec"],
    ["#d5ecff", "#eef7ff", "#69b6e7"],
    ["#d4f1ff", "#f2fbff", "#70c3e7"],
  ];
  const mintPalettes = [
    ["#d9f6eb", "#f1fbf7", "#77c8a8"],
    ["#d8f8ef", "#effcf7", "#72c7b0"],
    ["#daf4ec", "#f4fbf9", "#81c9b7"],
  ];
  const pinkPalettes = [
    ["#ffe2ea", "#fff4f7", "#e79bb4"],
    ["#ffdfe8", "#fff2f5", "#e38faa"],
    ["#ffe5ee", "#fff5f8", "#e8a3ba"],
  ];

  const paletteGroup =
    recipe.source === "iba"
      ? skyPalettes
      : recipe.source === "KOREAN_CERT"
        ? mintPalettes
        : pinkPalettes;

  return paletteGroup[hashString(recipe.slug) % paletteGroup.length];
}

function createGeneratedCocktailImage(recipe: RecipeWithRelations, nameKo: string | null, nameEn: string | null) {
  const [topColor, bottomColor, accentColor] = pickImagePalette(recipe);
  const label = escapeSvgText((nameKo ?? nameEn ?? "Cocktail").slice(0, 28));
  const sublabel = escapeSvgText((nameEn ?? nameKo ?? "").slice(0, 30));
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${topColor}" />
          <stop offset="100%" stop-color="${bottomColor}" />
        </linearGradient>
        <linearGradient id="drink" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="${accentColor}" stop-opacity="0.9" />
          <stop offset="100%" stop-color="${accentColor}" stop-opacity="0.62" />
        </linearGradient>
      </defs>
      <rect width="1200" height="900" rx="42" fill="url(#bg)" />
      <circle cx="928" cy="172" r="138" fill="${accentColor}" fill-opacity="0.18" />
      <circle cx="1030" cy="258" r="84" fill="${accentColor}" fill-opacity="0.12" />
      <rect x="448" y="178" width="304" height="326" rx="44" fill="rgba(255,255,255,0.52)" stroke="rgba(84,104,112,0.2)" stroke-width="5" />
      <path d="M494 248h212l-34 174c-5 28-29 48-58 48h-28c-29 0-53-20-58-48z" fill="url(#drink)" />
      <rect x="585" y="506" width="30" height="118" rx="15" fill="rgba(98,113,118,0.45)" />
      <rect x="512" y="624" width="176" height="22" rx="11" fill="rgba(98,113,118,0.45)" />
      <text x="108" y="714" font-family="Pretendard, Apple SD Gothic Neo, sans-serif" font-size="76" font-weight="700" fill="#304048">${label}</text>
      <text x="112" y="782" font-family="Pretendard, Apple SD Gothic Neo, sans-serif" font-size="34" font-weight="500" fill="#5f7178">${sublabel}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function resolveRecipeImageUrl(recipe: RecipeWithRelations, nameKo: string | null, nameEn: string | null) {
  const localImageUrl = resolveLocalRecipeImageUrl(recipe.slug);

  if (localImageUrl) {
    return localImageUrl;
  }

  if (recipe.imageUrl) {
    return recipe.imageUrl;
  }

  return createGeneratedCocktailImage(recipe, nameKo, nameEn);
}

const ibaNameKoMap: Record<string, string> = {
  Alexander: "알렉산더",
  Americano: "아메리카노",
  "Angel Face": "엔젤 페이스",
  Aviation: "에비에이션",
  "Bee's Knees": "비스 니즈",
  Bellini: "벨리니",
  "Between the Sheets": "비트윈 더 시츠",
  "Black Russian": "블랙 러시안",
  "Bloody Mary": "블러디 메리",
  Boulevardier: "불바디에",
  Bramble: "브램블",
  "Brandy Crusta": "브랜디 크루스타",
  Caipirinha: "카이피리냐",
  Canchanchara: "칸찬차라",
  Cardinale: "카르디날레",
  Casino: "카지노",
  "Champagne Cocktail": "샴페인 칵테일",
  "Chartreuse Swizzle": "샤르트뢰즈 스위즐",
  "Clover Club": "클로버 클럽",
  "Corpse Reviver #2": "콥스 리바이버 넘버 2",
  Cosmopolitan: "코스모폴리탄",
  "Cuba Libre": "쿠바 리브레",
  Daiquiri: "다이키리",
  "Dark 'N' Stormy": "다크 앤 스토미",
  "Don's Special Daiquiri": "돈스 스페셜 다이키리",
  "Dry Martini": "드라이 마티니",
  "Espresso Martini": "에스프레소 마티니",
  Fernandito: "페르난디토",
  "French 75": "프렌치 75",
  "French Connection": "프렌치 커넥션",
  "French Martini": "프렌치 마티니",
  Garibaldi: "가리발디",
  "Gin Basil Smash": "진 바질 스매시",
  "Gin Fizz": "진 피즈",
  "Grand Margarita": "그랜드 마가리타",
  Grasshopper: "그래스호퍼",
  "Hanky Panky": "행키 팽키",
  "Hemingway Special": "헤밍웨이 스페셜",
  "Horse's Neck": "홀스 넥",
  "IBA Tiki": "IBA Tiki",
  Illegal: "일리걸",
  "Irish Coffee": "아이리시 커피",
  "John Collins": "존 콜린스",
  "Jungle Bird": "정글 버드",
  Kir: "키르",
  "Last Word": "라스트 워드",
  "Lemon Drop Martini": "레몬 드롭 마티니",
  "Long Island Iced Tea": "롱 아일랜드 아이스 티",
  "Mai-Tai": "마이 타이",
  Manhattan: "맨해튼",
  Margarita: "마가리타",
  Martinez: "마티네즈",
  "Mary Pickford": "메리 픽퍼드",
  Mimosa: "미모사",
  "Mint Julep": "민트 줄렙",
  "Missionary's Downfall": "미셔너리스 다운폴",
  Mojito: "모히토",
  "Monkey Gland": "몽키 글랜드",
  "Moscow Mule": "모스코 뮬",
  "Naked and Famous": "네이키드 앤 페이머스",
  Negroni: "네그로니",
  "New York Sour": "뉴욕 사워",
  "Old Cuban": "올드 쿠반",
  "Old Fashioned": "올드 패션드",
  Paloma: "팔로마",
  "Paper Plane": "페이퍼 플레인",
  Paradise: "파라다이스",
  Penicillin: "페니실린",
  "Pina Colada": "피나 콜라다",
  "Pisco Punch": "피스코 펀치",
  "Pisco Sour": "피스코 사워",
  "Planters Punch": "플랜터스 펀치",
  "Porn Star Martini": "폰 스타 마티니",
  "Porto Flip": "포르토 플립",
  "Rabo de Galo": "하부 지 갈루",
  "Ramos Fizz": "라모스 피즈",
  "Remember the Maine": "리멤버 더 메인",
  "Russian Spring Punch": "러시안 스프링 펀치",
  "Rusty Nail": "러스티 네일",
  Sazerac: "사제락",
  "Sea Breeze": "시브리즈",
  "Sex on the Beach": "섹스 온 더 비치",
  "Sherry Cobbler": "셰리 코블러",
  Sidecar: "사이드카",
  "Singapore Sling": "싱가포르 슬링",
  "South Side": "사우스 사이드",
  "Spicy Fifty": "스파이시 피프티",
  Spritz: "스프리츠",
  Stinger: "스팅어",
  "Suffering Bastard": "서퍼링 배스터드",
  "Tequila Sunrise": "데킬라 선라이즈",
  "Three Dots and a Dash": "쓰리 닷츠 앤 어 대시",
  Tipperary: "티퍼레리",
  "Tommy's Margarita": "토미스 마가리타",
  "Trinidad Sour": "트리니다드 사워",
  Tuxedo: "턱시도",
  "Ve.N.To": "Ve.N.To",
  Vesper: "베스퍼",
  "Vieux Carré": "비유 카레",
  "Whiskey Sour": "위스키 사워",
  "White Lady": "화이트 레이디",
  Zombie: "좀비",
};

const preservedCocktailNames = new Set([
  "B-52",
  "Ve.N.To",
  "IBA Tiki",
]);

const koreanCertNameKoOverrides: Record<string, string> = {
  blackrussian: "블랙 러시안",
  boulevardier: "불바디에",
  cosmopolitan: "코스모폴리탄",
  cubalibre: "쿠바 리브레",
  daiquiri: "다이키리",
  drymartini: "드라이 마티니",
  ginfizz: "진 피즈",
  grasshopper: "그래스호퍼",
  kir: "키르",
  longislandicedtea: "롱 아일랜드 아이스 티",
  manhattan: "맨해튼",
  margarita: "마가리타",
  moscowmule: "모스코 뮬",
  negroni: "네그로니",
  oldfashioned: "올드 패션드",
  pinacolada: "피나 콜라다",
  rustynail: "러스티 네일",
  sidecar: "사이드카",
  singaporesling: "싱가포르 슬링",
  tequilasunrise: "데킬라 선라이즈",
  whiskeysour: "위스키 사워",
  maitai: "마이 타이",
  seabreeze: "시브리즈",
};

const ibaPhraseKoMap: Record<string, string> = {
  "Orange Juice": "오렌지 주스",
  "Lime Juice": "라임 주스",
  "Lemon Juice": "레몬 주스",
  "Fresh Lime Juice": "라임 주스",
  "Fresh Lemon Juice": "레몬 주스",
  "Fresh Orange Juice": "오렌지 주스",
  "Fresh Pineapple Juice": "파인애플 주스",
  "Fresh Cream": "생크림",
  Cream: "크림",
  "Egg White": "계란 흰자",
  "Egg Yolk": "계란 노른자",
  "Simple Syrup": "심플 시럽",
  "Simple syrup": "심플 시럽",
  "Sugar Syrup": "설탕 시럽",
  "Grenadine Syrup": "그레나딘 시럽",
  "Honey Syrup": "허니 시럽",
  "Honey Mix": "허니 믹스",
  "Demerara sugar syrup": "데메라라 설탕 시럽",
  "Passion Fruit Syrup": "패션프루트 시럽",
  "Passion Fruit Puree": "패션프루트 퓌레",
  "Orgeat Syrup": "오르자트 시럽",
  "Orange Bitters": "오렌지 비터스",
  "Aromatic Bitters": "아로마틱 비터스",
  "Angostura Bitters": "앙고스투라 비터스",
  "Peychaud's Bitters": "페이쇼즈 비터스",
  "Soda Water": "소다 워터",
  "Sparkling Wine": "스파클링 와인",
  Champagne: "샴페인",
  Prosecco: "프로세코",
  Cognac: "코냑",
  Cointreau: "코앵트로",
  Absinthe: "압생트",
  Calvados: "칼바도스",
  "Dry Vermouth": "드라이 베르무트",
  "Sweet Vermouth": "스위트 베르무트",
  "Sweet Red Vermouth": "스위트 레드 베르무트",
  "Red Tawny Port Wine": "레드 토니 포트 와인",
  "Dry White Wine": "드라이 화이트 와인",
  "Coffee Liqueur": "커피 리큐르",
  "Raspberry Liqueur": "라즈베리 리큐르",
  "Passion Fruit Liqueur": "패션프루트 리큐르",
  "Peach Schnapps": "피치 슈냅스",
  "Peach Brandy": "피치 브랜디",
  "Green Chartreuse": "그린 샤르트뢰즈",
  "Yellow Chartreuse": "옐로 샤르트뢰즈",
  "Grand Marnier": "그랑 마르니에",
  "Maraschino Luxardo": "마라스키노 룩사르도",
  "Maraschino Cherry": "마라스키노 체리",
  "Bitter Campari": "캄파리",
  "Crème de Cacao (Brown)": "크렘 드 카카오",
  "Crème de Cacao (White)": "크렘 드 카카오",
  "Crème de Cacao": "크렘 드 카카오",
  "White Peach Puree": "화이트 피치 퓌레",
  "White Cane Sugar": "화이트 케인 설탕",
  "1 Lime cut into small wedges": "라임",
  Cachaça: "카샤사",
  Cachaca: "카샤사",
  "Old Tom Gin": "올드 톰 진",
  "Dry Gin": "드라이 진",
  "London Dry Gin": "런던 드라이 진",
  "Irish Whiskey": "아이리시 위스키",
  "Rye Whiskey": "라이 위스키",
  "Bourbon Whiskey": "버번 위스키",
  "Scotch Whisky": "스카치 위스키",
  "White Rum": "화이트 럼",
  "Aged Rum": "에이지드 럼",
  "Dark Rum": "다크 럼",
  "Jamaican Rum": "자메이카 럼",
  "Ginger Beer": "진저 비어",
  "Ginger beer": "진저 비어",
  "Ginger Ale": "진저에일",
  "Tomato Juice": "토마토 주스",
  "Grapefruit Juice": "자몽 주스",
  "Cranberry Juice": "크랜베리 주스",
  "Pineapple Juice": "파인애플 주스",
  "Mint Leaves": "민트 잎",
  "Mint Sprigs": "민트 스프리그",
  "Lemon Zest": "레몬 제스트",
  "Orange Zest": "오렌지 제스트",
  "Lime Wedge": "라임 웨지",
  "Lemon Wedge": "레몬 웨지",
  "Orange Slice": "오렌지 슬라이스",
  "Lemon Slice": "레몬 슬라이스",
  "Pineapple Wedge": "파인애플 웨지",
  "Mint Springs": "민트 스프리그",
  "3 Coffee Beans": "커피 빈 3개",
  "Berries + ¼ Wheel Each Orange + Lemon Serve With Straws": "베리와 오렌지, 레몬 1/4조각씩을 올리고 스트로와 함께 제공",
  "Blackberries + Optionally Lemon Slice As Well": "블랙베리와 레몬 슬라이스",
  "Candied Ginger Slices": "캔디드 진저 슬라이스",
  "Citruses + Dehydrated Pineapple Slice": "시트러스와 건조 파인애플 슬라이스",
  "Cocktail Cherry": "칵테일 체리",
  "Few Dashes Of Amargo Bitters On Top As Aromatic Garnish": "마무리로 아마르고 비터스 몇 대시",
  "Garnish Optionally With Lemon Slice + Blackberries": "레몬 슬라이스와 블랙베리",
  "N/A + Optional Mint Leave": "민트 잎",
  "Optional Maraschino Cherry": "마라스키노 체리",
  "Optional Mint Leave": "민트 잎",
  Raspberries: "라즈베리",
  "Rind Of One Lemon Spiral": "레몬 필 트위스트",
  "Squeeze Oil From Lemon Peel Onto The Drink": "레몬 필 오일",
  "Squeeze Oil From Lemon Peel Onto The Drink + Or Garnish With Green Olives If Requested": "레몬 필 오일 또는 그린 올리브",
  "Three Cherries + Rectangular Chunk Of Pineapple": "체리 3개와 직사각형 파인애플",
  "With Nutmeg": "넛맥",
  "Lime Wedge Or Slice": "라임 웨지 또는 슬라이스",
  "Red Chili Pepper": "레드 칠리 페퍼",
  "Lemon Or Orange Zest": "레몬 또는 오렌지 제스트",
  "Lemon Or Orange Zest With Cherry": "레몬 또는 오렌지 제스트와 체리",
  "Lemon Slice + Optional Lemon Zest": "레몬 슬라이스와 레몬 제스트",
  "Lemon Zest + White Grapes": "레몬 제스트와 화이트 포도",
  "Mint Sprig": "민트 스프리그",
  "Mint Sprig + Pineapple": "민트 스프리그와 파인애플",
  "Mint Spring + Optionally Orange Slice As Well": "민트 스프리그와 오렌지 슬라이스",
  "Sprig Of Mint + Slice Of Lime": "민트 스프리그와 라임 슬라이스",
  "Orange Peelorange": "오렌지 필",
  "Orange Slice + Maraschino Cherry + Optionally Use Orange Zest": "오렌지 슬라이스와 마라스키노 체리",
  "Orange Slice Or Orange Zest": "오렌지 슬라이스 또는 오렌지 제스트",
  "Orange Slice Or Zest + + Cocktail Cherry": "오렌지 슬라이스 또는 제스트와 칵테일 체리",
  "Orange Zest + Optionally Lemon Zest": "오렌지 제스트와 레몬 제스트",
  "Pineapple Spear + Mint Leaves + Lime Peel": "파인애플 스피어와 민트 잎, 라임 필",
  "Pineapple With Cocktail Cherry": "파인애플과 칵테일 체리",
  "Passion Fruit Cup + Sugar": "패션프루트와 설탕",
  "Berries + ¼ Wheel Each Orange + Lemon. Serve With Straws": "베리와 오렌지, 레몬 1/4조각씩을 올리고 스트로와 함께 제공",
  "Berries + 1/4 Wheel Each Orange + Lemon Serve With Straws": "베리와 오렌지, 레몬 1/4조각씩을 올리고 스트로와 함께 제공",
  "Triple Sec": "트리플 섹",
  "Freshly Squeezed Lime Juice": "라임 주스",
  "Freshly Squeezed Lemon Juice": "레몬 주스",
  "Freshly Squeezed Orange Juice": "오렌지 주스",
  "Fresh Squeezed Lime Juice": "라임 주스",
  "Fresh Squeezed Lemon Juice": "레몬 주스",
  "Fresh Lime": "라임",
  "Fresh lime": "라임",
  "Fresh lemon juice": "레몬 주스",
  "Fresh lemon Juice": "레몬 주스",
  "Fresh lime juice": "라임 주스",
  "Fresh Orange juice": "오렌지 주스",
  "Fresh cream (Chilled)": "크림",
  "Creme de Cassis": "크렘 드 카시스",
  "Crème de Menthe": "크렘 드 민트",
  "Crème de Violette": "크렘 드 비올레트",
  "Crème de Mûre": "크렘 드 뮈르",
  "Apricot Brandy": "애프리콧 브랜디",
  "Bourbon or Rye Whiskey": "버번 또는 라이 위스키",
  "Rye Whiskey or Bourbon": "라이 위스키 또는 버번",
  "Superfine Sugar": "설탕",
  "Raw Honey": "허니",
  "Agave Nectar": "아가베 넥타",
  "Pernod": "페르노",
  "Palo Cortado": "팔로 코르타도",
  "Cloves": "클로브",
  "Coconut Cream": "코코넛 크림",
  "Powdered Sugar": "설탕",
  "Plain Water": "워터",
  "Worcestershire Sauce": "우스터셔 소스",
  "Pink Grapefruit Soda": "핑크 자몽 소다",
  "Smirnoff Vodka": "보드카",
  "Tabasco, Celery Salt, Pepper": "타바스코, 셀러리 솔트, 후추",
  "DOM Bénédictine": "베네딕틴",
  "DOM Bénédictine": "베네딕틴",
  "Licor Amaretto": "아마레토",
  "Licor Frangelico": "프란젤리코",
  "Sangue Morlacco": "산게 모르라코",
  "Cherry Sangue Morlacco": "체리 산게 모르라코",
  "Cuban Aguardiente": "쿠반 아과르디엔테",
  "White Smooth Grappa": "화이트 그라파",
  "White Crème de Menthe": "화이트 크렘 드 민트",
  "White Cuban Ron": "화이트 쿠반 럼",
  "Ron Profundo Havana Club": "하바나 클럽 럼",
  "Ron Smoky Havana Club": "하바나 클럽 스모키 럼",
  "Rhum Martinique Agricole": "럼 아그리콜",
  "Martinique Molasses Rhum*": "마르티니크 럼",
  "Donn's Mix*": "돈스 믹스",
  "Honey mix (replace water with chamomile)*": "허니 믹스",
  "Honey mix": "허니 믹스",
  "Honey mix *": "허니 믹스",
  "Monin Honey Syrup": "허니 시럽",
  "Allspice Saint Elizabeth15 ml Fresh Lime Juice": "올스파이스 드램, 라임 주스",
  "Chamomile cordial": "캐모마일 코디얼",
  "Espadin Mezcal": "에스파딘 메스칼",
  "Gengibre Slice": "생강 슬라이스",
  "Italian Basil leaves": "바질 잎",
  "Jamaica Overproof White Rum": "오버프루프 화이트 럼",
  "Lagavulin 16y": "라가불린 16년",
  "Amontillado sherry": "아몬티야도 셰리",
  "Brut Champagne or Prosecco": "샴페인 또는 프로세코",
  "Chilled Champagne": "샴페인",
  "Champagne to serve on the side": "샴페인 샷",
  "Red wine (Shiraz or Malbech)": "레드 와인",
  "Sweet Vermouth Cinzano Rosso": "스위트 베르무트",
  "Orange Flower Water": "오렌지 플라워 워터",
  "Vanilla Extract": "바닐라 익스트랙",
  "Vanilla Sugar": "바닐라 설탕",
  "Vodka Citron": "시트론 보드카",
  "Vanilla Vodka": "바닐라 보드카",
  "Amber Jamaican Rum": "자메이카 럼",
  "Blackstrap rum": "블랙스트랩 럼",
  "Blended Aged Rum": "블렌디드 에이지드 럼",
  "Blended scotch whisky": "블렌디드 스카치 위스키",
  "Goslings Rum": "고슬링스 럼",
  "Demerara Rum": "데메라라 럼",
  "Raspberry Syrup": "라즈베리 시럽",
  "Hot coffee": "커피",
  "1 Sugar Cube": "설탕 큐브",
  "1 sugar cube": "설탕 큐브",
  "1 Raw whole Egg White": "계란 흰자",
  "1 strong Espresso": "에스프레소",
  "1/2 Lemon Wheel": "레몬",
  "1/2 Orange Wheel": "오렌지",
  "100% Agave Tequila": "데킬라",
  "Tequila 100% Agave": "데킬라",
  "Tequila 100% agave": "데킬라",
  "2 thin Slices Red Chili Pepper": "레드 칠리 페퍼",
  "2-3 quarter size sliced fresh ginger": "생강",
  "3 to 4 pcs Pineapple Chunks": "파인애플",
  "30ml Egg white": "계란 흰자",
  "4 fresh Mint sprigs": "민트 스프리그",
  "5/6 Mint leaves": "민트 잎",
  "60ml Gin": "진",
  "90 Fresh Pineapple Juice": "파인애플 주스",
  "Few Drops of Egg White": "계란 흰자",
  "Few Drops of Egg White (Optional)": "계란 흰자",
  "Few drops Egg white (Optional)": "계란 흰자",
  "of Absinthe": "압생트",
  Salt: "소금",
  "Red wine": "레드 와인",
  "Sugar Cane Juice": "사탕수수 주스",
  "Cognac or Brandy": "코냑 또는 브랜디",
};

const ibaWordKoMap: Record<string, string> = {
  Fresh: "",
  Lime: "라임",
  Lemon: "레몬",
  Orange: "오렌지",
  Pineapple: "파인애플",
  Grapefruit: "자몽",
  Cranberry: "크랜베리",
  Coffee: "커피",
  Vanilla: "바닐라",
  Honey: "허니",
  Passion: "패션",
  Fruit: "프루트",
  Juice: "주스",
  Syrup: "시럽",
  Puree: "퓌레",
  Cream: "크림",
  Milk: "우유",
  Sugar: "설탕",
  Water: "워터",
  Soda: "소다",
  Sparkling: "스파클링",
  White: "화이트",
  Black: "블랙",
  Red: "레드",
  Green: "그린",
  Yellow: "옐로",
  Dark: "다크",
  Dry: "드라이",
  Sweet: "스위트",
  Gold: "골드",
  Jamaican: "자메이카",
  Cuban: "쿠반",
  Puerto: "푸에르토",
  Rican: "리칸",
  London: "런던",
  Old: "올드",
  Rum: "럼",
  Gin: "진",
  Vodka: "보드카",
  Whiskey: "위스키",
  Whisky: "위스키",
  Brandy: "브랜디",
  Tequila: "데킬라",
  Mezcal: "메스칼",
  Pisco: "피스코",
  Cognac: "코냑",
  Champagne: "샴페인",
  Prosecco: "프로세코",
  Vermouth: "베르무트",
  Campari: "캄파리",
  Aperol: "아페롤",
  Cointreau: "코앵트로",
  Absinthe: "압생트",
  Curacao: "큐라소",
  Benedictine: "베네딕틴",
  Bénédictine: "베네딕틴",
  DOM: "DOM",
  Drambuie: "드람뷔",
  Chartreuse: "샤르트뢰즈",
  Maraschino: "마라스키노",
  Luxardo: "룩사르도",
  Grenadine: "그레나딘",
  Orgeat: "오르자트",
  Falernum: "팔레넘",
  Fernet: "페르넷",
  Branca: "브랑카",
  Lillet: "릴레",
  Blanc: "블랑",
  Kahlúa: "칼루아",
  Kahlua: "칼루아",
  Amaretto: "아마레토",
  Frangelico: "프란젤리코",
  Cynar: "치나르",
  Amaro: "아마로",
  Nonino: "노니노",
  Angostura: "앙고스투라",
  "Peychaud's": "페이쇼즈",
  Elderflower: "엘더플라워",
  Cordial: "코디얼",
  Basil: "바질",
  Mint: "민트",
  Of: "",
  Each: "각각",
  With: "함께",
  Serve: "제공",
  Straws: "스트로",
  Berries: "베리",
  Leaves: "잎",
  Sprig: "스프리그",
  Sprigs: "스프리그",
  Bitters: "비터스",
  Beer: "비어",
  Ale: "에일",
  Cola: "콜라",
  Tomato: "토마토",
  Cherry: "체리",
  Olive: "올리브",
  Nutmeg: "넛맥",
  Wedge: "웨지",
  Slice: "슬라이스",
  Twist: "트위스트",
  Zest: "제스트",
};

const ibaInstructionSentenceKoMap: Record<string, string> = {
  "Pour all ingredients into cocktail shaker filled with ice cubes": "모든 재료를 얼음을 채운 칵테일 셰이커에 넣는다",
  "Shake and strain into a chilled cocktail glass": "셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다",
  "Mix the ingredients directly in an old fashioned glass filled with ice cubes": "얼음을 채운 올드 패션드 글라스에 재료를 직접 넣고 섞는다",
  "Add a splash of Soda Water": "소량의 소다 워터를 더한다",
  "Stir gently": "가볍게 젓는다",
  "Add all ingredients into a cocktail shaker": "모든 재료를 칵테일 셰이커에 넣는다",
  "Shake with cracked ice and strain into a chilled cocktail glass": "크랙드 아이스와 함께 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다",
  "Stir honey with lemon and orange juices until it dissolves, add gin and shake with ice": "허니와 레몬 주스, 오렌지 주스를 저어 녹인 뒤 진을 넣고 얼음과 함께 셰이크한다",
  "Strain into a chilled cocktail glass": "차갑게 식힌 칵테일 글라스에 따라낸다",
  "Pour peach puree into the mixing glass with ice, add the Prosecco wine": "얼음이 든 믹싱 글라스에 피치 퓌레를 넣고 프로세코를 더한다",
  "Stir gently and pour in a chilled flute glass": "가볍게 젓고 차갑게 식힌 플루트 글라스에 따른다",
  "Shake with ice and strain into a chilled cocktail glass": "얼음과 함께 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다",
  "Pour the ingredients into the old fashioned glass filled with ice cubes": "얼음을 채운 올드 패션드 글라스에 재료를 따른다",
  "strain ingredients into old fashioned glass filled with ice": "얼음을 담은 올드 패션드 글라스에 따라낸다",
  "Stir gently all the ingredients in a mixing glass with ice, pour into rocks glass": "얼음이 든 믹싱 글라스에서 모든 재료를 가볍게 젓고 록스 글라스에 따른다",
  "Pour all ingredients into mixing glass with ice cubes": "얼음을 채운 믹싱 글라스에 모든 재료를 넣는다",
  "Stir well": "잘 젓는다",
  "Strain into chilled cocktail glass": "차갑게 식힌 칵테일 글라스에 따라낸다",
  "Pour all ingredients into cocktail shaker except the Crème de Mûre, shake well with ice, strain into chilled old fashioned glass filled with crushed ice, then pour the blackberry liqueur (Crème de Mûre) over the top of the drink, in a circular motion": "크렘 드 뮈르를 제외한 모든 재료를 셰이커에 넣고 얼음과 함께 잘 셰이크한 뒤 크러시드 아이스를 채운 차가운 올드 패션드 글라스에 따라낸다. 마지막으로 블랙베리 리큐르를 잔 위에 원을 그리듯 천천히 올린다",
  "Mix together all ingredients with ice cubes in a mixing glass and strain into a prepared slim cocktail glass": "믹싱 글라스에 얼음과 모든 재료를 넣고 섞은 뒤 준비된 슬림 칵테일 글라스에 따라낸다",
  "Place lime and sugar into a double old fashioned glass and muddle gently": "더블 올드 패션드 글라스에 라임과 설탕을 넣고 가볍게 머들링한다",
  "Fill the glass with cracked ice and add Cachaça": "잔에 크랙드 아이스를 채우고 카샤사를 더한다",
  "Stir gently to involve ingredients": "재료가 잘 어우러지도록 가볍게 젓는다",
  "Mix honey with water and lime juice and spread the mixture on the bottom and sides of the glass": "허니와 물, 라임 주스를 섞어 잔 바닥과 벽면에 고르게 퍼지게 한다",
  "Add cracked ice, and then the rum": "크랙드 아이스를 넣고 그 위에 럼을 더한다",
  "End by energetically stirring from bottom to top": "마지막으로 아래에서 위로 힘 있게 저어 마무리한다",
  "Pour all ingredients into cocktails shaker, shake well with ice, strain into chilled rocks glass with ice": "모든 재료를 셰이커에 넣고 얼음과 함께 잘 셰이크한 뒤 얼음을 담은 차가운 록스 글라스에 따라낸다",
  "Place the sugar cube with 2 dashes of bitters in a large Champagne glass, add the cognac": "큰 샴페인 글라스에 설탕 큐브와 비터스 두 대시를 넣고 코냑을 더한다",
  "Pour gently chilled Champagne": "차갑게 식힌 샴페인을 천천히 따른다",
  "Pour all ingredients into a tall glass, add pebble ice": "톨 글라스에 모든 재료를 넣고 페블 아이스를 더한다",
  "With the help of a swizzle stick (or cocktail spoon) mix vigorously, complete by filling the glass with more pebble ice": "스위즐 스틱이나 바 스푼으로 강하게 섞고, 잔을 페블 아이스로 가득 채운다",
  "Pour all ingredients into cocktails shaker, shake well with ice, strain into chilled cocktail glass": "모든 재료를 셰이커에 넣고 얼음과 함께 잘 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다",
  "Pour all ingredients into shaker with ice": "모든 재료를 얼음이 든 셰이커에 넣는다",
  "Shake well and strain in chilled cocktail glass": "잘 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다",
  "Add all ingredients into cocktail shaker filled with ice": "얼음을 채운 칵테일 셰이커에 모든 재료를 넣는다",
  "Shake well and strain into large cocktail glass": "잘 셰이크한 뒤 큰 칵테일 글라스에 따라낸다",
  "Build all ingredients in a highball glass filled with ice": "얼음을 채운 하이볼 글라스에 모든 재료를 차례로 넣는다",
  "In a cocktail shaker add all ingredients": "셰이커에 모든 재료를 넣는다",
  "Stir well to dissolve the sugar": "설탕이 녹을 때까지 잘 젓는다",
  "Add ice and shake": "얼음을 넣고 셰이크한다",
  "In a highball glass filled with ice pour the ginger beer and top floating with the Rum": "얼음을 채운 하이볼 글라스에 진저 비어를 붓고 럼을 위에 띄운다",
  "Blend for a few seconds in a milkshake mixer with crushed ice and pour into a footed copo glass": "크러시드 아이스와 함께 밀크셰이크 믹서에서 몇 초간 블렌딩한 뒤 풋티드 코포 글라스에 따른다",
  "Fill the glass with more crushed ice": "잔을 크러시드 아이스로 채운다",
  "Pour all ingredients into cocktail shaker, shake well with ice, strain into chilled cocktail glass": "모든 재료를 셰이커에 넣고 얼음과 함께 잘 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다",
  "Pour the Fernet Branca into a double old fashioned glass with ice, fill the glass up with Cola": "얼음을 담은 더블 올드 패션드 글라스에 페르넷 브랑카를 붓고 콜라로 채운다",
  "Gently stir": "가볍게 젓는다",
  "Pour all the ingredients, except Champagne, into a shaker": "샴페인을 제외한 모든 재료를 셰이커에 넣는다",
  "Shake well and strain into a Champagne flute": "잘 셰이크한 뒤 샴페인 플루트에 따라낸다",
  "Top up with Champagne": "샴페인으로 채운다",
  "Pour all ingredients directly into old fashioned glass filled with ice cubes": "얼음을 채운 올드 패션드 글라스에 모든 재료를 직접 넣는다",
  "Add all ingredients into shaker with ice": "얼음이 든 셰이커에 모든 재료를 넣는다",
  "Shake vigorously and pour into chilled cocktail glass": "강하게 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따른다",
  "Shake all ingredients with ice except soda water": "소다 워터를 제외한 모든 재료를 얼음과 함께 셰이크한다",
  "Pour into thin tall Tumbler glass , top with a splash soda water": "가늘고 긴 텀블러 글라스에 따르고 소다 워터를 소량 올린다",
  "Rim the rock glass with good quality sea salt": "록스 글라스 림에 고운 바다소금을 묻힌다",
  "Pour the ingredients into the shaker": "재료를 셰이커에 넣는다",
  "Add ice to both glass and shaker": "잔과 셰이커에 모두 얼음을 넣는다",
  "Shake hard for 10 seconds": "10초간 강하게 셰이크한다",
  "Strain the drink into the glass": "잔에 따라낸다",
  "Pour all ingredients into shaker filled with ice": "얼음을 채운 셰이커에 모든 재료를 넣는다",
  "Shake briskly for few seconds": "몇 초간 빠르게 셰이크한다",
  "Shake well": "셰이크한다",
  "Pour all ingredients into cocktail shaker filled with ice": "모든 재료를 얼음을 채운 칵테일 셰이커에 넣는다",
  "Strain into cobbler glass": "코블러 잔에 따라낸다",
  'If served "On the rocks", strain ingredients into old fashioned glass filled with ice': "온더록스로 제공할 때는 얼음을 채운 올드 패션드 잔에 따라낸다",
  'If served “On the rocks”, strain ingredients into old fashioned glass filled with ice': "온더록스로 제공할 때는 얼음을 채운 올드 패션드 잔에 따라낸다",
};

function normalizeApostrophes(value: string) {
  return value.replace(/[’‘]/g, "'");
}

function canonicalizeCocktailName(value: string) {
  return normalizeApostrophes(value)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function toTitleCase(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function translateIbaWords(value: string) {
  const normalized = normalizeApostrophes(value);
  return normalized.replace(/[A-Za-zÀ-ÿ.'#]+/g, (token) => {
    const cleaned = token.replace(/[.]+$/g, "");
    const translated =
      ibaWordKoMap[cleaned] ??
      ibaWordKoMap[toTitleCase(cleaned)] ??
      ibaWordKoMap[cleaned.toUpperCase()] ??
      null;

    return translated ?? cleaned;
  });
}

function translateIbaCocktailName(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const normalized = normalizeApostrophes(value);
  if (preservedCocktailNames.has(normalized)) {
    return normalized;
  }
  const canonical = canonicalizeCocktailName(normalized);

  return koreanCertNameKoOverrides[canonical] ?? ibaNameKoMap[normalized] ?? value;
}

function translateIbaCategory(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return ibaCategoryKoMap[value] ?? value;
}

function translateIbaPhrase(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const normalized = normalizeApostrophes(value).trim();
  if (!normalized) {
    return null;
  }

  return simplifyKoreanLabel(ibaPhraseKoMap[normalized] ?? translateIbaWords(normalized));
}

function simplifyKoreanLabel(value: string) {
  return value
    .replace(/\b신선한\s*/g, "")
    .replace(/\b차갑게 식힌\s*/g, "")
    .replace(/\b차가운\s*/g, "")
    .replace(/\b가늘고 긴\s*/g, "")
    .replace(/\b큰\s*/g, "")
    .replace(/\b준비된\s*/g, "")
    .replace(/\b더블\s*/g, "")
    .replace(/\bBitter\s+캄파리/g, "캄파리")
    .replace(/\s+/g, " ")
    .trim();
}

function simplifyKoreanInstruction(value: string) {
  return value
    .replace(/\b차갑게 식힌\s*/g, "")
    .replace(/\b차가운\s*/g, "")
    .replace(/\b가볍게\s*/g, "")
    .replace(/\b천천히\s*/g, "")
    .replace(/\b강하게\s*/g, "")
    .replace(/\b힘 있게\s*/g, "")
    .replace(/\b빠르게\s*/g, "")
    .replace(/\b짧고 경쾌하게\s*/g, "")
    .replace(/\b직접\s*/g, "")
    .replace(/\b고르게\s*/g, "")
    .replace(/\b조심스럽게\s*/g, "")
    .replace(/\b잘\s+(셰이크한다|젓는다)/g, "$1")
    .replace(/\b크랙드 아이스\b/g, "얼음")
    .replace(/\b페블 아이스\b/g, "얼음")
    .replace(/\b크러시드 아이스\b/g, "얼음")
    .replace(/\b플루트 글라스\b/g, "플루트 잔")
    .replace(/\b칵테일 글라스\b/g, "칵테일 잔")
    .replace(/\b하이볼 글라스\b/g, "하이볼 잔")
    .replace(/\b올드 패션드 글라스\b/g, "올드 패션드 잔")
    .replace(/\b록스 글라스\b/g, "록스 잔")
    .replace(/\b믹싱 글라스\b/g, "믹싱컵")
    .replace(/\ball ingredients into\b/g, "모든 재료를")
    .replace(/\b따라낸다 ingredients into\b/g, "")
    .replace(/\bIf served\b/g, "")
    .replace(/\bOn the rocks\b/g, "온더록스")
    .replace(/[“”]/g, "")
    .replace(/\bcobbler glass\b/g, "코블러 잔")
    .replace(/\s+/g, " ")
    .trim();
}

function translateIbaInstructionSentence(value: string) {
  let translated = normalizeApostrophes(value).trim();
  const exactMatch = ibaInstructionSentenceKoMap[translated];

  if (exactMatch) {
    return simplifyKoreanInstruction(exactMatch);
  }

  const replacements: Array<[RegExp, string]> = [
    [/Pour all ingredients into cocktail shaker filled with ice cubes\./gi, "모든 재료를 얼음을 채운 칵테일 셰이커에 넣는다."],
    [/Pour all ingredients into cocktails shaker, shake well with ice, strain into chilled rocks glass with ice\./gi, "모든 재료를 셰이커에 넣고 얼음과 함께 잘 셰이크한 뒤 얼음을 담은 차가운 록스 글라스에 따라낸다."],
    [/Pour all ingredients into cocktails shaker, shake well with ice, strain into chilled cocktail glass\./gi, "모든 재료를 셰이커에 넣고 얼음과 함께 잘 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Pour all ingredients into cocktail shaker, shake well with ice, strain into chilled cocktail glass\./gi, "모든 재료를 셰이커에 넣고 얼음과 함께 잘 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Pour all ingredients into shaker filled with ice\. Shake briskly for few seconds\. Strain into chilled cocktail glass\./gi, "모든 재료를 얼음을 채운 셰이커에 넣고 짧고 경쾌하게 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Pour all ingredients into shaker with ice\. Shake well and strain in chilled cocktail glass\./gi, "모든 재료를 얼음이 든 셰이커에 넣고 잘 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Pour all ingredients into a shaker with ice\. Shake well and strain into a large cocktail glass\./gi, "모든 재료를 얼음이 든 셰이커에 넣고 잘 셰이크한 뒤 큰 칵테일 글라스에 따라낸다."],
    [/Pour all ingredients into a shaker with ice and shake\. Strain into a rocks glass filled with ice\./gi, "모든 재료를 얼음이 든 셰이커에 넣고 셰이크한 뒤 얼음을 담은 록스 글라스에 따라낸다."],
    [/Add all ingredients into cocktail shaker filled with ice\. Shake well and strain into large cocktail glass\./gi, "모든 재료를 얼음을 채운 칵테일 셰이커에 넣고 잘 셰이크한 뒤 큰 칵테일 글라스에 따라낸다."],
    [/Add all ingredients into a cocktail shaker\./gi, "모든 재료를 칵테일 셰이커에 넣는다."],
    [/Add all ingredients into the cocktail shaker\./gi, "모든 재료를 칵테일 셰이커에 넣는다."],
    [/Add all ingredients into a cocktail shaker\. Shake with ice and strain into a chilled cocktail glass\./gi, "모든 재료를 칵테일 셰이커에 넣고 얼음과 함께 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Add all ingredients into a cocktail shaker\. Shake with cracked ice and strain into a chilled cocktail glass\./gi, "모든 재료를 칵테일 셰이커에 넣고 크랙드 아이스와 함께 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Add all ingredients into shaker with ice\. Shake vigorously and pour into chilled cocktail glass\./gi, "모든 재료를 얼음이 든 셰이커에 넣고 강하게 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따른다."],
    [/Shake and strain into a chilled cocktail glass\./gi, "셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Shake with ice and strain into a chilled cocktail glass\./gi, "얼음과 함께 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Shake with cracked ice and strain into a chilled cocktail glass\./gi, "크랙드 아이스와 함께 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Stir gently and pour in a chilled flute glass\./gi, "가볍게 젓고 차갑게 식힌 플루트 글라스에 따른다."],
    [/Stir well\./gi, "잘 젓는다."],
    [/Stir gently\./gi, "가볍게 젓는다."],
    [/Stir\./gi, "젓는다."],
    [/Mix the ingredients directly in an old fashioned glass filled with ice cubes\./gi, "얼음을 채운 올드 패션드 글라스에 재료를 직접 넣고 섞는다."],
    [/Mix together all ingredients with ice cubes in a mixing glass and strain into a prepared slim cocktail glass\./gi, "믹싱 글라스에 얼음과 모든 재료를 넣고 섞은 뒤 준비된 슬림 칵테일 글라스에 따라낸다."],
    [/Pour the ingredients into the old fashioned glass filled with ice cubes\./gi, "얼음을 채운 올드 패션드 글라스에 재료를 따른다."],
    [/Pour all ingredients directly into old fashioned glass filled with ice cubes\. Stir gently\./gi, "얼음을 채운 올드 패션드 글라스에 모든 재료를 직접 넣고 가볍게 젓는다."],
    [/Build all ingredients in a highball glass filled with ice\./gi, "얼음을 채운 하이볼 글라스에 모든 재료를 차례로 넣는다."],
    [/Pour all ingredients directly into highball filled with ice\. Stir gently\./gi, "얼음을 채운 하이볼 글라스에 모든 재료를 직접 넣고 가볍게 젓는다."],
    [/Pour all ingredients directly into highball glass filled with ice cubes\. Stir gently\./gi, "얼음을 채운 하이볼 글라스에 모든 재료를 직접 넣고 가볍게 젓는다."],
    [/Pour all the ingredients, except Champagne, into a shaker\. Shake well and strain into a Champagne flute\. Top up with Champagne\. Stir gently\./gi, "샴페인을 제외한 모든 재료를 셰이커에 넣고 잘 셰이크한 뒤 샴페인 플루트에 따라낸다. 샴페인을 채우고 가볍게 젓는다."],
    [/Pour Crème de Cassis into glass, top up with white wine\./gi, "글라스에 크렘 드 카시스를 넣고 화이트 와인으로 채운다."],
    [/Place the sugar cube with 2 dashes of bitters in a large Champagne glass, add the cognac\. Pour gently chilled Champagne\./gi, "큰 샴페인 글라스에 설탕 큐브와 비터스를 넣고 코냑을 더한다. 차갑게 식힌 샴페인을 천천히 따른다."],
    [/Pour Cognac and ginger ale directly into highball glass with ice cubes\. Stir gently\. If preferred, add dashes of Angostura Bitter\./gi, "얼음을 채운 하이볼 글라스에 코냑과 진저에일을 직접 넣고 가볍게 젓는다. 원하면 앙고스투라 비터스를 더한다."],
    [/In a highball glass filled with ice pour the ginger beer and top floating with the Rum\./gi, "얼음을 채운 하이볼 글라스에 진저 비어를 붓고 럼을 위에 띄운다."],
    [/In a cocktail shaker add all ingredients\. Stir well to dissolve the sugar\. Add ice and shake\. Strain into chilled cocktail glass\./gi, "셰이커에 모든 재료를 넣고 설탕이 녹을 때까지 잘 젓는다. 얼음을 넣고 셰이크한 뒤 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Pour peach puree into the mixing glass with ice, add the Prosecco wine\. Stir gently and pour in a chilled flute glass\./gi, "얼음이 든 믹싱 글라스에 피치 퓌레를 넣고 프로세코를 더한다. 가볍게 젓고 차갑게 식힌 플루트 글라스에 따른다."],
    [/Stir honey with lemon and orange juices until it dissolves, add gin and shake with ice\. Strain into a chilled cocktail glass\./gi, "허니와 레몬 주스, 오렌지 주스를 저어 녹인 뒤 진을 넣고 얼음과 함께 셰이크한다. 차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Warm black coffee is poured into a preheated Irish coffee glass\. Whiskey and at least one teaspoon of sugar is added and stirred until dissolved\. Fresh thick chilled cream is carefully poured over the back of a spoon held just above the surface of the coffee\. The layer of cream will float on the coffee without mixing\./gi, "예열한 아이리시 커피 글라스에 따뜻한 블랙 커피를 붓는다. 위스키와 설탕을 넣고 녹을 때까지 젓는다. 차갑고 진한 크림을 스푼 뒷면을 타고 조심스럽게 올려 커피 위에 층이 생기게 한다."],
    [/Strain into a chilled cocktail glass\./gi, "차갑게 식힌 칵테일 글라스에 따라낸다."],
    [/Serve with straws\./gi, "스트로와 함께 제공한다."],
    [/Top with /gi, ""],
    [/Top up with /gi, ""],
    [/Add a splash of /gi, "소량의 "],
    [/Add /gi, ""],
    [/Pour /gi, ""],
    [/filled with ice cubes/gi, "얼음을 채운"],
    [/filled with ice/gi, "얼음을 채운"],
    [/mixing glass/gi, "믹싱 글라스"],
    [/rocks glass/gi, "록스 글라스"],
    [/tall glass/gi, "톨 글라스"],
    [/large cocktail glass/gi, "큰 칵테일 글라스"],
    [/martini cocktail glass/gi, "마티니 글라스"],
    [/tumbler glass/gi, "텀블러 글라스"],
    [/champagne flute/gi, "샴페인 플루트"],
    [/cocktail shaker/gi, "칵테일 셰이커"],
    [/cocktail glass/gi, "칵테일 글라스"],
    [/old fashioned glass/gi, "올드 패션드 글라스"],
    [/highball glass/gi, "하이볼 글라스"],
    [/collins glass/gi, "콜린스 글라스"],
    [/flute glass/gi, "플루트 글라스"],
    [/with ice cubes/gi, "얼음과 함께"],
    [/with ice/gi, "얼음과 함께"],
    [/strain into/gi, "따라낸다 "],
    [/strain/gi, "따라낸다"],
    [/shake well/gi, "잘 셰이크한다"],
    [/shake briskly/gi, "빠르게 셰이크한다"],
    [/shake vigorously/gi, "강하게 셰이크한다"],
    [/shake hard for 10 seconds/gi, "10초간 강하게 셰이크한다"],
    [/shake/gi, "셰이크한다"],
    [/stir gently/gi, "가볍게 젓는다"],
    [/stir well/gi, "잘 젓는다"],
    [/stir/gi, "젓는다"],
    [/mix vigorously/gi, "강하게 섞는다"],
    [/mix/gi, "섞는다"],
    [/muddle gently/gi, "가볍게 머들링한다"],
    [/muddle/gi, "머들링한다"],
    [/blend/gi, "블렌드한다"],
    [/fill the glass with more crushed ice/gi, "잔을 크러시드 아이스로 채운다"],
  ];

  for (const [pattern, replacement] of replacements) {
    translated = translated.replace(pattern, replacement);
  }

  return simplifyKoreanInstruction(
    translateIbaWords(translated)
    .replace(/\s+/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/\s+:/g, ":")
    .replace(/\s+\./g, ".")
    .replace(/\.\s*\./g, ".")
    .replace(/따라낸다\s+차갑게/g, "차갑게")
    .replace(/셰이크한다한 뒤/g, "셰이크한 뒤")
    .replace(/젓는다고/g, "젓고")
    .trim(),
  );
}

function translateIbaInstruction(value: string | null | undefined) {
  if (!value) {
    return [];
  }

  return normalizeApostrophes(value)
    .split(".")
    .map((step) => step.trim())
    .filter(Boolean)
    .map((step) => translateIbaInstructionSentence(step))
    .filter(Boolean);
}

function normalizeBaseMeta(rawBaseKey: string | null) {
  if (!rawBaseKey) {
    return null;
  }

  if (rawBaseKey.includes("rum")) {
    return { key: "rum", label: "럼" };
  }

  if (rawBaseKey.includes("brandy")) {
    return { key: "brandy", label: "브랜디" };
  }

  if (rawBaseKey.includes("wine")) {
    return { key: "wine", label: "와인" };
  }

  if (
    rawBaseKey.includes("liqueur") ||
    rawBaseKey.includes("creme") ||
    rawBaseKey.includes("curacao") ||
    rawBaseKey.includes("cassis")
  ) {
    return { key: "liqueur", label: "리큐르" };
  }

  if (rawBaseKey === "gin") {
    return { key: "gin", label: "진" };
  }

  if (rawBaseKey === "vodka") {
    return { key: "vodka", label: "보드카" };
  }

  if (rawBaseKey === "tequila") {
    return { key: "tequila", label: "데킬라" };
  }

  if (rawBaseKey === "bourbon" || rawBaseKey === "scotch" || rawBaseKey === "whiskey") {
    return { key: "whiskey", label: "위스키" };
  }

  if (
    rawBaseKey === "soju" ||
    rawBaseKey === "bokbunja" ||
    rawBaseKey === "hongju" ||
    rawBaseKey === "insamju" ||
    rawBaseKey === "gam-hong-ro"
  ) {
    return { key: "traditional-liquor", label: "전통주" };
  }

  if (rawBaseKey === "lemon" || rawBaseKey === "orange") {
    return { key: "non-alcoholic", label: "논알코올" };
  }

  return { key: rawBaseKey, label: rawBaseKey.replaceAll("-", " ") };
}

const recipeInclude = {
  glass: true,
  technique: true,
  ingredients: {
    include: {
      ingredient: true,
    },
    orderBy: {
      orderIndex: "asc",
    },
  },
  garnishes: {
    include: {
      garnish: true,
    },
    orderBy: {
      orderIndex: "asc",
    },
  },
  tags: {
    include: {
      tag: true,
    },
    orderBy: {
      tag: {
        sortOrder: "asc",
      },
    },
  },
  steps: {
    orderBy: {
      stepNumber: "asc",
    },
  },
} satisfies Prisma.RecipeInclude;

type RecipeWithRelations = Prisma.RecipeGetPayload<{
  include: typeof recipeInclude;
}>;

function createFallbackLabel(raw: string | null | undefined, normalizedKey: string) {
  return raw ?? normalizedKey;
}

function toTechniqueKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return techniqueKoMap[value] ?? value;
}

function toTechniqueEn(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return techniqueEnMap[value] ?? value;
}

function toGlassKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return glassKoMap[value] ?? value;
}

function toGarnishKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return garnishKoMap[value] ?? value;
}

function toIngredientKo(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return ingredientKoMap[value] ?? value;
}

function resolveIngredientKo(
  nameKo: string | null | undefined,
  nameEn: string | null | undefined,
  slug: string,
) {
  const normalizedKo = nameKo ? toIngredientKo(nameKo) : null;

  if (normalizedKo && !/[A-Za-z]/.test(normalizedKo)) {
    return normalizedKo;
  }

  const normalizedEn = nameEn ? toIngredientKo(nameEn) : null;

  if (normalizedEn && !/[A-Za-z]/.test(normalizedEn)) {
    return normalizedEn;
  }

  return normalizedKo ?? normalizedEn ?? slug;
}

function mapRecipe(recipe: RecipeWithRelations): RecipeRecord {
  const isIbaRecipe = recipe.source === "iba";
  const primaryGarnish = recipe.garnishes[0];
  const baseTag = recipe.tags.find((entry) => entry.tag.kind === "base");
  const rawBaseKey = baseTag?.tag.slug ?? null;
  const garnishKo = primaryGarnish?.garnish.nameKo ?? "없음";
  const garnishRaw = primaryGarnish
    ? createFallbackLabel(
        primaryGarnish.garnish.nameEn ?? primaryGarnish.garnish.nameKo,
        primaryGarnish.garnish.slug,
      )
    : "없음";
  const glassKo = recipe.glass?.nameKo ?? toGlassKo(recipe.glass?.nameEn ?? recipe.glass?.slug ?? null);
  const glassRaw = createFallbackLabel(recipe.glass?.nameEn ?? recipe.glass?.nameKo, recipe.glass?.slug ?? "glass");
  const techniqueEn = toTechniqueEn(recipe.technique?.nameEn ?? recipe.technique?.slug ?? null);
  const techniqueKo = recipe.technique?.nameKo ?? toTechniqueKo(recipe.technique?.nameEn ?? recipe.technique?.slug ?? null);
  const techniqueRaw = createFallbackLabel(
    techniqueEn ?? recipe.technique?.nameKo,
    recipe.technique?.slug ?? "technique",
  );
  const recipeNameEn = recipe.nameEn ?? recipe.nameKo;
  const recipeNameKo = isIbaRecipe
    ? translateIbaCocktailName(recipeNameEn ?? recipe.nameKo)
    : ((recipe.nameEn && preservedCocktailNames.has(recipe.nameEn)) ? recipe.nameEn : recipe.nameKo);

  return {
    officialNumber: recipe.officialNumber ?? recipe.sortOrder ?? 0,
    slug: recipe.slug,
    source: recipe.source,
    sourceLine: recipe.sourceRef ?? recipe.source,
    base: {
      raw: rawBaseKey,
      key: normalizeBaseMeta(rawBaseKey)?.key ?? null,
      label: normalizeBaseMeta(rawBaseKey)?.label ?? null,
    },
    name: {
      en: recipeNameEn,
      ko: recipeNameKo,
    },
    glass: {
      raw: glassRaw,
      ko: isIbaRecipe ? translateIbaPhrase(glassKo ?? glassRaw) : glassKo,
      normalizedKey: recipe.glass?.slug ?? "glass",
    },
    garnish: {
      raw: garnishRaw,
      ko: primaryGarnish
        ? (
            isIbaRecipe
              ? translateIbaPhrase(primaryGarnish.garnish.nameKo ?? primaryGarnish.garnish.nameEn ?? garnishRaw)
              : (primaryGarnish.garnish.nameKo ?? toGarnishKo(garnishRaw))
          )
        : garnishKo,
      normalizedKey: primaryGarnish?.garnish.slug ?? "none",
    },
    technique: {
      raw: techniqueRaw,
      ko: isIbaRecipe ? translateIbaPhrase(techniqueKo ?? techniqueEn ?? techniqueRaw) : techniqueKo,
      en: techniqueEn,
      normalizedKey: recipe.technique?.slug ?? "technique",
      needsReview: false,
    },
    ingredientsRaw: recipe.ingredients
      .map((ingredient) =>
        isIbaRecipe
          ? (
              translateIbaPhrase(
                ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug,
              ) ?? ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug
            )
          : (ingredient.ingredient.nameKo ?? ingredient.ingredient.nameEn ?? ingredient.ingredient.slug),
      )
      .join(", "),
    ingredients: recipe.ingredients.map((ingredient) => ({
      orderIndex: ingredient.orderIndex,
      raw: ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug,
      name: isIbaRecipe
        ? (
            translateIbaPhrase(
              ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug,
            ) ?? ingredient.ingredient.slug
          )
        : resolveIngredientKo(
            ingredient.ingredient.nameKo,
            ingredient.ingredient.nameEn,
            ingredient.ingredient.slug,
          ),
      nameKo: isIbaRecipe
        ? translateIbaPhrase(ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug)
        : resolveIngredientKo(
            ingredient.ingredient.nameKo,
            ingredient.ingredient.nameEn,
            ingredient.ingredient.slug,
          ),
      nameEn: ingredient.ingredient.nameEn ?? ingredient.ingredient.nameKo ?? ingredient.ingredient.slug,
      amountText: ingredient.amountText,
      unit: ingredient.unit,
    })),
    metadata: {
      sourcePriority: recipe.source,
      needsTechniqueReview: false,
      needsInstructionReview: false,
      needsKoreanNameReview: false,
    },
    tags: recipe.tags.map((tag) =>
      isIbaRecipe
        ? (
            translateIbaCategory(tag.tag.nameEn ?? tag.tag.nameKo) ??
            translateIbaPhrase(tag.tag.nameKo ?? tag.tag.nameEn ?? tag.tag.slug) ??
            tag.tag.slug
          )
        : (tag.tag.nameKo ?? tag.tag.nameEn ?? tag.tag.slug),
    ),
    instructions: isIbaRecipe
      ? recipe.steps.flatMap((step) => {
          const translatedSteps = translateIbaInstruction(step.textEn ?? step.textKo);
          return translatedSteps.length > 0 ? translatedSteps : [step.textKo];
        })
      : recipe.steps.map((step) => step.textKo),
    imageUrl: resolveRecipeImageUrl(recipe, recipeNameKo, recipeNameEn),
    notes: isIbaRecipe
      ? (
          translateIbaCategory(recipe.descriptionEn ?? recipe.descriptionKo) ??
          translateIbaInstructionSentence(recipe.descriptionKo ?? recipe.descriptionEn ?? "") ??
          ""
        )
      : (recipe.descriptionKo ?? recipe.descriptionEn ?? ""),
  };
}

export async function getKoreanCertDataset(): Promise<RecipeDataset> {
  const recipes = await getKoreanCertRecipes();

  return {
    source: "prisma",
    generatedAt: new Date().toISOString(),
    recipeCount: recipes.length,
    recipes,
  };
}

export async function getRecipesBySource(source: RecipeSource): Promise<RecipeRecord[]> {
  const recipes = await prisma.recipe.findMany({
    where: { source },
    include: recipeInclude,
    orderBy: [{ sortOrder: "asc" }, { officialNumber: "asc" }, { nameKo: "asc" }],
  });

  return recipes.map(mapRecipe);
}

export async function getKoreanCertRecipes(): Promise<RecipeRecord[]> {
  return getRecipesBySource("KOREAN_CERT");
}

export async function getIbaRecipes(): Promise<RecipeRecord[]> {
  return getRecipesBySource("iba");
}

export async function getRecipeBySlug(slug: string): Promise<RecipeRecord | null> {
  const recipe = await prisma.recipe.findUnique({
    where: { slug },
    include: recipeInclude,
  });

  return recipe ? mapRecipe(recipe) : null;
}

export async function getRecipeBySlugAndSource(
  slug: string,
  source: RecipeSource,
): Promise<RecipeRecord | null> {
  const recipe = await prisma.recipe.findFirst({
    where: { slug, source },
    include: recipeInclude,
  });

  return recipe ? mapRecipe(recipe) : null;
}

export async function getFeaturedRecipe(): Promise<RecipeRecord | null> {
  const featured = await prisma.recipe.findFirst({
    include: recipeInclude,
    orderBy: [{ sortOrder: "asc" }, { officialNumber: "asc" }, { nameKo: "asc" }],
    skip: 2,
  });

  return featured ? mapRecipe(featured) : null;
}

export async function getKoreanCertRecipeNeighbors(slug: string) {
  const recipes = await getKoreanCertRecipes();
  const index = recipes.findIndex((recipe) => recipe.slug === slug);

  if (index === -1) {
    return {
      prev: null,
      next: null,
    };
  }

  return {
    prev: recipes[index - 1] ?? null,
    next: recipes[index + 1] ?? null,
  };
}

export async function getRecipeNeighborsBySource(slug: string, source: RecipeSource) {
  const recipes = await getRecipesBySource(source);
  const index = recipes.findIndex((recipe) => recipe.slug === slug);

  if (index === -1) {
    return {
      prev: null,
      next: null,
    };
  }

  return {
    prev: recipes[index - 1] ?? null,
    next: recipes[index + 1] ?? null,
  };
}

export async function getTechniqueCount(): Promise<number> {
  return prisma.technique.count();
}

export function getRecipeBaseTag(recipe: RecipeRecord): string | null {
  return recipe.base.raw ? `base:${recipe.base.raw}` : null;
}

export function getRecipeBaseKey(recipe: RecipeRecord): string | null {
  return recipe.base.key;
}

export function getRecipeBaseLabel(recipe: RecipeRecord): string {
  return recipe.base.label ?? "기주 미분류";
}

export function getRecipeGroupValue(recipe: RecipeRecord, group: RecipeGroupKey): string | null {
  if (group === "base") {
    return getRecipeBaseKey(recipe);
  }

  if (group === "glass") {
    return recipe.glass.normalizedKey || null;
  }

  if (group === "technique") {
    return recipe.technique.normalizedKey || null;
  }

  return recipe.garnish.normalizedKey || null;
}

export function getRecipeGroupLabel(recipe: RecipeRecord, group: RecipeGroupKey): string {
  if (group === "base") {
    return getRecipeBaseLabel(recipe);
  }

  if (group === "glass") {
    return recipe.glass.ko ?? recipe.glass.raw;
  }

  if (group === "technique") {
    return recipe.technique.ko ?? recipe.technique.en ?? "기법 미분류";
  }

  return recipe.garnish.ko ?? recipe.garnish.raw;
}

export function isRecipeGroupKey(value: string | undefined): value is RecipeGroupKey {
  return value === "base" || value === "glass" || value === "technique" || value === "garnish";
}

export function getCategoryGroups() {
  return [
    {
      title: "기주별",
      description: "Gin, Rum, Vodka...",
      href: "/recipes?group=base",
    },
    {
      title: "글라스별",
      description: "Cocktail, Highball...",
      href: "/recipes?group=glass",
    },
    {
      title: "기법별",
      description: "Stir, Shake, Build...",
      href: "/recipes?group=technique",
    },
    {
      title: "가니쉬별",
      description: "Cherry, Olive, Twist...",
      href: "/recipes?group=garnish",
    },
  ];
}
