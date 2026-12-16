import data from "./measurements.json" with { type: "json" };
import { standardize, seq, mean, sqDist, silhouette } from "./ml.js";
import { Matrix, solve } from "ml-matrix";
import { plot } from "./plot.js";
import { extra } from "./extra.js";
const names = {
  dbscan: "Iris specimen screening",
  hierarchy: "Chemical profile explorer",
  ridge: "Petal width estimator",
};
export const links = Object.entries(names)
  .map(([id, n]) => '<a href="#apply/' + id + '">' + n + " →</a>")
  .join("");
const fix = (x) => x.toFixed(3);
export function fit(degree, penalty, length) {
  const train = data[0].filter((_, i) => i % 5),
    test = data[0].filter((_, i) => !(i % 5));
  const basis = (x) => seq(degree + 1, (i) => ((x - 4) / 3) ** i);
  const X = new Matrix(train.map((r) => basis(r[2]))),
    T = X.transpose(),
    A = T.mmul(X);
  for (let i = 1; i <= degree; i++) A.set(i, i, A.get(i, i) + penalty);
  const y = train.map((r) => r[3]),
    w = solve(A, T.mmul(Matrix.columnVector(y))).to1DArray();
  const predict = (x) => basis(x).reduce((a, b, i) => a + b * w[i], 0),
    rmse = (f) => Math.sqrt(mean(test.map((r) => (r[3] - f(r[2])) ** 2)));
  return {
    w,
    value: predict(length),
    error: rmse(predict),
    baseline: rmse(() => mean(y)),
    chart: {
      axes: ["Petal length (cm)", "Width (cm)"],
      points: data[0].map((r, i) => ({ x: r[2], y: r[3], c: i % 5 ? 0 : 1 })),
      query: [length, predict(length)],
      lines: [
        { color: 3, points: seq(61, (i) => [1 + i / 10, predict(1 + i / 10)]) },
      ],
    },
  };
}
export function cluster(id, p) {
  const X = id === "dbscan" ? data[0].map((r) => r.slice(0, 3)) : data[1],
    Z = X.map(standardize(X).apply);
  const { labels, metrics } = extra[id].run({ ...p, X: Z });
  return {
    X,
    labels,
    metrics,
    chart: {
      points: Z.map(([x, y], i) => ({
        x,
        y,
        c: labels[i] < 0 ? 2 : labels[i] % 2,
      })),
      axes:
        id === "dbscan"
          ? ["Sepal length (z)", "Sepal width (z)"]
          : ["Magnesium (z)", "Total phenols (z)"],
    },
  };
}
const notes = {
  dbscan: [
    "Choose a specimen for remeasurement",
    "The radius is measured in standard deviations. A core point has at least the minimum count inside its radius, including itself. Reachable border points can join a group without meeting that count.",
    "With minimum 3 and radius 0.5, three readings at 0, 0.4 and 0.8 form one group. The middle reading connects both ends. A fourth at 2 remains isolated.",
    "Noise means sparse under these settings. A rare healthy flower can be isolated. Check the raw measurements before excluding it.",
    "Does the example still have a core at radius 0.3?",
    "No. Each reading sees only itself.",
  ],
  hierarchy: [
    "Compare laboratory batches",
    "Start with one cluster per sample. Single linkage uses the shortest cross-group distance. Average linkage takes the sum across all cross-group pairs divided by the product of group sizes. Each merge reduces the number of groups by one.",
    "For samples at 1 and 3 grouped together and a sample at 8, single linkage gives 5. Average linkage gives (7 + 5) / 2 = 6. The next merge depends on competing distances.",
    "Grouping uses only three measured properties. It cannot identify origin. Single linkage may connect distinct groups through a chain of intermediate samples.",
    "How many merges turn 178 singletons into four groups?",
    "174. A merge removes exactly one group.",
  ],
  ridge: [
    "Predict a missing measurement",
    "Set z = (length − 4) / 3. Build columns 1, z, z² up to the chosen degree. Minimize squared residuals plus λ times the sum of squared nonconstant coefficients. Differentiating gives (XᵀX + λD)w = Xᵀy, with D diagonal and a zero intercept entry.",
    "In a centered one-feature fit with Σxy = 12 and Σx² = 4, the unpenalized slope is 3. At λ = 2 the slope falls to 12 / 6 = 2. Shrinkage trades bias for lower sensitivity to noise.",
    "The model pools species. Its curve can yield implausible widths at the extremes. Every fifth row is held out. Repeatedly tuning on this split makes the score optimistic.",
    "What happens to the intercept as the penalty grows very large?",
    "The other coefficients approach zero and the intercept approaches the training mean.",
  ],
};
export function application(main, id) {
  if (!Object.hasOwn(names, id)) id = "dbscan";
  const ridge = id === "ridge",
    wine = id === "hierarchy",
    n = notes[id],
    q = (s) => main.querySelector(s);
  const controls = ridge
    ? [
        ["length", "Petal length (cm)", 1, 6.9, 0.1, 4.2],
        ["degree", "Degree", 1, 6, 1, 3],
        ["lambda", "Penalty", 0, 5, 0.05, 0.1],
      ]
    : [
        ["row", "Sample number", 1, wine ? 178 : 150, 1, 1],
        ...(wine
          ? [["k", "Groups", 2, 6, 1, 3]]
          : [
              ["eps", "Radius", 0.1, 2, 0.05, 0.5],
              ["min", "Minimum count", 2, 16, 1, 5],
            ]),
      ];
  main.innerHTML =
    '<section class=wrap><a class=accent href="#artifacts">Digital artifacts</a><h2>' +
    names[id] +
    "</h2><div class=scientific><div class=params><small>" +
    extra[id].name +
    "</small><h3>" +
    n[0] +
    "</h3>" +
    controls
      .map(
        ([k, l, a, b, s, v]) =>
          "<label>" +
          l +
          ' <output></output><input name="' +
          k +
          '" type=range min="' +
          a +
          '" max="' +
          b +
          '" step="' +
          s +
          '" value="' +
          v +
          '"></label>',
      )
      .join("") +
    (wine
      ? "<label>Linkage<select name=link><option>Average</option><option>Single</option></select></label>"
      : "") +
    '<button id=clear>Reset inputs</button><p><a href="#science/' +
    id +
    '">Watch the algorithm →</a></p></div><div class=scope><h3 id=answer aria-live=polite></h3><canvas width=960 height=610 aria-label="Measurement plot"></canvas><div id=summary></div><button id=download>Download results CSV</button><h3>How it works</h3><p>' +
    n[1] +
    "</p><h3>Worked example</h3><p>" +
    n[2] +
    "</p><h3>Interpret carefully</h3><p>" +
    n[3] +
    "</p><details><summary>" +
    n[4] +
    "</summary><p>" +
    n[5] +
    '</p></details><p>Data from <a href="https://archive.ics.uci.edu/dataset/' +
    (wine
      ? '109/wine">Wine · 178 samples, Aeberhard & Forina'
      : '53/iris">Iris · 150 samples, Fisher') +
    '</a> via scikit-learn. Selected columns, original row order. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></div></div><div class=list>' +
    links +
    "</div></section>";
  let csv, cache, key;
  function draw() {
    const p = {};
    for (let el of main.querySelectorAll(".params input")) {
      p[el.name] = +el.value;
      el.previousElementSibling.value = el.value;
    }
    if (wine) p.link = q("select[name=link]").value;
    let chart, answer, summary;
    if (ridge) {
      let r = fit(p.degree, p.lambda, p.length);
      chart = r.chart;
      answer = "Estimated width · " + fix(r.value) + " cm";
      summary =
        "Blue training rows · Teal holdout rows · Amber prediction. Holdout RMSE " +
        fix(r.error) +
        " cm versus " +
        fix(r.baseline) +
        " cm for the training mean. Coefficients in ascending order · " +
        r.w.map(fix).join(", ");
      csv =
        "length_cm,width_estimate_cm,degree,lambda,test_rmse_cm\n" +
        [p.length, r.value, p.degree, p.lambda, r.error];
    } else {
      let k = JSON.stringify({ ...p, row: 0 });
      if (k !== key) {
        cache = cluster(id, p);
        key = k;
      }
      let { X, labels, metrics } = cache,
        i = p.row - 1,
        g = labels[i],
        group = (j) => (labels[j] < 0 ? "Noise" : "Group " + (labels[j] + 1));
      chart = cache.chart;
      chart.query = [chart.points[i].x, chart.points[i].y];
      chart.points.forEach(
        (o, j) => (o.c = labels[j] < 0 ? 2 : labels[j] === g ? 1 : 0),
      );
      answer = "Sample " + p.row + " · " + group(i);
      let columns = wine
        ? "Magnesium,Total phenols,Color intensity"
        : "Sepal length,Sepal width,Petal length";
      summary =
        columns +
        " · " +
        X[i].join(" / ") +
        (wine ? "" : " cm") +
        ". Amber marks your sample. Teal shows its group, blue other groups and pink noise. All three standardized features determine distances. " +
        metrics.map(([a, b]) => a + " " + b).join(" · ") +
        ". Silhouette near 1 suggests well-separated groups.";
      csv = [
        "Sample," + columns + ",Assignment",
        ...X.map((r, j) => [j + 1, ...r, group(j)].join(",")),
      ].join("\n");
    }
    q("#answer").textContent = answer;
    q("#summary").textContent = summary;
    plot(q("canvas"), chart, false);
  }
  q(".params").oninput = draw;
  q("#clear").onclick = () => {
    main
      .querySelectorAll(".params input")
      .forEach((el) => (el.value = el.defaultValue));
    if (wine) q("select[name=link]").selectedIndex = 0;
    draw();
  };
  q("#download").onclick = () => {
    let a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = id + ".csv";
    a.click();
  };
  draw();
  window.addEventListener("repaint", draw);
  return () => window.removeEventListener("repaint", draw);
}
