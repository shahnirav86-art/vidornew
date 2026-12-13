import { continueRender, delayRender, staticFile } from "remotion";

// Fonts are stored in public/fonts (Fredoka + Patrick Hand, both free under the SIL Open Font License),
// so rendering works without downloading anything.
const FONTS: [string, string, string][] = [
  ["Fredoka", "fonts/fredoka-latin-400-normal.woff2", "400"],
  ["Fredoka", "fonts/fredoka-latin-600-normal.woff2", "600"],
  ["Fredoka", "fonts/fredoka-latin-700-normal.woff2", "700"],
  ["Patrick Hand", "fonts/patrick-hand-latin-400-normal.woff2", "400"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("Loading fonts");
  Promise.all(
    FONTS.map(async ([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight });
      await face.load();
      document.fonts.add(face);
    }),
  )
    .catch((e) => console.warn("Font failed to load, using a fallback font:", e))
    .finally(() => continueRender(handle));
}

const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

export const FONT = `"Fredoka", "Arial Rounded MT Bold", Arial, ${EMOJI}`;
export const HAND = `"Patrick Hand", "Comic Sans MS", cursive, ${EMOJI}`;

// Change these to restyle every video.
export const C = {
  bg: "#DDF0FF",
  bg2: "#BFE3FF",
  ink: "#1E2A4A",
  soft: "#5B6B8C",
  card: "#FFFFFF",
  word: "#FF8A00", // new words are always this orange
  red: "#FF3B3B",
  green: "#22B35E",
  blue: "#3B82F6",
  yellow: "#FFD23F",
  purple: "#8B5CF6",
};

export const shadow = "0 14px 0 rgba(30,42,74,0.10), 0 24px 50px rgba(30,42,74,0.12)";
