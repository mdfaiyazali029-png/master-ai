// supabase/functions/ai/index.ts
// ListModels se available Gemini models dynamically chunta hai. Koi model hardcoded nahi.

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const MAX_ATTEMPTS = 6;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

let cachedModel: string | null = null;

// ---------- ListModels ----------
async function listModels(apiKey: string): Promise<string[]> {
  const res = await fetch(`${API_BASE}/models?pageSize=200`, {
    headers: { "x-goog-api-key": apiKey },
  });
  if (!res.ok) {
    const t = await res.text();
    const e: any = new Error(`ListModels ${res.status}: ${t.slice(0, 300)}`);
    e.status = res.status;
    throw e;
  }
  const data = await res.json();
  return (data.models ?? [])
    .filter((m: any) =>
      (m.supportedGenerationMethods ?? []).includes("generateContent")
    )
    .map((m: any) => String(m.name).replace(/^models\//, ""));
}

// ---------- Ranking ----------
const EXCLUDE =
  /(preview|exp|image|tts|live|audio|embedding|aqa|robotics|computer-use|thinking|learnlm|gemma|vision|customtools|deep-research)/;

function version(name: string): number {
  const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

function rank(models: string[]): string[] {
  const ok = models.filter((m) => m.startsWith("gemini") && !EXCLUDE.test(m));
  const latestAlias = ok.filter((m) => /-latest$/.test(m));
  const flash = ok
    .filter((m) => /flash/.test(m) && !/lite/.test(m) && !/-latest$/.test(m))
    .sort((a, b) => version(b) - version(a));
  const lite = ok
    .filter((m) => /lite/.test(m) && !/-latest$/.test(m))
    .sort((a, b) => version(b) - version(a));
  const pro = ok
    .filter((m) => /pro/.test(m) && !/-latest$/.test(m))
    .sort((a, b) => version(b) - version(a));

  // flash-latest -> flash-lite-latest -> flash versions -> lite -> pro
  const aliasFlash = latestAlias.filter((m) => /flash/.test(m) && !/lite/.test(m));
  const aliasLite = latestAlias.filter((m) => /lite/.test(m));
  const aliasPro = latestAlias.filter((m) => /pro/.test(m));

  return [...new Set([...aliasFlash, ...aliasLite, ...flash, ...lite, ...aliasPro, ...pro])];
}

// ---------- generateContent ----------
async function generate(model: string, apiKey: string, body: unknown) {
  return await fetch(`${API_BASE}/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body),
  });
}

function shortMsg(text: string): string {
  try {
    const j = JSON.parse(text);
    return String(j?.error?.message ?? text).slice(0, 300);
  } catch {
    return text.slice(0, 300);
  }
}

class AiError extends Error {
  constructor(
    public code: string,
    message: string,
    public httpStatus: number,
    public attempts: { model: string; status: number; message: string }[] = [],
  ) {
    super(message);
  }
}

async function runGemini(apiKey: string, body: unknown) {
  const attempts: { model: string; status: number; message: string }[] = [];

  // 1) Cached model (warm instance) pehle try
  if (cachedModel) {
    const res = await generate(cachedModel, apiKey, body);
    if (res.ok) return { model: cachedModel, data: await res.json() };
    attempts.push({ model: cachedModel, status: res.status, message: shortMsg(await res.text()) });
    cachedModel = null;
  }

  // 2) ListModels
  let available: string[];
  try {
    available = await listModels(apiKey);
  } catch (e: any) {
    if (e.status === 400 || e.status === 401 || e.status === 403) {
      throw new AiError(
        "invalid_api_key",
        "GEMINI_API_KEY galat/disabled hai. AI Studio se nayi key banao aur Supabase secret update karo.",
        401,
      );
    }
    throw new AiError("list_models_failed", String(e.message), 502);
  }

  const ranked = rank(available);
  if (ranked.length === 0) {
    throw new AiError(
      "no_models_available",
      "Is API key par generateContent support karne wala koi model available nahi hai.",
      503,
    );
  }

  // 3) Ek-ek karke try
  let tried = 0;
  for (const model of ranked) {
    if (attempts.some((a) => a.model === model)) continue;
    if (tried++ >= MAX_ATTEMPTS) break;

    const res = await generate(model, apiKey, body);
    if (res.ok) {
      cachedModel = model;
      return { model, data: await res.json() };
    }

    const msg = shortMsg(await res.text());
    attempts.push({ model, status: res.status, message: msg });

    // Key hi galat ho to aage try karna bekaar
    if (res.status === 400 && /api key/i.test(msg)) {
      throw new AiError("invalid_api_key", "GEMINI_API_KEY galat hai.", 401, attempts);
    }
    // 404 (deprecated/new users ke liye band), 403, 429, 5xx -> agla model
  }

  const allQuota = attempts.length > 0 && attempts.every((a) => a.status === 429);
  const anyBilling = attempts.some(
    (a) => a.status === 403 || /billing|free tier|quota/i.test(a.message),
  );

  if (allQuota || anyBilling) {
    throw new AiError(
      "quota_or_billing",
      "Free-tier quota khatam ya billing restriction hai. Thodi der baad try karo ya AI Studio mein billing enable karo.",
      429,
      attempts,
    );
  }
  throw new AiError(
    "all_models_failed",
    "Koi bhi available Gemini model chala nahi paaya.",
    502,
    attempts,
  );
}

// ---------- Handler ----------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return json({ ok: false, error: { code: "missing_secret", message: "GEMINI_API_KEY secret set nahi hai." } }, 500);
    }

    const input = await req.json().catch(() => ({}));

    // `messages` ya `prompt` dono chalte hain ({"action":"chat"} ignore/accept hota hai)
    let contents: any[] = [];
    if (Array.isArray(input.messages) && input.messages.length) {
      contents = input.messages
        .map((m: any) => ({
          role: m.role === "assistant" || m.role === "model" ? "model" : "user",
          parts: [{ text: String(m.content ?? m.text ?? "") }],
        }))
        .filter((c: any) => c.parts[0].text.trim());
    } else if (typeof input.prompt === "string" && input.prompt.trim()) {
      contents = [{ role: "user", parts: [{ text: input.prompt }] }];
    }

    if (!contents.length) {
      return json({ ok: false, error: { code: "bad_request", message: "'prompt' ya 'messages' bhejo." } }, 400);
    }

    const body: Record<string, unknown> = { contents };
    if (typeof input.system === "string" && input.system.trim()) {
      body.systemInstruction = { parts: [{ text: input.system }] };
    }

    const { model, data } = await runGemini(apiKey, body);

    const text =
      data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? "").join("") ?? "";

    if (!text) {
      const reason = data?.promptFeedback?.blockReason ?? data?.candidates?.[0]?.finishReason ?? "empty";
      return json({ ok: false, error: { code: "empty_response", message: `Gemini ne khaali jawab diya (${reason}).` }, model }, 502);
    }

    return json({ ok: true, text, reply: text, model });
  } catch (err) {
    console.error(err);
    if (err instanceof AiError) {
      return json(
        { ok: false, error: { code: err.code, message: err.message, attempts: err.attempts } },
        err.httpStatus,
      );
    }
    return json(
      { ok: false, error: { code: "internal", message: err instanceof Error ? err.message : String(err) } },
      500,
    );
  }
});
