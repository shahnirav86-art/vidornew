import React from "react";
import { AbsoluteFill, Audio, Sequence, Series, interpolate, staticFile, useCurrentFrame } from "remotion";
import data from "./beats.json";
import { C, FONT } from "./theme";
import type { Beat, BeatsFile } from "./types";
import * as S from "./scenes/Scenes";

const file = data as unknown as BeatsFile;

export const FPS = file.fps;
export const TOTAL_FRAMES = file.beats.reduce((n, b) => n + b.durationInFrames, 0);

const SCENES: Record<string, React.FC<{ beat: Beat; lesson: BeatsFile["lesson"] }>> = {
  intro: S.Intro,
  section: S.Section,
  word: S.Word,
  recap: S.Recap,
  write: S.Write,
  writePrompt: S.WritePrompt,
  sentence: S.Sentence,
  story: S.Story,
  storyEnd: S.StoryEnd,
  grammarNotice: S.GrammarNotice,
  grammarRule: S.GrammarRule,
  grammarTable: S.GrammarTable,
  grammarSummary: S.GrammarSummary,
  quiz: S.Quiz,
  outro: S.Outro,
};

const BeatView: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const Scene = SCENES[beat.type];
  const opacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity }}>
      {Scene ? <Scene beat={beat} lesson={file.lesson} /> : null}
      {beat.parts.map((p, i) =>
        p.file ? (
          <Sequence key={i} from={p.start} durationInFrames={p.frames + 6} layout="none">
            <Audio src={staticFile(p.file)} />
          </Sequence>
        ) : null,
      )}
    </AbsoluteFill>
  );
};

/** Thin progress bar + lesson label shown on every scene. */
const Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 12,
          width: `${(frame / TOTAL_FRAMES) * 100}%`,
          background: C.word,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 30,
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: 600,
          color: "rgba(30,42,74,0.45)",
        }}
      >
        {file.lesson.channel} · Lesson {file.lesson.lessonNumber}
      </div>
    </>
  );
};

export const Lesson: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Series>
      {file.beats.map((b) => (
        <Series.Sequence key={b.id} durationInFrames={b.durationInFrames} name={b.id}>
          <BeatView beat={b} />
        </Series.Sequence>
      ))}
    </Series>
    <Overlay />
  </AbsoluteFill>
);

export const lessonInfo = file.lesson;
