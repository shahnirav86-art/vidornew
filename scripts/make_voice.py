"""
Builds the lesson timeline and records the narrator's voice with edge-tts.

    python3 scripts/make_voice.py          # make voice files + timeline
    python3 scripts/make_voice.py --test   # timeline only, guessed timings, no voice (offline preview)

Reads   lesson.json
Writes  public/audio/*.mp3   (one file per spoken line, re-used if the text has not changed)
        src/beats.json       (every scene, what is said, and exactly how long it lasts)
"""

import asyncio
import hashlib
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
FPS = 30
GAP = 8  # short breath after every spoken line (frames)
TEST = "--test" in sys.argv

lesson = json.loads((ROOT / "lesson.json").read_text(encoding="utf-8"))


def spell(word: str) -> str:
    """'wake up' -> 'W, A, K, E. U, P.'  (each letter read on its own)"""
    return ". ".join(", ".join(ch.upper() for ch in part) for part in word.split()) + "."


def cap(s: str) -> str:
    return s[:1].upper() + s[1:]


# ---------------------------------------------------------------- timeline
beats = []


def beat(type_, data, *parts, tail=15):
    """parts: strings, or (text, pause_frames_after) tuples."""
    norm = [p if isinstance(p, tuple) else (p, GAP) for p in parts]
    beats.append({"type": type_, "data": data, "parts": [{"text": t, "pause": pa} for t, pa in norm], "tail": tail})


L = lesson
words = L["words"]

# Scene 1 - intro
beat("intro", {},
     f"Hello, and welcome! This is {L['channel']}, lesson {L['lessonNumber']}: {L['title']}.",
     "Today, we learn twenty words about the morning. Then we make sentences, watch a short story, "
     "and learn one grammar rule.",
     ("Are you ready? Let's go!", 20))

# Scene 2 - words
beat("section", {"part": 1, "title": "Learn the words", "emoji": "📚"},
     ("Part one. Let's learn the words! Look, listen, and say it with me.", 15))
for i, w in enumerate(words):
    beat("word", {"index": i, "word": w["word"], "emoji": w["emoji"], "total": len(words)},
         (cap(w["word"]) + ".", 12),
         (spell(w["word"]), 12),
         (f"{cap(w['word'])}. Say it with me: {w['word']}.", 45))
    if (i + 1) % 5 == 0:
        group = words[i - 4:i + 1]
        beat("recap", {"words": group},
             ("Let's review!", 6),
             *[(cap(g["word"]) + ".", 10) for g in group],
             tail=20)

# Scene 3 - writing
beat("section", {"part": 2, "title": "Let's write", "emoji": "✏️"},
     ("Part two. Now let's write! Get your pencil and notebook. Watch the pencil, and write with me.", 15))
for w in L["writingWords"]:
    beat("write", {"word": w}, (spell(w), 10), (cap(w) + "!", 30))
beat("writePrompt", {"words": words},
     ("Great job! Now pause the video, and write all twenty words in your notebook.", 75))

# Scene 4 - sentences
beat("section", {"part": 3, "title": "Make sentences", "emoji": "💬"},
     ("Part three. Now we use our words to make sentences. Listen, and repeat.", 15))
for s in L["sentences"]:
    beat("sentence", s, (s["text"], 15), ("Your turn. Say it!", 75))

# Scene 5 - story
beat("section", {"part": 4, "title": f"Story time: {L['storyTitle']}", "emoji": "📖"},
     (f"Part four. Story time! {L['storyTitle']}.", 20))
for s in L["story"]:
    beat("story", s, (s["text"], 25))
beat("storyEnd", {}, ("The end! Did you understand the story? Great!", 30))

# Scene 6 - grammar
G = L["grammar"]
beat("section", {"part": 5, "title": "Grammar", "emoji": "⭐"},
     ("Part five. Grammar time!", 15))
beat("grammarNotice", {},
     ("Did you notice something?", 10),
     ("In the sentences, we said: I eat.", 15),
     ("But in the story, we said: he eats.", 15),
     ("Why?", 30))
beat("grammarRule", {"suffix": "s"},
     ("Here is the rule. When we talk about he, she, or it, we add S to the verb.", 30))
beat("grammarTable", {"rows": G["addS"], "suffix": "s"},
     *[(f"{a}. {b}.", 20) for a, b in G["addS"]], tail=30)
beat("grammarTable", {"rows": G["addEs"], "suffix": "es"},
     ("But look at these words. They end in S, H. For these, we add E, S.", 15),
     *[(f"{a}. {b}.", 20) for a, b in G["addEs"]], tail=30)
beat("grammarSummary", {},
     ("So remember: he, she, it, add S. If the verb ends in S H, C H, S, or X, add E S.", 45))

# Scene 7 - quiz
beat("section", {"part": 6, "title": "Quiz time!", "emoji": "❓"},
     ("Part six. Quiz time! Choose the right word.", 15))
for n, q in enumerate(L["quiz"], 1):
    spoken_q = q["question"].replace("___", "blank")
    full = q["question"].replace("___", q["answer"])
    beat("quiz", {**q, "number": n},
         (f"Number {n}. {spoken_q} {cap(q['options'][0])}, or {q['options'][1]}?", 5 * FPS),
         (f"{full} Well done!", 30))

# Scene 8 - outro
beat("outro", {"nextLesson": L["nextLesson"]},
     "Great job today! You learned twenty new words, made sentences, read a story, and learned a grammar rule.",
     "Practice at home, and tell your friend about your morning!",
     (f"See you in lesson {L['lessonNumber'] + 1}. Bye-bye!", 60))


# ---------------------------------------------------------------- voice
async def make_audio():
    import edge_tts
    from mutagen.mp3 import MP3

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(4)

    def key_of(text):
        return hashlib.sha1(f"{L['voice']}|{L['rate']}|{text}".encode()).hexdigest()[:12]

    def length(path):
        try:
            return MP3(str(path)).info.length if path.stat().st_size > 0 else None
        except Exception:
            return None

    async def record(text, path):
        async with sem:
            tmp = path.with_name(path.stem + ".part.mp3")
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(text, L["voice"], rate=L["rate"]).save(str(tmp))
                    if length(tmp):
                        tmp.replace(path)
                        return
                    print(f"  empty audio for {text!r}, trying again")
                except Exception as e:  # network hiccup: try again
                    print(f"  retrying {text!r}: {e}")
                await asyncio.sleep(2 + attempt * 2)
            raise RuntimeError(f"Could not record: {text!r}")

    all_parts = [p for b in beats for p in b["parts"]]
    unique = {key_of(p["text"]): p["text"] for p in all_parts}  # each sentence is recorded only once
    todo = [(t, AUDIO_DIR / f"{k}.mp3") for k, t in unique.items() if not length(AUDIO_DIR / f"{k}.mp3")]
    print(f"{len(all_parts)} voice lines ({len(unique)} different), recording {len(todo)} with {L['voice']} ...")
    await asyncio.gather(*(record(t, path) for t, path in todo))

    for p in all_parts:
        path = AUDIO_DIR / f"{key_of(p['text'])}.mp3"
        p["file"] = f"audio/{path.name}"
        p["seconds"] = length(path)


if TEST:
    for b in beats:
        for p in b["parts"]:
            p["file"] = None
            p["seconds"] = 0.45 + 0.075 * len(p["text"])  # rough guess
else:
    asyncio.run(make_audio())

# ---------------------------------------------------------------- frames
total = 0
for i, b in enumerate(beats):
    t = 10  # small lead-in before the first line
    for p in b["parts"]:
        p["start"] = t
        p["frames"] = math.ceil(p["seconds"] * FPS)
        t += p["frames"] + p.pop("pause")
    b["durationInFrames"] = t + b.pop("tail")
    b["id"] = f"{i:03d}-{b['type']}"
    total += b["durationInFrames"]

out = {"fps": FPS, "lesson": {k: L[k] for k in ("channel", "lessonNumber", "title", "nextLesson")}, "beats": beats}
(ROOT / "src" / "beats.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"Done: {len(beats)} scenes, {total / FPS / 60:.1f} minutes. Timeline saved to src/beats.json")
