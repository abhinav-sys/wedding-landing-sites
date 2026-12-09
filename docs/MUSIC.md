# Kalash — Music & Sound Effects Attribution

All audio files served by the `royal-temple` invite live in `public/templates/royal-temple/audio/` and are built reproducibly via `npm run assets:build royal-temple` (FFmpeg mono `44.1 kHz`, `-18 LUFS`, short fades, seamless loop crossfade).

## Royal Temple Background Music Loop

- **Output file:** `public/templates/royal-temple/audio/shehnai-loop.mp3` (`269.2 KB`, `34.4 s` seamless crossfade loop, `64 kbps` mono MP3, under the `300 KB` budget)
- **Processing:** `36 s` segment trimmed with a `1.6 s` tail-to-head triangular `acrossfade` + `0.5 s` fade-in (`afade`) + `loudnorm=I=-18:TP=-2:LRA=9`.
- **Current source:** `art-src/royal-temple/audio/shehnai-source.ogg` — *Kiravani — Instrumental Veena Improvisation (Alapana & Tanam)* by L. Ramakrishnan (`https://commons.wikimedia.org/wiki/File:Kiravani-L_Ramakrishnan.ogg`), **Creative Commons Zero (CC0 1.0 Universal — Public Domain)**.
- **Owner follow-up (swap when ready):** `public/audio/shehnai-source.mp3` is not present in the repo yet. Drop a cleared Pixabay Content License shehnai track (e.g., *"Traditional wedding_ceremonial vibe with shehna (1)"* by DesiFreeMusic, `0:59`, `https://pixabay.com/music/wedding-traditional-wedding-ceremonial-vibe-with-shehna-1-376289/`) at `public/audio/shehnai-source.mp3` and re-run `npm run assets:build royal-temple` — the script automatically prefers `public/audio/shehnai-source.mp3` over the CC0 fallback.

## Envelope & Scene Sound Effects (Owner Pack)

Built from the prepared pack in `public/audio/*.mp3` (see `docs/competitor/AUDIO_SOURCES.md`):

| Output file | Processed size | Source & origin | Licence status |
|---|---:|---|---|
| `seal-break.mp3` | `8.3 KB` | `public/audio/seal-break.mp3` (`WAV/Paper_rip_01.wav`) | Unknown (editor pack). Fine to prototype; swap for Pixabay/Mixkit "paper tear / wax seal" before launch |
| `envelope-flap.mp3` | `6.9 KB` | `public/audio/envelope-flap.mp3` (`WAV/Paper Flip 1.wav`) | Unknown (editor pack). Swap before launch |
| `letter-slide.mp3` | `8.8 KB` | `public/audio/letter-slide.mp3` (`WAV/Paper Slide 03.wav`) | Unknown (editor pack). Swap before launch |
| `blessing-shimmer.mp3` | `23.9 KB` | `public/audio/blessing-shimmer.mp3` (`Magic Spell Sound Effect ( By Ashish Editz )_01.mp3`) | Unknown (YouTube creator pack). Swap before launch |
| `temple-bell.mp3` | `32.9 KB` | `public/audio/temple-bell.mp3` (Synthesised inharmonic bell partials + echo) | Ours — replace with a real recorded brass temple bell when available |
| `envelope-open.mp3` | `36.4 KB` | `public/audio/envelope-open.mp3` (Pre-mixed 5.2 s cue: seal 0.00 s, flap 0.35 s, letter 1.00 s, shimmer 2.20 s, bell 2.40 s) | Same as its component parts |
| `ambience-birds.mp3` | `65.6 KB` | `public/audio/ambience-birds.mp3` (`WAV/mixkit-little-birds-singing-in-the-trees-17.wav`) | **Mixkit Free Sound Effects License** — commercial use allowed without attribution |
