export type Part = { text: string; file: string | null; seconds: number; start: number; frames: number };

export type Beat = {
  id: string;
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  parts: Part[];
  durationInFrames: number;
};

export type BeatsFile = {
  fps: number;
  lesson: { channel: string; lessonNumber: number; title: string; nextLesson: string };
  beats: Beat[];
};
