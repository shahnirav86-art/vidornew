import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Card, Emoji, Highlight, Kid, Pill, Pop, Sun, fadeIn, usePop } from "../components";
import { C, FONT, HAND, shadow } from "../theme";
import type { Beat } from "../types";

type P = { beat: Beat; lesson: { channel: string; lessonNumber: number; title: string; nextLesson: string } };

const center: React.CSSProperties = {
  justifyContent: "center",
  alignItems: "center",
  fontFamily: FONT,
  color: C.ink,
};

const at = (beat: Beat, i: number) => beat.parts[Math.min(i, beat.parts.length - 1)].start;
const end = (beat: Beat, i: number) => beat.parts[i].start + beat.parts[i].frames;

/* ------------------------------------------------------------------ 1. intro */
export const Intro: React.FC<P> = ({ beat, lesson }) => {
  const frame = useCurrentFrame();
  const sunY = interpolate(frame, [0, 60], [420, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#FFE7A8, #BFE3FF 70%)", ...center }}>
      <div style={{ position: "absolute", right: 170, top: 90, transform: `translateY(${sunY}px)` }}>
        <Sun size={260} />
      </div>
      <div style={{ position: "absolute", left: 180, bottom: 70 }}>
        <Kid height={600} wave delay={10} />
      </div>
      <div style={{ marginLeft: 380, textAlign: "center" }}>
        <Pop delay={15}>
          <Pill color={C.purple}>{lesson.channel}</Pill>
        </Pop>
        <Pop delay={25}>
          <Card style={{ marginTop: 40, padding: "40px 80px" }}>
            <div style={{ fontSize: 56, color: C.soft, fontWeight: 600 }}>Lesson {lesson.lessonNumber}</div>
            <div style={{ fontSize: 120, fontWeight: 700, lineHeight: 1.1 }}>{lesson.title}</div>
          </Card>
        </Pop>
        <Pop delay={at(beat, 2)}>
          <div style={{ marginTop: 40, fontSize: 64, fontWeight: 700, color: C.word }}>Let's go! 🚀</div>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ section title */
export const Section: React.FC<P> = ({ beat }) => {
  const d = beat.data;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle, #FFFFFF 0%, ${C.bg2} 75%)`, ...center }}>
      <Emoji e={d.emoji} size={220} />
      <Pop delay={6}>
        <Pill color={C.word} style={{ marginTop: 40 }}>
          Part {d.part}
        </Pill>
      </Pop>
      <Pop delay={12}>
        <div style={{ fontSize: 130, fontWeight: 700, marginTop: 30, textAlign: "center" }}>{d.title}</div>
      </Pop>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 2. one word */
export const Word: React.FC<P> = ({ beat }) => {
  const frame = useCurrentFrame();
  const d = beat.data;
  const letters: string[] = d.word.toUpperCase().split("");
  const realLetters = letters.filter((l) => l !== " ").length;
  const sp = beat.parts[1];
  const spelled = Math.floor(interpolate(frame, [sp.start, sp.start + sp.frames], [0, realLetters + 0.999], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }));
  const finalPop = usePop(at(beat, 2), 8);
  const sayIt = at(beat, 2) + Math.round(beat.parts[2].frames * 0.35);
  let k = 0;
  return (
    <AbsoluteFill style={{ background: C.bg, ...center, flexDirection: "row", gap: 110 }}>
      <div style={{ position: "absolute", top: 50, right: 70, fontSize: 44, fontWeight: 600, color: C.soft }}>
        Word {d.index + 1} / {d.total}
      </div>
      <Pop>
        <div
          style={{
            width: 640,
            height: 640,
            borderRadius: "50%",
            background: "white",
            boxShadow: shadow,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Emoji e={d.emoji} size={380} delay={4} />
        </div>
      </Pop>
      <div style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Pop delay={4}>
          <div
            style={{
              fontSize: 190,
              fontWeight: 700,
              color: C.word,
              transform: `scale(${1 + 0.12 * Math.sin(Math.min(1, finalPop) * Math.PI)})`,
            }}
          >
            {d.word}
          </div>
        </Pop>
        <div style={{ display: "flex", gap: 14, marginTop: 30 }}>
          {letters.map((l, i) => {
            if (l === " ") return <div key={i} style={{ width: 40 }} />;
            k += 1;
            const on = frame >= sp.start && k <= spelled;
            return (
              <div
                key={i}
                style={{
                  width: 96,
                  height: 116,
                  borderRadius: 22,
                  background: on ? C.word : "white",
                  color: on ? "white" : "#C9D3E6",
                  fontSize: 76,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 0 rgba(30,42,74,0.10)",
                  transform: `translateY(${on && k === spelled ? -12 : 0}px)`,
                }}
              >
                {l}
              </div>
            );
          })}
        </div>
        <Pop delay={sayIt}>
          <Pill color={C.green} style={{ marginTop: 60 }}>
            🗣️ Say it with me!
          </Pill>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ review 5 words */
export const Recap: React.FC<P> = ({ beat }) => {
  const frame = useCurrentFrame();
  const words: { word: string; emoji: string }[] = beat.data.words;
  return (
    <AbsoluteFill style={{ background: C.bg2, ...center }}>
      <Pop>
        <div style={{ fontSize: 100, fontWeight: 700, marginBottom: 70 }}>Let's review! 🔁</div>
      </Pop>
      <div style={{ display: "flex", gap: 40 }}>
        {words.map((w, i) => {
          const p = beat.parts[i + 1];
          const active = frame >= p.start && frame < p.start + p.frames + 8;
          return (
            <Pop key={i} delay={4 + i * 4}>
              <div
                style={{
                  width: 300,
                  height: 380,
                  background: "white",
                  borderRadius: 40,
                  boxShadow: shadow,
                  border: `10px solid ${active ? C.word : "white"}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${active ? 1.1 : 1})`,
                }}
              >
                <div style={{ fontSize: 170 }}>{w.emoji}</div>
                <div style={{ fontSize: 58, fontWeight: 700, color: active ? C.word : C.ink, marginTop: 20 }}>
                  {w.word}
                </div>
              </div>
            </Pop>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 3. writing */
const Notebook: React.FC<{ children: React.ReactNode; width?: number; height?: number }> = ({
  children,
  width = 1300,
  height = 720,
}) => (
  <div
    style={{
      width,
      height,
      background: `repeating-linear-gradient(white 0px, white 118px, #A9CBEF 118px, #A9CBEF 122px)`,
      borderRadius: 30,
      boxShadow: shadow,
      position: "relative",
      overflow: "hidden",
    }}
  >
    <div style={{ position: "absolute", left: 130, top: 0, bottom: 0, width: 5, background: "#FF8D8D" }} />
    {children}
  </div>
);

export const Write: React.FC<P> = ({ beat }) => {
  const frame = useCurrentFrame();
  const word: string = beat.data.word;
  const p0 = beat.parts[0];
  const shown = Math.floor(
    interpolate(frame, [p0.start, p0.start + p0.frames], [0, word.length + 0.999], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const done = frame >= at(beat, 1);
  return (
    <AbsoluteFill style={{ background: "#FFF4DA", ...center }}>
      <Pop>
        <Notebook>
          <div
            style={{
              position: "absolute",
              top: 190,
              left: 130,
              right: 0,
              textAlign: "center",
              fontFamily: HAND,
              fontSize: 260,
              lineHeight: "300px",
              color: C.ink,
              whiteSpace: "nowrap",
            }}
          >
            {word.split("").map((ch, i) => (
              <React.Fragment key={i}>
                <span style={{ opacity: i < shown ? 1 : 0.12 }}>{ch}</span>
                {!done && i === Math.max(0, shown - 1) && (
                  <span style={{ display: "inline-block", width: 0, overflow: "visible", verticalAlign: "top" }}>
                    <span
                      style={{
                        display: "inline-block",
                        fontSize: 150,
                        marginTop: 90,
                        transform: `rotate(${Math.sin(frame / 2) * 6}deg)`,
                      }}
                    >
                      ✏️
                    </span>
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
          {done && (
            <Pop delay={at(beat, 1)} style={{ position: "absolute", right: 90, top: 80 }}>
              <div style={{ fontSize: 150 }}>⭐</div>
            </Pop>
          )}
        </Notebook>
      </Pop>
    </AbsoluteFill>
  );
};

export const WritePrompt: React.FC<P> = ({ beat }) => {
  const words: { word: string; emoji: string }[] = beat.data.words;
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 6) * 0.06;
  return (
    <AbsoluteFill style={{ background: "#FFF4DA", ...center }}>
      <Pop>
        <div style={{ fontSize: 96, fontWeight: 700, transform: `scale(${pulse})` }}>⏸️ Pause and write all {words.length} words!</div>
      </Pop>
      <Pop delay={10}>
        <Card style={{ marginTop: 50, display: "grid", gridTemplateColumns: "repeat(5, 300px)", rowGap: 22, padding: "40px 50px" }}>
          {words.map((w, i) => (
            <div key={i} style={{ fontFamily: HAND, fontSize: 64, color: C.ink }}>
              {w.emoji} {w.word}
            </div>
          ))}
        </Card>
      </Pop>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 4. sentence */
export const Sentence: React.FC<P> = ({ beat }) => {
  const d = beat.data;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.ink }}>
      <div style={{ position: "absolute", left: 300, top: 70, display: "flex", alignItems: "flex-end", gap: 40 }}>
        <Kid height={560} />
        <Emoji e={d.emoji} size={300} delay={6} style={{ marginBottom: 160 }} />
      </div>
      <Pop delay={at(beat, 1)} style={{ position: "absolute", right: 170, top: 200 }}>
        <Card style={{ fontSize: 80, fontWeight: 700, color: C.green, borderRadius: 60 }}>
          🗣️ Your turn!
        </Card>
      </Pop>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center" }}>
        <Pop delay={4}>
          <Card style={{ fontSize: 100, fontWeight: 600, padding: "36px 80px" }}>
            <Highlight text={d.text} highlight={d.highlight} />
          </Card>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 5. story */
const SceneBackground: React.FC<{ scene: string }> = ({ scene }) => {
  const frame = useCurrentFrame();
  switch (scene) {
    case "bathroom":
      return (
        <AbsoluteFill
          style={{
            background:
              "repeating-linear-gradient(90deg, #CFEFFF 0 118px, #B7E3FA 118px 120px), #CFEFFF",
          }}
        >
          <AbsoluteFill style={{ background: "repeating-linear-gradient(#0000 0 118px, #B7E3FA 118px 120px)" }} />
          <div style={{ position: "absolute", right: 260, top: 120, width: 360, height: 440, borderRadius: 180, background: "#EAF8FF", border: "16px solid #9BD3F0" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 210, background: "#8FC9E8" }} />
        </AbsoluteFill>
      );
    case "kitchen":
      return (
        <AbsoluteFill style={{ background: "#FFE2C6" }}>
          <div style={{ position: "absolute", right: 200, top: 100, width: 420, height: 300, background: "#BFE3FF", border: "18px solid #FFFFFF", borderRadius: 20 }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 210, background: "#E9A86E" }} />
          <div style={{ position: "absolute", right: 140, bottom: 190, width: 640, height: 40, background: "#B96F3B", borderRadius: 20 }} />
        </AbsoluteFill>
      );
    case "street":
      return (
        <AbsoluteFill style={{ background: "linear-gradient(#9FD8FF, #E2F4FF)" }}>
          <div style={{ position: "absolute", left: (frame * 0.6) % 2200 - 300, top: 100, width: 260, height: 90, borderRadius: 60, background: "white" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 330, background: "#8DD67A" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 80, height: 140, background: "#6B7280" }} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", bottom: 142, left: i * 340 + 40, width: 160, height: 16, background: "#FDE68A", borderRadius: 8 }} />
          ))}
          {[1450, 1700].map((x) => (
            <div key={x} style={{ position: "absolute", left: x, bottom: 300 }}>
              <div style={{ width: 200, height: 200, borderRadius: "50%", background: "#3FA34D" }} />
              <div style={{ width: 36, height: 110, background: "#8B5A2B", margin: "-20px auto 0" }} />
            </div>
          ))}
        </AbsoluteFill>
      );
    case "bus":
      return (
        <AbsoluteFill style={{ background: "#FFD23F" }}>
          {[0, 1].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: 90,
                left: 160 + i * 820,
                width: 760,
                height: 460,
                borderRadius: 50,
                border: "24px solid #F2B705",
                background: "linear-gradient(#9FD8FF, #DFF3FF)",
                overflow: "hidden",
              }}
            >
              <div style={{ position: "absolute", left: ((-frame * 9 + i * 400) % 1200) + 900, bottom: 0, width: 200, height: 200, borderRadius: "50%", background: "#3FA34D" }} />
            </div>
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, background: "#E0A800" }} />
        </AbsoluteFill>
      );
    default: // bedroom
      return (
        <AbsoluteFill style={{ background: "#FFE9B0" }}>
          <div style={{ position: "absolute", right: 220, top: 90, width: 440, height: 380, borderRadius: 24, background: "linear-gradient(#FFD27A, #BFE3FF)", border: "20px solid white", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 120, top: 60 }}>
              <Sun size={180} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 210, background: "#E8B97A" }} />
          <div style={{ position: "absolute", right: 120, bottom: 160, width: 620, height: 150, borderRadius: 30, background: "#7FB5FF" }} />
          <div style={{ position: "absolute", right: 600, bottom: 260, width: 130, height: 80, borderRadius: 30, background: "white" }} />
        </AbsoluteFill>
      );
  }
};

export const Story: React.FC<P> = ({ beat }) => {
  const d = beat.data;
  const props: string[] = d.props || [];
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: C.ink }}>
      <SceneBackground scene={d.scene} />
      <div style={{ position: "absolute", left: d.friend ? 300 : 520, bottom: 230, display: "flex", gap: 60, alignItems: "flex-end" }}>
        <Kid height={560} wave={d.friend} />
        {d.friend && <Kid height={540} shirt={C.green} hair="#1F2937" skin="#E7B38D" wave delay={8} flip />}
      </div>
      {props.map((e, i) => (
        <Emoji key={i} e={e} size={190} delay={8 + i * 8} style={{ position: "absolute", left: (d.friend ? 1100 : 840) + i * 230, top: 260 + (i % 2) * 130 }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, display: "flex", justifyContent: "center" }}>
        <Pop delay={4}>
          <Card style={{ fontSize: 72, fontWeight: 600, padding: "28px 64px", maxWidth: 1700, textAlign: "center" }}>
            <Highlight text={d.text} highlight={d.highlight} />
          </Card>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

export const StoryEnd: React.FC<P> = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle, #FFF7D6, ${C.yellow})`, ...center }}>
    <Emoji e="🌟" size={200} />
    <Pop delay={8}>
      <div style={{ fontSize: 170, fontWeight: 700, marginTop: 20 }}>The End!</div>
    </Pop>
    <div style={{ position: "absolute", left: 200, bottom: 80 }}>
      <Kid height={460} wave delay={4} />
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ 6. grammar */
const Verb: React.FC<{ left: string; suffix: string; delay: number }> = ({ left, suffix, delay }) => {
  // "I wake up" -> He + wake + [s] + up
  const frame = useCurrentFrame();
  const [first, ...rest] = left.split(" ").slice(1);
  const s = usePop(delay + 14, 7);
  const drop = interpolate(s, [0, 1], [-160, 0]);
  return (
    <span>
      He {first}
      <span
        style={{
          color: C.red,
          fontWeight: 700,
          display: "inline-block",
          transform: `translateY(${drop}px) scale(${frame >= delay + 14 ? 1 + (1 - s) * 0.8 : 0})`,
        }}
      >
        {suffix}
      </span>
      {rest.length ? " " + rest.join(" ") : ""}
    </span>
  );
};

export const GrammarNotice: React.FC<P> = ({ beat }) => {
  const frame = useCurrentFrame();
  const glow = frame >= at(beat, 2) + 20;
  return (
    <AbsoluteFill style={{ background: C.bg, ...center }}>
      <Pop>
        <div style={{ fontSize: 90, fontWeight: 700, marginBottom: 70 }}>Did you notice? 🤔</div>
      </Pop>
      <div style={{ display: "flex", gap: 90, alignItems: "center" }}>
        <Pop delay={at(beat, 1)}>
          <Card style={{ fontSize: 120, fontWeight: 700, textAlign: "center", width: 620 }}>
            <div style={{ fontSize: 44, color: C.soft, fontWeight: 600 }}>Sentences</div>I eat
          </Card>
        </Pop>
        <Pop delay={at(beat, 2)}>
          <Card style={{ fontSize: 120, fontWeight: 700, textAlign: "center", width: 620 }}>
            <div style={{ fontSize: 44, color: C.soft, fontWeight: 600 }}>Story</div>
            He eat
            <span style={{ color: glow ? C.red : C.ink, textShadow: glow ? `0 0 30px ${C.red}` : "none" }}>s</span>
          </Card>
        </Pop>
      </div>
      <Pop delay={at(beat, 3)}>
        <div style={{ fontSize: 160, marginTop: 40 }}>❓</div>
      </Pop>
    </AbsoluteFill>
  );
};

export const GrammarRule: React.FC<P> = () => (
  <AbsoluteFill style={{ background: C.bg, ...center }}>
    <div style={{ display: "flex", gap: 40 }}>
      {["he", "she", "it"].map((w, i) => (
        <Pop key={w} delay={20 + i * 12}>
          <Pill color={[C.blue, C.purple, C.green][i]} style={{ fontSize: 110, padding: "20px 70px" }}>
            {w}
          </Pill>
        </Pop>
      ))}
    </div>
    <Pop delay={70}>
      <div style={{ fontSize: 120, fontWeight: 700, marginTop: 80 }}>
        verb + <span style={{ color: C.red }}>s</span>
      </div>
    </Pop>
  </AbsoluteFill>
);

export const GrammarTable: React.FC<P> = ({ beat }) => {
  const frame = useCurrentFrame();
  const rows: [string, string][] = beat.data.rows;
  const suffix: string = beat.data.suffix;
  const offset = beat.parts.length - rows.length; // the "-es" table has one intro line first
  return (
    <AbsoluteFill style={{ background: C.bg, ...center }}>
      {suffix === "es" && (
        <Pop delay={0}>
          <div style={{ fontSize: 80, fontWeight: 700, marginBottom: 40 }}>
            Ends in <span style={{ color: C.red }}>-sh</span>? Add <span style={{ color: C.red }}>-es</span>
          </div>
        </Pop>
      )}
      <Card style={{ padding: "30px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "640px 640px", fontSize: 50, fontWeight: 700, color: C.soft, textAlign: "center", paddingBottom: 14, borderBottom: "4px solid #E5ECF6" }}>
          <div>I / You / We / They</div>
          <div>He / She / It</div>
        </div>
        {rows.map(([a], i) => {
          const start = at(beat, i + offset);
          const active = frame >= start && frame < end(beat, i + offset) + 10;
          return (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "640px 640px",
                fontSize: 84,
                fontWeight: 600,
                textAlign: "center",
                padding: "10px 0",
                borderRadius: 24,
                background: active ? "#FFF4E0" : "transparent",
                opacity: fadeIn(frame, start, 8),
              }}
            >
              <div>{a}</div>
              <div>
                <Verb left={a} suffix={suffix} delay={start} />
              </div>
            </div>
          );
        })}
      </Card>
    </AbsoluteFill>
  );
};

export const GrammarSummary: React.FC<P> = ({ beat }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle, #FFFFFF, ${C.bg2})`, ...center }}>
    <Pop>
      <div style={{ fontSize: 100, fontWeight: 700, marginBottom: 60 }}>⭐ Remember! ⭐</div>
    </Pop>
    <div style={{ display: "flex", gap: 60 }}>
      <Pop delay={10}>
        <Card style={{ width: 760, textAlign: "center" }}>
          <div style={{ fontSize: 76, fontWeight: 700 }}>he · she · it</div>
          <div style={{ fontSize: 100, fontWeight: 700, color: C.red, margin: "10px 0" }}>+ s</div>
          <div style={{ fontSize: 58 }}>eat → eat<b style={{ color: C.red }}>s</b></div>
        </Card>
      </Pop>
      <Pop delay={at(beat, 0) + Math.round(beat.parts[0].frames * 0.45)}>
        <Card style={{ width: 760, textAlign: "center" }}>
          <div style={{ fontSize: 76, fontWeight: 700 }}>-sh · -ch · -s · -x</div>
          <div style={{ fontSize: 100, fontWeight: 700, color: C.red, margin: "10px 0" }}>+ es</div>
          <div style={{ fontSize: 58 }}>wash → wash<b style={{ color: C.red }}>es</b></div>
        </Card>
      </Pop>
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ 7. quiz */
export const Quiz: React.FC<P> = ({ beat }) => {
  const frame = useCurrentFrame();
  const d = beat.data;
  const reveal = at(beat, 1);
  const shown = frame >= reveal;
  const countStart = end(beat, 0);
  const left = Math.ceil(interpolate(frame, [countStart, reveal], [5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const [before, after] = (d.question as string).split("___");
  return (
    <AbsoluteFill style={{ background: "#EDE7FF", ...center }}>
      <div style={{ position: "absolute", top: 100, left: 80 }}>
        <Pill color={C.purple}>Question {d.number}</Pill>
      </div>
      <Pop>
        <Card style={{ fontSize: 120, fontWeight: 700, padding: "50px 100px" }}>
          {before}
          <span
            style={{
              display: "inline-block",
              minWidth: 260,
              textAlign: "center",
              borderBottom: `10px solid ${shown ? C.green : C.ink}`,
              color: C.green,
              margin: "0 20px",
            }}
          >
            {shown ? d.answer : " "}
          </span>
          {after}
        </Card>
      </Pop>
      <div style={{ display: "flex", gap: 80, marginTop: 80 }}>
        {(d.options as string[]).map((o, i) => {
          const right = o === d.answer;
          return (
            <Pop key={o} delay={10 + i * 6}>
              <div
                style={{
                  fontSize: 90,
                  fontWeight: 700,
                  padding: "24px 90px",
                  borderRadius: 999,
                  background: shown ? (right ? C.green : "#D7DCE6") : "white",
                  color: shown ? (right ? "white" : "#8A94A8") : C.ink,
                  boxShadow: shadow,
                  transform: `scale(${shown && right ? 1.12 : 1})`,
                }}
              >
                {o} {shown && right ? "✓" : ""}
              </div>
            </Pop>
          );
        })}
      </div>
      {frame >= countStart && !shown && (
        <div
          style={{
            position: "absolute",
            right: 110,
            top: 70,
            width: 170,
            height: 170,
            borderRadius: "50%",
            background: C.word,
            color: "white",
            fontSize: 110,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: shadow,
          }}
        >
          {left}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ 8. outro */
export const Outro: React.FC<P> = ({ beat, lesson }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#FFE7A8, #BFE3FF 70%)", ...center }}>
    <div style={{ position: "absolute", left: 170, bottom: 60 }}>
      <Kid height={620} wave />
    </div>
    <div style={{ marginLeft: 420, textAlign: "center" }}>
      <Pop>
        <div style={{ fontSize: 150, fontWeight: 700 }}>Great job! 🎉</div>
      </Pop>
      <Pop delay={at(beat, 2)}>
        <Card style={{ marginTop: 40 }}>
          <div style={{ fontSize: 50, color: C.soft, fontWeight: 600 }}>Next lesson</div>
          <div style={{ fontSize: 86, fontWeight: 700 }}>{lesson.nextLesson}</div>
        </Card>
      </Pop>
      <Pop delay={at(beat, 2) + 20}>
        <Pill color={C.red} style={{ marginTop: 50, fontSize: 64, padding: "20px 60px" }}>
          🔔 SUBSCRIBE
        </Pill>
      </Pop>
    </div>
  </AbsoluteFill>
);
