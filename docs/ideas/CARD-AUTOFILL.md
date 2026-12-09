# Idea Spec: Wedding Card Photo + Voice Auto-Fill (`CARD-AUTOFILL`)

Status: **Future / Architecture Spec Only** (do not implement during current release)

## Goal
Let an Indian wedding couple (or parent) populate their entire Kalash invite in under 30 seconds instead of typing 20+ form fields by hand:
1. **Scan physical printed wedding card** (photo of English, Hindi/Devanagari, or Hinglish invitation card) via Vision/OCR.
2. **Or speak the details aloud** via browser `SpeechRecognition` / voice note transcription in Hindi, English, or Hinglish.

## Option A: Physical Card Photo Scan (`/dashboard` wizard Step 1)
1. Client uploads 1–3 photos of their printed card (`browser-image-compression`, max `1280px`, `<= 250 KB`).
2. Server route `POST /api/autofill/card` forwards images + our Zod `WeddingData` JSON schema to a multimodal vision model (structured JSON output) with explicit system rules:
   - Extract: `brideName`, `groomName`, `brideParents`, `groomParents`, `weddingDate` (ISO `YYYY-MM-DD`), `weddingTime` (IST `"19:30"`), `venueName`, `venueAddress`, `events[]` (Haldi, Mehendi, Sangeet, Baraat, Pheras, Reception with dates/times/venues), `dressCode`, `rsvpNote`, and detected language.
   - Return confidence score (`0..1`) per field so uncertain dates/spellings highlight in amber on the review step instead of silently guessing.
   - Never persist raw card photos longer than request duration unless couple opts in.

## Option B: Voice Dictation ("Speak your details")
- Uses Web Speech API (`window.SpeechRecognition || window.webkitSpeechRecognition`) with `lang = "hi-IN"` or `"en-IN"` directly in browser (`0` server cost), plus live waveform + transcript preview.
- Once couple stops speaking, send text-only transcript to a tiny structured extraction endpoint (`POST /api/autofill/voice`) returning partial `WeddingData` diff.

## Guardrails & UX
- Review screen highlights auto-filled fields with `"From card"` pill + one-tap `"Undo autofill"`.
- Always keeps manual edit 100% available if offline or declined.
- Never overwrites fields the couple already typed unless explicitly confirmed.
