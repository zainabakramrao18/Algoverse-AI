import { CreateMLCEngine } from "@mlc-ai/web-llm";
let engine;
self.onmessage = async ({ data: { text, lesson, history, reference } }) => {
  try {
    if (!engine) {
      const gpu = await navigator.gpu?.requestAdapter();
      if (!gpu) {
        postMessage({
          error:
            "WebGPU is unavailable. Try a current desktop browser with hardware acceleration enabled.",
        });
        return;
      }
      const precision = gpu.features.has("shader-f16") ? "16" : "32";
      engine = await CreateMLCEngine(
        "Qwen2.5-1.5B-Instruct-q4f" + precision + "_1-MLC",
        { initProgressCallback: (r) => postMessage({ status: r.text }) },
      );
    }
    postMessage({ status: "Writing your answer…" });
    const stream = await engine.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You teach machine learning, data science and Python. Explain the answer clearly to a beginner. Include a small concrete example. For practical or programming questions include runnable Python with imports and sample data in a fenced python block. Never claim you ran code. Keep answers under 200 words plus code. Current lesson: " +
            lesson +
            ". Relevant course facts: " +
            reference,
        },
        ...history,
        { role: "user", content: text },
      ],
      stream: true,
      max_tokens: 760,
      temperature: 0.25,
    });
    let answer = "";
    for await (const chunk of stream) {
      answer += chunk.choices[0]?.delta?.content || "";
      if (chunk.choices[0]?.finish_reason === "length")
        answer += "\n[Length limit reached. Ask for a shorter answer.]";
      postMessage({ status: answer });
    }
    if (!answer.trim()) throw Error("empty");
    postMessage({ answer });
  } catch {
    postMessage({
      error: engine
        ? "The model could not complete this answer. Try a shorter question."
        : "Model download or GPU initialization failed. Check your connection and available GPU memory.",
    });
  }
};
