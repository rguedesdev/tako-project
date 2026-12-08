import { SHOP_ITEM_PRICES, SHOP_PRICE_BY_ID } from "./otamart-prices";

export type ShopItemType = "fontStyle" | "fontColor" | "animation" | "frame";
export type AnimationFontBehavior = "profile" | "own";
export type AnimationColorBehavior = "profile" | "combined" | "own";

export type ShopItem = {
  id: string;
  name: string;
  type: ShopItemType;
  typeLabel: string;
  price: number;
  className: string;
  preview: string;
  gradient?: string;
  color?: string;
  glow?: string;
  animationFontBehavior?: AnimationFontBehavior;
  animationColorBehavior?: AnimationColorBehavior;
};

type ShopItemDefinition = Omit<ShopItem, "price">;

export type ShopInventory = {
  balance: number;
  ownedItemIds: string[];
  equipped: Partial<Record<ShopItemType, string>>;
  transactions: ShopTransaction[];
};

export type ShopTransaction = {
  id: string;
  type: "CHAPTER_REWARD" | "SHOP_PURCHASE";
  itemId: string;
  itemName: string;
  amount: number;
  createdAt: string;
};

export const SHOP_INVENTORY_EVENT = "tako:shop-inventory-updated";

export const PROFILE_COLOR_STYLES = [
  {
    id: "quentes",
    name: "Cores quentes",
    gradient: "linear-gradient(90deg, #ff4500, #ff007f, #ffaa00, #ff4500)",
  },
  {
    id: "frias",
    name: "Cores frias",
    gradient: "linear-gradient(90deg, #00f0ff, #0072ff, #7f00ff, #00f0ff)",
  },
  {
    id: "nitro",
    name: "Nitro",
    gradient: "linear-gradient(90deg, #5865F2, #EB459F, #5865F2)",
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    gradient: "linear-gradient(90deg, #ff0055, #00ffcc, #9900ff, #ff0055)",
  },
  {
    id: "matrix",
    name: "Matrix",
    gradient: "linear-gradient(90deg, #00ff7f, #00aa00, #00ffff, #00ff7f)",
  },
  {
    id: "gold",
    name: "Dourado",
    gradient: "linear-gradient(90deg, #ffe066, #f5b041, #f9e79f, #ffe066)",
  },
  {
    id: "mono",
    name: "Monocromático",
    gradient: "linear-gradient(90deg, #ffffff, #333333, #ffffff)",
  },
  {
    id: "synthwave",
    name: "Synthwave",
    gradient: "linear-gradient(90deg, #0018ff, #bd00ff, #ff00b8, #0018ff)",
  },
  {
    id: "vaporwave",
    name: "Vaporwave",
    gradient: "linear-gradient(90deg, #ff9a9e, #fecfef, #a1c4fd, #ff9a9e)",
  },
  {
    id: "vampire",
    name: "Vampiro",
    gradient: "linear-gradient(90deg, #ff0000, #1a0000, #ff0000)",
  },
  {
    id: "aurora",
    name: "Aurora",
    gradient: "linear-gradient(90deg, #0575e6, #00f260, #7f00ff, #0575e6)",
  },
  {
    id: "diamond",
    name: "Diamante",
    gradient: "linear-gradient(90deg, #e0f7fa, #80deea, #b2ebf2, #e0f7fa)",
  },
  {
    id: "rgb",
    name: "RGB",
    gradient:
      "linear-gradient(90deg, #ff0000, #00ff00, #0000ff, #ff00ff, #ff0000)",
  },
  {
    id: "dracula",
    name: "Drácula",
    gradient: "linear-gradient(90deg, #bd93f9, #ff79c6, #8be9fd, #bd93f9)",
  },
] as const;

const GEMSTONE_GLOWS: Partial<
  Record<(typeof SOLID_FONT_COLORS)[number]["id"], string>
> = {
  bronze: "#FFD0A0",
  silver: "#FFFFFF",
  "ice-glow": "#63E7FF",
  "gold-solid": "#FFE28A",
  amber: "#FFD08A",
  fluorite: "#E1C6FF",
  pearl: "#FFF3D6",
  morganite: "#FFD0DC",
  peridot: "#D9FFA0",
  aquamarine: "#82FFF1",
  obsidian: "#FFFFFF",
  emerald: "#7DFFD4",
  sapphire: "#9AC2FF",
  ruby: "#FF9BC2",
  amethyst: "#CDA7FF",
  garnet: "#FF8FAB",
  topaz: "#FFF0A6",
  tanzanite: "#B6A7FF",
  tourmaline: "#FFB3CB",
  jade: "#8AFFC1",
  "lapis-lazuli": "#8FCBFF",
  moonstone: "#FFFFFF",
  alexandrite: "#C3A0FF",
  opal: "#D6FFFF",
  "fire-opal": "#FF9A70",
  jasper: "#FFAD95",
};

const fontStyleItems: ShopItemDefinition[] = [
  {
    id: "berkshire-swash",
    name: "Berkshire Swash",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "swash",
    preview: "Otaku",
  },
  {
    id: "pixel",
    name: "Pixel",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "pixel",
    preview: "Otaku",
  },
  {
    id: "wild-world",
    name: "Wild World",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "wildWorld",
    preview: "Otaku",
  },
  {
    id: "jupitex-sans-serif",
    name: "Jupitex Sans Serif",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "jupitexSans",
    preview: "Otaku",
  },
  {
    id: "jupitex-serif",
    name: "Jupitex Serif",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "jupitexSerif",
    preview: "Otaku",
  },
  {
    id: "headache-font",
    name: "Headache",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "headache",
    preview: "Otaku",
  },
  {
    id: "arkhip-font",
    name: "Arkhip",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "arkhip",
    preview: "Otaku",
  },
  {
    id: "fredoka-condensed",
    name: "Fredoka Condensed",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "fredokaCondensed",
    preview: "Otaku",
  },
  {
    id: "cornerstone-font",
    name: "Cornerstone",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "cornerstone",
    preview: "Otaku",
  },
  {
    id: "sequel-demo",
    name: "Sequel",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "sequelDemo",
    preview: "Otaku",
  },
  {
    id: "big-john-font",
    name: "Big John",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "bigJohn",
    preview: "Otaku",
  },
  {
    id: "azonix-font",
    name: "Azonix",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "azonix",
    preview: "Otaku",
  },
  {
    id: "odachi-font",
    name: "Odachi",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "odachi",
    preview: "Otaku",
  },
  {
    id: "bondi-font",
    name: "Bondi",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "bondi",
    preview: "Otaku",
  },
  {
    id: "anurati-font",
    name: "Anurati",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "anurati",
    preview: "OTAKU",
  },
  {
    id: "ykar-font",
    name: "Ykar",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "ykar",
    preview: "Otaku",
  },
  {
    id: "codec-cold-fat-1000",
    name: "Codec",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "codecColdFat",
    preview: "Otaku",
  },
  {
    id: "minimalust-font",
    name: "Minimalust",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "minimalust",
    preview: "Otaku",
  },
  {
    id: "facon-font",
    name: "Facon",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "facon",
    preview: "Otaku",
  },
  {
    id: "quantum-font",
    name: "Quantum",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "quantum",
    preview: "Otaku",
  },
  {
    id: "blanka-font",
    name: "Blanka",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "blanka",
    preview: "Otaku",
  },
  {
    id: "avoin-demo-bold",
    name: "Avoin",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "avoinDemoBold",
    preview: "Otaku",
  },
  {
    id: "zujin-bold",
    name: "Zujin",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "zujinBold",
    preview: "Otaku",
  },
  {
    id: "artaro-demo",
    name: "Artaro",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "artaroDemo",
    preview: "Otaku",
  },
  {
    id: "estrella-early",
    name: "Estrella Early",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "estrellaEarly",
    preview: "Otaku",
  },
  {
    id: "dream-to-berich",
    name: "Dream to Berich",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "dreamToBerich",
    preview: "Otaku",
  },
  {
    id: "upshift-font",
    name: "Upshift",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "upshift",
    preview: "Otaku",
  },
  {
    id: "heyam-font",
    name: "Bluey",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "heyam",
    preview: "Otaku",
  },
  {
    id: "saint-font",
    name: "Saint",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "saint",
    preview: "Otaku",
  },
  {
    id: "blade-font",
    name: "Blade",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "blade",
    preview: "Otaku",
  },
  {
    id: "magton-demo-bold",
    name: "Magton",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "magtonDemoBold",
    preview: "Otaku",
  },
  {
    id: "nekta-font",
    name: "Nekta",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "nekta",
    preview: "Otaku",
  },
  {
    id: "kelsi-font",
    name: "Kelsi",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "kelsi",
    preview: "Otaku",
  },
  {
    id: "wakis-font",
    name: "Wakis",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "wakis",
    preview: "Otaku",
  },
  {
    id: "aduh-scary-font",
    name: "Aduh Scary",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "aduhScary",
    preview: "Otaku",
  },
  {
    id: "tilakia-bernout-font",
    name: "Tilakia Bernout",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "tilakiaBernout",
    preview: "Otaku",
  },
  {
    id: "holiday-snowflakes-font",
    name: "Holiday Snowflakes",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "holidaySnowflakes",
    preview: "Otaku",
  },
  {
    id: "engray-danton-font",
    name: "Engray Danton",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "engrayDanton",
    preview: "Otaku",
  },
  {
    id: "lozange-font",
    name: "Lozange",
    type: "fontStyle",
    typeLabel: "Estilo de fonte",
    className: "lozange",
    preview: "Otaku",
  },
];

const animationItems: ShopItemDefinition[] = [
  {
    id: "animated-gradient",
    name: "Animated Gradient",
    type: "animation",
    typeLabel: "Animação",
    className: "animatedGradient",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "profile",
  },
  {
    id: "light-sweep",
    name: "Light Sweep",
    type: "animation",
    typeLabel: "Animação",
    className: "lightSweep",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "combined",
  },
  {
    id: "neon-glow",
    name: "Neon Glow",
    type: "animation",
    typeLabel: "Animação",
    className: "neonGlow",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "combined",
  },
  {
    id: "neon-pulse",
    name: "Neon Pulse",
    type: "animation",
    typeLabel: "Animação",
    className: "neonPulse",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "combined",
  },
  {
    id: "scramble",
    name: "Scramble",
    type: "animation",
    typeLabel: "Animação",
    className: "scramble",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "combined",
  },
  {
    id: "poppins-pop",
    name: "Poppins Pop",
    type: "animation",
    typeLabel: "Animação",
    className: "poppinsPop",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "profile",
  },
  {
    id: "waviy",
    name: "Waviy Flip",
    type: "animation",
    typeLabel: "Animação",
    className: "waviy",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "profile",
  },
  {
    id: "bizzy",
    name: "Bizzy Stretch",
    type: "animation",
    typeLabel: "Animação",
    className: "bizzy",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "escape-reveal",
    name: "Escape Reveal",
    type: "animation",
    typeLabel: "Animação",
    className: "escapeReveal",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "profile",
  },
  {
    id: "dang-shadow",
    name: "Dang! Shadow",
    type: "animation",
    typeLabel: "Animação",
    className: "dangShadow",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "flicker-reveal",
    name: "Flicker Reveal",
    type: "animation",
    typeLabel: "Animação",
    className: "flickerReveal",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "svg-glitter",
    name: "Glitter",
    type: "animation",
    typeLabel: "Animação",
    className: "svgGlitter",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "gradient-draw",
    name: "Gradient Stroke",
    type: "animation",
    typeLabel: "Animação",
    className: "gradientDraw",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "3d-shadows",
    name: "3D Shadows",
    type: "animation",
    typeLabel: "Animação",
    className: "threeDShadows",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "combined",
  },
  {
    id: "melting",
    name: "Melted",
    type: "animation",
    typeLabel: "Animação",
    className: "melting",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "profile",
  },
  {
    id: "meta",
    name: "Meta",
    type: "animation",
    typeLabel: "Animação",
    className: "meta",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "city-nights",
    name: "City Nights",
    type: "animation",
    typeLabel: "Animação",
    className: "cityNights",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "own",
  },
  {
    id: "typewriter",
    name: "Gradient Typing",
    type: "animation",
    typeLabel: "Animação",
    className: "typewriter",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "profile",
  },
  {
    id: "glitch-effect",
    name: "Glitch Effect",
    type: "animation",
    typeLabel: "Animação",
    className: "glitchEffect",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "neon-glitch",
    name: "Neon Glitch",
    type: "animation",
    typeLabel: "Animação",
    className: "neonGlitch",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "matrix-rain",
    name: "Matrix Rain",
    type: "animation",
    typeLabel: "Animação",
    className: "matrixRain",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "own",
  },
  {
    id: "pixel-break",
    name: "Pixel Break",
    type: "animation",
    typeLabel: "Animação",
    className: "pixelBreak",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "own",
  },
  {
    id: "verge-glitch",
    name: "Glitched Text",
    type: "animation",
    typeLabel: "Animação",
    className: "vergeGlitch",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "loading-text",
    name: "Loading Text",
    type: "animation",
    typeLabel: "Animação",
    className: "loadingText",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "blur-loading",
    name: "Blur Loading",
    type: "animation",
    typeLabel: "Animação",
    className: "blurLoading",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "shining-text",
    name: "Shining Text",
    type: "animation",
    typeLabel: "Animação",
    className: "shiningText",
    preview: "Otaku",
    animationFontBehavior: "own",
    animationColorBehavior: "own",
  },
  {
    id: "bouncing-ball",
    name: "Bouncing Ball",
    type: "animation",
    typeLabel: "Animação",
    className: "bouncingBall",
    preview: "Otaku",
    animationFontBehavior: "profile",
    animationColorBehavior: "combined",
  },
];

const SOLID_FONT_COLORS = [
  { id: "crimson", name: "Crimson", hex: "#FF3B5C" },
  { id: "tangerine", name: "Tangerine", hex: "#FF7A00" },
  { id: "lemon", name: "Lemon", hex: "#FFE94A" },
  { id: "neon-green", name: "Neon Green", hex: "#39FF14" },
  { id: "mint", name: "Mint", hex: "#52E6A5" },
  { id: "ice-blue", name: "Ice Blue", hex: "#7DEBFF" },
  { id: "sky-blue", name: "Sky Blue", hex: "#55BFFF" },
  { id: "electric-blue", name: "Electric Blue", hex: "#4D7CFE" },
  { id: "hot-pink", name: "Hot Pink", hex: "#FF4FCB" },
  { id: "coral", name: "Coral", hex: "#FF6B6B" },
  { id: "neon-violet", name: "Neon Violet", hex: "#B45CFF" },
  { id: "fluorite", name: "Fluorite", hex: "#C3A2E3" },
  { id: "bronze", name: "Bronze", hex: "#CD7F32" },
  { id: "silver", name: "Silver", hex: "#C0C0C0" },
  { id: "gold-solid", name: "Gold", hex: "#daa520" },
  { id: "pearl", name: "Pearl", hex: "#EAE0C8" },
  { id: "morganite", name: "Morganite", hex: "#F7A8B8" },
  { id: "peridot", name: "Peridot", hex: "#A2D86B" },
  { id: "amber", name: "Amber", hex: "#FF9C33" },
  { id: "aquamarine", name: "Aquamarine", hex: "#13B3AC" },
  { id: "ice-glow", name: "Ice Glow", hex: "#B9F7FF" },
  { id: "obsidian", name: "Obsidian", hex: "#0B0B0B" },
  { id: "emerald", name: "Emerald", hex: "#00674f" },
  { id: "sapphire", name: "Sapphire", hex: "#0F52BA" },
  { id: "ruby", name: "Ruby", hex: "#E0115F" },
  { id: "amethyst", name: "Amethyst", hex: "#4c1d95" },
  { id: "garnet", name: "Garnet", hex: "#7B1E3A" },
  { id: "topaz", name: "Topaz", hex: "#FFC857" },
  { id: "tanzanite", name: "Tanzanite", hex: "#6A5ACD" },
  { id: "tourmaline", name: "Tourmaline", hex: "#E75480" },
  { id: "jade", name: "Jade", hex: "#00A86B" },
  { id: "lapis-lazuli", name: "Lapis Lazuli", hex: "#26619C" },
  { id: "moonstone", name: "Moonstone", hex: "#C9D6E3" },
  { id: "alexandrite", name: "Alexandrite", hex: "#6E3B8C" },
  { id: "opal", name: "Opal", hex: "#B7E3E6" },
  { id: "fire-opal", name: "Fire Opal", hex: "#E94B1B" },
  { id: "jasper", name: "Jasper", hex: "#B54A32" },
] as const;

const GRADIENT_FONT_COLOR_NAMES: Record<
  (typeof PROFILE_COLOR_STYLES)[number]["id"],
  string
> = {
  quentes: "Warm",
  frias: "Cool",
  nitro: "Nitro",
  cyberpunk: "Cyberpunk",
  matrix: "Matrix",
  gold: "Gold",
  mono: "Monochrome",
  synthwave: "Synthwave",
  vaporwave: "Vaporwave",
  vampire: "Vampire",
  aurora: "Aurora",
  diamond: "Diamond",
  rgb: "RGB",
  dracula: "Dracula",
};

const originalFontColorItems: ShopItemDefinition[] = [
  ...PROFILE_COLOR_STYLES.map((style) => ({
    id: `font-color-${style.id}`,
    name: `${GRADIENT_FONT_COLOR_NAMES[style.id]} Gradient`,
    type: "fontColor" as const,
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    gradient: style.gradient,
  })),
  {
    id: "font-color-forest-canopy",
    name: "Forest Canopy Gradient",
    type: "fontColor",
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    gradient: "linear-gradient(90deg, #123B2A, #3E8E55, #C8A951, #123B2A)",
  },
  {
    id: "font-color-ocean-depths",
    name: "Ocean Depths Gradient",
    type: "fontColor",
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    gradient: "linear-gradient(90deg, #071D49, #087E8B, #4DD0C8, #071D49)",
  },
  {
    id: "font-color-labradorite",
    name: "Labradorite Gradient",
    type: "fontColor",
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    gradient:
      "linear-gradient(90deg, #66757D, #3E6F6B, #A7B2A8, #596C83, #66757D)",
  },
  {
    id: "font-color-bloodstone",
    name: "Bloodstone Gradient",
    type: "fontColor",
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    gradient:
      "linear-gradient(90deg, #174C38 0%, #174C38 42%, #A32F2F 50%, #174C38 58%, #174C38 100%)",
  },
  {
    id: "font-color-holographic",
    name: "Holographic Gradient",
    type: "fontColor",
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    gradient:
      "linear-gradient(105deg, #f5b8e8 0%, #c4b5fd 18%, #a5f3fc 36%, #f8fafc 48%, #fde68a 62%, #fbcfe8 78%, #a5f3fc 100%)",
  },
  {
    id: "font-color-prismatic",
    name: "Prismatic Gradient",
    type: "fontColor",
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    gradient:
      "linear-gradient(90deg, #ff1744 0%, #ff9100 16%, #ffea00 32%, #00e676 48%, #00b0ff 64%, #651fff 80%, #f500d4 100%)",
  },
  ...SOLID_FONT_COLORS.map((style) => ({
    id: `font-color-${style.id}`,
    name: style.name,
    type: "fontColor" as const,
    typeLabel: "Cor de fonte",
    className: "fontColor",
    preview: "Otaku",
    ...(GEMSTONE_GLOWS[style.id]
      ? {
          color: style.hex,
          glow: `0 0 2px #fff, 0 0 5px ${GEMSTONE_GLOWS[style.id]}, 0 0 12px ${GEMSTONE_GLOWS[style.id]}`,
        }
      : { gradient: `linear-gradient(90deg, ${style.hex}, ${style.hex})` }),
  })),
];

const originalFontColorItemsByID = new Map(
  originalFontColorItems.map((item) => [item.id, item]),
);

const fontColorItems: ShopItemDefinition[] = SHOP_ITEM_PRICES.fontColor.map(
  ({ id, name }) => {
    const item = originalFontColorItemsByID.get(id);
    if (!item) throw new Error(`Cor de fonte não encontrada: ${name} (${id})`);
    return item;
  },
);

const legacyFrameItems: ShopItemDefinition[] = [
  {
    id: "glitch-frame",
    name: "Glitch Frame",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "glitchFrame",
    preview: "O",
  },
  {
    id: "orbit-frame",
    name: "Neon Orbit",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "orbitFrame",
    preview: "O",
  },
  {
    id: "solar-frame",
    name: "Solar Spiral",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "solarFrame",
    preview: "O",
  },
  {
    id: "status-online-frame",
    name: "Online Status",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "statusOnlineFrame",
    preview: "O",
  },
  {
    id: "status-available-frame",
    name: "Available Status",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "statusAvailableFrame",
    preview: "O",
  },
  {
    id: "status-offline-frame",
    name: "Offline Status",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "statusOfflineFrame",
    preview: "O",
  },
  {
    id: "status-busy-frame",
    name: "Busy Status",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "statusBusyFrame",
    preview: "O",
  },
  {
    id: "status-sleeping-frame",
    name: "Sleeping Status",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "statusSleepingFrame",
    preview: "O",
  },
  {
    id: "aurora",
    name: "Aurora Gradient",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "aurora",
    preview: "O",
    gradient: PROFILE_COLOR_STYLES.find((style) => style.id === "aurora")!
      .gradient,
  },
  {
    id: "starlight",
    name: "Starlight Gradient",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "starlight",
    preview: "O",
    gradient: "linear-gradient(90deg, #ffe066, #f5b041, #f9e79f, #ffe066)",
  },
  {
    id: "sakura",
    name: "Sakura Gradient",
    type: "frame",
    typeLabel: "Moldura de avatar",
    className: "sakura",
    preview: "O",
    gradient: "linear-gradient(90deg, #ff91b5, #fecfef, #a1c4fd, #ff91b5)",
  },
];

const frameItems: ShopItemDefinition[] = originalFontColorItems
  .filter((style) => style.gradient && style.name.endsWith("Gradient"))
  .map((style) => {
    const gradientName = style.name.replace(/\s+Gradient$/i, "");
    const frameId = style.id.replace(/^font-color-/, "");
    const frameClassName =
      frameId === "holographic"
        ? "holographicFrame"
        : frameId === "prismatic"
          ? "prismaticFrame"
          : "profileFrame";
    const frameGradient =
      frameId === "holographic"
        ? "conic-gradient(from var(--shop-frame-angle, 0deg), #f5b8e8, #c4b5fd, #a5f3fc, #f8fafc, #fde68a, #fbcfe8, #f5b8e8)"
        : frameId === "prismatic"
          ? "conic-gradient(from var(--shop-frame-angle, 0deg), #ff1744, #ff9100, #ffea00, #00e676, #00b0ff, #651fff, #f500d4, #ff1744)"
          : style.gradient;
    return {
      id: `frame-${frameId}`,
      name: `${gradientName} Gradient Frame`,
      type: "frame",
      typeLabel: "Moldura de avatar",
      className: frameClassName,
      preview: "O",
      gradient: frameGradient,
    };
  });

export const SHOP_ITEMS: ShopItem[] = [
  ...fontStyleItems,
  ...fontColorItems,
  ...animationItems,
  ...legacyFrameItems,
  ...frameItems,
].map((item) => {
  const price = SHOP_PRICE_BY_ID.get(item.id);
  if (price === undefined) throw new Error(`Preço ausente no OtaMart: ${item.name} (${item.id})`);
  return { ...item, price };
});

export function emptyShopInventory(): ShopInventory {
  return { balance: 0, ownedItemIds: [], equipped: {}, transactions: [] };
}
