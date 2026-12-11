import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  chatCompletion,
  generateWeddingCopy,
  getLlmConfig,
  isLlmConfigured,
  LlmError,
  parseHindiNamesJson,
} from "./llm";

describe("llm client", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.LLM_BASE_URL;
    delete process.env.FREELLMAPI_BASE_URL;
    delete process.env.LLM_API_KEY;
    delete process.env.FREELLMAPI_API_KEY;
    delete process.env.LLM_MODEL;
    delete process.env.LLM_FALLBACK_MODEL;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("uses fast FreeLLMAPI defaults", () => {
    const cfg = getLlmConfig();
    expect(cfg.baseUrl).toBe("http://127.0.0.1:3001/v1");
    expect(cfg.model).toBe("auto:fast");
    expect(cfg.fallbackModel).toBe("auto:balanced");
    expect(isLlmConfigured()).toBe(false);
  });

  it("throws 503 when LLM_API_KEY is missing", async () => {
    await expect(
      chatCompletion({ messages: [{ role: "user", content: "hi" }] }),
    ).rejects.toMatchObject({
      status: 503,
      code: "LLM_NOT_CONFIGURED",
    });
  });

  it("calls OpenAI-compatible chat completions and reads x-routed-via", async () => {
    process.env.LLM_API_KEY = "freellmapi-test-key";
    process.env.LLM_BASE_URL = "http://127.0.0.1:3001/v1/";

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          model: "openai/gpt-oss-120b",
          choices: [{ message: { content: "  Shubh Vivah!  " } }],
          usage: { prompt_tokens: 12, completion_tokens: 4, total_tokens: 16 },
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "x-routed-via": "groq/openai/gpt-oss-120b",
          },
        },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await chatCompletion({
      messages: [{ role: "user", content: "Greet" }],
    });

    expect(res.text).toBe("Shubh Vivah!");
    expect(res.model).toBe("openai/gpt-oss-120b");
    expect(res.routedVia).toBe("groq/openai/gpt-oss-120b");
    expect(res.usage.totalTokens).toBe(16);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "http://127.0.0.1:3001/v1/chat/completions",
    );
  });

  it("falls back to fallbackModel when primary returns 429", async () => {
    process.env.LLM_API_KEY = "freellmapi-test-key";

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: "Rate limited" } }), {
          status: 429,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            model: "gemini-3.8-flash",
            choices: [{ message: { content: "Fallback reply" } }],
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    const res = await chatCompletion({
      messages: [{ role: "user", content: "Hello" }],
    });

    expect(res.text).toBe("Fallback reply");
    expect(res.model).toBe("gemini-3.8-flash");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const firstBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    const secondBody = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body));
    expect(firstBody.model).toBe("auto:fast");
    expect(secondBody.model).toBe("auto:balanced");
  });

  it("parses Hindi names JSON cleanly even inside markdown fences", () => {
    const parsed = parseHindiNamesJson(
      '```json\n{"groomNameHi":"विहान","brideNameHi":"अनन्या"}\n```',
    );
    expect(parsed).toEqual({ groomNameHi: "विहान", brideNameHi: "अनन्या" });
  });

  it("generates wedding copy and strips outer quotes", async () => {
    process.env.LLM_API_KEY = "freellmapi-test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            model: "auto:fast",
            choices: [{ message: { content: '"Two hearts, one timeless celebration."' } }],
          }),
          { status: 200 },
        ),
      ),
    );

    const res = await generateWeddingCopy({
      task: "tagline",
      groomName: "Vihaan",
      brideName: "Ananya",
    });

    expect(res.text).toBe("Two hearts, one timeless celebration.");
  });

  it("throws typed LlmError when endpoint is unreachable", async () => {
    process.env.LLM_API_KEY = "freellmapi-test-key";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));

    await expect(
      chatCompletion({ messages: [{ role: "user", content: "hi" }] }),
    ).rejects.toBeInstanceOf(LlmError);
  });

  it("strips <think> blocks from reasoning model responses", async () => {
    process.env.LLM_API_KEY = "freellmapi-test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            model: "qwen/qwen3.8-27b",
            choices: [
              {
                message: {
                  content: "<think>planning tagline...</think>Two hearts, one eternal celebration.",
                },
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    const res = await chatCompletion({
      messages: [{ role: "user", content: "Write tagline" }],
    });
    expect(res.text).toBe("Two hearts, one eternal celebration.");
  });
});
