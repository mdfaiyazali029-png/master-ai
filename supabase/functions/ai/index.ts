// supabase/functions/ai/index.ts
// Gemini call with automatic model fallback (404 par crash nahi hoga)

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";

// Pehle yeh models try honge (order mein)
const PREFERRED_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
];

let cachedModel: string | null = null;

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

// ListModels: jo models generateContent support karte hain unki list
async function listModels(apiKey: string): Promise<string[]> {
  const res = await fetch(`${API_BASE}/models?pageSize=200&key=${apiKey}`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.models ?? [])
    .filter((m: any) =>
      (m.supportedGenerationMethods ?? []).includes("generateContent")
    )
    .map((m: any) => String(m.name).replace(/^models\//, ""));
}

async function generate(model: string, apiKey: string, body: unknown) {
  return await fetch(`${API_BASE}/models/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });
}

async function callGeminiWithFallback(apiKey: string, body: unknown) {
  const tried = new Set<string>();
  const queue: string[] = [];
  if (cachedModel) queue.push(cachedModel);
  queue.push(...PREFERRED_MODELS);

  let listed = false;
  while (queue.length) {
    const model = queue.shift()!;
    if (tried.has(model)) continue;
    tried.add(model);

    const res = await generate(model, apiKey, body);

    if (res.ok) {
      cachedModel = model;
      return { model, data: await res.json() };
    }

    if (res.status === 404) {
      // Model nahi mila -> agla try karo
      await res.text();
      // Preferred khatam ho gaye to ListModels se dynamic models lao (sirf ek baar)
      if (queue.length === 0 && !listed) {
        listed = true;
        const available = await listModels(apiKey);
        const sorted = [
          ...available.filter((m) => /flash/.test(m) && !/(preview|exp|image|tts|live)/.test(m)),
          ...available.filter((m) => /pro/.test(m) && !/(preview|exp|image|tts|live)/.test(m)),
        ];
        queue.push(...sorted);
      }
      continue;
    }

    // 404 ke alawa koi error (400, 401, 403, 429...) -> seedha batao
    const errText = await res.text();
    throw new Error(`Gemini ${res.status}: ${errText}`);
  }

  throw new Error(
    `Gemini 404: koi bhi supported model nahi mila. Tried: ${[...tried].join(", ")}`
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) return json({ error: "GEMINI_API_KEY secret set nahi hai" }, 500);

    const input = await req.json().catch(() => ({}));

    // Input: { prompt: "..." }  ya  { messages: [{role:"user"|"assistant", content:"..."}] }
    let contents: any[] = [];
    if (Array.isArray(input.messages) && input.messages.length) {
      contents = input.messages.map((m: any) => ({
        role: m.role === "assistant" || m.role === "model" ? "model" : "user",
        parts: [{ text: String(m.content ?? m.text ?? "") }],
      }));
    } else if (typeof input.prompt === "string" && input.prompt.trim()) {
      contents = [{ role: "user", parts: [{ text: input.prompt }] }];
    } else {
      return json({ error: "'prompt' ya 'messages' bhejo" }, 400);
    }

    const body: Record<string, unknown> = { contents };
    if (typeof input.system === "string" && input.system.trim()) {
      body.systemInstruction = { parts: [{ text: input.system }] };
    }

    const { model, data } = await callGeminiWithFallback(apiKey, body);

    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: any) => p.text ?? "")
        .join("") ?? "";

    return json({ text, model });
  } catch (err) {
    console.error(err);
    return json({ error: err instanceof Error ? err.message : String(err) }, 502);
  }
});
