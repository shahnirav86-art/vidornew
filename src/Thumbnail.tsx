import React from "react";
import { AbsoluteFill } from "remotion";
import { Kid, Pill } from "./components";
import { lessonInfo } from "./Lesson";
import { C, FONT } from "./theme";

// 1280 x 720 YouTube thumbnail. Change the big text here.
const BIG_TEXT = "20 Morning Words!";
const PICTURES = ["🪥", "🍞", "🚌"];

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: `linear-gradient(135deg, ${C.yellow}, #FF9F43)`, fontFamily: FONT, color: C.ink }}>
    <div style={{ position: "absolute", left: 50, bottom: 30 }}>
      <Kid height={560} wave delay={-60} />
    </div>
    <div style={{ position: "absolute", left: 470, top: 60, right: 40 }}>
      <Pill color={C.purple} style={{ fontSize: 44 }}>
        Lesson {lessonInfo.lessonNumber}
      </Pill>
      <div
        style={{
          fontSize: 118,
          fontWeight: 700,
          lineHeight: 1.02,
          marginTop: 24,
          color: "white",
          WebkitTextStroke: `6px ${C.ink}`,
          paintOrder: "stroke fill",
        }}
      >
        {BIG_TEXT}
      </div>
      <div style={{ fontSize: 130, marginTop: 20, letterSpacing: 20 }}>{PICTURES.join("")}</div>
    </div>
  </AbsoluteFill>
);
