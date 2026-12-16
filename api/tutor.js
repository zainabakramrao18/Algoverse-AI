import { coach } from "../coaching.js";
import { createWriteStream } from "node:fs";
import { stat, rename, rm } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
let LlamaChatSession, stage;
import { terms } from "../terms.js";
const path = "/tmp/qwen25-05b-q4-v1.gguf";
const limits = new Map();
let ready,
  busy = false;
async function load() {
  stage = "import";
  const lib = await import("node-llama-cpp");
  LlamaChatSession = lib.LlamaChatSession;
  stage = "cpu";
  const getLlama = lib.getLlama;
  const llama = await getLlama({ gpu: false, build: "never", maxThreads: 1 });
  if (!(await stat(path).catch(() => null))) {
    const url =
      "https://huggingface.co/bartowski/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/Qwen2.5-0.5B-Instruct-Q4_0.gguf";
    stage = "download";
    const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw Error("weights-" + res.status);
    const temp = path + ".partial";
    try {
      await pipeline(res.body, createWriteStream(temp));
      const size = (await stat(temp)).size;
      if (size < 350000000 || size > 360000000) throw Error("size");
      await rename(temp, path);
    } finally {
      await rm(temp, { force: true });
    }
  }
  try {
    stage = "weights";
    return await llama.loadModel({ modelPath: path, gpuLayers: 0 });
  } catch (e) {
    await rm(path, { force: true });
    throw e;
  }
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
  if (++usage.count > 6) return fail(429, "rate");

  if (busy) return fail(429, "busy");
  busy = true;
  let context;
  try {
    ready ??= load().catch((e) => {
      ready = null;
      throw e;
    });
    const model = await ready;
    context = await model.createContext({ contextSize: 3072, threads: 1 });
    const facts = terms
      .filter((t) =>
        [t.name, ...t.aliases].some(
          (a) =>
            a.length > 2 && question.toLowerCase().includes(a.toLowerCase()),
        ),
      )
      .slice(0, 3)
      .map((t) => t.name + " — " + t.definition)
      .join(" ");
    const query = question.toLowerCase();
    const guide =
      /leak|scal/.test(query) && /knn|nearest neigh/.test(query)
        ? coach("prevent overfitting knn " + query)
        : coach(query);
    const coding = /python|code|scikit|sklearn/i.test(question);
    const task = guide
      ? "Explain these notes in two simple sentences. A separate course example follows. Do not write code. " +
        guide.body.split("\n\n")[0]
      : coding
        ? "Briefly explain, then provide one short runnable Python example with imports in a fenced python block."
        : "Answer in three short sentences with one concrete example.";
    const session = new LlamaChatSession({
      contextSequence: context.getSequence(),
      systemPrompt:
        "You teach machine learning. " +
        task +
        (guide ? "" : " Course notes: " + facts),
    });
    const start = Date.now();
    const raw = await session.prompt(
      guide
        ? question +
            " Explain why the recommended technique works in one sentence. Skip code."
        : question,
      {
        maxTokens: guide ? 95 : coding ? 310 : 155,
        temperature: 0.15,
        signal: AbortSignal.timeout(65000),
        stopOnAbortSignal: true,
      },
    );
    let answer = raw.trim();
    if (guide) {
      answer = answer
        .split("```")[0]
        .trim()
        .replace(/[^.!?]*$/, "");
      if (!answer) return fail(503, "empty");
      answer +=
        "\n\nCourse example · " +
        guide.body +
        (guide.code ? "\n```python\n" + guide.code + "\n```" : "");
    } else if (
      Date.now() - start >= 65000 ||
      answer.split("```").length % 2 === 0
    )
      answer += "\n\n[Incomplete answer. Try a shorter question.]";
    if (!raw.trim()) return fail(503, "empty");
    return res.status(200).json({ answer });
  } catch (e) {
    const reason = /^(weights-\d+|size)$/.test(e.message)
      ? e.message
      : e.name === "NoBinaryFoundError"
        ? "runtime"
        : context
          ? "generation"
          : ready
            ? "context"
            : [
                stage,
                e.code,
                e.message
                  .match(/Cannot find (?:module|package) .([^\x27"]+)/)?.[1]
                  ?.split("/")
                  .pop(),
              ]
                .filter(Boolean)
                .join("-");
    return fail(503, reason);
  } finally {
    try {
      await context?.dispose();
    } finally {
      busy = false;
    }
  }
}
