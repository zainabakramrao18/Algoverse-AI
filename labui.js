import Papa from "papaparse";
import { mean, sd, profile, iris, evaluate, curves, numeric } from "./research";
import "./research.css";
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmt = (v) =>
  v == null ? "—" : typeof v === "number" ? Number(v.toFixed(4)) : esc(v);
const table = (h, rows) =>
  '<div class="scroll"><table><thead><tr>' +
  h.map((x) => "<th>" + esc(x) + "</th>").join("") +
  "</tr></thead><tbody>" +
  rows
    .map(
      (a) =>
        "<tr>" + a.map((v) => "<td>" + fmt(v) + "</td>").join("") + "</tr>",
    )
    .join("") +
  "</tbody></table></div>";
const stats = (o) =>
  '<div class="stats">' +
  Object.entries(o)
    .map(
      ([k, v]) =>
        "<div><small>" +
        esc(k) +
        "</small><strong>" +
        fmt(v) +
        "</strong></div>",
    )
    .join("") +
  "</div>";
const line = (a, b, color = "var(--mint)") =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="2"/>`;
function chart(title, series, dots = false, unit = false) {
  const clean = series.map((a) => a.filter((r) => r.every(Number.isFinite))),
    all = clean.flat();
  if (!all.length) return "";
  const bounds = (j) =>
    unit
      ? [0, 1]
      : [Math.min(...all.map((r) => r[j])), Math.max(...all.map((r) => r[j]))];
  const [l, h] = bounds(0),
    [b, t] = bounds(1),
    x = (v) => 45 + (248 * (v - l)) / (h - l || 1),
    y = (v) => 140 - (124 * (v - b)) / (t - b || 1);
  return `<figure><figcaption>${esc(title)}</figcaption><svg viewBox="0 0 315 166" role="img" aria-label="${esc(title)}"><path d="M45 12V140H295" stroke="var(--sub)" fill="none"/><g font-size="10" fill="currentColor"><text x="1" y="18">${fmt(t)}</text><text x="1" y="139">${fmt(b)}</text><text x="45" y="157">${fmt(l)}</text><text x="294" y="157" text-anchor="end">${fmt(h)}</text></g>${b < 0 && t > 0 ? line([45, y(0)], [294, y(0)], "var(--line)") : ""}${clean
    .map((a, i) => {
      const color = i ? "var(--blue)" : "var(--mint)";
      return dots
        ? a
            .map(
              ([u, v]) =>
                `<circle cx="${x(u)}" cy="${y(v)}" r="3" fill="${color}" opacity=".7"><title>${fmt(u)}, ${fmt(v)}</title></circle>`,
            )
            .join("")
        : `<polyline points="${a.map(([u, v]) => [x(u), y(v)].join(",")).join(" ")}" stroke="${color}" stroke-width="2" fill="none"/>`;
    })
    .join("")}</svg></figure>`;
}
const select = (id, title, opts) =>
  `<label>${title}<select id="${id}">${opts.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select></label>`;
const number = (id, title, v, min, max, step = 1) =>
  `<label>${title}<input type="number" id="${id}" value="${v}" min="${min}" max="${max}" step="${step}" required></label>`;
const btn = (id, s) => `<button type="button" id="${id}">${s}</button>`;
function download(name, s) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([s], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function explore(rows, c) {
  const js = [...c.cols, c.target],
    profiles = js.map((j) => profile(rows, j)),
    nums = js.filter((j, i) => profiles[i].num && profiles[i].a.length);
  const corr = (j, k) => {
    const a = rows.filter((r) => numeric(r[j]) && numeric(r[k])),
      x = a.map((r) => +r[j]),
      y = a.map((r) => +r[k]),
      u = mean(x),
      v = mean(y);
    return mean(x.map((z, i) => (z - u) * (y[i] - v))) / (sd(x) * sd(y));
  };
  return (
    table(
      ["Column", "Type", "Missing", "Unique", "Mean", "SD", "IQR flags"],
      profiles.map((p, i) => [
        c.names[js[i]],
        p.num ? "Numeric" : "Category",
        p.missing,
        p.levels.length,
        ...(p.num && p.a.length
          ? [mean(p.a), sd(p.a), p.out]
          : [null, null, null]),
      ]),
    ) +
    "<details><summary>Box plots & Pearson correlation • complete pairs</summary>" +
    profiles
      .map((p, i) => {
        if (!p.num || !p.a.length) return "";
        const [a, l, m, h, b] = p.box,
          x = (z) => 10 + (280 * (z - a)) / (b - a || 1);
        return `<small>${esc(c.names[js[i]])} · min / Q1 / median / Q3 / max · ${p.box.map(fmt).join(" / ")}</small><svg viewBox="0 0 300 24">${line([10, 12], [x(b), 12])}<rect x="${x(l)}" y="3" width="${x(h) - x(l)}" height="18" fill="var(--blue)"/>${line([x(m), 1], [x(m), 23], "var(--text)")}</svg>`;
      })
      .join("") +
    '<div class="scroll"><table><tr><th>r</th>' +
    nums.map((j) => "<th>" + esc(c.names[j]) + "</th>").join("") +
    "</tr>" +
    nums
      .map(
        (j) =>
          "<tr><th>" +
          esc(c.names[j]) +
          "</th>" +
          nums
            .map((k) => {
              let r = corr(j, k);
              return Number.isFinite(r)
                ? `<td style="background:color-mix(in srgb,var(--${r < 0 ? "blue" : "mint"}) ${Math.abs(r) * 45}%,transparent)">${fmt(r)}</td>`
                : "<td>—</td>";
            })
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table></div><p>Mint indicates positive correlation, blue negative. Undefined values appear as dashes. Review target proxies and identifiers before fitting.</p>" +
    (nums.length >= 2
      ? chart(
          c.names[nums[0]] + " × " + c.names[nums[1]],
          [
            rows
              .filter((r) => nums.slice(0, 2).every((j) => numeric(r[j])))
              .map((r) => nums.slice(0, 2).map((j) => +r[j])),
          ],
          true,
        )
      : "") +
    "</details>"
  );
}
export function research(root) {
  const q = (id) => root.querySelector("#" + id),
    v = (id) => q(id).value;
  let rows,
    names,
    source,
    history = [],
    last,
    seen = false;
  root.innerHTML = `<div class="research"><div class="eyebrow">MATH 461 / Applied research</div><h2>Experiment studio</h2><p>Can a few measurements flag a specimen for review? Start with Fisher’s Iris data or bring a CSV. Train locally, compare on five folds, then reveal the reserved test set once.</p>
 <div class="row">${btn("original", "Iris · 150 specimens")}${btn("messy", "Try a messy copy")}${btn("reg", "Predict petal width")}${btn("retail", "DeadStock · simulated PKR")}<a class="accent" href="#detective">ML Detective ↗</a><a class="accent" href="#methods">Methods ↗</a></div>
 <div class="layout"><article><form id="params"><h3>01 · Prepare</h3><label>CSV · header required, ≤ 1 MB<input id="upload" type="file" accept=".csv"></label><small>30–1,500 rows · up to 24 columns. Independent observations only.</small><div id="settings"></div>
 ${select("fill", "Missing numeric values", [
   ["median", "Median"],
   ["mean", "Mean"],
   ["mode", "Mode"],
   ["drop", "Drop incomplete rows"],
 ])}
 ${select("scale", "Scaling", [
   ["z", "Standardize"],
   ["minmax", "Min–max"],
   ["none", "None"],
 ])}
 <label><input type=checkbox id="dedup" checked> Remove exact duplicate rows</label>
 <h3>02 · Model</h3>${select("model", "Estimator", [
   ["gradient", "Gradient descent"],
   ["knn", "Nearest neighbors"],
   ["mean", "Constant mean"],
 ])}
 <div class="fields">${number("k", "Neighbors", 5, 1, 9)}${number("rate", "Learning rate", 0.1, 0.0001, 2, 0.0001)}${number("epochs", "Epochs", 80, 1, 300)}${number("lambda", "L2 penalty", 0.01, 0, 10, 0.001)}${number("threshold", "Threshold", 0.5, 0, 1, 0.01)}${number("seed", "Fold seed", 42, 1, 99999)}</div>
 <small>k applies to neighbors. Rate, epochs and L2 control gradient descent. Threshold applies to classification.</small>
 <label>Hypothesis<textarea id="hyp" placeholder="Scaling will improve neighbor distances."></textarea></label>
 <button class="primary">Run five folds</button></form><p role="alert" id="error"></p></article>
 <div><article id="quality"></article><div id="results"></div><article><h3>Experiment notebook</h3><small>Export before switching datasets or leaving. The notebook is temporary.</small><div id="history"></div>${btn("export", "Download notebook JSON")}</article></div></div></div>`;
  function invalidate() {
    if (last)
      q("quality").innerHTML =
        "<h3>" +
        esc(source) +
        "</h3>" +
        table(names, rows.slice(0, 5)) +
        "<small>Raw preview. Rerun to refresh transformations.</small>";
    last = null;
    q("results").innerHTML =
      "<article>Settings changed. Run five folds to refresh all results.</article>";
    q("error").textContent = "";
  }
  function fields() {
    const target = +v("target"),
      labels = [...new Set(rows.map((r) => r[target]).filter(Boolean))];
    q("features").innerHTML =
      "<small>Use · force categorical</small>" +
      names
        .map((n, j) =>
          j === target
            ? ""
            : `<label><input type=checkbox name="col" value="${j}" checked> <input type=checkbox name="cat" value="${j}" aria-label="Encode ${esc(n)} as categorical"> ${esc(n)}</label>`,
        )
        .join("") +
      (labels.length === 2
        ? select(
            "positive",
            "Positive label",
            labels
              .sort()
              .reverse()
              .map((t) => [t, t]),
          )
        : "<small>Use two distinct labels for classification or numeric values for regression.</small>");
    q("quality").innerHTML =
      "<h3>" +
      esc(source) +
      "</h3>" +
      table(names, rows.slice(0, 5)) +
      "<small>First five raw rows. Run to see development statistics.</small>";
    invalidate();
  }
  function load(n, r, label, binary = true) {
    rows = r;
    names = n;
    source = label;
    seen = false;
    history = [];
    q("history").innerHTML = "";
    q("settings").innerHTML =
      select(
        "target",
        "Target",
        names.map((s, j) => [j, s]),
      ) +
      select("task", "Task", [
        ["binary", "Binary classification"],
        ["reg", "Regression"],
      ]) +
      '<div id="features"></div>';
    q("target").value = names.length - 1;
    q("task").value = binary ? "binary" : "reg";
    q("target").onchange = fields;
    fields();
  }
  const labels = [
    "Sepal length",
    "Sepal width",
    "Petal length",
    "Petal width",
    "Species group",
  ];
  function demo(kind) {
    q("params").reset();
    q("dedup").checked = kind === "messy";
    if (kind === "retail") {
      load(
        ["Units", "Unit cost PKR", "Prior 30d sales", "Days idle", "Next 30d"],
        retailSample(),
        "DeadStock · synthetic SKUs",
      );
    } else if (kind === "reg")
      load(
        labels.slice(0, 4),
        iris.map((r) => r.slice(0, 4)),
        "Iris · width in cm",
        false,
      );
    else if (kind === "messy") {
      const a = iris.map((r, i) => [
        i % 13 ? r[0] : "",
        i === 12 ? "80" : r[1],
        r[2],
        r[3],
        ["North", "South", "West"][i % 3],
        r[4],
      ]);
      load(
        [...labels.slice(0, 4), "Mock site", labels[4]],
        [...a, ...a.slice(0, 6)],
        "Iris · injected missing values, duplicates, extreme measurement and fictional sites",
      );
    } else load(labels, iris, "Iris · virginica screening");
    run();
  }
  q("upload").onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      if (f.size > 1048576) throw Error("File exceeds 1 MB.");
      const p = Papa.parse(await f.text(), { skipEmptyLines: "greedy" }),
        [n, ...r] = p.data.map((row) => row.map((x) => x.trim()));
      if (
        p.errors.length ||
        !n ||
        n.length < 2 ||
        n.length > 24 ||
        r.length < 30 ||
        r.length > 1500 ||
        n.some((x) => !x) ||
        new Set(n).size !== n.length ||
        r.some((a) => a.length !== n.length)
      )
        throw Error(
          "Check CSV dimensions, unique headers and consistent row lengths.",
        );
      load(
        n,
        r,
        f.name,
        new Set(r.map((a) => a.at(-1)).filter(Boolean)).size === 2,
      );
    } catch (err) {
      q("error").textContent = err.message;
    }
  };
  function run(final = false) {
    try {
      const selected = (name) =>
        Array.from(
          root.querySelectorAll("input[name=" + name + "]:checked"),
          (a) => +a.value,
        );
      const c = {
        source,
        names,
        cols: selected("col"),
        cat: selected("cat"),
        target: +v("target"),
        binary: v("task") === "binary",
        positive: q("positive")?.value,
        fill: v("fill"),
        scale: v("scale"),
        model: v("model"),
        dedup: q("dedup").checked,
      };
      for (let id of ["seed", "k", "rate", "epochs", "lambda", "threshold"])
        c[id] = +v(id);
      if (!c.cols.length) throw Error("Select at least one predictor.");
      if (c.binary && c.positive === undefined)
        throw Error("Choose a target with exactly two labels.");
      if (
        !c.binary &&
        rows.some((r) => r[c.target] !== "" && !numeric(r[c.target]))
      )
        throw Error("Regression needs numeric targets.");
      c.y = (r) =>
        c.binary ? Number(r[c.target] === c.positive) : Number(r[c.target]);
      let clean = rows.filter(
        (r) =>
          r[c.target] !== "" &&
          (c.fill !== "drop" || c.cols.every((j) => r[j] !== "")),
      );
      const unique = [
          ...new Map(clean.map((r) => [JSON.stringify(r), r])).values(),
        ],
        dupes = clean.length - unique.length;
      if (c.dedup) clean = unique;
      const a = evaluate(clean, c, final),
        { m, dev, test, train, val, pairs, metric, stats: s, scores } = a;
      const risk = c.cols.filter(
        (j) =>
          dev.every((r) => r[j] === r[c.target]) ||
          /^(id|index|record.?id|name)$/i.test(names[j]),
      );
      q("quality").innerHTML =
        "<h3>" +
        esc(source) +
        "</h3>" +
        stats({
          Raw: rows.length,
          Duplicates: dupes,
          Omitted: rows.length - clean.length,
          Development: dev.length,
          Reserved: test.length,
        }) +
        (risk.length
          ? '<p role="alert">Possible leakage or ID · ' +
            esc(risk.map((j) => names[j]).join(", ")) +
            "</p>"
          : "") +
        (dupes && !c.dedup
          ? "<p>Identical rows can cross splits. Verify whether these are independent observations.</p>"
          : "") +
        (c.binary
          ? "<p>Development positives · " +
            dev.filter(c.y).length +
            " / " +
            dev.length +
            " (" +
            esc(c.positive) +
            ")</p>"
          : "") +
        explore(dev, c) +
        "<details><summary>Before and after • training rows</summary>" +
        table(names, train.slice(0, 6)) +
        table(m.names, train.slice(0, 6).map(m.apply)) +
        "<p>Categories use training modes for missing values and one-hot encoding. Unseen categories map to zeros. Constant columns use divisor 1. IQR flags use 1.5 × IQR.</p>" +
        btn("csv", "Export transformed training CSV") +
        "</details>";
      q("csv").onclick = () =>
        download(
          "training.csv",
          Papa.unparse(
            [
              [...m.names, "target"],
              ...train.map((r) => [...m.apply(r), c.y(r)]),
            ],
            { escapeFormulae: true },
          ),
        );
      const cv = mean(scores),
        bin = c.binary,
        cur = bin && curves(pairs),
        trace = m.trace(val[0]),
        knn = c.model === "knn",
        gd = c.model === "gradient";
      const preds = pairs.map(([y, p], i) => [
        i + 1,
        y,
        p,
        bin ? +(p >= c.threshold) : y - p,
      ]);
      const tag = final ? "Reserved test" : "Validation fold 1";
      const modelName = gd
        ? bin
          ? "Logistic regression"
          : "Linear regression"
        : knn
          ? "kNN"
          : "Training mean";
      const diff = bin ? a.training - s[metric] : s[metric] - a.training;
      const diagnosis =
        diff > Math.max(0.05, Math.abs(s[metric]) * 0.2)
          ? "Large generalization gap. Check variance across folds and compare a simpler fit."
          : "No large gap by this heuristic. Compare against the baseline to check underfitting.";
      last = {
        config: c,
        modelName,
        cv,
        metric,
        scores,
        tag,
        training: a.training,
        metrics: s,
        ms: m.ms,
        comparison: a.comparison,
        hypothesis: v("hyp"),
        diagnosis,
        auc: cur?.auc,
        ap: cur?.ap,
      };
      q("results").innerHTML =
        `<article><div class="eyebrow">03 / Model selection</div><h3>${modelName} · ${metric} ${bin ? "↑" : "↓"}</h3>${stats({ "Five-fold mean": cv, "Fold SD": sd(scores), "Fit time · ms": m.ms })}
 ${table(
   ["Estimator", "CV " + metric, "Fold SD"],
   a.comparison.map(([k, ...r]) => [
     k === "gradient"
       ? bin
         ? "Logistic"
         : "Linear"
       : k === "knn"
         ? "kNN · " + c.k
         : "Mean baseline",
     ...r,
   ]),
 )}
 ${btn("repeat", "Repeat across three fold seeds")}<div id='repeated'></div><details><summary>Inspect folds & learning curve</summary>${table(
   [
     "Fold",
     "Train n",
     "Validation n",
     "Train " + metric,
     "Validation " + metric,
   ],
   a.folds.map((f, j) => [
     j + 1,
     f.train.length,
     f.val.length,
     f.training,
     scores[j],
   ]),
 )}
 ${chart(
   "Training rows → " + metric + " · mint training / blue validation",
   [1, 2].map((j) => a.learning.map((r) => [r[0], r[j]])),
 )}${table(["Rows", "Training", "Validation"], a.learning)}</details>
 <p>Each model uses identical folds. The holdout uses fixed seed 42. Changing the fold seed reshuffles development data only. Fold SD measures spread, not a confidence interval.</p>
 ${final ? "<strong>Test revealed · further tuning is exploratory</strong>" : seen ? "<p>Test already viewed. Use fresh data for confirmation.</p>" : btn("reveal", "Freeze settings & reveal test")}
 </article><article><div class="eyebrow">04 / ${tag} · n = ${val.length}</div><h3>Error analysis</h3>
 ${stats(bin ? { F1: s.F1, Precision: s.Precision, Recall: s.Recall, Accuracy: s.Accuracy, "ROC AUC": cur?.auc, "Average precision": cur?.ap } : s)}
 ${
   bin
     ? `<p>Actual rows × predicted columns · select a cell to inspect records. Undefined precision, recall and F1 use zero.</p><div class="matrix">${["TN", "FP", "FN", "TP"].map((k, i) => btn("cell" + i, k + " · " + s[k.toLowerCase()])).join("")}</div>${btn("allRows", "All observations")}<p>Flag scores ≥ ${c.threshold} for review. ${s.fp + s.tp} flagged, ${s.fn} positives missed. Lower thresholds can increase review volume.</p>${
         cur
           ? '<div class="duo">' +
             chart(
               "ROC · false positive rate → recall",
               [
                 cur.roc,
                 [
                   [0, 0],
                   [1, 1],
                 ],
               ],
               false,
               true,
             ) +
             chart(
               "Precision–recall · recall → precision",
               [cur.pr],
               false,
               true,
             ) +
             "</div>"
           : "Both classes needed for curves."
       }`
     : chart(
         "Fitted value → residual (actual − fitted)",
         [pairs.map(([y, p]) => [p, y - p])],
         true,
       )
 }
 <div id="errors"></div><p>Training ${metric} ${fmt(a.training)} · gap ${fmt(diff)}. ${diagnosis}</p></article>
 <article><h3>05 · Show algorithm execution</h3><p>Browser JavaScript · from scratch · ${train.length} training rows. First evaluation row below.</p>${table(m.names, [m.apply(val[0])])}
 <p>${gd ? "Initialize at zero. Compute " + (bin ? "p = sigmoid(b + wᵀx). Minimize binary log loss" : "p = b + wᵀx. Minimize half mean squared error") + ". Update w ← w − η[Xᵀ(p − y)/n + λw]. Bias uses mean error without penalty." : knn ? "Sort Euclidean distances. Average the first k targets." : "Average all training targets."}</p>
 ${gd ? chart("Epoch → penalized training loss", [trace.slice(0, -1).map((r) => r.slice(0, 2))]) : ""}
 <label>Execution step<input type=range id="stepper" min="0" max="${trace.length - 1}" value="0"></label><div id="current"></div>${btn("next", "Next step")}${btn("end", "Final step")}
 <details><summary>All intermediate calculations</summary>${table(gd ? ["Epoch", "Loss", "Bias", ...m.names] : knn ? ["Train row", "Distance", "Target", "Running mean"] : ["Rows", "Mean"], trace)}</details>
 <p>Final score ${fmt(pairs[0][1])} · observed ${pairs[0][0]}</p>
 <label>Conclusion<textarea id="conclusion" placeholder="What evidence supports your hypothesis?"></textarea></label>${btn("save", "Record experiment")}${btn("report", "Download result JSON")}</article>`;
      q("repeat").onclick = () => {
        const records = [0, 1, 2].map((d) => {
          const r = evaluate(clean, { ...c, seed: c.seed + d });
          return [c.seed + d, mean(r.scores), sd(r.scores)];
        });
        last.repeats = records;
        q("repeated").innerHTML = table(
          ["Fold seed", "Mean " + metric, "Fold SD"],
          records,
        );
      };
      if (
        source === "DeadStock · synthetic SKUs" &&
        bin &&
        c.target === 4 &&
        c.positive === "Risk"
      ) {
        q("results").children[1].insertAdjacentHTML(
          "afterend",
          decisions(val, pairs, c),
        );
        q("queue").onclick = () =>
          download(
            "review.csv",
            Papa.unparse(
              Array.from(
                q("queue").closest("article").querySelectorAll("tr"),
                (tr) => Array.from(tr.cells, (td) => td.innerText),
              ),
              { escapeFormulae: true },
            ),
          );
      }
      const show = (arr) =>
        (q("errors").innerHTML = table(
          ["Row", "Actual", "Score", bin ? "Prediction" : "Residual"],
          arr,
        ));
      show(preds);
      if (bin) {
        q("allRows").onclick = () => show(preds);
        for (let j = 0; j < 4; j++)
          q("cell" + j).onclick = () =>
            show(preds.filter((r) => 2 * r[1] + r[3] === j));
      }
      const step = () => {
        const j = +v("stepper"),
          r = trace[j];
        const score = gd
          ? m.apply(val[0]).reduce((s, x, k) => s + x * r[k + 3], r[2])
          : r.at(-1);
        q("current").innerHTML =
          (gd
            ? "<p>z = " +
              fmt(r[2]) +
              " + " +
              m
                .apply(val[0])
                .map((x, k) => "(" + fmt(x) + " × " + fmt(r[k + 3]) + ")")
                .join(" + ") +
              " = " +
              fmt(score) +
              "</p>"
            : "") +
          stats({
            Step: j + 1,
            "Current score": gd && bin ? 1 / (1 + Math.exp(-score)) : score,
          }) +
          table(
            gd
              ? ["Epoch", "Loss", "Bias", ...m.names]
              : knn
                ? ["Train row", "Distance", "Target", "Running mean"]
                : ["Rows", "Mean"],
            [r],
          );
      };
      q("stepper").oninput = step;
      step();
      q("next").onclick = () => {
        q("stepper").value = +v("stepper") + 1;
        step();
      };
      q("end").onclick = () => {
        q("stepper").value = trace.length - 1;
        step();
      };
      if (q("reveal"))
        q("reveal").onclick = () => {
          seen = true;
          run(true);
        };
      const record = () => ({
        ...last,
        hypothesis: v("hyp"),
        conclusion: v("conclusion"),
      });
      q("report").onclick = () =>
        download(
          "experiment.json",
          JSON.stringify(
            { ...record(), preds, trace, features: m.names },
            null,
            2,
          ),
        );
      q("save").onclick = () => {
        history.push(record());
        q("history").innerHTML = table(
          [
            "Run",
            "Model",
            "Seed",
            "k",
            "η",
            "λ",
            "Scaling",
            "Threshold",
            "Metric",
            "CV",
            "Set",
            "Train",
            "Score",
            "Fit ms",
            "Conclusion",
          ],
          history.map((r, j) => [
            j + 1,
            r.modelName,
            r.config.seed,
            r.config.k,
            r.config.rate,
            r.config.lambda,
            r.config.scale,
            r.config.binary ? r.config.threshold : null,
            r.metric,
            r.cv,
            r.tag,
            r.training,
            r.metrics[r.metric],
            r.ms,
            r.conclusion,
          ]),
        );
        if (history.length > 1) {
          const prev = history.at(-2),
            curr = history.at(-1),
            key = (r) =>
              JSON.stringify([
                r.config.target,
                r.metric,
                r.config.seed,
                r.config.positive,
                r.config.dedup,
                r.config.fill === "drop",
                r.config.fill === "drop" ? r.config.cols : null,
              ]);
          const delta = curr.cv - prev.cv;
          const msg =
            key(curr) !== key(prev)
              ? "Different targets, folds or row filters. Match these before comparing."
              : "Last two runs · mean validation " +
                metric +
                " changed by " +
                fmt(delta) +
                ". " +
                (Math.abs(delta) < 1e-8
                  ? "No measured difference."
                  : (bin ? delta : -delta) > 0
                    ? "The latest run improved."
                    : "The previous run performed better.") +
                " Compare fold spread and vary one setting at a time.";
          q("history").insertAdjacentHTML("afterbegin", "<p>" + msg + "</p>");
        }
        q("history").scrollIntoView({ block: "center" });
      };
      q("error").textContent = "";
    } catch (e) {
      invalidate();
      q("error").textContent = e.message;
    }
  }
  q("params").oninput = (e) => {
    if (!["hyp", "upload"].includes(e.target.id)) invalidate();
  };
  q("params").onsubmit = (e) => {
    e.preventDefault();
    run();
  };
  for (const id of ["original", "messy", "reg", "retail"])
    q(id).onclick = () => demo(id);
  q("export").onclick = () =>
    download("notebook.json", JSON.stringify(history, null, 2));
  demo(location.hash.endsWith("/retail") ? "retail" : "original");
}
export function detective(root) {
  root.innerHTML = `<div class="research"><div class="eyebrow">ML Detective / Case 01</div><h2>The perfect training score</h2><p>Can a model memorize noisy observations? Recover a smooth signal from 36 synthetic measurements. Compare training and validation errors, then commit to a final neighborhood size.</p><article><div class="fields">${number("neighbors", "Neighbors", 1, 1, 35)}${number("noise", "Noise amplitude", 1.2, 0, 3, 0.1)}${number("count", "Training rows", 36, 36, 180)}${number("trial", "Seed", 42, 1, 9999)}</div><div id="evidence"></div>
 ${select("reason", "Why does 1-NN have zero training error?", [
   ["", "Choose a diagnosis"],
   ["scale", "The features were standardized"],
   ["self", "Each training row is its own nearest neighbor"],
   ["perfect", "It recovered the true function"],
 ])}
 ${btn("check", "Check diagnosis")}${btn("fresh", "Evaluate on fresh rows")}<p id="verdict" role=status></p></article><article><h3>More investigations</h3>
 ${[
   [
     "Leakage",
     "A target copy appears as an input. Accuracy reaches 100%.",
     "Remove the proxy, split by independent unit, then refit preprocessing within each training fold.",
   ],
   [
     "Scale",
     "A change from metres to millimetres alters a neighbor vote.",
     "Distance now overweights that coordinate. Compare standardized and raw features with identical folds.",
   ],
   [
     "Imbalance",
     "A classifier predicts no positives and reports 99% accuracy.",
     "Check prevalence, false negatives, precision and recall. Choose the threshold using validation costs.",
   ],
   [
     "Feature selection",
     "Adding random predictors reduces validation performance.",
     "Compare subsets inside training folds. Reserve the final test for one assessment.",
   ],
   [
     "Complexity",
     "Training error keeps falling as depth grows but validation error rises.",
     "Choose a shallower tree by validation and verify on independent data.",
   ],
 ]
   .map(
     ([t, p, r]) =>
       `<details><summary>${t} · ${p}</summary><p>${r}</p></details>`,
   )
   .join(
     "",
   )}<a class=accent href="#research">Investigate with a CSV →</a></article></div>`;
  const q = (id) => root.querySelector("#" + id);
  let trial = 0,
    score;
  function update() {
    if (
      !Array.from(root.querySelectorAll("input")).every((el) =>
        el.checkValidity(),
      )
    ) {
      q("evidence").textContent = "Use values within the indicated limits.";
      score = null;
      return;
    }
    let seed = +q("trial").value,
      noise = +q("noise").value,
      k = +q("neighbors").value;
    const rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    const sample = (n) =>
      Array.from({ length: n }, () => {
        const x = rand() * 6;
        return [x, Math.sin(x) + (rand() * 2 - 1) * noise];
      });
    const val = sample(100),
      train = sample(+q("count").value);
    const predict = (x, j) =>
      train
        .slice()
        .sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))
        .slice(0, j)
        .reduce((s, r) => s + r[1], 0) / j;
    const error = (a, j) =>
      Math.sqrt(mean(a.map(([x, y]) => (predict(x, j) - y) ** 2)));
    const curve = Array.from({ length: 35 }, (_, i) => [
      i + 1,
      error(train, i + 1),
      error(val, i + 1),
    ]);
    const best = curve.reduce((a, b) => (a[2] < b[2] ? a : b));
    score = () => {
      seed = (seed + ++trial * 123451) >>> 0;
      return error(sample(120), k);
    };
    q("evidence").innerHTML =
      stats({
        "Training RMSE": curve[k - 1][1],
        "Validation RMSE": curve[k - 1][2],
        "Best validation k": best[0],
      }) +
      chart(
        "k → RMSE · mint training / blue validation",
        [1, 2].map((j) => curve.map((r) => [r[0], r[j]])),
      ) +
      "<p>Small neighborhoods can follow noise. Large neighborhoods average away local structure. Find the validation minimum and explain both ends.</p>";
    q("verdict").textContent = "";
  }
  root.querySelectorAll("input").forEach((el) => (el.oninput = update));
  update();
  q("check").onclick = () =>
    (q("verdict").textContent =
      q("reason").value === "self"
        ? "Correct. New examples cannot use their own labels."
        : "Consider the distance between a training point and itself.");
  q("fresh").onclick = () => {
    if (score)
      q("verdict").textContent =
        "Fresh RMSE · " +
        fmt(score()) +
        " on 120 new rows. Record this result before changing settings.";
  };
}
export function methods(root) {
  root.innerHTML = `<div class="research"><div class="eyebrow">MATH 461 / Technical documentation</div><h2>How AlgoVerse learns</h2>
 <p>Can a student reconstruct a prediction and find where it fails? AlgoVerse links mathematical derivations with numerical experiments and decisions.</p>
 <article><h3>Architecture and authorship</h3><p>Vite bundles the JavaScript interface. Browser modules render equations with KaTeX and draw simulations. Papa Parse reads local CSV files. The experiment studio uses custom JavaScript training loops in research.js. labui.js presents the results. Python lessons are separate runnable examples. Supabase supports account features. The experiment notebook is temporary and separate from account progress.</p>
 <p>AI assistance was used to develop code, explanations and tests. Reproduce the calculations, inspect assumptions and distinguish simulations from trained estimates.</p>
 <a class=accent href="https://github.com/zainabakramrao18/Algoverse-AI/tree/main">Inspect implementation ↗</a></article>
 <article><h3>Reproduce the specimen study</h3><ol><li>Open Experiment Studio with Iris, seed 42, all four measurements in cm. Predict virginica versus other. Labels follow the verified original row order in the <a class=accent href="https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html">scikit-learn Iris copy</a> (Fisher, CC BY 4.0). The messy variant is intentionally modified.</li>
 <li>Reserve every fifth shuffled row per class. For regression shuffle without classes. Within the remaining data rotate five validation folds. Fit imputation, encoding and scaling only on each training subset.</li>
 <li>Compare constant mean, Euclidean neighbors and linear or logistic descent. A gradient epoch costs O(nd) for n rows and d encoded columns. Sorting neighbors costs O(nd + n log n) per query. Mean prediction costs O(1) after fitting.</li>
 <li>Use validation F1 or RMSE to select settings. Refit on development rows and reveal the reserved result. Export the report for actual coefficients, predictions and metrics. A high false-negative cost may justify a lower threshold chosen before testing.</li></ol>
 <p>Run <code>npm ci</code>, <code>npm test</code> and <code>npm run dev</code> locally. <code>python verify_research.py</code> checks default scores against NumPy and scikit-learn.</p>
 <a class=accent href="#research">Run this study →</a></article>
 <article><h3>Limits and viva prompts</h3><p>Iris is small and measurements can repeat. A review flag is a teaching aid. Verify species independently. Uploaded rows must be independent. Use grouped or chronological validation elsewhere for repeated subjects or forecasts. Missing means a blank field. Repeating the split after inspecting the test set does not restore independence.</p>
 <details><summary>Why can R² be negative?</summary>Residual squared error exceeds the squared error of predicting the evaluation mean.</details>
 <details><summary>Why does the forest benefit from feature sampling?</summary>Less correlated errors reduce the covariance contribution to the variance of an average.</details>
 <details><summary>How can a perfect score mislead?</summary>Inspect sample size, class balance, target proxies, duplicates and validation across splits.</details>
 <details><summary>Why do energy estimates disagree beyond the training range?</summary>A line extends its slope. Neighbor averages stay within the range of the selected targets.</details>
 <a class=accent href="#show">Return to competition showcase →</a></article></div>`;
}
// No merchant records. Each SKU has one independent simulated observation.
function retailSample() {
  let seed = 721;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
  return Array.from({ length: 240 }, () => {
    const stock = 1 + Math.floor(rand() * 45),
      cost = 300 + Math.floor(rand() * 4700),
      sold = Math.floor(rand() * 20),
      age = Math.floor(rand() * 120);
    const risk =
      rand() < 1 / (1 + Math.exp(-(age / 35 + stock / 25 - sold / 5 - 1)));
    return [stock, cost, sold, age, risk ? "Risk" : "Moving"].map(String);
  });
}
function decisions(rows, pairs, c) {
  const flagged = rows
    .map((r, i) => ({ r, i, p: pairs[i][1] }))
    .filter((o) => o.p >= c.threshold)
    .sort((a, b) => b.p - a.p);
  const value = flagged.reduce((s, { r }) => s + r[0] * r[1], 0);
  return `<article><div class="eyebrow">Industry lab / Simulated inventory</div><h3>DeadStock Detective · review queue</h3>
 <p>Predict no sales over the next 30 days. These 240 fictional SKUs use a randomized risk rule based on days idle, quantity and prior sales. Unit cost affects exposure. No merchant records are used.</p>
 ${stats({ "Flagged SKUs": flagged.length, "Stock value · PKR": value.toLocaleString("en-PK") })}
 <p>Only the current evaluation subset is shown. Value is stock × unit cost, not expected loss. Lower the threshold before final testing to explore extra reviews. Prioritize checking history for items idle over 90 days, transfers for stock above 25 units and promotions otherwise.</p>
 ${table(
   ["Row", "Risk score", "Units", "Value PKR", "Suggested review"],
   flagged.map(({ r, p, i }) => [
     i + 1,
     p,
     +r[0],
     r[0] * r[1],
     +r[3] > 90
       ? "Verify sales history"
       : +r[0] > 25
         ? "Check transfer demand"
         : "Review promotion",
   ]),
 )}
 ${btn("queue", "Export review queue CSV")}</article>`;
}
