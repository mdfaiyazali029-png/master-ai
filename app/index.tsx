// Supabase Edge Function: ai
// Secret: GEMINI_API_KEY  (optional: GEMINI_TEXT_MODEL, GEMINI_IMAGE_MODEL to force a model)
// Actions: chat | code | image | edit | video | models
// Models are discovered live from Google's ListModels, so retired model names never break this.

const KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const FORCE_TEXT = Deno.env.get("GEMINI_TEXT_MODEL") ?? "";
const FORCE_IMAGE = Deno.env.get("GEMINI_IMAGE_MODEL") ?? "";
const API = "https://generativelanguage.googleapis.com/v1beta/";

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

class HttpError extends Error {
  status: number;
  retryModel: boolean;
  constructor(message: string, status = 400, retryModel = false) {
    super(message);
    this.status = status;
    this.retryModel = retryModel;
  }
}

const CHAT_SYSTEM =
  "Tum Master AI ho, ek madadgaar AI. User jis bhasha mein likhe (Hindi, Hinglish ya English) usi mein chhota aur saaf jawab do.";
const CODE_SYSTEM =
  "You are a senior software engineer. Solve the user's coding problem. Reply with: 1) a short explanation of the cause or approach, 2) the complete corrected code in a fenced code block, 3) brief steps to test it. Answer in the user's language (Hindi, Hinglish or English).";
const VIDEO_SYSTEM =
  "You are a video prompt engineer. For the idea the user gives, reply in this format only: " +
  "1) PROMPT: one paragraph in English, ready to paste into any text-to-video tool. " +
  "2) SHOTS: a list of 5 shots with duration in seconds. " +
  "3) SCRIPT: a short voice-over script in the user's language. " +
  "4) CAPTION: one short caption in Hinglish with 3 hashtags.";

// ---------- model discovery ----------
type ModelInfo = { name: string; methods: string[] };
let cache: { at: number; models: ModelInfo[] } | null = null;

async function listModels(force = false): Promise<ModelInfo[]> {
  if (!force && cache && Date.now() - cache.at < 6 * 3600 * 1000) return cache.models;
  const out: ModelInfo[] = [];
  let token = "";
  for (let page = 0; page < 5; page++) {
    const url = API + "models?pageSize=200" + (token ? "&pageToken=" + encodeURIComponent(token) : "");
    const r = await fetch(url, { headers: { "x-goog-api-key": KEY } });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new HttpError("Gemini models list " + r.status + ": " + (d?.error?.message ?? "error"), r.status === 429 ? 429 : 502);
    }
    for (const m of d.models ?? []) {
      out.push({
        name: String(m.name ?? "").replace(/^models\//, ""),
        methods: m.supportedGenerationMethods ?? [],
      });
    }
    token = d.nextPageToken ?? "";
    if (!token) break;
  }
  cache = { at: Date.now(), models: out };
  return out;
}

function version(name: string): number {
  const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

function rankText(models: ModelInfo[]): string[] {
  const bad = /image|tts|audio|live|embedding|imagen|veo|aqa|robotics|computer-use|learnlm|gemma|customtools|exp/i;
  const ok = models.filter((m) => m.methods.includes("generateContent") && /^gemini-/.test(m.name) && !bad.test(m.name));
  const score = (n: string): number => {
    let s = version(n) * 100;
    if (/flash-lite/.test(n)) s += 20;
    else if (/flash/.test(n)) s += 50;
    else if (/pro/.test(n)) s += 30;
    if (/preview/.test(n)) s -= 15;
    if (/-latest$/.test(n)) s += 5;
    if (/-\d{3}$|\d{2}-\d{2}/.test(n)) s -= 5;
    return s;
  };
  return ok.map((m) => m.name).sort((a, b) => score(b) - score(a));
}

function rankImage(models: ModelInfo[]): string[] {
  const ok = models.filter(
    (m) => m.methods.includes("generateContent") && /image/i.test(m.name) && !/imagen/i.test(m.name) && !/embedding|tts|audio/i.test(m.name),
  );
  const score = (n: string): number => {
    let s = version(n) * 100;
    if (/flash-image/.test(n)) s += 30;
    if (/preview/.test(n)) s -= 10;
    return s;
  };
  return ok.map((m) => m.name).sort((a, b) => score(b) - score(a));
}

// ---------- Gemini call with model fallback ----------
async function callModel(model: string, body: unknown): Promise<any> {
  const r = await fetch(API + "models/" + model + ":generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
    body: JSON.stringify(body),
  });
  const d = await r.json().catch(() => ({}));
  if (r.ok) return d;
  const msg: string = d?.error?.message ?? "unknown error";
  const modelProblem = r.status === 404 || (r.status === 400 && /model|no longer|not supported|not found|deprecated/i.test(msg));
  if (r.status === 429) throw new HttpError("Gemini limit/quota khatam (" + model + "): " + msg, 429);
  if (r.status === 401 || r.status === 403) {
    throw new HttpError("Gemini key ya permission ka masla (" + r.status + "): " + msg, 502);
  }
  throw new HttpError("Gemini " + r.status + " (" + model + "): " + msg, 502, modelProblem);
}

async function generate(kind: "text" | "image", body: unknown): Promise<any> {
  const forced = kind === "text" ? FORCE_TEXT : FORCE_IMAGE;
  let candidates: string[] = forced ? [forced] : [];
  let lastErr: HttpError | null = null;

  for (let round = 0; round < 2; round++) {
    if (!candidates.length || round === 1) {
      const models = await listModels(round === 1);
      const ranked = kind === "text" ? rankText(models) : rankImage(models);
      candidates = forced ? [forced, ...ranked] : ranked;
    }
    if (!candidates.length) {
      throw new HttpError(
        kind === "image"
          ? "Is API key par koi image model available nahi hai."
          : "Is API key par koi text model available nahi hai.",
        503,
      );
    }
    for (const model of candidates.slice(0, 4)) {
      try {
        return await callModel(model, body);
      } catch (e) {
        if (e instanceof HttpError && e.retryModel) {
          lastErr = e;
          continue;
        }
        throw e;
      }
    }
  }
  throw lastErr ?? new HttpError("Koi chalne wala model nahi mila.", 503);
}

// ---------- helpers ----------
function textOf(d: any): string {
  const parts = d?.candidates?.[0]?.content?.parts ?? [];
  const t = parts.map((p: any) => p?.text ?? "").join("").trim();
  if (!t) {
    const reason = d?.promptFeedback?.blockReason ?? d?.candidates?.[0]?.finishReason;
    throw new HttpError("AI ne khaali jawab diya" + (reason ? " (" + reason + ")" : ""), 502);
  }
  return t;
}

async function textReply(messages: any, system: string): Promise<string> {
  const msgs = (Array.isArray(messages) ? messages : []).slice(-12);
  if (msgs.length === 0) throw new HttpError("messages khaali hain");
  const d = await generate("text", {
    systemInstruction: { parts: [{ text: system }] },
    contents: msgs.map((m: any) => ({
      role: m?.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m?.content ?? "").slice(0, 6000) }],
    })),
  });
  return textOf(d);
}

async function oneImage(parts: unknown[]): Promise<{ b64: string; mime: string }> {
  const d = await generate("image", {
    contents: [{ parts }],
    generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
  });
  const ps = d?.candidates?.[0]?.content?.parts ?? [];
  const img = ps.find((p: any) => p?.inlineData || p?.inline_data);
  const id = img?.inlineData ?? img?.inline_data;
  if (!id?.data) {
    const why = ps.map((p: any) => p?.text).filter(Boolean).join(" ");
    throw new HttpError("Model ne image nahi di: " + (why || "khaali jawab"), 502);
  }
  return { b64: id.data, mime: id.mimeType ?? id.mime_type ?? "image/png" };
}

// ---------- router ----------
async function handle(req: Request): Promise<Response> {
  if (!KEY) throw new HttpError("Server par GEMINI_API_KEY secret set nahi hai.", 500);

  let b: any;
  try {
    b = await req.json();
  } catch (_e) {
    throw new HttpError("Request body JSON nahi hai.");
  }
  const action = b?.action;

  if (action === "chat") {
    const system = b.system ? String(b.system).slice(0, 2000) : CHAT_SYSTEM;
    return json({ reply: await textReply(b.messages, system), tool: "Chat staff (Gemini)" });
  }

  if (action === "code") {
    const system = b.system ? String(b.system).slice(0, 2000) : CODE_SYSTEM;
    return json({ reply: await textReply(b.messages, system), tool: "Code staff (Gemini)" });
  }

  if (action === "video") {
    const last = Array.isArray(b.messages) ? b.messages[b.messages.length - 1] : null;
    const idea = String(b.prompt ?? last?.content ?? "").trim();
    if (!idea) throw new HttpError("Video ka idea likho.");
    const reply = await textReply([{ role: "user", content: idea }], VIDEO_SYSTEM);
    return json({
      reply,
      tool: "Video script staff (Gemini)",
      note: "Asli video banane ke liye alag video provider jodna hoga.",
    });
  }

  if (action === "image") {
    const prompt = String(b.prompt ?? "").trim().slice(0, 1000);
    if (!prompt) throw new HttpError("Image ka prompt khaali hai.");
    const n = Math.min(Math.max(Number(b.n) || 3, 1), 3);
    const jobs: Promise<{ b64: string; mime: string }>[] = [];
    for (let i = 0; i < n; i++) {
      jobs.push(
        oneImage([{ text: prompt + "\n(Variation " + (i + 1) + " of " + n + ". Make it visually distinct from the others.)" }]),
      );
    }
    const results = await Promise.allSettled(jobs);
    const images: { b64: string; mime: string }[] = [];
    let firstErr: any = null;
    for (const r of results) {
      if (r.status === "fulfilled") images.push(r.value);
      else if (!firstErr) firstErr = r.reason;
    }
    if (images.length === 0) {
      const status = firstErr instanceof HttpError ? firstErr.status : 502;
      throw new HttpError("Image nahi bani. " + (firstErr?.message ?? "unknown"), status);
    }
    return json({ images, tool: "Image staff (Gemini)" });
  }

  if (action === "edit") {
    const prompt = String(b.prompt ?? "").trim().slice(0, 1000);
    if (!prompt) throw new HttpError("Kya badalna hai, woh likho.");
    if (!b.image || typeof b.image !== "string") throw new HttpError("Photo nahi mili.");
    if (b.image.length > 9000000) throw new HttpError("Photo bahut badi hai.", 413);
    const image = await oneImage([
      { text: prompt },
      { inlineData: { mimeType: String(b.mime || "image/jpeg"), data: b.image } },
    ]);
    return json({ images: [image], tool: "Photo staff (Gemini)" });
  }

  if (action === "models") {
    const models = await listModels(true);
    return json({ text: rankText(models).slice(0, 5), image: rankImage(models).slice(0, 5) });
  }

  throw new HttpError("Unknown action. Use: chat, code, image, edit, video, models.");
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Sirf POST chalega." }, 405);
  try {
    return await handle(req);
  } catch (e) {
    const status = e instanceof HttpError ? e.status : 500;
    return json({ error: String((e as Error)?.message ?? e) }, status);
  }
});
