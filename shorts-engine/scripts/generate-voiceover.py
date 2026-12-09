#!/usr/bin/env python3
"""
Generate a natural neural TTS voiceover (.mp3) using edge-tts
and print JSON with the output path and exact duration in seconds.
"""
import argparse
import asyncio
import json
import os
import re
import sys

import edge_tts
from mutagen.mp3 import MP3

DEFAULT_VOICES = {
    "bengali": "bn-BD-PradeepNeural",
    "bn": "bn-BD-PradeepNeural",
    "bengali-female": "bn-BD-NabanitaNeural",
    "english": "en-US-AndrewNeural",
    "en": "en-US-AndrewNeural",
    "english-female": "en-US-AriaNeural",
}


def detect_voice(text: str, language: str | None, voice: str | None) -> str:
    if voice:
        return voice
    if language:
        key = language.strip().lower()
        if key in DEFAULT_VOICES:
            return DEFAULT_VOICES[key]
    # Auto-detect Bengali Unicode range (U+0980..U+09FF)
    if re.search(r"[\u0980-\u09FF]", text):
        return DEFAULT_VOICES["bengali"]
    return DEFAULT_VOICES["english"]


async def synthesize(text: str, out_path: str, voice: str, rate: str) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(out_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate neural voiceover MP3")
    parser.add_argument("--text", type=str, help="Spoken script text")
    parser.add_argument("--script-file", type=str, help="Path to UTF-8 text file")
    parser.add_argument("--out", type=str, required=True, help="Output .mp3 path")
    parser.add_argument("--language", type=str, default=None, help="Language hint (bengali/english)")
    parser.add_argument("--voice", type=str, default=None, help="Explicit edge-tts voice name")
    parser.add_argument("--rate", type=str, default="+4%", help="Speaking rate, e.g. +4%%, +0%%, -5%%")
    args = parser.parse_args()

    text = args.text
    if not text and args.script_file:
        with open(args.script_file, "r", encoding="utf-8") as f:
            text = f.read().strip()

    if not text or not text.strip():
        print("Error: provide --text or --script-file with non-empty script.", file=sys.stderr)
        sys.exit(1)

    chosen_voice = detect_voice(text, args.language, args.voice)
    asyncio.run(synthesize(text.strip(), args.out, chosen_voice, args.rate))

    audio = MP3(args.out)
    duration_sec = round(float(audio.info.length), 2)

    print(
        json.dumps(
            {
                "voiceoverPath": os.path.abspath(args.out),
                "voice": chosen_voice,
                "durationSec": duration_sec,
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
