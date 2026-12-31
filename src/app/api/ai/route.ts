import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";
import { isIP } from "node:net";
import { systemPrompt } from "@/lib/prompt";

const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";

const MAX_REQUEST_BYTES = 64 * 1024;
const MAX_TEXT_LENGTH = 2_000;
const MAX_HISTORY_ENTRIES = 8;
const MAX_HISTORY_ENTRY_LENGTH = 1_200;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_REQUESTS = 10;
const MAX_RATE_LIMIT_KEYS = 5_000;

const ALLOWED_PRODUCTION_ORIGINS = new Set([
  "https://jemcdyn.com",
  "https://www.jemcdyn.com",
]);

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitByClient = new Map<string, RateLimitEntry>();

let nextRateLimitCleanupAt = 0;

function jsonResponse(
  body: Record<string, string>,
  status = 200,
  additionalHeaders?: HeadersInit,
) {
  const headers = new Headers(additionalHeaders);

  headers.set("Cache-Control", "no-store, max-age=0");

  return Response.json(body, {
    status,
    headers,
  });
}

function clientKey(request: NextRequest) {
  const forwarded =
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip");

  const candidate = forwarded
    ?.split(",", 1)[0]
    ?.trim()
    .slice(0, 64);

  return candidate && isIP(candidate)
    ? candidate
    : "unknown";
}

function checkRateLimit(
  request: NextRequest,
  now = Date.now(),
) {
  if (now >= nextRateLimitCleanupAt) {
    for (const [key, entry] of rateLimitByClient) {
      if (entry.resetAt <= now) {
        rateLimitByClient.delete(key);
      }
    }

    nextRateLimitCleanupAt = now + RATE_LIMIT_WINDOW_MS;
  }

  const key = clientKey(request);
  const current = rateLimitByClient.get(key);

  if (current && current.resetAt > now) {
    if (current.count >= RATE_LIMIT_REQUESTS) {
      return {
        limited: true,
        retryAfter: Math.max(
          1,
          Math.ceil((current.resetAt - now) / 1_000),
        ),
      };
    }

    current.count += 1;

    return {
      limited: false,
      retryAfter: 0,
    };
  }

  if (rateLimitByClient.size >= MAX_RATE_LIMIT_KEYS) {
    const oldestKey = rateLimitByClient.keys().next().value;

    if (oldestKey) {
      rateLimitByClient.delete(oldestKey);
    }
  }

  rateLimitByClient.set(key, {
    count: 1,
    resetAt: now + RATE_LIMIT_WINDOW_MS,
  });

  return {
    limited: false,
    retryAfter: 0,
  };
}

async function readJsonBody(request: NextRequest) {
  const contentLength = Number(
    request.headers.get("content-length"),
  );

  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_REQUEST_BYTES
  ) {
    return {
      ok: false as const,
      status: 413 as const,
    };
  }

  if (!request.body) {
    return {
      ok: false as const,
      status: 400 as const,
    };
  }

  try {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];

    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      totalBytes += value.byteLength;

      if (totalBytes > MAX_REQUEST_BYTES) {
        void reader.cancel().catch(() => undefined);

        return {
          ok: false as const,
          status: 413 as const,
        };
      }

      chunks.push(value);
    }

    const bytes = new Uint8Array(totalBytes);

    let offset = 0;

    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const body: unknown = JSON.parse(
      new TextDecoder("utf-8", {
        fatal: true,
      }).decode(bytes),
    );

    return {
      ok: true as const,
      body,
    };
  } catch {
    return {
      ok: false as const,
      status: 400 as const,
    };
  }
}

/**
 * Validate browser origins using known public URLs.
 * Compatible with Cloudflare and reverse proxies.
 */
function isSameOriginBrowserRequest(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) return true;

  try {
    const parsedOrigin = new URL(origin).origin;

    if (ALLOWED_PRODUCTION_ORIGINS.has(parsedOrigin)) {
      return true;
    }

    // Preserve same-origin behavior during local development.
    if (process.env.NODE_ENV !== "production") {
      return parsedOrigin === request.nextUrl.origin;
    }

    return false;
  } catch {
    return false;
  }
}

async function generateWithModel(
  ai: GoogleGenAI,
  model: string,
  text: string,
  signal: AbortSignal,
) {
  return ai.models.generateContent({
    model,
    contents: text,
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.2,
      maxOutputTokens: 500,
      httpOptions: {
        timeout: 15_000,
        retryOptions: {
          attempts: 1,
        },
      },
      abortSignal: signal,
    },
  });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return jsonResponse(
      { error: "Send a JSON request." },
      415,
    );
  }

  if (!isSameOriginBrowserRequest(request)) {
    return jsonResponse(
      { error: "This request is not allowed." },
      403,
    );
  }

  const fetchSite = request.headers.get("sec-fetch-site");

  if (fetchSite === "cross-site") {
    return jsonResponse(
      { error: "This request is not allowed." },
      403,
    );
  }

  const rateLimit = checkRateLimit(request);

  if (rateLimit.limited) {
    return jsonResponse(
      {
        error:
          "Too many requests. Please wait before trying again.",
      },
      429,
      {
        "Retry-After": String(rateLimit.retryAfter),
      },
    );
  }

  const parsed = await readJsonBody(request);

  if (!parsed.ok) {
    return jsonResponse(
      {
        error:
          parsed.status === 413
            ? "The request is too large."
            : "The request body must be valid JSON.",
      },
      parsed.status,
    );
  }

  if (
    parsed.body === null ||
    typeof parsed.body !== "object" ||
    Array.isArray(parsed.body)
  ) {
    return jsonResponse(
      { error: "The request body is invalid." },
      400,
    );
  }

  const body = parsed.body as {
    text?: unknown;
    history?: unknown;
  };

  if (
    typeof body.text !== "string" ||
    !body.text.trim()
  ) {
    return jsonResponse(
      { error: "Missing text." },
      400,
    );
  }

  const userText = body.text.trim();

  if (userText.length > MAX_TEXT_LENGTH) {
    return jsonResponse(
      {
        error:
          "Please keep your question under 2,000 characters.",
      },
      413,
    );
  }

  if (
    body.history !== undefined &&
    !Array.isArray(body.history)
  ) {
    return jsonResponse(
      { error: "The conversation history is invalid." },
      400,
    );
  }

  const history = Array.isArray(body.history)
    ? body.history
        .slice(-MAX_HISTORY_ENTRIES)
        .flatMap((turn: unknown) => {
          if (
            typeof turn !== "object" ||
            turn === null ||
            Array.isArray(turn)
          ) {
            return [];
          }

          const entry = turn as {
            role?: unknown;
            content?: unknown;
          };

          if (
            (entry.role !== "user" &&
              entry.role !== "assistant") ||
            typeof entry.content !== "string" ||
            !entry.content.trim()
          ) {
            return [];
          }

          const speaker =
            entry.role === "assistant"
              ? "AI JEM"
              : "Visitor";

          return [
            `${speaker}: ${entry.content
              .trim()
              .slice(0, MAX_HISTORY_ENTRY_LENGTH)}`,
          ];
        })
    : [];

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return jsonResponse(
      {
        error:
          "The AI assistant is temporarily unavailable.",
      },
      503,
    );
  }

  const conversation = [
    ...history,
    `Visitor's current question: ${userText}`,
  ].join("\n\n");

  const ai = new GoogleGenAI({ apiKey });

  try {
    const primaryResponse = await generateWithModel(
      ai,
      PRIMARY_MODEL,
      conversation,
      request.signal,
    );

    const responseText =
      primaryResponse.text?.trim() ?? "";

    if (!responseText) {
      throw new Error("Empty AI response");
    }

    return jsonResponse({
      response: responseText,
      model: PRIMARY_MODEL,
    });
  } catch {
    if (request.signal.aborted) {
      return jsonResponse(
        { error: "The request was interrupted." },
        503,
      );
    }

    console.warn(
      "Primary AI model request failed.",
    );
  }

  try {
    const fallbackResponse = await generateWithModel(
      ai,
      FALLBACK_MODEL,
      conversation,
      request.signal,
    );

    const responseText =
      fallbackResponse.text?.trim() ?? "";

    if (!responseText) {
      throw new Error("Empty AI response");
    }

    return jsonResponse({
      response: responseText,
      model: FALLBACK_MODEL,
    });
  } catch {
    console.error("AI response generation failed.");

    return jsonResponse(
      {
        error:
          "The AI assistant is temporarily unavailable.",
      },
      503,
    );
  }
}