export type LlmRole = "system" | "user" | "assistant";

export type LlmMessage = {
  role: LlmRole;
  content: string;
};

export type LlmConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
  fallbackModel: string;
};

export type LlmUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
};

export type ChatCompletionOptions = {
  messages: LlmMessage[];
  model?: string;
  fallbackModel?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
};

export type ChatCompletionResult = {
  text: string;
  model: string;
  routedVia: string | null;
  latencyMs: number;
  usage: LlmUsage;
};

export class LlmError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = "LLM_ERROR") {
    super(message);
    this.name = "LlmError";
    this.status = status;
    this.code = code;
  }
}

const DEFAULT_BASE_URL = "http://127.0.0.1:3001/v1";
const DEFAULT_MODEL = "auto:fast";
const DEFAULT_FALLBACK_MODEL = "auto:balanced";
const DEFAULT_TIMEOUT_MS = 25_000;

export function getLlmConfig(): LlmConfig {
  const rawBase =
    process.env.LLM_BASE_URL ||
    process.env.FREELLMAPI_BASE_URL ||
    DEFAULT_BASE_URL;
  const baseUrl = rawBase.trim().replace(/\/+$/, "");
  const apiKey = (
    process.env.LLM_API_KEY ||
    process.env.FREELLMAPI_API_KEY ||
    ""
  ).trim();
  const model = (process.env.LLM_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const rawFallback = process.env.LLM_FALLBACK_MODEL;
  const fallbackModel =
    rawFallback === undefined
      ? DEFAULT_FALLBACK_MODEL
      : rawFallback.trim();

  return { baseUrl, apiKey, model, fallbackModel };
}

export function isLlmConfigured(): boolean {
  return Boolean(getLlmConfig().apiKey);
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || (status >= 500 && status <= 599);
}

function extractMessageContent(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return "";
  const first = choices[0] as {
    message?: { content?: unknown };
    text?: unknown;
  };
  let raw = "";
  if (typeof first?.message?.content === "string") {
    raw = first.message.content;
  } else if (typeof first?.text === "string") {
    raw = first.text;
  }
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

function extractUsage(payload: unknown): LlmUsage {
  if (!payload || typeof payload !== "object") return {};
  const u = (payload as { usage?: Record<string, unknown> }).usage;
  if (!u || typeof u !== "object") return {};
  return {
    promptTokens: typeof u.prompt_tokens === "number" ? u.prompt_tokens : undefined,
    completionTokens:
      typeof u.completion_tokens === "number" ? u.completion_tokens : undefined,
    totalTokens: typeof u.total_tokens === "number" ? u.total_tokens : undefined,
  };
}

async function callChatOnce(
  cfg: LlmConfig,
  model: string,
  opts: ChatCompletionOptions,
): Promise<ChatCompletionResult> {
  const started = Date.now();
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  let res: Response;
  try {
    res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: opts.messages,
        temperature: opts.temperature ?? 0.7,
        max_tokens: opts.maxTokens ?? 800,
        stream: false,
      }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    if (isTimeout) {
      throw new LlmError("LLM request timed out", 504, "LLM_TIMEOUT");
    }
    throw new LlmError(
      `Could not reach LLM endpoint at ${cfg.baseUrl} (${msg}). Make sure FreeLLMAPI is running.`,
      503,
      "LLM_UNREACHABLE",
    );
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as {
        error?: string | { message?: string };
      };
      if (typeof body?.error === "string") detail = body.error;
      else if (body?.error && typeof body.error.message === "string") {
        detail = body.error.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new LlmError(`LLM provider error: ${detail}`, res.status, "LLM_UPSTREAM");
  }

  const json = (await res.json()) as { model?: string };
  const text = extractMessageContent(json);
  if (!text) {
    throw new LlmError("LLM returned an empty response", 502, "LLM_EMPTY");
  }

  return {
    text,
    model: typeof json.model === "string" && json.model ? json.model : model,
    routedVia: res.headers.get("x-routed-via"),
    latencyMs: Date.now() - started,
    usage: extractUsage(json),
  };
}

/** Run a chat completion against the configured FreeLLMAPI / OpenAI-compatible router. */
export async function chatCompletion(
  opts: ChatCompletionOptions,
): Promise<ChatCompletionResult> {
  const cfg = getLlmConfig();
  if (!cfg.apiKey) {
    throw new LlmError(
      "LLM_API_KEY is not configured. Add it in .env.local.",
      503,
      "LLM_NOT_CONFIGURED",
    );
  }
  if (!opts.messages.length) {
    throw new LlmError("At least one message is required", 400, "LLM_INVALID_INPUT");
  }

  const primaryModel = (opts.model || cfg.model).trim() || cfg.model;
  const fallbackModel = (
    opts.fallbackModel !== undefined ? opts.fallbackModel : cfg.fallbackModel
  ).trim();

  try {
    return await callChatOnce(cfg, primaryModel, opts);
  } catch (err) {
    const canFallback =
      Boolean(fallbackModel) &&
      fallbackModel !== primaryModel &&
      err instanceof LlmError &&
      err.code !== "LLM_UNREACHABLE" &&
      isRetryableStatus(err.status);

    if (!canFallback) throw err;
    return await callChatOnce(cfg, fallbackModel, opts);
  }
}

export type ReadyModelInfo = {
  id: string;
  ownedBy?: string;
};

/** Query ready models from FreeLLMAPI (`GET /v1/models?execution_status=ready`). */
export async function listReadyModels(timeoutMs = 5_000): Promise<ReadyModelInfo[]> {
  const cfg = getLlmConfig();
  if (!cfg.apiKey) {
    throw new LlmError("LLM_API_KEY is not configured", 503, "LLM_NOT_CONFIGURED");
  }

  let res: Response;
  try {
    res = await fetch(`${cfg.baseUrl}/models?execution_status=ready`, {
      headers: { Authorization: `Bearer ${cfg.apiKey}` },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new LlmError(
      `Could not reach FreeLLMAPI at ${cfg.baseUrl} (${msg})`,
      503,
      "LLM_UNREACHABLE",
    );
  }

  if (!res.ok) {
    throw new LlmError(`Failed to list models (HTTP ${res.status})`, res.status, "LLM_UPSTREAM");
  }

  const payload = (await res.json()) as {
    data?: Array<{ id?: string; owned_by?: string }>;
  };
  if (!Array.isArray(payload.data)) return [];
  return payload.data
    .filter((m): m is { id: string; owned_by?: string } => typeof m?.id === "string")
    .map((m) => ({ id: m.id, ownedBy: m.owned_by }));
}

export type WeddingCopyTask =
  | "invitationLine"
  | "coupleBio"
  | "loveStory"
  | "tagline"
  | "eventDescription"
  | "whatsappInvite"
  | "hindiNames";

export type WeddingCopyInput = {
  task: WeddingCopyTask;
  groomName?: string;
  brideName?: string;
  groomParents?: string;
  brideParents?: string;
  weddingDate?: string;
  venueName?: string;
  venueAddress?: string;
  eventName?: string;
  language?: "en" | "hi" | "both";
  tone?: "warm" | "royal" | "playful" | "traditional";
  extraNotes?: string;
};

function buildWeddingContextLines(input: WeddingCopyInput): string {
  const parts = [
    input.groomName ? `Groom: ${input.groomName}` : "",
    input.brideName ? `Bride: ${input.brideName}` : "",
    input.groomParents ? `Groom's parents: ${input.groomParents}` : "",
    input.brideParents ? `Bride's parents: ${input.brideParents}` : "",
    input.weddingDate ? `Wedding date: ${input.weddingDate}` : "",
    input.venueName ? `Venue: ${input.venueName}` : "",
    input.venueAddress ? `City/Address: ${input.venueAddress}` : "",
    input.eventName ? `Ceremony/Event: ${input.eventName}` : "",
    input.extraNotes ? `Extra notes: ${input.extraNotes}` : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join("\n") : "Indian wedding celebration.";
}

const TASK_INSTRUCTIONS: Record<WeddingCopyTask, string> = {
  invitationLine:
    "Write 1 graceful wedding invitation opening line (15-28 words) inviting family and friends. Output only the line.",
  coupleBio:
    "Write a warm, personal 2-3 sentence couple bio for a wedding website. Avoid cliches; keep it grounded and celebratory. Output only the bio paragraph.",
  loveStory:
    "Write an engaging 3-4 sentence love story for an Indian wedding website based on the details provided. Keep it heartfelt and concise. Output only the story.",
  tagline:
    "Write 1 short poetic wedding website tagline (8-18 words). Output only the tagline without quotation marks.",
  eventDescription:
    "Write 2 crisp sentences describing the ceremony vibe and warmth for guests. Output only the description.",
  whatsappInvite:
    "Write a warm, ready-to-send WhatsApp wedding invitation message (3-5 short lines, tasteful emoji optional). Include a placeholder [LINK] where the invite link goes. Output only the message.",
  hindiNames:
    'Transliterate the groom and bride names into natural Devanagari Hindi script. Return ONLY valid JSON in the exact format {"groomNameHi":"...","brideNameHi":"..."}.',
};

function stripOuterQuotes(text: string): string {
  return text.replace(/^["'“”]+|["'“”]+$/g, "").trim();
}

export function parseHindiNamesJson(
  raw: string,
): { groomNameHi: string; brideNameHi: string } | null {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    const groomNameHi =
      typeof parsed.groomNameHi === "string" ? parsed.groomNameHi.trim() : "";
    const brideNameHi =
      typeof parsed.brideNameHi === "string" ? parsed.brideNameHi.trim() : "";
    if (!groomNameHi && !brideNameHi) return null;
    return { groomNameHi, brideNameHi };
  } catch {
    return null;
  }
}

/** Generate Indian wedding invitation copy using the configured fast free LLM. */
export async function generateWeddingCopy(input: WeddingCopyInput): Promise<
  ChatCompletionResult & {
    hindiNames?: { groomNameHi: string; brideNameHi: string };
  }
> {
  const langRule =
    input.task === "hindiNames"
      ? ""
      : input.language === "hi"
        ? "Write in natural Hindi (Devanagari script)."
        : input.language === "both"
          ? "Write primarily in English with a natural Indian touch."
          : "Write in clear, warm English.";

  const toneRule = input.tone ? `Tone: ${input.tone}.` : "Tone: warm and celebratory.";
  const context = buildWeddingContextLines(input);

  const result = await chatCompletion({
    temperature: input.task === "hindiNames" ? 0.1 : 0.75,
    maxTokens: input.task === "hindiNames" ? 500 : 800,
    messages: [
      {
        role: "system",
        content:
          "You are an expert Indian wedding copywriter for Kalash wedding websites. Write tasteful, heartfelt copy with zero preamble, markdown headings, or explanations.",
      },
      {
        role: "user",
        content: `${TASK_INSTRUCTIONS[input.task]}\n${langRule}\n${toneRule}\n\nDetails:\n${context}`.trim(),
      },
    ],
  });

  if (input.task === "hindiNames") {
    const parsed = parseHindiNamesJson(result.text);
    return {
      ...result,
      hindiNames: parsed ?? undefined,
    };
  }

  return {
    ...result,
    text: stripOuterQuotes(result.text),
  };
}
