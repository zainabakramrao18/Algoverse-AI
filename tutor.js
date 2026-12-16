import { coach } from "./coaching.js";
import { book } from "./book.js";
let coachingModel;
import { terms } from "./terms.js";
import { lessons } from "./lessons.js";
import "./tutor.css";
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/²/g, "2")
    .replace(/['’]s\b/g, "")
    .replace(/[^a-z0-9γ]+/g, " ")
    .trim()
    .replace(/\b([a-z]{3,})s\b/g, (w, x) =>
      /this$|ss$|bayes$|bias$|means$|analysis$|class$|dbscan$|loss$|knns$/.test(
        w,
      )
        ? w
        : x,
    );
const titles = Object.fromEntries(
  terms.map((t) => [
    t.id,
    lessons[t.id]?.[0] || terms.find((a) => a.id === t.id).name,
  ]),
);
const route = (id) => (lessons[id] ? "#learn/" + id : "#science/" + id);
function context() {
  let [section, id] = location.hash.slice(1).split("/");
  if (section === "workbench")
    return String(
      [0, 0, 0, 1, 10, 10, 3, 3, 3, 4, 16, 16, 1, 2, 2, 2, 6, 6, 6, 4, 4][
        +id || 0
      ],
    );
  return section === "loss"
    ? "6"
    : ["learn", "science", "apply"].includes(section) &&
        Object.hasOwn(titles, id)
      ? id
      : "";
}
function match(question, id) {
  const words = normalize(question).split(" ");
  const hits = [];
  for (let t of terms)
    for (let a of [t.name, ...t.aliases]) {
      let parts = normalize(a).split(" ");
      for (let i = 0; i < words.length; i++)
        if (parts.every((p, j) => words[i + j] === p))
          hits.push({ t, i, len: parts.length });
    }
  const topic =
    hits.find((h) => h.len >= 2 && ["15", "10", "20", "12"].includes(h.t.id)) ||
    hits.find((h) =>
      ["knn", "kmeans", "svm", "rl", "dbscan"].includes(words[h.i]),
    );
  const scope = topic?.t.id || id;
  hits.sort(
    (a, b) =>
      b.len - a.len ||
      Number(b.t.id === scope) - Number(a.t.id === scope) ||
      a.i - b.i,
  );
  let found = [],
    taken = new Set();
  for (let h of hits) {
    if (taken.has(h.i) || found.some((x) => x.t === h.t)) continue;
    found.push(h);
    for (let j = 0; j < h.len; j++) taken.add(j + h.i);
  }
  found.sort((a, b) => a.i - b.i);
  if (/\b(vs|versus|compare|difference|differ|between|and)\b/i.test(question))
    return found.slice(0, 2).map((h) => h.t);
  if (found.length > 1)
    found = found
      .filter((h) => !["Algorithm", "Model"].includes(h.t.name))
      .concat(found.filter((h) => ["Algorithm", "Model"].includes(h.t.name)));
  let primary =
    found.find((h) =>
      ["in", "for", "of", "with"].includes(words[h.i + h.len]),
    ) || found[0];
  return primary ? [primary.t] : [];
}
const shell = document.createElement("div");
shell.id = "avTutor";
shell.innerHTML = `<button class="launch" aria-label="Ask the ML tutor" aria-expanded="false" aria-controls="tutorPanel"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 18a9 9 0 1 1 5 3L3 22z"/><path d="M8 10h8m-8 4h5"/></svg><span>Ask ML</span></button>
<section id="tutorPanel" role="dialog" aria-label="ML terminology tutor" hidden>
<div class="th"><strong>ML tutor</strong><button class="clear">Clear</button><button class="close" aria-label="Close tutor">×</button></div>
<div class="context"></div>
<div class="history" role="log" aria-live="polite"></div>
<div class="chips"></div>
<form><input aria-label="Ask about ML terminology" placeholder="Ask an ML question…" maxlength="1600" autocomplete="off"><button aria-label="Send question">↑</button></form>
<div class="aiNotice"><label><input type="checkbox"> Enable local AI</label> · Qwen2.5 · WebGPU · First question downloads about 1–2 GB. Chat stays on device. Verify generated code.</div></section>`;
document.body.append(shell);
document.addEventListener("fullscreenchange", () => {
  const target = document.fullscreenElement;
  (target && target.tagName !== "CANVAS" ? target : document.body).append(
    shell,
  );
});
const q = (s) => shell.querySelector(s),
  panel = q("section"),
  log = q(".history"),
  input = q("input"),
  launch = q(".launch");
let last, id;
function say(text, who = "reply", term) {
  let node = document.createElement("div");
  node.className = who;
  node.textContent = text;
  if (term) {
    let a = document.createElement("a");
    a.href = route(term.id);
    a.textContent = titles[term.id] + " →";
    a.onclick = () => toggle(false);
    node.append(a);
  }
  log.append(node);
  while (log.children.length > 60) log.firstChild.remove();
  log.scrollTop = log.scrollHeight;
}
function suggest(items) {
  q(".chips").replaceChildren();
  for (let item of items) {
    let b = document.createElement("button");
    b.textContent = item;
    b.onclick = () => ask(item);
    q(".chips").append(b);
  }
  if (log.lastElementChild?.querySelector("pre"))
    log.scrollTop = log.lastElementChild.offsetTop - log.offsetTop;
  else log.scrollTop = log.scrollHeight;
}
const local = () =>
  id
    ? terms
        .filter((t) => t.id === id)
        .sort(
          (a, b) =>
            Number(normalize(b.name) === normalize(titles[id])) -
            Number(normalize(a.name) === normalize(titles[id])),
        )
        .map((t) => t.name)
        .slice(0, 3)
    : ["Overfitting", "Precision vs recall", "Gradient descent"];
function snippet(code) {
  const pre = document.createElement("pre"),
    copy = document.createElement("button");
  pre.textContent = code;
  copy.textContent = "Copy Python";
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Select the code to copy";
    }
  };
  log.lastElementChild.append(copy, pre);
}
let pending,
  history = [];
const mode = q(".aiNotice input");
function cancel() {
  pending?.abort();
  pending = null;
  q("form button").textContent = "↑";
  q("form button").ariaLabel = "Send question";
}
function renderAnswer(answer) {
  say("AI · Qwen2.5 1.5B", "reply");
  const node = log.lastElementChild;
  for (const [i, part] of answer.split("```").entries()) {
    if (i % 2) snippet(part.replace(/^(python|py)\s*\n/i, "").trim());
    else
      node.append(
        document.createTextNode("\n" + part.replace(/\*\*/g, "").trim()),
      );
  }
  log.scrollTop = node.offsetTop - log.offsetTop;
}
let worker;
function release() {
  worker?.terminate();
  worker = undefined;
}
function generate(text, waiting, signal) {
  return new Promise((resolve, reject) => {
    const fail = (message) => {
      release();
      reject(new Error(message));
    };
    signal.onabort = () => {
      waiting.remove();
      fail("Stopped");
    };
    if (!navigator.gpu)
      return fail(
        "This browser lacks WebGPU support. Try a desktop browser with hardware acceleration.",
      );
    worker ??= new Worker(new URL("./tutor.worker.js", import.meta.url), {
      type: "module",
    });
    worker.onerror = () => fail("The on-device AI could not start.");
    worker.onmessage = ({ data }) => {
      if (data.error) return fail(data.error);
      if (data.answer) {
        worker.onmessage = null;
        worker.onerror = null;
        return resolve(data);
      }
      waiting.textContent = data.status || "Preparing model…";
      log.scrollTop = log.scrollHeight;
    };
    const reference = match(text, id)
      .map((t) => t.name + " " + t.definition)
      .join(" ")
      .slice(0, 400);
    worker.postMessage({
      text,
      lesson: titles[id] || "ML",
      reference,
      history: history
        .slice(-2)
        .map((h) => ({ ...h, content: h.content.slice(0, 700) })),
    });
  });
}
async function ask(text) {
  text = text.trim();
  if (!text || pending) return;
  if (!mode.checked || normalize(text) === "quiz me") return localAsk(text);
  say(text, "question");
  input.value = "";
  const controller = (pending = new AbortController());
  q("form button").textContent = "■";
  q("form button").ariaLabel = "Stop answer";
  suggest([]);
  say("Preparing an explanation…");
  const waiting = log.lastElementChild;
  controller.signal.onabort = () => waiting.remove();
  try {
    const data = await generate(text, waiting, controller.signal);
    if (controller.signal.aborted) return;
    waiting.remove();
    history = [
      ...history,
      { role: "user", content: text.slice(0, 1600) },
      { role: "assistant", content: data.answer.slice(0, 1800) },
    ].slice(-4);
    last = match(text, id)[0] || last;
    renderAnswer(data.answer);
    suggest([
      "Show Python code",
      "Simpler example",
      ...(last ? ["Quiz me"] : []),
    ]);
    log.scrollTop = log.lastElementChild.offsetTop - log.offsetTop;
  } catch (e) {
    if (controller.signal.aborted) return;
    waiting.remove();
    mode.checked = false;
    history = [];
    say(e.message + " Using the local course guide.");
    localAsk(text, true);
  } finally {
    if (pending === controller) {
      controller.signal.onabort = null;
      cancel();
    }
  }
}
mode.onchange = () => {
  if (!mode.checked) release();
  cancel();
  history = [];
  say(
    mode.checked
      ? "Local AI enabled. Your first question loads Qwen2.5. The browser caches model files when possible."
      : "Local course guide enabled. New questions stay in this tab.",
  );
};
function localAsk(text, alreadyShown = false) {
  if (!text.trim()) return;
  if (!alreadyShown) say(text, "question");
  input.value = "";
  const query = normalize(text);
  if (query === "quiz me" && last) {
    const correct = last,
      options = [
        correct,
        ...terms
          .filter((t) => t !== correct && t.id === correct.id)
          .slice(0, 2),
      ].sort(() => Math.random() - 0.5);
    say("Which term fits this example?\n" + correct.example);
    suggest(options.map((t) => t.name));
    Array.from(q(".chips").children).forEach(
      (b, i) =>
        (b.onclick = () => {
          say(b.textContent, "question");
          say(
            (options[i] === correct
              ? "Correct! "
              : "The answer is " + correct.name + ". ") + correct.definition,
            "reply",
            correct,
          );
          suggest(local());
        }),
    );
    return;
  }
  const advice = coach(query, id, coachingModel, last);
  if (advice) {
    last = terms.find((t) => t.name === "Overfitting");
    coachingModel = advice.type;
    say(advice.body, "reply", last);
    if (advice.code) snippet(advice.code);
    suggest(
      advice.code
        ? ["Cross validation", "Underfitting", "Quiz me"]
        : ["Show Python code", "Regularization", "Quiz me"],
    );
    return;
  }
  coachingModel = undefined;
  let answers = match(text, id);
  if (/\b(python|code|sklearn|snippet)\b/.test(query)) {
    const target = answers[0] || last || terms.find((t) => t.id === id);
    if (target && book[target.id]) {
      last = target;
      say(
        "Related Python exercise · " +
          titles[target.id] +
          "\n" +
          target.definition,
        "reply",
        target,
      );
      snippet(book[target.id][7]);
      suggest(local());
      return;
    }
  }
  if (
    last &&
    !answers.length &&
    /example|simpler|more|explain again/.test(query)
  ) {
    say(
      last.name +
        " in practice\n" +
        last.example +
        "\n\n" +
        (lessons[last.id]?.[1] || last.definition),
      "reply",
      last,
    );
    suggest(["Quiz me", ...local().slice(0, 2)]);
    return;
  }
  if (
    !answers.length &&
    last &&
    /\b(example|explain again|more|simpler|it|that)\b/.test(query)
  )
    answers = [last];
  if (
    /^(this algorithm|explain this|what is this|explain this algorithm|what is this algorithm|this lesson)$/.test(
      query,
    ) &&
    id
  )
    answers = [terms.find((t) => t.id === id)];
  if (
    !answers.length &&
    id &&
    /^(what is|explain|define) (this|it)$/.test(query)
  )
    answers = [terms.find((t) => t.id === id)];
  if (!answers.length) {
    if (/^(hi|hello|hey|help|terms|terminology|key term)\b/.test(query))
      say("Try one of these terms or ask me to compare two concepts.");
    else
      say(
        "I couldn’t match that to a course term. Try the acronym or full name, like “SVM” or “support vector machine”.",
      );
    suggest(local());
    return;
  }
  for (const t of answers)
    say(
      t.name + "\n" + t.definition + "\n\nExample · " + t.example,
      "reply",
      t,
    );
  last = answers.at(-1);
  const related = terms
    .filter((t) => t.id === last.id && !answers.includes(t))
    .slice(0, 2)
    .map((t) => t.name);
  suggest([...related, "Quiz me"]);
}
function reset() {
  cancel();
  history = [];
  last = null;
  coachingModel = undefined;
  id = context();
  q(".context").textContent = titles[id] || "Machine learning glossary";
  log.replaceChildren();
  say(
    "Ask me about " +
      (titles[id] || "an ML term") +
      ". Use the course guide or enable local AI below for open-ended questions and Python.",
  );
  suggest(local());
}
function toggle(open) {
  panel.hidden = !open;
  launch.hidden = open;
  launch.setAttribute("aria-expanded", String(open));
  if (open) {
    log.scrollTop = log.scrollHeight;
    input.focus({ preventScroll: true });
  } else launch.focus({ preventScroll: true });
}
launch.onclick = () => toggle(true);
q(".close").onclick = () => toggle(false);
q(".clear").onclick = () => {
  reset();
  input.value = "";
  input.focus();
};
q("form").onsubmit = (e) => {
  e.preventDefault();
  if (pending) cancel();
  else ask(input.value);
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) toggle(false);
});
window.addEventListener("hashchange", () => {
  if (context() !== id) {
    cancel();
    history = [];
    id = context();
    last = null;
    coachingModel = undefined;
    q(".context").textContent = titles[id] || "Machine learning glossary";
    suggest(local());
    if (log.children.length === 1) reset();
  }
});
reset();
