import { inspectRun } from "./inspect.js";
import code from "./engine.py?raw";
import worker from "./worker.txt?raw";
import { extras } from "./study.js";
import "./lab.css";
export const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const fmt = (x) =>
  typeof x === "number" ? String(+x.toFixed(4)) : String(x);
export const table = (head, rows) =>
  '<div class="scroll"><table><thead><tr>' +
  head.map((v) => "<th>" + esc(v) + "</th>").join("") +
  "</tr></thead><tbody>" +
  rows
    .map(
      (r) =>
        "<tr>" +
        r.map((v) => "<td>" + esc(fmt(v)) + "</td>").join("") +
        "</tr>",
    )
    .join("") +
  "</tbody></table></div>";
export function save(name, data, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function plot(points, line = false) {
  let xy = points.slice(0, 2000),
    ranges = [0, 1].map((i) => {
      let v = xy.map((r) => r[i]);
      return [Math.min(...v), Math.max(...v)];
    });
  const pos = (r, i) =>
    (r[i] - ranges[i][0]) / (ranges[i][1] - ranges[i][0] || 1);
  const pts = xy.map((r) => [42 + 534 * pos(r, 0), 224 - 204 * pos(r, 1)]);
  return (
    '<svg viewBox="0 0 600 260" role="img" aria-label="Plot of calculated values"><path d="M42 16V224H580" fill="none" stroke="currentColor"/>' +
    (line
      ? '<polyline points="' +
        pts.join(" ") +
        '" fill="none" stroke="var(--mint)" stroke-width="2"/>'
      : pts
          .map(
            ([x, y], i) =>
              '<circle cx="' +
              x +
              '" cy="' +
              y +
              '" r="3" opacity=".68" fill="' +
              (xy[i][2] === -1
                ? "#888"
                : "hsl(" +
                  (((xy[i][2] || 0) * 137 + 183) % 360) +
                  " 74% 56%)") +
              '"><title>' +
              esc(xy[i].map(fmt).join(", ")) +
              "</title></circle>",
          )
          .join("")) +
    '<g fill="currentColor" font-size="12"><text x="42" y="245">' +
    fmt(ranges[0][0]) +
    '</text><text x="580" text-anchor="end" y="245">' +
    fmt(ranges[0][1]) +
    '</text><text x="1" y="14">' +
    fmt(ranges[1][1]) +
    '</text><text x="1" y="220">' +
    fmt(ranges[1][0]) +
    "</text></g></svg>"
  );
}
export function lab(main, id = "") {
  const tabs = {
    "": "Training lab",
    math: "Math solver",
    data: "Table extractor",
    stress: "Overfitting",
    media: "Text & images",
    viva: "Viva",
    portfolio: "Artifacts",
  };
  main.innerHTML =
    '<section class="wrap forge"><div class="eyebrow">AlgoVerse / Applied ML</div><div class="switch">' +
    Object.entries(tabs)
      .map(
        ([k, v]) =>
          "<a " +
          (id === k ? 'aria-current="page"' : "") +
          ' href="#train' +
          (k ? "/" + k : "") +
          '">' +
          v +
          "</a>",
      )
      .join("") +
    '<a href="#forensics">Forensics</a><a href="#proofs/8">Derivations</a><a href="#inventory">DeadStock</a><button data-finder>Search · Ctrl K</button></div><div id="practice"></div></section>';
  const root = main.querySelector("#practice");
  if (Object.hasOwn(tabs, id) && id) return extras(root, id);
  return training(root);
}
const datasets = {
  Iris: ["150 flowers · three species", "class"],
  Wine: ["178 samples · three cultivars", "class"],
  Digits: ["1,797 handwritten digits · 64 pixels", "class"],
  Diabetes: ["442 observations · progression score", "reg"],
  Titanic: ["Survival · selected Seaborn columns", "class"],
  Students: ["Student outcomes", "class", "hours,attendance,coursework,result"],
  Customers: ["Mall customer segments", "explore", "income,visits,basket"],
  Housing: ["House prices · PKR", "reg", "area,rooms,age,price"],
  Retail: [
    "DeadStock · idle inventory",
    "class",
    "stock,prior_sales,idle_days,status",
  ],
  Harvest: [
    "Crop yield · tonnes per hectare",
    "reg",
    "rain_mm,temperature,soil_score,yield",
  ],
  Solar: [
    "Solar output · daily kWh",
    "reg",
    "sun_hours,capacity_kw,loss_index,kWh",
  ],
  Stockout: [
    "SmartStock · shortfall risk",
    "class",
    "units,daily_sales,lead_days,status",
  ],
};
const models = {
  class: [
    "Logistic",
    "KNN",
    "Naive Bayes",
    "Decision tree",
    "Random forest",
    "SVM",
  ],
  reg: ["Linear", "Ridge", "KNN", "Decision tree", "Random forest", "SVM"],
  explore: ["K-Means", "PCA", "Hierarchical", "DBSCAN", "Isomap", "LLE", "MDS"],
};
const options = (xs) =>
  xs
    .map((v, i) => '<option value="' + i + '">' + esc(v) + "</option>")
    .join("");
const num = (id, label, val, min, max, step = 1) =>
  "<label>" +
  label +
  '<input type="number" id="' +
  id +
  '" value="' +
  val +
  '" min="' +
  min +
  '" max="' +
  max +
  '" step="' +
  step +
  '" required></label>';
function training(root) {
  let wr,
    profile,
    params,
    result,
    report,
    dataset,
    version,
    loading = false;
  const q = (id) => root.querySelector("#" + id),
    val = (id) => +q(id).value;
  const revealed = new Set();
  const init = location.hash.split("/")[1];
  root.innerHTML = `<h2>Universal ML Training Lab</h2><p>Choose a dataset, compare models on the same folds, then challenge the winner with unseen observations.</p>
 <div class="duo"><article><h3>01 · Bring your data</h3><label>CSV or Excel (.xlsx) <input id="source" type="file" accept=".csv,.xlsx"></label><small>10 MB · 30–10,000 independent rows · 2–65 columns · unique headers. Excel reads sheet1 values only. Save dates as text. Remove IDs and information unavailable at prediction time.</small></article>
 <article><h3>Dataset library</h3><label>Practice dataset<select id="library">${Object.entries(
   datasets,
 )
   .map(
     ([k, [desc, , fields]]) =>
       "<option " +
       (init === k ? "selected" : "") +
       ' value="' +
       k +
       '">' +
       k +
       " · " +
       desc +
       (fields ? " (synthetic)" : "") +
       "</option>",
   )
   .join(
     "",
   )}</select></label><button id="load" class="primary">Load dataset</button> <button id="resume" hidden>Use extracted table</button><p><a href="https://scikit-learn.org/stable/datasets/toy_dataset.html">scikit-learn datasets ↗</a> · <a href="https://github.com/mwaskom/seaborn-data/blob/master/titanic.csv">Titanic source ↗</a></p></article></div>
 <p>Files stay in this browser. First use loads Python and scikit-learn (up to 42 MB, with jsDelivr as fallback). Large comparisons can take time. Export before leaving this tab.</p>
 <div id="status" role="status"></div><button id="abort" hidden>Cancel and reset</button><div id="config"></div><div id="out"></div>`;
  function busy(v, msg) {
    loading = v;
    q("status").textContent = msg;
    q("abort").hidden = !v;
    for (let id of ["config", "out", "source", "library", "load", "resume"])
      q(id).inert = v;
  }
  function reset() {
    wr?.terminate();
    wr = null;
    profile = null;
    result = null;
    q("config").innerHTML = q("out").innerHTML = "";
    busy(false, "Ready to load a dataset.");
  }
  q("abort").onclick = reset;
  function send(request, done) {
    if (loading) return;
    busy(
      true,
      wr ? "Computing locally…" : "Preparing the local Python runtime…",
    );
    if (!wr) {
      let url = URL.createObjectURL(
        new Blob([worker], { type: "text/javascript" }),
      );
      wr = new Worker(url);
      URL.revokeObjectURL(url);
    }
    wr.onerror = () => {
      reset();
      busy(
        false,
        "The Python worker could not start. Check internet access and retry.",
      );
    };
    wr.onmessage = ({ data }) => {
      if (data.status) {
        q("status").textContent = data.status;
        return;
      }
      if (data.error) {
        if (request.op === "load") reset();
        busy(false, data.error);
        q("status").scrollIntoView({ block: "center" });
        return;
      }
      busy(false, "");
      done(data.result);
    };
    wr.postMessage({ code: request.op === "load" ? code : null, request });
  }
  function load(d, name, task) {
    dataset = name;
    q("config").innerHTML = q("out").innerHTML = "";
    send({ op: "load", ...d }, (p) => {
      profile = p;
      configure(task);
      q("config").scrollIntoView({ block: "start" });
    });
  }
  q("source").onchange = async (e) => {
    let f = e.target.files[0];
    if (!f) return;
    e.target.value = "";
    if (f.size > 10485760 || !/[.](csv|xlsx)$/i.test(f.name))
      return busy(false, "Choose a CSV or .xlsx file up to 10 MB.");
    const excel = /\.xlsx$/i.test(f.name);
    try {
      load(
        {
          key: excel ? "xlsx" : "csv",
          data: excel
            ? await new Promise((ok, no) => {
                let r = new FileReader();
                r.onload = () => ok(r.result.split(",")[1]);
                r.onerror = no;
                r.readAsDataURL(f);
              })
            : await f.text(),
        },
        f.name,
      );
    } catch {
      busy(false, "Cannot read this file.");
    }
  };
  q("load").onclick = async () => {
    const key = q("library").value,
      [desc, task, fields] = datasets[key];
    if (key === "Titanic") {
      busy(true, "Loading public Titanic data…");
      try {
        const r = await fetch(
          "https://raw.githubusercontent.com/mwaskom/seaborn-data/master/titanic.csv",
        );
        if (!r.ok) throw Error();
        const csv = (await r.text())
          .trim()
          .split(/\r?\n/)
          .map((line) => {
            let cells = line.split(",");
            return [1, 2, 3, 4, 5, 6, 7, 0].map((i) => cells[i]).join(",");
          })
          .join("\n");
        busy(false, "");
        load({ key: "csv", data: csv }, key, task);
      } catch {
        busy(
          false,
          "Titanic source unreachable. Choose a bundled dataset or upload a CSV.",
        );
      }
    } else
      load(
        { key, fields: fields?.split(",") },
        key + (fields ? " · synthetic" : ""),
        task,
      );
  };
  if (sessionStorage.labTable) {
    q("resume").hidden = false;
    q("resume").onclick = () =>
      load({ key: "csv", data: sessionStorage.labTable }, "Extracted table");
  }
  if (Object.hasOwn(datasets, init)) q("load").click();
  if (init === "table" && sessionStorage.labTable) q("resume").click();
  function configure(task) {
    const { n, headers, cols, duplicates, sample } = profile;
    q("config").innerHTML =
      `<article><h3>${esc(dataset)}</h3><p>${n} rows · ${headers.length} columns · ${duplicates} exact repeats · ${cols.reduce((s, c) => s + c.missing, 0)} missing cells</p>${table(headers, sample)}</article>
 <form id="fit"><article><h3>02 · Define the question</h3><div class="gridF">
 <label>Target<select id="target">${options(headers)}</select></label><label>Task<select id="task"><option value="class">Classification</option><option value="reg">Regression</option><option value="explore">Unsupervised</option></select></label>
 <label>Replace missing numbers<select id="fill"><option>median</option><option>mean</option><option value="most_frequent">mode</option><option value="drop">Drop incomplete rows</option></select></label>
 <label>Numeric feature engineering · compare with originals on supervised folds<select id="features"><option value="raw">Original</option><option value="quadratic">Squares and interactions</option><option value="bins">Four equal-width bins</option></select></label><label>Scaling<select id="scale"><option value="z">Standardize</option><option value="min">Min–max</option><option value="none">None</option></select></label></div>
 <label><input id="dedup" type="checkbox"> Remove duplicate rows</label><p>Confirm the suggested task and predictors. For unsupervised analysis uncheck any labels. Text categories use mode imputation and one-hot encoding. Unseen levels map to zero.</p>
 <p id="labelNote" hidden></p><details open><summary>Predictors and types</summary><div class="pick">${headers.map((h, i) => `<div><label><input id="f${i}" type="checkbox" ${cols[i].unique > 1 && (cols[i].numeric || cols[i].unique < 40) ? "checked" : ""}> ${esc(h)}</label><small>${cols[i].unique} distinct · ${cols[i].missing} missing</small><label><input type="checkbox" id="c${i}" ${cols[i].numeric ? "" : "checked"}> Category</label></div>`).join("")}</div></details></article>
 <article><h3>03 · Compare models</h3><details><summary>Model guide · when to use each method</summary><div class="guideList">${[
   [
     "Linear / ridge",
     "Start with additive effects. Ridge shrinks unstable slopes. Dense least squares costs roughly O(nd²) for n ≥ d.",
   ],
   [
     "Logistic",
     "A linear boundary gives interpretable log-odds. One gradient pass for two classes costs O(nd).",
   ],
   [
     "KNN",
     "Local patterns matter. Scale the columns. Brute-force prediction compares n rows in O(nd).",
   ],
   [
     "Gaussian Naive Bayes",
     "Useful with few examples. Conditional independence can exaggerate confidence. Training takes O(nd).",
   ],
   [
     "Decision tree",
     "Inspect a sequence of thresholds. Deep trees memorize noise. Prediction takes O(depth).",
   ],
   [
     "Random forest",
     "Average varied trees for stability. Prediction cost grows with tree count × depth.",
   ],
   [
     "RBF SVM",
     "Curved boundaries can fit well on small scaled data. Large kernel matrices may need O(n²) memory.",
   ],
   [
     "K-Means",
     "Compact groups with comparable sizes. Each assignment step costs O(nkd).",
   ],
   [
     "DBSCAN / hierarchical",
     "Density separates irregular groups. Ward clustering builds nested groups. Pairwise memory can grow quadratically.",
   ],
   [
     "PCA / manifold",
     "PCA preserves linear variance. Isomap uses graph paths, LLE preserves local reconstructions and MDS approximates distances. Neighborhood choice can change the geometry.",
   ],
 ]
   .map(
     ([n, d]) =>
       "<section><strong>" + n + "</strong><p>" + d + "</p></section>",
   )
   .join(
     "",
   )}</div><p>n = rows · d = features · k = clusters. Use 3 or more neighbors for LLE. MDS supports 350 rows and other pairwise methods support 1,500.</p></details><div id="choices" class="switch"></div>
 <div class="gridF">${num("seed", "Random seed", 42, 0, 999999)}${num("k", "Neighbors / groups / min samples", 5, 2, 20)}<div id="epsBox">${num("eps", "DBSCAN radius", 0.5, 0.01, 100, 0.01)}</div></div>
 <div id="super"><div class="gridF">${num("folds", "Validation folds", 5, 3, 5)}${num("test", "Test share (%)", 20, 15, 35)}${num("depth", "Max tree depth", 6, 1, 30)}${num("trees", "Forest trees", 30, 5, 150)}${num("C", "SVM / logistic C or ridge α", 1, 0.01, 100, 0.01)}</div>
 <p>Highest macro F1 wins classification. Lowest RMSE wins regression. The baseline is a reference. Repeated tuning after viewing the test set makes it exploratory.</p></div>
 <button class="primary">Train & compare</button></article></form>`;
    let initial = true;
    const refresh = () => {
      let t = q("task").value,
        u = t === "explore";
      q("target").disabled = u;
      if (u && !(task === "explore" && initial)) {
        q("f" + val("target")).checked = false;
      }
      q("labelNote").hidden = !u;
      q("labelNote").textContent = u && task === "explore" && initial
        ? "This sample has no outcome column. Check that all inputs belong in the distance calculation."
        : "Excluded the previous outcome (" + headers[val("target")] + "). Review every predictor. Only reselect it if it is an input, not a label.";
      q("super").hidden = u;
      q("epsBox").hidden = !u;
      headers.forEach(
        (h, i) => (q("f" + i).disabled = !u && i === val("target")),
      );
      q("choices").innerHTML = models[t]
        .map(
          (m, i) =>
            `<label><input type="${u ? "radio" : "checkbox"}" name="alg" value="${m}" ${i < (u ? 1 : 3) ? "checked" : ""}>${m}</label>`,
        )
        .join("");
    };
    q("task").onchange = refresh;
    q("target").onchange = () => {
      let col = cols[val("target")];
      q("task").value = col.numeric && col.unique > 10 ? "reg" : "class";
      refresh();
    };
    q("target").value = headers.length - 1;
    q("target").onchange();
    if (task) {
      q("task").value = task;
      refresh();
    }
    initial = false;
    q("fit").oninput = () => {
      q("out").innerHTML = "";
      q("status").textContent = "";
    };
    q("fit").onsubmit = (e) => {
      e.preventDefault();
      const ids = headers
        .map((_, i) => i)
        .filter((i) => !q("f" + i).disabled && q("f" + i).checked);
      params = {
        op: "train",
        ids,
        target: val("target"),
        categories: ids.filter((i) => q("c" + i).checked),
        task: q("task").value,
        models: new FormData(e.target).getAll("alg"),
        dedup: q("dedup").checked,
        drop: q("fill").value === "drop",
        fill: q("fill").value === "drop" ? "median" : q("fill").value,
        scale: q("scale").value,
        features: q("features").value,
        ...Object.fromEntries(
          ["folds", "seed", "k", "trees", "depth", "C", "eps"].map((k) => [
            k,
            val(k),
          ]),
        ),
        test: val("test") / 100,
      };
      q("out").innerHTML = "";
      if (!params.models.length || !ids.length) {
        busy(false, "Select at least one model and one predictor.");
        q("status").scrollIntoView();
        return;
      }
      send(params, show);
      q("status").scrollIntoView({ block: "center" });
    };
  }
  function show(r) {
    result = r;
    const cls = params.task === "class",
      labels = cls
        ? ["Macro F1", "Macro precision", "Macro recall", "Accuracy"]
        : ["RMSE", "MAE", "R²"],
      names = params.ids.map((i) => profile.headers[i]),
      bin = r.labels?.length === 2;
    const winner = r.board?.find((x) => x.name === r.name);
    const equations = {
      Logistic: "p = softmax(Wx + b), or sigmoid for two classes",
      Linear: "ŷ = w·x + b, minimizing squared residuals",
      Ridge: "Minimize Σ(y − ŷ)² + α‖w‖²",
      KNN: "Vote or average over the k closest training rows",
      "Naive Bayes": "P(c | x) ∝ P(c) ∏ P(xⱼ | c) with Gaussian likelihoods",
      "Decision tree": "Split on impurity reduction or squared error reduction",
      "Random forest":
        "Average probabilities or predictions from bootstrap trees",
      SVM: "RBF kernel K(x,z) = exp(−γ‖x−z‖²)",
      "K-Means": "Minimize Σ‖xᵢ − μᶜ⁽ⁱ⁾‖²",
      PCA: "Project centered features onto leading variance directions",
      Hierarchical:
        "Ward linkage minimizes the increase in within-group variance",
      DBSCAN: "Expand connected dense neighborhoods within radius ε",
      MDS: "Minimize distance distortion",
      LLE: "Preserve local reconstruction weights",
      Isomap: "Embed shortest paths through the neighbor graph",
    };
    report = {
      dataset,
      version: "scikit-learn 1.6.1 · Python 3.12",
      headers: profile.headers,
      summary: profile.cols,
      rows: profile.n,
      duplicates: profile.duplicates,
      features: names,
      target: r.board ? profile.headers[params.target] : null,
      params,
      previouslyRevealed: revealed.has(dataset),
      method: equations[r.name],
      result: r,
    };
    const error = r.board?.[0].name === "Baseline";
    q("out").innerHTML =
      `<article><div class="eyebrow">${r.n} usable rows · ${r.board ? params.folds + "-fold selection" : "Structure explorer"}</div><h2>${r.name}</h2>${r.warnings?.map((w) => '<p role="alert"><strong>Check for leakage · </strong>' + esc(w) + "</p>").join("") || ""}${r.board && revealed.has(dataset) ? '<p role="alert">You already inspected test results for this dataset in this session. Treat new scores as exploratory.</p>' : ""}<p>${equations[r.name]}</p>
 ${
   r.board
     ? `<p>${r.warnings?.length ? "Resolve the warnings before selecting a model." : error ? "The simple baseline matched or beat all candidates. Investigate the data before relying on this model." : "Recommended by " + (cls ? "highest validation macro F1" : "lowest validation RMSE") + " among selected models."} ${r.test} rows remain reserved. Training ${labels[0]} = ${fmt(r.train[0])} versus validation ${fmt(winner.means[0])}.</p>
 ${table(
   ["Estimator", ...labels, "Fold SD¹", "Fit + score ms"],
   r.board.map((m) => [m.name, ...m.means, m.sd, m.ms]),
 )}
 <small>¹ Spread of the first metric across folds. Metrics are fold means. Ties follow model order.</small>
 <details><summary>Inspect each fold · ${labels[0]}</summary>${table(
   ["Model", ...winner.folds.map((_, i) => "Fold " + (i + 1))],
   r.board.map((m) => [m.name, ...m.folds]),
 )}</details>`
     : table(Object.keys(r.info), [Object.values(r.info)]) +
       plot(r.points) +
       "<p>" +
       (r.cluster
         ? "PCA display of assignments fitted in full feature space. Grey represents noise."
         : "Embedding coordinates 1 and 2. Axis direction can flip between fits.") +
       ' First 2,000 points shown at most. These are descriptive results without a held-out score.</p><button id="coords">Download coordinates</button>'
 }</article>
 ${
   r.board
     ? `<article><div class="eyebrow">Model cross-examination</div><h3>Which feature would you challenge?</h3><p>Commit to a prediction before revealing the test scores. We shuffle one column across unseen rows while keeping the trained model fixed. A large loss suggests reliance on that feature, not causation.</p>
 <form id="challenge"><div class="gridF"><label>Shuffle<select id="feature">${options(names)}</select></label><label>Expected ${labels[0]} change<select id="guess"><option>Worse</option><option>Unchanged</option><option>Better</option></select></label>
 ${bin ? num("threshold", "Positive cutoff · " + esc(r.labels[1]), 0.5, 0.01, 0.99, 0.01) + num("fp", "False positive cost", 1, 0, 100000) + num("fn", "False negative cost", 5, 0, 100000) : ""}</div>
 <button class="primary">Lock prediction & reveal test</button></form><div id="verdict"></div></article>
 <article><h3>Explain a new prediction</h3><p>Edit any value to see the change under the default model decision rule. Transformed terms use the fitted training scale.</p>
 <form id="predict"><div class="gridF">${params.ids.map((i, j) => `<label>${esc(profile.headers[i])}<input id="x${j}" type="${params.categories.includes(i) ? "text" : "number"}" step="any" value="${esc(profile.sample[0][i])}"></label>`).join("")}</div><button>Predict & explain</button></form><pre id="explanation"></pre></article>`
     : ""
 }
 <article><h3>Experiment record</h3><label>Conclusion and limitations<textarea id="notes" placeholder="Which errors matter? Would this generalize to another population?"></textarea></label>
 <div class="switch"><button id="print">Print / Save PDF</button><button id="report">Download JSON report</button><button id="save">Download fitted model</button></div>
 <small>Pickle · scikit-learn 1.6.1. Use a matching environment and only load files you trust. A fitted model may contain training records. Keep exports private.</small>
 <details><summary>Reproduction settings</summary><pre>${esc(JSON.stringify({ ...params, predictorNames: names, dataset }, null, 2))}</pre></details></article>`;
    inspectRun(q("out"), r, cls, table, fmt);
    q("out").scrollIntoView({ block: "start" });
    q("save").onclick = () =>
      send({ op: "save" }, (s) =>
        save(
          "algoverse.pkl",
          Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
          "application/octet-stream",
        ),
      );
    q("report").onclick = () =>
      save(
        "algoverse-report.json",
        JSON.stringify({ ...report, conclusion: q("notes").value }, null, 2),
        "application/json",
      );
    q("print").onclick = () => {
      q("notes").textContent = q("notes").value;
      window.print();
    };
    if (!r.board) {
      q("coords").onclick = () =>
        save(
          "embedding.csv",
          "x,y,group\n" + r.points.map((p) => p.join(",")).join("\n"),
          "text/csv",
        );
      return;
    }
    let previous;
    q("predict").onsubmit = (e) => {
      e.preventDefault();
      let row = names.map((_, i) => q("x" + i).value);
      send({ op: "predict", row }, (res) => {
        q("explanation").textContent =
          (previous ? "Previous prediction · " + previous + "\n" : "") +
          JSON.stringify(res, null, 2);
        previous = res.Prediction;
      });
    };
    q("challenge").onsubmit = (e) => {
      e.preventDefault();
      const feature = val("feature"),
        guess = q("guess").value,
        threshold = bin ? val("threshold") : 0.5;
      send({ op: "test", feature, threshold }, (v) => {
        let delta = (v.stress - v.reference) * (cls ? 1 : -1),
          actual =
            Math.abs(delta) < 1e-8
              ? "Unchanged"
              : delta < 0
                ? "Worse"
                : "Better";
        report.test = {
          feature: names[feature],
          guess,
          actual,
          threshold,
          ...v,
        };
        revealed.add(dataset);
        q("challenge").inert = true;
        q("verdict").innerHTML =
          `<h3>${guess === actual ? "Prediction confirmed" : "Unexpected result"} · ${actual}</h3><p>Shuffling ${esc(names[feature])} changed default ${labels[0]} from ${fmt(v.reference)} to ${fmt(v.stress)}. ${cls ? v.changed + " decisions changed." : ""} One shuffle is noisy and can create unlikely examples when predictors are correlated.</p><h3>Reserved test · original rows</h3>
 ${table(labels, [v.metrics])}<p>Approximate 95% bootstrap interval for ${cls ? "accuracy" : "RMSE"} · ${v.interval.map(fmt).join(" – ")}. Based on 400 resamples of held-out predictions with a fixed model.</p>
 ${
   cls
     ? "<h4>Confusion matrix · actual rows, predicted columns</h4>" +
       table(
         ["Actual", ...r.labels],
         v.matrix.map((row, i) => [r.labels[i], ...row]),
       ) +
       "<p>Weighted F1 · " +
       fmt(v.weighted) +
       "</p>"
     : "<h4>Residuals · prediction vs actual minus prediction</h4>" +
       plot(v.residuals)
 }
 ${bin ? "<p>ROC-AUC " + fmt(v.auc) + " · positive class " + esc(v.positive) + " · cutoff " + threshold + " · error cost " + (v.matrix[0][1] * val("fp") + v.matrix[1][0] * val("fn")) + ". Cutoff applies to test metrics only. SVM class predictions may differ from probability thresholds.</p><h4>Recall (x) vs precision (y)</h4>" + plot(v.pr, true) : ""}
 <details><summary>First 15 test cases</summary>${table(["Actual", "Predicted"], v.examples)}</details>`;
        if (bin)
          Object.assign(report.test, { fpCost: val("fp"), fnCost: val("fn") });
        q("verdict").scrollIntoView({ block: "center" });
      });
    };
  }
  return () => wr?.terminate();
}
