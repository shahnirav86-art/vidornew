import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, shadow } from "./theme";

/** Spring that starts at `delay` frames: 0 -> 1 with a little bounce. */
export const usePop = (delay = 0, damping = 11) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 140, mass: 0.7 } });
};

export const Pop: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  delay = 0,
  children,
  style,
}) => {
  const s = usePop(delay);
  return (
    <div style={{ transform: `scale(${s})`, opacity: Math.min(1, s * 2), ...style }}>{children}</div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      background: C.card,
      borderRadius: 48,
      boxShadow: shadow,
      padding: "40px 60px",
      fontFamily: FONT,
      color: C.ink,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({
  children,
  color = C.blue,
  style,
}) => (
  <div
    style={{
      display: "inline-block",
      background: color,
      color: "white",
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 44,
      padding: "14px 40px",
      borderRadius: 999,
      boxShadow: "0 8px 0 rgba(0,0,0,0.12)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Gently floating emoji picture. */
export const Emoji: React.FC<{ e: string; size: number; delay?: number; float?: number; style?: React.CSSProperties }> = ({
  e,
  size,
  delay = 0,
  float = 12,
  style,
}) => {
  const frame = useCurrentFrame();
  const s = usePop(delay);
  const y = Math.sin((frame + delay * 7) / 18) * float;
  return (
    <div
      style={{
        fontSize: size,
        lineHeight: 1,
        transform: `translateY(${y}px) scale(${s})`,
        filter: "drop-shadow(0 12px 10px rgba(0,0,0,0.15))",
        ...style,
      }}
    >
      {e}
    </div>
  );
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Writes `text`, painting every phrase in `highlight` orange and bold. */
export const Highlight: React.FC<{ text: string; highlight?: string[]; color?: string }> = ({
  text,
  highlight = [],
  color = C.word,
}) => {
  if (!highlight.length) return <>{text}</>;
  const sorted = [...highlight].sort((a, b) => b.length - a.length).map(esc);
  const re = new RegExp(`\\b(${sorted.join("|")})\\b`, "gi");
  const pieces = text.split(re);
  return (
    <>
      {pieces.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} style={{ color, fontWeight: 700 }}>
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
};

/** Tom (or Sam): an original, simple cartoon kid drawn with shapes. */
export const Kid: React.FC<{
  height?: number;
  shirt?: string;
  hair?: string;
  skin?: string;
  wave?: boolean;
  delay?: number;
  flip?: boolean;
}> = ({ height = 520, shirt = C.blue, hair = "#6B3E1F", skin = "#FFD3AE", wave = false, delay = 0, flip = false }) => {
  const frame = useCurrentFrame();
  const bounce = Math.abs(Math.sin((frame + delay * 5) / 9)) * 10;
  const blink = (((frame + delay * 13) % 110) + 110) % 110 < 5;
  const arm = wave ? Math.sin(frame / 4) * 25 - 130 : 15;
  const s = usePop(delay);
  return (
    <svg
      viewBox="0 0 240 400"
      style={{
        height,
        overflow: "visible",
        transform: `translateY(${-bounce}px) scale(${s}) ${flip ? "scaleX(-1)" : ""}`,
        filter: "drop-shadow(0 16px 14px rgba(0,0,0,0.15))",
      }}
    >
      {/* legs */}
      <rect x="85" y="300" width="28" height="80" rx="14" fill="#2F3B66" />
      <rect x="127" y="300" width="28" height="80" rx="14" fill="#2F3B66" />
      <ellipse cx="96" cy="384" rx="26" ry="13" fill="#E4572E" />
      <ellipse cx="144" cy="384" rx="26" ry="13" fill="#E4572E" />
      {/* left arm */}
      <g transform="rotate(-15 75 215)">
        <rect x="58" y="205" width="26" height="90" rx="13" fill={shirt} />
        <circle cx="71" cy="296" r="15" fill={skin} />
      </g>
      {/* right arm (waves) */}
      <g transform={`rotate(${arm} 165 215)`}>
        <rect x="156" y="205" width="26" height="90" rx="13" fill={shirt} />
        <circle cx="169" cy="296" r="15" fill={skin} />
      </g>
      {/* body */}
      <rect x="70" y="195" width="100" height="125" rx="40" fill={shirt} />
      <circle cx="120" cy="250" r="9" fill="white" opacity="0.6" />
      {/* head */}
      <circle cx="120" cy="115" r="88" fill={skin} />
      <ellipse cx="38" cy="120" rx="14" ry="20" fill={skin} />
      <ellipse cx="202" cy="120" rx="14" ry="20" fill={skin} />
      <path d="M 34 100 Q 40 20 120 22 Q 200 20 206 100 Q 170 60 120 66 Q 70 60 34 100 Z" fill={hair} />
      {/* eyes */}
      {blink ? (
        <>
          <rect x="76" y="118" width="30" height="6" rx="3" fill={C.ink} />
          <rect x="134" y="118" width="30" height="6" rx="3" fill={C.ink} />
        </>
      ) : (
        <>
          <ellipse cx="91" cy="118" rx="16" ry="20" fill="white" />
          <ellipse cx="149" cy="118" rx="16" ry="20" fill="white" />
          <circle cx="93" cy="122" r="10" fill={C.ink} />
          <circle cx="151" cy="122" r="10" fill={C.ink} />
          <circle cx="97" cy="117" r="4" fill="white" />
          <circle cx="155" cy="117" r="4" fill="white" />
        </>
      )}
      {/* cheeks + smile */}
      <circle cx="68" cy="150" r="13" fill="#FF9BA8" opacity="0.6" />
      <circle cx="172" cy="150" r="13" fill="#FF9BA8" opacity="0.6" />
      <path d="M 92 158 Q 120 192 148 158 Q 120 172 92 158 Z" fill="#C2414B" />
    </svg>
  );
};

export const Sun: React.FC<{ size?: number }> = ({ size = 220 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width: size, height: size, position: "relative", transform: `rotate(${frame / 3}deg)` }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: size / 2 - 8,
            top: -size * 0.12,
            width: 16,
            height: size * 1.24,
            borderRadius: 8,
            background: "#FFC93C",
            transform: `rotate(${i * 15}deg)`,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          inset: size * 0.12,
          borderRadius: "50%",
          background: "#FFD93D",
          boxShadow: "0 0 60px #FFE58A",
        }}
      />
    </div>
  );
};

export const fadeIn = (frame: number, start = 0, len = 10) =>
  interpolate(frame, [start, start + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
