// api/lib/groq.js
// Handles all Groq calls: model routing by task tier, a single-flight
// request queue (never parallel, spaced to stay under rate limits),
// and retry-on-malformed-output for JSON-structured responses.

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// NOTE: llama-3.3-70b-versatile, llama-3.1-8b-instant and qwen/qwen3-32b were
// shut down by Groq (see console.groq.com/docs/deprecations). Replacements below
// are Groq's recommended, production-tier models. gpt-oss models are reasoning
// models: reasoning tokens count against the completion budget, so we run them
// at low reasoning effort, hide the reasoning from the response, and give the
// token limits plenty of headroom.
const MODELS = {
  heavy: "openai/gpt-oss-120b",      // birth stories, death epitaphs, class advancement, persuasion judgment
  workhorse: "openai/gpt-oss-120b",  // regular scene narration
  light: "openai/gpt-oss-20b",       // intent parsing, event ticker lines
};

// Optional override per tier via env vars (e.g. GROQ_MODEL_HEAVY) so a future
// deprecation can be fixed from Vercel settings without a code change.
function modelFor(tier) {
  const envKey = `GROQ_MODEL_${tier.toUpperCase()}`;
  return process.env[envKey] || MODELS[tier];
}

const MAX_TOKENS = {
  heavy: 2500,
  workhorse: 2500,
  light: 800,
};

const MIN_SPACING_MS = 2600; // keep comfortably under 30 RPM (2000ms floor) with margin

let queue = Promise.resolve();
let lastCallAt = 0;

function enqueue(fn) {
  const run = async () => {
    const wait = Math.max(0, MIN_SPACING_MS - (Date.now() - lastCallAt));
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    lastCallAt = Date.now();
    return fn();
  };
  const result = queue.then(run, run);
  // keep the queue alive even if this call fails, so later calls still run
  queue = result.catch(() => {});
  return result;
}

async function callGroq({ tier, systemPrompt, userPrompt, expectJson = false, temperature = 0.9 }) {
  const model = modelFor(tier);
  const maxTokens = MAX_TOKENS[tier];

  const body = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_completion_tokens: maxTokens,
    temperature,
  };
  if (model.startsWith("openai/gpt-oss")) {
    body.reasoning_effort = "low";
    body.include_reasoning = false;
  }
  if (expectJson) {
    body.response_format = { type: "json_object" };
  }

  if (!process.env.GROQ_API_KEY) {
    const err = new Error("GROQ_API_KEY is not set in the environment");
    err.status = 500;
    throw err;
  }

  let res;
  for (let attempt = 0; attempt < 3; attempt++) {
    res = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    // back off and retry on rate limit / transient server errors
    if (res.status === 429 || res.status >= 500) {
      const retryAfter = parseFloat(res.headers.get("retry-after"));
      const waitMs = Number.isFinite(retryAfter) ? Math.min(retryAfter * 1000, 8000) : 1500 * (attempt + 1);
      if (attempt < 2) { await new Promise(r => setTimeout(r, waitMs)); continue; }
    }
    break;
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    const err = new Error(`Groq API error ${res.status}: ${errText}`);
    err.status = res.status;
    throw err;
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Groq returned no content");
  }
  return content;
}

// Public entrypoint: queues the call, retries once on JSON parse failure
// (LLMs occasionally wrap JSON in prose despite instructions), and throws
// a clearly-typed error the caller can turn into a graceful fallback.
async function generate({ tier, systemPrompt, userPrompt, expectJson = false, temperature = 0.9 }) {
  return enqueue(async () => {
    let raw;
    try {
      raw = await callGroq({ tier, systemPrompt, userPrompt, expectJson, temperature });
    } catch (e) {
      // Groq itself can reject strict JSON mode for certain models/prompts
      // (e.g. reasoning models that emit thinking tokens before their answer,
      // running out of budget before valid JSON completes). If that happens,
      // retry once WITHOUT the response_format constraint, relying on the
      // system prompt's own JSON instruction plus our manual parsing below.
      if (expectJson && e.status === 400) {
        try {
          raw = await callGroq({
            tier,
            systemPrompt: systemPrompt + "\n\nRespond with ONLY the JSON object described above. Nothing before or after it.",
            userPrompt,
            expectJson: false,
            temperature,
          });
        } catch (e2) {
          e2.stage = "request";
          throw e2;
        }
      } else {
        e.stage = "request";
        throw e;
      }
    }

    if (!expectJson) return { text: raw };

    const parsed = tryParseJson(raw);
    if (parsed) return { json: parsed, raw };

    // one retry with a stricter instruction, since malformed JSON is the
    // single most common real-world failure mode with LLM structured output
    try {
      const retryRaw = await callGroq({
        tier,
        systemPrompt: systemPrompt + "\n\nCRITICAL: Respond with ONLY valid JSON. No prose, no markdown fences, no explanation.",
        userPrompt,
        expectJson,
        temperature: Math.max(0.3, temperature - 0.3),
      });
      const retryParsed = tryParseJson(retryRaw);
      if (retryParsed) return { json: retryParsed, raw: retryRaw };
    } catch (e) {
      // fall through to final error below
    }

    const err = new Error("Groq returned malformed JSON after retry");
    err.stage = "parse";
    err.raw = raw;
    throw err;
  });
}

function tryParseJson(text) {
  if (!text) return null;
  // strip markdown code fences if the model added them despite instructions
  const cleaned = text.replace(/```json\s*|```\s*/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // last resort: grab the first {...} block
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch { return null; }
    }
    return null;
  }
}

export { generate, MODELS, modelFor };
