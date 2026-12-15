import { Matrix, solve } from "ml-matrix";
import Papa from "papaparse";
import {
  avg,
  dist,
  tree,
  dot,
  range,
  fmt,
  sig,
  argmin,
  sum,
} from "./models.js";
import { seed } from "./visual.js";
function regtree(D, d) {
  let mean = avg(D.map((a) => a[1])),
    best = Infinity,
    node;
  if (d && D.length > 3)
    for (let [v] of D) {
      let a = D.filter(([x]) => x < v),
        b = D.filter(([x]) => x >= v);
      if (!a.length || !b.length) continue;
      let error = sum(
        [a, b].map((g) => {
          let m = avg(g.map((a) => a[1]));
          return sum(g.map((a) => (a[1] - m) ** 2));
        }),
      );
      if (error < best) {
        best = error;
        node = [a, b, v];
      }
    }
  if (!node) return () => mean;
  let [a, b, v] = node,
    left = regtree(a, d - 1),
    right = regtree(b, d - 1);
  return (x) => (x < v ? left(x) : right(x));
}
export function regression(noise) {
  const r = seed(17),
    D = range(90).map(() => {
      let x = 2 * r() - 1;
      return [x, 2 + x + 3 * x * x + noise * (2 * r() - 1)];
    }),
    train = D.slice(0, 60),
    test = D.slice(60);
  function fit(degree, ridge = 0) {
    let basis = (x) => (degree === 2 ? [1, x, x * x] : [1, x]),
      X = new Matrix(train.map((p) => basis(p[0]))),
      A = X.transpose().mmul(X);
    A.set(1, 1, A.get(1, 1) + ridge);
    let w = solve(
      A,
      X.transpose().mmul(Matrix.columnVector(train.map((p) => p[1]))),
    ).getColumn(0);
    return (x) => dot(w, basis(x));
  }
  let trees = range(15).map(() =>
      regtree(
        train.map(() => train[Math.floor(r() * 60)]),
        4,
      ),
    ),
    models = {
      Linear: fit(1),
      "Polynomial · degree 2": fit(2),
      "Ridge · λ=5": fit(1, 5),
      "5-NN": (x) =>
        avg(
          train
            .slice()
            .sort(([a], [b]) => Math.abs(x - a) - Math.abs(x - b))
            .slice(0, 5)
            .map((p) => p[1]),
        ),
      "Decision tree": regtree(train, 4),
      "Forest · 15 trees": (x) => avg(trees.map((f) => f(x))),
    };
  return Object.entries(models).map(([name, f]) => {
    let e = test.map(([x, y]) => f(x) - y),
      mse = avg(e.map((v) => v * v)),
      m = avg(test.map((a) => a[1]));
    return [
      name,
      avg(e.map(Math.abs)),
      mse,
      Math.sqrt(mse),
      1 - mse / avg(test.map((a) => (a[1] - m) ** 2)),
    ];
  });
}
export function classify(noise) {
  const r = seed(52),
    D = range(100).map(() => {
      let x = 2 * r() - 1,
        y = 2 * r() - 1;
      return [[x, y], +(x + 0.6 * y + noise * (2 * r() - 1) > 0)];
    }),
    train = D.slice(0, 70),
    test = D.slice(70);
  function linear(svm) {
    let w = [0, 0, 0];
    for (let e = 0; e < 50; e++)
      for (let [p, y] of train) {
        let a = [...p, 1],
          z = dot(a, w),
          s = 2 * y - 1;
        w = w.map(
          (v, j) =>
            v -
            0.04 *
              ((svm ? (s * z < 1 ? -s : 0) : sig(z) - y) * a[j] +
                (j === 2 ? 0 : 0.01 * v)),
        );
      }
    return (p) => +(dot([...p, 1], w) >= 0);
  }
  const stats = [0, 1].map((c) => {
    let rows = train.filter((p) => p[1] === c);
    return [
      rows.length / 70,
      ...[0, 1].map((j) => {
        let vals = rows.map(([p]) => p[j]),
          m = avg(vals);
        return [m, avg(vals.map((v) => (v - m) ** 2)) + 0.00001];
      }),
    ];
  });
  function bayes(p) {
    let f = stats.map(
      ([prior, ...s]) =>
        Math.log(prior) -
        0.5 * sum(s.map(([m, v], j) => Math.log(v) + (p[j] - m) ** 2 / v)),
    );
    return +(f[1] >= f[0]);
  }
  const forest = range(15).map(() =>
    tree(
      train.map(() => train[Math.floor(r() * 70)]),
      5,
      r,
    ),
  );
  let models = {
    Logistic: linear(false),
    "5-NN": (p) =>
      +(
        avg(
          train
            .slice()
            .sort(([a], [b]) => dist(a, p) - dist(b, p))
            .slice(0, 5)
            .map((a) => a[1]),
        ) > 0.5
      ),
    "Gaussian NB": bayes,
    SVM: linear(true),
    "Decision tree": tree(train, 4),
    "Random forest": (p) => +(avg(forest.map((f) => f(p))) > 0.5),
  };
  return Object.entries(models).map(([name, f]) => {
    let cm = [0, 0, 0, 0];
    for (let [p, y] of test) cm[2 * y + f(p)]++;
    let [a, b, c, d] = cm;
    return [
      name,
      (a + d) / 30,
      d / (b + d || 1),
      d / (c + d || 1),
      (2 * d) / (2 * d + b + c || 1),
      cm.join(" / "),
    ];
  });
}
export function clusters(noise) {
  const r = seed(19),
    D = range(54).map((i) => [
      Math.cos((i % 3) * 2.094) + noise * (r() - 0.5),
      Math.sin((i % 3) * 2.094) + noise * (r() - 0.5),
    ]),
    I = range(D.length);
  let C = D.slice(0, 3),
    k;
  for (let j = 0; j < 15; j++) {
    k = D.map((p) => argmin(C.map((a) => dist(p, a))));
    C = C.map((p, t) => {
      let g = D.filter((_, i) => k[i] === t);
      return g.length ? [0, 1].map((l) => avg(g.map((p) => p[l]))) : p;
    });
  }
  let A = I.map((i) => [i]),
    d = (i, j) => dist(D[i], D[j]);
  while (A.length > 3) {
    let min = Infinity,
      a,
      b;
    A.forEach((g, i) =>
      A.slice(i + 1).forEach((h, j) => {
        let m = avg(g.flatMap((v) => h.map((w) => d(v, w))));
        if (m < min) {
          a = i;
          b = i + j + 1;
          min = m;
        }
      }),
    );
    A[a].push(...A.splice(b, 1)[0]);
  }
  let labels = I.map(() => -1),
    ns = I.map((i) => I.filter((j) => d(i, j) <= 0.32)),
    c = 0;
  for (let i of I)
    if (labels[i] < 0 && ns[i].length >= 4) {
      let queue = new Set([i]);
      for (let j of queue)
        if (labels[j] < 0) {
          labels[j] = c;
          if (ns[j].length >= 4) ns[j].forEach((x) => queue.add(x));
        }
      c++;
    }
  return [
    ["k-Means", k],
    ["Average linkage", I.map((i) => A.findIndex((g) => g.includes(i)))],
    ["DBSCAN", labels],
  ].map(([name, y]) => {
    let groups = [...new Set(y.filter((v) => v >= 0))],
      ids = I.filter((i) => y[i] >= 0);
    return [
      name,
      groups.length,
      I.length - ids.length,
      groups.length < 2
        ? "Undefined"
        : avg(
            ids.map((i) => {
              let g = groups.map((t) =>
                  ids.filter((j) => j !== i && y[j] === t),
                ),
                own = groups.indexOf(y[i]);
              if (!g[own].length) return 0;
              let m = g.map((a) => avg(a.map((j) => d(i, j)))),
                a = m.splice(own, 1)[0],
                b = Math.min(...m);
              return (b - a) / (Math.max(a, b) || 1);
            }),
          ),
    ];
  });
}
export function arena(root) {
  root.innerHTML =
    '<p>Compare models on identical synthetic observations within each task. Adjust noise and rerun with the same seed.</p><select aria-label="Task"><option>Regression</option><option>Classification</option><option>Clustering</option></select><label>Noise<input type="range" min=".1" max="1.8" step=".1" value=".5"></label><output></output><div class="table"></div><p></p>';
  function draw() {
    let j = root.querySelector("select").selectedIndex,
      v = +root.querySelector("input").value;
    let rows = [regression, classify, clusters][j](v);
    root.querySelector("output").textContent =
      "Noise " +
      v +
      " · " +
      ["60 training / 30 test", "70 training / 30 test", "54 observations"][j];
    root.querySelector(".table").innerHTML =
      "<table>" +
      [
        [
          "Model",
          ...[
            ["MAE", "MSE", "RMSE", "R²"],
            ["Accuracy", "Precision", "Recall", "F1", "TN / FP / FN / TP"],
            ["Clusters", "Noise points", "Silhouette"],
          ][j],
        ],
        ...rows,
      ]
        .map(
          (r) =>
            "<tr>" +
            r
              .map(
                (x) => "<td>" + (typeof x === "number" ? fmt(x) : x) + "</td>",
              )
              .join("") +
            "</tr>",
        )
        .join("") +
      "</table>";
    root.lastElementChild.textContent = [
      "MAE averages absolute errors. MSE squares them before averaging. RMSE restores target units. R² compares squared errors to the test mean.",
      "Accuracy counts all correct decisions. Precision measures the positive predictions that are correct. Recall measures the positives recovered. F1 is their harmonic mean. Undefined ratios use zero.",
      "Silhouette compares within-cluster distance to distance from the closest other group. Higher values indicate better separation. DBSCAN excludes noise, so compare coverage too.",
    ][j];
  }
  root.oninput = draw;
  draw();
}
export function dataLab(root) {
  root.innerHTML =
    '<p>Inspect a CSV locally. Export complete numeric pairs for the prediction studio. Statistics describe the full file, so fit any predictive scaling on training rows only.</p><input aria-label="CSV" type="file" accept=".csv"><article></article>';
  let panel = root.querySelector("article");
  function load(rows) {
    let [header, ...D] = rows;
    if (
      !header ||
      header.length < 2 ||
      header.length > 60 ||
      !D.length ||
      D.length > 5000
    ) {
      panel.textContent = "Use 2–60 columns and 1–5000 rows.";
      return;
    }
    panel.innerHTML =
      '<h3>First five records</h3><pre></pre><label>Feature</label><select></select><label>Target</label><select></select><output></output><canvas width="640" height="180" class="plot"></canvas><button>Export numeric pairs</button>';
    panel.querySelector("pre").textContent = rows
      .slice(0, 6)
      .map((r) => r.join("  |  "))
      .join("\n");
    let [X, Y] = panel.querySelectorAll("select");
    for (let s of [X, Y]) header.forEach((h, i) => s.add(new Option(h, i)));
    Y.selectedIndex = 1;
    function draw() {
      let col = D.map((r) => r[X.value]?.trim()),
        vals = col
          .filter(Boolean)
          .map(Number)
          .filter(Number.isFinite)
          .sort((a, b) => a - b),
        n = vals.length,
        lo = vals[0],
        hi = vals.at(-1),
        m = avg(vals),
        a = vals[Math.floor(n * 0.25)],
        b = vals[Math.floor(n * 0.75)],
        iqr = b - a;
      let pairs = D.filter((r) =>
        [X, Y].every((s) => r[s.value]?.trim() && Number.isFinite(+r[s.value])),
      ).map((r) => [+r[X.value], +r[Y.value]]);
      const c = panel.querySelector("canvas").getContext("2d");
      c.clearRect(0, 0, 640, 180);
      let bins = range(12).map(() => 0);
      vals.forEach(
        (v) =>
          bins[Math.min(11, Math.floor(((v - lo) / (hi - lo || 1)) * 12))]++,
      );
      c.fillStyle = "#507beb";
      bins.forEach((v, i) =>
        c.fillRect(i * 53, 180, 49, (-165 * v) / (Math.max(...bins) || 1)),
      );
      panel.querySelector("output").textContent = [
        "Rows " +
          D.length +
          " · missing " +
          col.filter((v) => !v).length +
          " · numeric " +
          n +
          " · other " +
          (col.filter(Boolean).length - n),
        n
          ? "Mean " +
            fmt(m) +
            " · SD " +
            fmt(Math.sqrt(avg(vals.map((x) => (x - m) ** 2)))) +
            " · IQR outliers " +
            vals.filter((x) => x < a - 1.5 * iqr || x > b + 1.5 * iqr).length +
            "\nHistogram from " +
            lo +
            " to " +
            hi
          : "No numeric values",
        pairs.length + " complete numeric pairs",
      ].join("\n");
      let btn = panel.querySelector("button");
      btn.disabled = !pairs.length || X.value === Y.value;
      btn.onclick = () => {
        let a = document.createElement("a");
        a.href =
          "data:text/csv;charset=utf-8," +
          encodeURIComponent(Papa.unparse([["feature", "target"], ...pairs]));
        a.download = "pairs.csv";
        a.click();
      };
    }
    panel.oninput = draw;
    draw();
  }
  load([
    ["Hours", "Marks"],
    ...range(30).map((i) => [
      String(i % 10),
      String(30 + 5 * (i % 10) + (i % 4)),
    ]),
  ]);
  root.querySelector("input").onchange = async (e) => {
    let f = e.target.files[0];
    if (!f) return;
    if (f.size > 1048576) {
      panel.textContent = "Limit 1 MB";
      return;
    }
    let d = Papa.parse(await f.text(), { skipEmptyLines: true });
    if (d.errors.length) {
      panel.textContent = "Check CSV formatting.";
      return;
    }
    load(d.data);
  };
}
