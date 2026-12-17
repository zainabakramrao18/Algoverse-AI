import { table, esc, save, plot, fmt } from "./index.js";
import { terms } from "../terms.js";
import { book } from "../book.js";
import { lessons } from "../lessons.js";
import { Matrix, solve } from "ml-matrix";
const values = (s) => {
  let v = s
    .trim()
    .split(/[,\s]+/)
    .map(Number);
  if (!s.trim() || v.some((x) => !Number.isFinite(x)) || v.length > 200)
    throw Error("Enter 1–200 finite numbers.");
  return v;
};
const sum = (x) => x.reduce((a, b) => a + b, 0),
  mean = (x) => sum(x) / x.length,
  sq = (x) => x * x,
  variance = (x) => {
    let m = mean(x);
    return mean(x.map((y) => sq(y - m)));
  };
function requireThat(ok, msg) {
  if (!ok) throw Error(msg);
}
const sequence = (x) => x.map(fmt).join(", ");
function math(r, q) {
  const topics = [
    "Matrix product",
    "Inverse",
    "Eigenvalues",
    "Covariance",
    "Euclidean & Manhattan",
    "Bayes",
    "Entropy & Gini",
    "Information gain",
    "Gradient descent",
    "Sigmoid",
    "PCA",
    "Mean & variance",
  ];
  const inputs = [
    "2 1 1 3",
    "2 1 1 3",
    "2 1 1 3",
    "1 2 3 4",
    "1 2 3 4",
    "0.1 0.9 0.2",
    "3 7",
    "3 1",
    "4 0.1 3",
    "2",
    "1 2 3 4",
    "2 5 7 10",
  ];
  const hints = [
    "Two 2×2 matrices, row by row",
    "Enter a 2×2 matrix row by row",
    "2×2 matrix · real roots only",
    "Paired samples X and Y",
    "Two vectors of equal length",
    "Prior, sensitivity, false positive rate",
    "Class counts",
    "Left and right class counts, in matching order",
    "Initial x, learning rate, steps (1–50) for L=x²",
    "Single logit",
    "Two paired feature columns X and Y",
    "Observations",
  ];
  r.innerHTML =
    '<h2>Math solver</h2><article><label>Computation<select id="topic">' +
    topics.map((x) => "<option>" + x + "</option>").join("") +
    '</select></label><p id="hint"></p><div class="gridF"><label>A<input id="a"></label><label>B<input id="b"></label></div><button class="primary">Show steps</button><pre id="answer" aria-live="polite"></pre></article>';
  const entropy = (a) => {
    requireThat(
      a.every((x) => x >= 0) && sum(a) > 0,
      "Use nonnegative counts with a positive total.",
    );
    return -sum(a.map((x) => (x ? (x / sum(a)) * Math.log2(x / sum(a)) : 0)));
  };
  function calc(i, x, y) {
    const [a, b, c, d] = x,
      [e, f, g, h] = y,
      n = x.length;
    if (i <= 2) {
      requireThat(
        n === 4 && (i || y.length === 4),
        "Enter four entries per matrix.",
      );
      let det = a * d - b * c,
        tr = a + d,
        disc = tr * tr - 4 * det;
      if (!i)
        return [
          "Multiply rows by columns.",
          `First cell = ${a} × ${e} + ${b} × ${g} = ${fmt(a * e + b * g)}`,
          sequence([a * e + b * g, a * f + b * h]),
          sequence([c * e + d * g, c * f + d * h]),
        ];
      let s = [`det = ${a} × ${d} − ${b} × ${c} = ${fmt(det)}`];
      if (i === 1)
        return det === 0
          ? [...s, "Singular matrix. No inverse."]
          : [
              ...s,
              "Exchange diagonal entries, negate off-diagonal entries and divide by det.",
              sequence([d / det, -b / det]),
              sequence([-c / det, a / det]),
            ];
      return [
        ...s,
        `Solve λ² − (${tr})λ + (${fmt(det)}) = 0`,
        disc < 0
          ? "Negative discriminant. The roots are complex."
          : "λ = (trace ± √discriminant)/2 → " +
            sequence([(tr + Math.sqrt(disc)) / 2, (tr - Math.sqrt(disc)) / 2]),
      ];
    }
    if ([3, 4, 7, 10].includes(i))
      requireThat(n === y.length, "Both inputs need the same length.");
    if (i === 3 || i === 10) {
      requireThat(n >= 2, "Provide at least two pairs.");
      const X = x.map((v) => v - mean(x)),
        Y = y.map((v) => v - mean(y)),
        t = X.map((v, j) => v * Y[j]),
        cov = sum(t) / (n - 1),
        u = (variance(x) * n) / (n - 1),
        v = (variance(y) * n) / (n - 1);
      let steps = [
        "Center X → " + sequence(X),
        "Center Y → " + sequence(Y),
        "Products → " + sequence(t),
        `Sample covariance = ${fmt(sum(t))} / ${n - 1} = ${fmt(cov)}`,
      ];
      if (i === 3) return steps;
      requireThat(u + v > 0, "Both columns are constant.");
      const l = (u + v + Math.hypot(u - v, 2 * cov)) / 2,
        theta = Math.atan2(2 * cov, u - v) / 2;
      return [
        ...steps,
        "Covariance matrix",
        sequence([u, cov]),
        sequence([cov, v]),
        "Largest eigenvalue = " + fmt(l),
        "PC1 unit vector = " + sequence([Math.cos(theta), Math.sin(theta)]),
        "Centered projections → " +
          sequence(
            X.map((x, j) => x * Math.cos(theta) + Y[j] * Math.sin(theta)),
          ),
        "Variance retained = λ₁ / trace = " + fmt((l / (u + v)) * 100) + "%",
      ];
    }
    if (i === 4) {
      let t = x.map((v, j) => Math.abs(v - y[j]));
      return [
        "Absolute differences → " + sequence(t),
        "Manhattan = sum = " + fmt(sum(t)),
        "Euclidean = √" +
          fmt(sum(t.map(sq))) +
          " = " +
          fmt(Math.sqrt(sum(t.map(sq)))),
      ];
    }
    if (i === 5) {
      requireThat(
        n === 3 && x.every((t) => t >= 0 && t <= 1) && a * b + (1 - a) * c > 0,
        "Provide three probabilities with nonzero evidence.",
      );
      return [
        "Joint true positive = " + a + " × " + b + " = " + fmt(a * b),
        "Evidence = prior × sensitivity + (1 − prior) × false positive rate = " +
          fmt(a * b + (1 - a) * c),
        "Posterior = joint / evidence = " +
          fmt((a * b) / (a * b + (1 - a) * c)),
      ];
    }
    if (i === 6)
      return [
        "p = counts / total → " + sequence(x.map((t) => t / sum(x))),
        "Entropy = −Σp log₂(p) = " + fmt(entropy(x)) + " bits",
        "Gini = 1 − Σp² = " + fmt(1 - sum(x.map((v) => sq(v / sum(x))))),
      ];
    if (i === 7) {
      let p = entropy(x.map((t, j) => t + y[j])),
        w = (sum(x) * entropy(x) + sum(y) * entropy(y)) / (sum(x) + sum(y));
      return [
        "Parent entropy = " + fmt(p),
        "Child entropies → " + sequence([entropy(x), entropy(y)]),
        "Size-weighted entropy = " + fmt(w),
        "Gain = parent − weighted = " + fmt(p - w) + " bits",
      ];
    }
    if (i === 8) {
      requireThat(
        n === 3 && b > 0 && Number.isInteger(c) && c > 0 && c <= 50,
        "Enter x, positive rate and 1–50 whole steps.",
      );
      let t = a;
      return [
        "Gradient = 2x. Update x ← x − η(2x).",
        ...Array.from({ length: c }, (_, j) => {
          let old = t;
          t -= b * 2 * t;
          return (
            j +
            1 +
            ". " +
            fmt(old) +
            " − " +
            b +
            " × " +
            fmt(2 * old) +
            " = " +
            fmt(t) +
            "   loss " +
            fmt(t * t)
          );
        }),
      ];
    }
    if (i === 9) {
      requireThat(n === 1, "Enter one value.");
      return [
        "σ(x) = 1 / (1 + exp(−x))",
        "exp(−x) = " + fmt(Math.exp(-a)),
        "Probability = " + fmt(1 / (1 + Math.exp(-a))),
      ];
    }
    return [
      "Mean = " + fmt(sum(x)) + " / " + n + " = " + fmt(mean(x)),
      "Squared deviations → " + sequence(x.map((v) => sq(v - mean(x)))),
      "Population variance = " + fmt(variance(x)),
    ];
  }
  let i;
  const run = () => {
    try {
      q("answer").textContent = calc(
        i,
        values(q("a").value),
        q("b").parentElement.hidden ? [] : values(q("b").value),
      ).join("\n");
    } catch (e) {
      q("answer").textContent = e.message;
    }
  };
  q("topic").onchange = () => {
    i = q("topic").selectedIndex;
    q("hint").textContent = hints[i];
    q("a").value = inputs[i];
    q("b").value = i === 7 ? "1 5" : "2 4 3 6";
    q("b").parentElement.hidden = ![0, 3, 4, 7, 10].includes(i);
    run();
  };
  q("topic").onchange();
  r.querySelector("button").onclick = run;
}
function stress(r, q) {
  r.innerHTML =
    '<h2>Overfitting laboratory</h2><p>Fit polynomial ridge regression to y = sin(πx) + noise. Each change refits the model on the same seeded sequence. The validation set contains 120 independent draws.</p><article><div class="gridF">' +
    [
      ["n", "Training rows", 12, 300, 32, 1],
      ["degree", "Degree", 1, 12, 8, 1],
      ["noise", "Noise σ", 0, 1, 0.25, 0.05],
      ["penalty", "Log₁₀ penalty", -8, 2, -5, 0.5],
    ]
      .map(
        ([k, s, a, b, v, t]) =>
          `<label>${s} <output id="v${k}"></output><input type="range" id="${k}" min="${a}" max="${b}" step="${t}" value="${v}"></label>`,
      )
      .join("") +
    '</div><div id="curve"></div><button id="repeat">Repeat with 20 training samples</button><p id="variance"></p></article>';
  const run = (repeat = false) => {
    const [n, d, noise, log] = ["n", "degree", "noise", "penalty"].map(
      (k) => +(q("v" + k).textContent = q(k).value),
    );
    const make = (count, seed) =>
      Array.from({ length: count }, () => {
        const rand = () =>
          ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) + 0.5) /
          4294967296;
        let x = 2 * rand() - 1;
        return [
          x,
          Math.sin(Math.PI * x) +
            noise *
              Math.sqrt(-2 * Math.log(rand())) *
              Math.cos(2 * Math.PI * rand()),
        ];
      });
    const basis = (x, p) => Array.from({ length: p + 1 }, (_, j) => x ** j);
    const fit = (data, p) => {
      let X = new Matrix(data.map(([x]) => basis(x, p))),
        T = X.transpose(),
        G = T.mmul(X);
      for (let j = 1; j <= p; j++) G.set(j, j, G.get(j, j) + 10 ** log);
      const w = solve(
        G,
        T.mmul(Matrix.columnVector(data.map((z) => z[1]))),
        true,
      ).to1DArray();
      return (x) => sum(w.map((v, i) => v * x ** i));
    };
    let train = make(n, 48),
      test = make(120, 20001);
    let mse = (data, f) => mean(data.map(([x, y]) => sq(y - f(x))));
    let scores = Array.from({ length: 12 }, (_, i) => {
      let f = fit(train, i + 1);
      return [i + 1, mse(train, f), mse(test, f)];
    });
    let [, a, b] = scores[d - 1],
      best = scores.reduce((a, b) => (a[2] < b[2] ? a : b));
    q("curve").innerHTML =
      "<h3>Validation MSE " +
      fmt(b) +
      " · gap " +
      fmt(b - a) +
      "</h3><p>Training MSE " +
      fmt(a) +
      ". Lowest validation error at degree " +
      best[0] +
      ". " +
      (b > best[2] * 1.2
        ? d > best[0]
          ? "Try reducing complexity. The current fit may be memorizing noise."
          : "Try a higher degree to capture curvature."
        : "Near the best validation score in this sweep.") +
      "</p>" +
      plot(
        scores.flatMap(([x, y, z]) => [
          [x, y, 0],
          [x, z, 1],
        ]),
      ) +
      "<small>Degree vs mean squared error · cyan training, pink validation. Tuning against this curve makes it unsuitable as a final test.</small><details><summary>All 12 fits</summary>" +
      table(["Degree", "Train", "Validation"], scores) +
      "</details>";
    q("variance").textContent = "";
    if (repeat) {
      let fs = Array.from({ length: 20 }, (_, i) =>
        fit(make(n, 7001 + i * 831), d),
      );
      let grid = test.map(([x]) => fs.map((f) => f(x)));
      q("variance").textContent =
        "Mean squared bias " +
        fmt(
          mean(
            grid.map((v, i) => sq(mean(v) - Math.sin(Math.PI * test[i][0]))),
          ),
        ) +
        " · prediction variance " +
        fmt(mean(grid.map(variance))) +
        " · irreducible variance " +
        fmt(noise ** 2) +
        ". Estimated across 20 fits at fixed validation inputs.";
    }
  };
  r.oninput = () => run();
  q("repeat").onclick = () => run(true);
  run();
}
function data(r, q) {
  r.innerHTML =
    '<h2>HTML table extractor</h2><p>Paste a permitted table, including its header. No remote scraping or script execution. Use rectangular tables without merged cells.</p><article><textarea id="markup" aria-label="HTML table"></textarea><div class="switch"><button id="extract">Extract rows</button><button id="csv">Save CSV</button><button id="use" class="primary">Clean & train →</button></div><div id="preview"></div></article>';
  q("markup").value =
    "<table>\n<tr><th>Distance</th><th>Weight</th><th>Fare</th></tr>\n" +
    Array.from(
      { length: 45 },
      (_, i) =>
        `<tr><td>${i + 1}</td><td>${i === 4 ? "" : (i % 6) + 1}</td><td>${100 + 8 * i + 20 * (i % 6)}</td></tr>`,
    ).join("\n") +
    "\n</table>";
  let csv, ok;
  const extract = () => {
    try {
      const html = q("markup").value;
      requireThat(
        html.length <= 1500000,
        "Paste less than 1.5 million characters.",
      );
      const t = document.createElement("template");
      t.innerHTML = html;
      const rows = Array.from(
        t.content.querySelector("table")?.rows || [],
        (row) =>
          Array.from(row.cells, (c) => {
            requireThat(
              c.rowSpan === 1 && c.colSpan === 1,
              "Remove merged cells.",
            );
            return c.textContent.trim();
          }),
      );
      requireThat(
        rows.length >= 2 &&
          rows[0].length > 1 &&
          rows.every((x) => x.length === rows[0].length),
        "Include a table with a header and equal-width rows.",
      );
      csv = rows
        .map((row) =>
          row.map((x) => '"' + x.replaceAll('"', '""') + '"').join(","),
        )
        .join("\n");
      ok = rows.length >= 31 && rows.length <= 10001 && rows[0].length <= 65;
      q("preview").innerHTML =
        "<p>" +
        (rows.length - 1) +
        " rows · " +
        rows.flat().filter((x) => !x).length +
        " empty cells · " +
        (rows.length -
          1 -
          new Set(rows.slice(1).map((x) => JSON.stringify(x))).size) +
        " duplicate rows. Preview up to 10 rows.</p>" +
        table(rows[0], rows.slice(1, 11));
      q("csv").disabled = false;
      q("use").disabled = !ok;
      if (!ok)
        q("preview").append(
          "Training needs 30–10,000 data rows and at most 65 columns.",
        );
    } catch (e) {
      q("preview").textContent = e.message;
      q("use").disabled = q("csv").disabled = true;
    }
  };
  q("markup").oninput = () => {
    q("use").disabled = q("csv").disabled = true;
    q("preview").textContent = "Extract again to refresh.";
  };
  q("extract").onclick = extract;
  q("csv").onclick = () =>
    save(
      "extracted.csv",
      csv.replace(/(^|,|\n)"(?=[=+@-](?!\d))/g, "$1\"'"),
      "text/csv",
    );
  q("use").onclick = () => {
    sessionStorage.labTable = csv;
    location.hash = "train/table";
  };
  extract();
}
function media(r, q) {
  r.innerHTML = `<h2>Text & image representation</h2><article><h3>From words to vectors</h3><p>Each line is a document. Change a word or repeat it to compare counts with TF-IDF. The final line is the query.</p><textarea id="docs" aria-label="Documents">machine learning uses data
deep learning uses neural networks
machine learning models</textarea><div id="vectors"></div></article>
 <div class="duo"><article><h3>Spam classifier</h3><p>Multinomial Naive Bayes · eight teaching messages · equal priors · add-one smoothing. Unknown words are ignored. This tiny model is for illustration.</p><label>Test message<input id="sms" value="claim free prize"></label><output id="spam"></output></article>
 <article><h3>Image to pixel matrix</h3><p>Choose a picture to resize locally to 8 × 8 pixels. Brightness = 0.299R + 0.587G + 0.114B.</p><input type="file" id="image" aria-label="Image" accept="image/png,image/jpeg,image/webp"><canvas id="pixels" width="8" height="8" style="width:144px;image-rendering:pixelated"></canvas><div id="matrix"></div><a href="#train/Digits">Train on the 64-feature Digits dataset →</a></article></div>`;
  const tokens = (s) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [],
    count = (d, w) => d.filter((x) => x === w).length;
  q("docs").oninput = () => {
    let docs = q("docs")
        .value.slice(0, 5000)
        .split("\n")
        .filter(Boolean)
        .slice(0, 12)
        .map(tokens),
      v = [...new Set(docs.flat())].slice(0, 60);
    let freq = docs.map((d) => v.map((w) => count(d, w)));
    let tf = freq.map((row) =>
      row.map(
        (n, j) =>
          n *
          (1 +
            Math.log(
              (1 + docs.length) / (1 + freq.filter((f) => f[j]).length),
            )),
      ),
    );
    q("vectors").innerHTML =
      "<small>Up to 12 lines, 5,000 characters and 60 terms. TF-IDF = count × [1 + ln((1 + documents)/(1 + documents containing term))].</small><h4>Bag of words</h4>" +
      table(v, freq) +
      "<h4>TF-IDF · raw weights</h4>" +
      table(v, tf);
    if (tf.length > 1) {
      let last = tf.at(-1);
      let sims = tf
        .slice(0, -1)
        .map((row, i) => [
          i + 1,
          sum(row.map((x, j) => x * last[j])) /
            (Math.hypot(...row) * Math.hypot(...last) || 1),
        ]);
      q("vectors").innerHTML += table(
        ["Document", "Cosine similarity to query"],
        sims,
      );
    }
  };
  q("docs").oninput();
  const groups = [
      "free prize claim now win money free offer click claim cash winner prize now",
      "class today meeting tomorrow send notes please lecture time today project meeting room",
    ].map(tokens),
    v = new Set(groups.flat());
  q("sms").oninput = () => {
    let known = tokens(q("sms").value).filter((x) => v.has(x)),
      s = groups.map((d) =>
        sum(
          known.map((w) => Math.log((count(d, w) + 1) / (d.length + v.size))),
        ),
      );
    q("spam").textContent = known.length
      ? "Spam probability " +
        fmt(1 / (1 + Math.exp(s[1] - s[0]))) +
        " · evidence from " +
        known.join(", ")
      : "No known words. Both classes stay at 0.5.";
  };
  q("sms").oninput();
  const ctx = q("pixels").getContext("2d");
  function pixels() {
    let img = ctx.getImageData(0, 0, 8, 8),
      p = img.data;
    let rows = Array.from({ length: 8 }, (_, i) =>
      Array.from({ length: 8 }, (_, j) => {
        let n = 4 * (i * 8 + j);
        return (p[n] =
          p[n + 1] =
          p[n + 2] =
            Math.round(0.299 * p[n] + 0.587 * p[n + 1] + 0.114 * p[n + 2]));
      }),
    );
    ctx.putImageData(img, 0, 0);
    q("matrix").innerHTML = table([1, 2, 3, 4, 5, 6, 7, 8], rows);
  }
  ctx.fillRect(0, 0, 8, 8);
  ctx.fillStyle = "white";
  ctx.fillRect(1, 1, 6, 1);
  for (let j = 1; j < 7; j++) ctx.fillRect(Math.round(6 - j * 0.6), j, 1, 1);
  pixels();
  q("image").onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f) return;
      requireThat(f.size <= 5000000, "Choose a smaller file.");
      let im = await createImageBitmap(f);
      ctx.clearRect(0, 0, 8, 8);
      ctx.drawImage(im, 0, 0, 8, 8);
      im.close();
      pixels();
    } catch {
      q("matrix").textContent = "Choose a PNG, JPEG or WebP under 5 MB.";
    }
  };
}
function viva(r, q) {
  const bank = [
    ...terms.map((t) => ({
      topic: t.id,
      prompt: "Explain " + t.name + " and give an example.",
      answer: t.definition + " " + t.example,
    })),
    ...lessons.flatMap((l, i) => [
      { topic: i, prompt: l[4], answer: l[6], key: l[5] },
      { topic: i, prompt: book[i][4], answer: book[i][6], key: book[i][5] },
      {
        topic: i,
        prompt: "Show the main calculation for " + l[0] + ".",
        answer: book[i][2],
      },
    ]),
  ];
  r.innerHTML = `<h2>Viva centre</h2><p>${bank.length} practice prompts · explain concepts aloud or enter numerical answers. Conceptual responses are self-assessed. Scores last until you leave.</p>
 <article><div class="gridF"><label>Topic<select id="scope"><option value="">All topics</option>${lessons.map((l, i) => '<option value="' + i + '">' + esc(l[0]) + "</option>").join("")}<option value="extra">Additional algorithms</option></select></label><label>Session<select id="kind"><option>Mixed practice</option><option>Numerical only</option><option>5-minute mock viva</option><option>Retry weak topics</option></select></label></div>
 <button id="begin" class="primary">Start round</button> <output id="timer"></output><div id="question"></div><div id="stats"></div></article>`;
  let deck = [],
    n = 0,
    answers = [],
    timer,
    session = 0;
  const topic = (t) => lessons[t]?.[0] || String(t);
  function stats() {
    const weak = [
      ...new Set(answers.filter((x) => !x.ok).map((x) => topic(x.t))),
    ];
    q("stats").textContent =
      "Correct " +
      answers.filter((x) => x.ok).length +
      " / " +
      answers.length +
      (weak.length ? " · Review " + weak.join(", ") : "");
  }
  function show() {
    const x = deck[n],
      turn = ++session;
    if (!x) {
      clearInterval(timer);
      q("question").textContent = n
        ? "Round complete. Start a new round to keep practising."
        : "No matching questions. Choose another topic or session.";
      return;
    }
    q("question").innerHTML =
      `<h3>${n + 1} / ${deck.length} · ${esc(topic(x.topic))}</h3><p>${esc(x.prompt)}</p><textarea id="response" placeholder="${x.key === undefined ? "Explain your reasoning" : "Enter one number"}" aria-label="Your response"></textarea><button id="check">Check & reveal</button><div id="solution"></div><p><button id="ai">Generate AI follow-up</button></p><small>Sends only this course prompt to Qwen on AlgoVerse’s server. Your answer stays here. Verify AI output.</small><p id="follow"></p>`;
    q("ai").onclick = async () => {
      q("ai").disabled = true;
      q("follow").textContent = "Preparing question…";
      try {
        let res = await fetch("/api/tutor", {
          method: "POST",
          credentials: "omit",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question:
              "Ask one brief follow-up viva question, without an answer, about this machine learning prompt. " +
              x.prompt,
            cloudConsent: true,
          }),
        });
        let a = await res.json();
        if (!a.answer) throw Error();
        if (turn === session) q("follow").textContent = a.answer;
      } catch {
        if (turn === session)
          q("follow").textContent =
            "Offline prompt · How would a change in the data affect this conclusion? Give a numerical example.";
      }
    };
    q("check").onclick = () => {
      let v = q("response").value.trim(),
        numeric = x.key !== undefined,
        ok =
          v !== "" &&
          Number.isFinite(+v) &&
          Math.abs(+v - x.key) <= Math.max(0.001, Math.abs(x.key) * 0.001);
      q("check").disabled = true;
      q("response").disabled = true;
      q("solution").innerHTML =
        "<p>" +
        esc(
          (numeric
            ? ok
              ? "Correct. "
              : "Expected " + fmt(x.key) + ". "
            : "") + x.answer,
        ) +
        "</p>" +
        (numeric
          ? '<button id="next">Next</button>'
          : '<button id="yes">I explained this</button> <button id="no">Review later</button>');
      function record(pass) {
        answers.push({ t: x.topic, ok: pass });
        stats();
      }
      function next() {
        n++;
        show();
      }
      if (numeric) {
        record(ok);
        q("next").onclick = next;
      } else {
        q("yes").onclick = () => {
          record(true);
          next();
        };
        q("no").onclick = () => {
          record(false);
          next();
        };
      }
    };
  }
  q("begin").onclick = () => {
    clearInterval(timer);
    q("timer").textContent = "";
    let scope = q("scope").value,
      k = q("kind").selectedIndex;
    deck = bank.filter(
      (x) =>
        (!scope ||
          String(x.topic) === scope ||
          (scope === "extra" && !lessons[x.topic])) &&
        (k !== 1 || x.key !== undefined) &&
        (k !== 3 || answers.some((a) => !a.ok && a.t === x.topic)),
    );
    for (let i = deck.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    n = 0;
    deck = deck.slice(0, 10);
    answers = [];
    stats();
    show();
    if (k === 2 && deck.length) {
      const end = Date.now() + 300000;
      timer = setInterval(() => {
        let left = Math.ceil((end - Date.now()) / 1000);
        q("timer").textContent = Math.max(left, 0) + " seconds left";
        if (left <= 0) {
          clearInterval(timer);
          session++;
          q("question").textContent = "Time is up. Review your results below.";
        }
      }, 500);
    }
  };
  q("begin").click();
  return () => {
    clearInterval(timer);
    session++;
  };
}
function portfolio(r, q) {
  const projects = [
    [
      "SmartStock-AI",
      "Will we run out?",
      "Compare sales velocity with replenishment lead time. A missed shortage costs a sale.",
      "Stockout",
      "Train a stockout classifier",
    ],
    [
      "Deadstock-Detective",
      "What is sitting idle?",
      "Study the opposite risk. Rank inventory for review and measure the PKR tied up in slow stock.",
      "Retail",
      "Train on simulated inventory",
    ],
    [
      "Iris_Flower_ML",
      "Which species is it?",
      "Revisit the original classification project using three classes, fold variation and test errors.",
      "Iris",
      "Compare classifiers",
    ],
    [
      "NEXORA-Smart-Living",
      "How much energy?",
      "Connect appliance choices to energy consumption. Model daily solar generation from weather and panel capacity.",
      "Solar",
      "Predict solar output",
    ],
    [
      "Smart-GPA-Calculator",
      "Calculation or prediction?",
      "A GPA calculator applies credit weights. Compare that fixed calculation with uncertain predictions on synthetic student records.",
      "Students",
      "Model student outcomes",
    ],
  ];
  r.innerHTML =
    '<h2>From code to decisions</h2><p>Projects by Zainab Akram, including team work with Rebiya Ismail on DeadStock Detective. GitHub links open the original work. The lab exercises are independent teaching examples using synthetic data except for Iris.</p><div class="duo">' +
    projects
      .map(
        ([repo, title, desc, id, cta]) =>
          `<article><div class="eyebrow">${repo}</div><h3>${title}</h3><p>${desc}</p><div class="switch"><a href="#train/${id}">${cta} →</a><a href="https://github.com/zainabakramrao18/${repo}" rel="noopener" target="_blank">GitHub ↗</a></div></article>`,
      )
      .join("") +
    `<article><div class="eyebrow">Inventory decision</div><h3>Shortage or excess?</h3><div class="gridF"><label>Stock<input id="stock" type="number" min="0" value="96"></label><label>Daily demand<input id="daily" type="number" min="0" value="3"></label><label>Lead days<input id="lead" type="number" min="0" value="8"></label><label>PKR per unit<input id="cost" type="number" min="0" value="250"></label></div><output id="inventory"></output><p>Planning rule · compare stock with lead-time demand and a 30-day buffer. Assumes constant demand and no inbound deliveries.</p><a href="#inventory">Explore the original DeadStock results →</a></article>
 <article><h3>Multan mango quality</h3><label>Fruit without visible defects (%)<input id="clean" type="range" value="92"></label><label>Days in transit<input id="days" type="range" max="12" value="3"></label><output id="fruit"></output><p>Teaching estimate · sound share × 0.96ᵈᵃʸˢ, assuming 4% daily spoilage. Quality needs actual inspection.</p><a href="#train/Harvest">Train a crop yield model →</a></article>
 <article><h3>Inventory anomaly detector</h3><label>Historical weekly units<input id="historyUnits" value="16 19 20 20 21 24 25"></label><label>New observation<input id="currentUnits" type="number" value="62"></label><output id="anomaly"></output><p>Robust z = 0.6745 × (new − median) / median absolute deviation. Inspect absolute scores above 3.5 for entry errors or promotions.</p></article>
 <article><h3>Electricity bill</h3><label>Daily consumption (kWh)<input id="power" type="number" value="12" min="0"></label><label>Assumed PKR per kWh<input id="rate" type="number" value="45" min="0"></label><output id="bill"></output><p>30-day flat rate illustration. Taxes, fixed charges and tariff slabs excluded.</p><a href="#project">Explore energy forecasting →</a></article></div>
 <div class="switch"><a href="#train/Housing">House price regression</a><a href="#train/Customers">Customer segments</a><a href="#train/media">Spam detection</a><a href="#train/Digits">Handwritten digits</a></div>`;
  r.oninput = () => {
    const [stock, daily, lead, cost, clean, days, power, rate] = [
      "stock",
      "daily",
      "lead",
      "cost",
      "clean",
      "days",
      "power",
      "rate",
    ].map((id) => Math.max(0, +q(id).value));
    let net = stock - daily * lead,
      excess = Math.max(0, net - 30 * daily);
    q("inventory").textContent = !daily
      ? "No recent demand. Check availability and history."
      : net < 0
        ? "Short by " + fmt(-net) + " units at delivery"
        : excess
          ? "Review " +
            fmt(excess) +
            " excess units · PKR " +
            fmt(excess * cost)
          : "Covered through delivery · " + fmt(net) + " units left";
    try {
      const median = (xs) => {
        const a = xs.slice().sort((x, y) => x - y);
        return (
          (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2
        );
      };
      let hist = values(q("historyUnits").value),
        m = median(hist),
        mad = median(hist.map((t) => Math.abs(t - m))),
        z = (0.6745 * (+q("currentUnits").value - m)) / mad;
      q("anomaly").textContent = mad
        ? "Score " +
          fmt(z) +
          (Math.abs(z) > 3.5
            ? " · Review unusual volume"
            : " · Within threshold")
        : "No dispersion. Inspect manually.";
    } catch (e) {
      q("anomaly").textContent = e.message;
    }
    q("fruit").textContent =
      clean +
      "% sound at dispatch → " +
      fmt(clean * 0.96 ** days) +
      "% expected sound after " +
      days +
      " days";
    q("bill").textContent =
      "Estimated energy charge · PKR " + fmt(power * 30 * rate);
  };
  r.oninput();
}
export function extras(root, id) {
  return { math, data, media, viva, stress, portfolio }[id](root, (k) =>
    root.querySelector("#" + k),
  );
}

export function topicFinder() {
  const dial = document.createElement("dialog");
  dial.className = "finder";
  dial.innerHTML =
    '<form method="dialog"><button>Close ×</button></form><label>Search topics and tools<input type="search" aria-label="Search topics and tools" placeholder="Try PCA, tree, or viva"></label><div></div>';
  document.body.append(dial);
  const input = dial.querySelector("input"),
    matches = dial.querySelector("div");
  const links = [
    ["Train ML and compare models", "train"],
    ["Math solver", "train/math"],
    ["Viva centre", "train/viva"],
    ["Data acquisition", "train/data"],
    ["Bias and variance", "train/stress"],
    ["Project gallery", "train/portfolio"],
    ["TF-IDF and pixel matrices", "train/media"],
    ...lessons.map(([name], i) => [name, "learn/" + i]),
    ...terms
      .filter((t) => lessons[t.id])
      .map((t) => [[t.name, ...t.aliases].join(" · "), "learn/" + t.id]),
  ];
  function search() {
    matches.innerHTML =
      links
        .filter(([n]) =>
          n.toLowerCase().includes(input.value.toLowerCase().trim()),
        )
        .slice(0, 35)
        .map(([n, h]) => '<a href="#' + h + '">' + esc(n) + "</a>")
        .join("") || "No matching lesson.";
  }
  input.oninput = search;
  matches.onclick = () => dial.close();
  function open() {
    input.value = "";
    search();
    dial.showModal();
    input.focus();
  }
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      open();
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-finder]")) open();
  });
}
