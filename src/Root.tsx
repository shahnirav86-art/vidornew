import React from "react";
import { Composition, Still } from "remotion";
import { FPS, Lesson, TOTAL_FRAMES } from "./Lesson";
import { Thumbnail } from "./Thumbnail";

export const Root: React.FC = () => (
  <>
    <Composition id="Lesson" component={Lesson} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
    <Still id="Thumbnail" component={Thumbnail} width={1280} height={720} />
  </>
);
