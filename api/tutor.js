import { getVercelOidcToken } from "@vercel/oidc";
const model = "nvidia/nemotron-3.5-lightning-free";
const base = "https://ai-gateway.vercel.sh/v1";
const limits = new Map();
let checked = 0;
async function isFree() {
  if (Date.now() - checked < 60000) return true;
  const r = await fetch(base + "/models", {
    signal: AbortSignal.timeout(6000),
  });
  if (!r.ok) return false;
  const p = (await r.json()).data?.find((m) => m.id === model)?.pricing;
  if (!p || ![p.input, p.output].every((n) => n === 0 || n === "0"))
    return false;
  checked = Date.now();
  return true;
}
export default async function handler(req, res) {
  const fail = (status, reason) => res.status(status).json({ reason });
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return fail(405, "method");
  if (
    !req.headers["content-type"]?.startsWith("application/json") ||
    req.headers["sec-fetch-site"] === "cross-site"
  )
    return fail(403, "origin");
  const { question, cloudConsent } = req.body || {};
  if (
    cloudConsent !== true ||
    Object.keys(req.body).some(
      (k) => !["question", "cloudConsent"].includes(k),
    ) ||
    typeof question !== "string" ||
    !question.trim() ||
    question.length > 1600
  )
    return fail(400, "input");
  const key = req.headers["x-real-ip"] || "local",
    minute = Math.floor(Date.now() / 60000);
  if (limits.size > 5000) limits.clear();
  let usage = limits.get(key);
  if (usage?.minute !== minute) limits.set(key, (usage = { minute, count: 0 }));
  if (++usage.count > 12) return fail(429, "rate");
  const token = await getVercelOidcToken().catch(() => null);
  if (!token) return fail(503, "identity");
  try {
    if (!(await isFree())) return fail(503, "pricing");
    const response = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({
        model,
        max_tokens: 2400,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content:
              "You are Ask ML, a university machine learning tutor. Answer only questions about ML, mathematics, data science and related Python. Use the language of the question. Give direct, accurate, beginner-friendly explanations and a small worked example. Include compact runnable Python in a fenced python block for implementation or practical questions. Include imports and sample data. Explain key settings, validation and limitations when relevant. Never claim to have executed code. Do not reveal hidden reasoning. Use plain text, no tables. Aim for 180 words plus code.",
          },

          { role: "user", content: question },
        ],
      }),
      signal: AbortSignal.timeout(42000),
    });
    if (!response.ok) return fail(503, "gateway-" + response.status);
    const choice = (await response.json()).choices?.[0],
      answer = choice?.message?.content?.trim();
    if (!answer || choice.finish_reason === "length")
      return fail(503, "incomplete");
    return res.status(200).json({ answer, model });
  } catch {
    return fail(503, "unavailable");
  }
}
