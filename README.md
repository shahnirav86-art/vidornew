# English Lesson Video (Remotion + edge-tts)

This project makes a complete animated English lesson for YouTube, about 9 minutes long, with:
words → spelling → writing → sentences → story → grammar → quiz.

Lesson 1 is **My Morning Routine** (20 words, Tom's story, the "he eats" rule).
Everything is free: Remotion (free for individuals), edge-tts (free voice), and the fonts Fredoka and Patrick Hand (Open Font License).

---

## Option A: Make the video on your own computer

**Install once**
1. Node.js 18 or newer: https://nodejs.org
2. Python 3.9 or newer: https://www.python.org
3. Open a terminal in this folder and run:
   ```
   npm install
   pip install edge-tts mutagen
   ```

**Make the video**
```
python scripts/make_voice.py
npx remotion render Lesson out/lesson.mp4
npx remotion still Thumbnail out/thumbnail.png
```
(On Mac or Linux, use `python3` in place of `python`.)

Your video is `out/lesson.mp4` and the thumbnail is `out/thumbnail.png`.
You need internet for the voice step. Rendering takes roughly 10–30 minutes, depending on your computer.

**Preview and edit before rendering**
```
npx remotion studio
```
This opens a preview in your browser where you can watch any part of the video.

---

## Option B: Let GitHub make it (free, no installing)

1. Create a new repository on GitHub and upload all the files in this folder (keep the `.github` folder).
2. Go to the **Actions** tab, then **Make video**, then **Run workflow**.
3. Wait about 20–40 minutes. Open the finished run and download **lesson-video** at the bottom.
   It contains `lesson.mp4` and `thumbnail.png`.

The workflow also runs by itself every time you change `lesson.json`.
GitHub Actions is free for public repositories; private repositories have a monthly amount of free minutes.

---

## Make Lesson 2, 3, 4…

You only need to edit **`lesson.json`**:

| Field | What it is |
|---|---|
| `lessonNumber`, `title`, `nextLesson` | Lesson name shown in the video |
| `voice`, `rate` | Narrator voice and speed (`-15%` = a bit slower) |
| `words` | 20 words, each with an emoji picture |
| `writingWords` | The words the pencil writes in the notebook |
| `sentences` | Sentences + which words to paint orange (`highlight`) + a picture |
| `story` | Story lines, the background (`bedroom`, `bathroom`, `kitchen`, `street`, `bus`), pictures, and `"friend": true` to show Sam |
| `grammar` | The rows of the grammar tables |
| `quiz` | Questions with `___`, two options, and the answer |

Then run the three commands again (or push to GitHub). The voice, timing, and length all adjust automatically.

Other voices to try in `voice`: `en-US-AnaNeural` (child), `en-US-GuyNeural` (man), `en-GB-SoniaNeural` (British woman), `en-US-AriaNeural`.
To see all voices: `edge-tts --list-voices`.

**Other changes**
- Colors: `src/theme.ts`
- Thumbnail text: `src/Thumbnail.tsx`
- How each scene looks: `src/scenes/Scenes.tsx`
- The words the narrator says between parts: `scripts/make_voice.py`

---

## Good to know

- `src/beats.json` in this folder is a **silent preview** with guessed timings. Running `make_voice.py` replaces it with the real voice timings.
- Background music is not included. Add a free track later in CapCut, or from the YouTube Audio Library.
- Remember to set **"Made for Kids"** on YouTube if your audience is children.
