// Adapted from NEXORA research labs, f8502df.
import {
  sample,
  seq,
  neighbors,
  bayes,
  descend,
  svm,
  tree,
  traverse,
  forest,
  pca,
  swiss,
  manifold,
  clusterData,
  kmeans,
  silhouette,
  classMetrics,
  regressionMetrics,
  mean,
  sum,
  sqDist,
  dot,
  sigmoid,
  clamp,
} from "./ml.js";

const fmt = (x, d = 3) =>
  Number.isFinite(x) ? Number(x.toFixed(d)).toString() : "—";
const n = (key, label, min, max, step, value) => ({
  key,
  label,
  min,
  max,
  step,
  value,
});
const o = (key, label, value, options) => ({ key, label, value, options });
const q = [
  n("x", "Query feature 1", -3, 3, 0.1, 0.7),
  n("y", "Query feature 2", -3, 3, 0.1, -0.4),
];
const common = {
  axes: ["Input feature 1", "Input feature 2"],
  bounds: [-3.2, 3.2, -3.2, 3.2],
};
const basic = (rows) => rows.map(([x, y, c]) => ({ x, y, c }));
const metricEntries = (m) =>
  Object.entries(m)
    .filter(([k, v]) => k !== "cm" && typeof v === "number")
    .map(([k, v]) => [k, fmt(v)]);
const line = (fn, c = "#103B50") => ({
  points: seq(51, (i) => {
    const x = -3 + (6 * i) / 50;
    return [x, fn(x)];
  }),
  c,
});
const cls = (rows, predict) => {
  const test = sample(712, 50);
  return classMetrics(
    test.map((r) => r[2]),
    test.map(([x, y]) => +(predict([x, y]) >= 0.5)),
  );
};
const xyz = (arr, labels, axes) => ({
  points: arr.map((v, i) => ({ v, c: labels?.[i] ?? 0 })),
  axes,
});
const grid = (fn, axes) => ({
  rows: seq(19, (j) =>
    seq(19, (i) => {
      const x = -3 + i / 3,
        y = -3 + j / 3;
      return [x, y, fn(x, y)];
    }),
  ),
  axes,
});
const label = (x) => (x ? "Class 1" : "Class 0");
const roundLine = (a) => a.map((v) => fmt(v)).join(", ");
export const experiments = {
  knn: {
    name: "k-Nearest Neighbors",
    tag: "Local classification",
    icon: "01",
    description:
      "Find the input observations closest to the query point, then make their votes visible.",
    controls: [
      ...q,
      n("k", "Number of neighbors", 1, 19, 1, 5),
      o("metric", "Distance", "Euclidean", ["Euclidean", "Manhattan"]),
      n("count", "Training samples", 15, 100, 1, 56),
    ],
    run(p) {
      const rows = sample(461, p.count),
        query = [p.x, p.y],
        near = neighbors(rows, query, p.k, p.metric);
      const predict = (x) =>
        mean(neighbors(rows, x, p.k, p.metric).map((v) => v.label));
      const frames = near.map((_, i) => {
        const subset = near.slice(0, i + 1),
          proportion = mean(subset.map((v) => v.label));
        return {
          note: `Added neighbor ${i + 1} at distance ${fmt(near[i].distance)}. Class 1 votes ${sum(subset.map((v) => v.label))} of ${subset.length}.`,
          segments: subset.map((v) => [[p.x, p.y], rows[v.i]]),
          output: `${label(proportion >= 0.5)} · ${fmt(proportion * 100, 1)}% class 1 votes`,
        };
      });
      const probability = predict(query),
        metrics = cls(rows, predict);
      return {
        ...common,
        points: basic(rows),
        query,
        region: (x, y) => predict([x, y]),
        frames,
        metrics: [
          ["Vote fraction", fmt(probability)],
          ...metricEntries(metrics),
        ],
        cm: metrics.cm,
        output: frames.at(-1).output,
        details: `Sorted distances: ${roundLine(near.map((v) => v.distance))}. Equal votes use class 1 in this lab. Vote fraction is an empirical score.`,
      };
    },
  },
  bayes: {
    name: "Gaussian Naive Bayes",
    tag: "Class probability",
    description:
      "Watch class priors combine with Gaussian input likelihoods, then normalize in log space.",
    controls: [...q, n("prior", "Prior P(class 1)", 0.05, 0.95, 0.01, 0.5)],
    run(p) {
      const rows = sample(),
        model = bayes(rows, p.prior),
        x = [p.x, p.y],
        e = model.explain(x),
        metrics = cls(rows, model.predict);
      return {
        ...common,
        points: basic(rows),
        query: x,
        region: (a, b) => model.predict([a, b]),
        output: `P(class 1 | x) = ${fmt(e.prob)}`,
        metrics: [["Posterior", fmt(e.prob)], ...metricEntries(metrics)],
        cm: metrics.cm,
        frames: [
          {
            note: `Start with P(class 0) = ${fmt(1 - p.prior)} and P(class 1) = ${fmt(p.prior)}.`,
          },
          {
            note: `Evaluate log densities for each feature. Class 0: ${roundLine(e.terms[0])}. Class 1: ${roundLine(e.terms[1])}.`,
          },
          {
            note: `Add the log prior to each sum. Log scores: ${roundLine(e.logs)}.`,
          },
          {
            note: `Normalize: sigmoid(${fmt(e.logs[1] - e.logs[0])}) = ${fmt(e.prob)}.`,
          },
        ],
        details:
          "Class-conditional input features are modeled independently. Correlated inputs can overstate confidence.",
      };
    },
  },
  linear: {
    name: "Linear Regression",
    tag: "Demand forecasting",
    description:
      "Fit a plane from two simulated input features. The 2D view slices that plane at feature 2 = 0 and adjusts measured points to the same slice.",
    controls: [
      n("rate", "Learning rate", 0.01, 0.24, 0.01, 0.08),
      n("noise", "Measurement noise", 0, 4, 0.1, 0.7),
      n("count", "Sample size", 12, 130, 1, 56),
      ...q,
    ],
    run(p) {
      const rows = p.rows ?? sample(461, p.count, "reg", p.noise),
        model = descend(rows, p.rate, 55),
        test = sample(712, 50, "reg", p.noise);
      const frames = model.history.map((w, i) => {
        const f = (a, b) => dot(w, [1, a, b]);
        return {
          w,
          note: `Gradient step ${i} · coefficients [${roundLine(w)}] · training MSE ${fmt(model.loss(w))}`,
          output: `${fmt(f(p.x, p.y))} units`,
          lines: [line((x) => f(x, 0))],
          points: rows.map(([x, y, t]) => ({ x, y: t - w[2] * y, c: 0 })),
          segments: rows.slice(0, 22).map(([x, y, t]) => [
            [x, t - w[2] * y],
            [x, f(x, 0)],
          ]),
          scene: {
            ...grid(f, ["Feature 1", "Feature 2", "Response (units)"]),
            ...xyz(rows, null, ["Feature 1", "Feature 2", "Response (units)"]),
            segments: rows
              .slice(0, 28)
              .map((r) => [r, [r[0], r[1], f(r[0], r[1])]]),
          },
        };
      });
      const w = model.history.at(-1),
        metrics = regressionMetrics(
          test.map((r) => r[2]),
          test.map(([a, b]) => dot(w, [1, a, b])),
        );
      return {
        rows,
        axes: ["Input feature 1", "Adjusted response (units)"],
        frames,
        metrics: metricEntries(metrics),
        output: frames.at(-1).output,
        details:
          "MAE, RMSE and R² use 50 observations from a separate fixed seed. The model is a synthetic teaching example.",
      };
    },
  },
  logistic: {
    name: "Logistic Regression",
    tag: "Class probability",
    description:
      "Explore how a linear log-odds model becomes a curved probability surface.",
    controls: [
      ...q,
      n("threshold", "Decision threshold", 0.05, 0.95, 0.01, 0.5),
      n("bias", "Initial intercept", -3, 3, 0.1, 0),
      n("coef", "Initial feature 1 weight", -3, 3, 0.1, 0),
      n("rate", "Learning rate", 0.02, 0.8, 0.02, 0.18),
    ],
    run(p) {
      const rows = sample(),
        model = descend(rows, p.rate, 55, true, [p.bias, p.coef, 0]),
        x = [p.x, p.y];
      const frames = model.history.map((w, i) => {
        const f = (a, b) => sigmoid(dot(w, [1, a, b])),
          thresholdLogit = Math.log(p.threshold / (1 - p.threshold));
        return {
          w,
          note: `Step ${i} · log loss ${fmt(model.loss(w))} · weights [${roundLine(w)}]`,
          region: (a, b) => clamp(f(a, b) - p.threshold + 0.5, 0, 1),
          lines:
            Math.abs(w[2]) > 0.0001
              ? [line((a) => (thresholdLogit - w[0] - a * w[1]) / w[2])]
              : [],
          scene: grid(f, ["Input feature 1", "Input feature 2", "P(class 1)"]),
          output: `${label(f(...x) >= p.threshold)} · P = ${fmt(f(...x))}`,
        };
      });
      const w = model.history.at(-1),
        test = sample(712, 50),
        actual = test.map((r) => r[2]),
        predictions = test.map(
          ([a, b]) => +(sigmoid(dot(w, [1, a, b])) >= p.threshold),
        ),
        stats = classMetrics(actual, predictions);
      return {
        ...common,
        points: basic(rows),
        query: x,
        frames,
        metrics: metricEntries(stats),
        cm: stats.cm,
        output: frames.at(-1).output,
        details: `The threshold corresponds to log odds ${fmt(Math.log(p.threshold / (1 - p.threshold)))}. Initial coefficients affect early optimization steps.`,
      };
    },
  },
  svm: {
    name: "Support Vector Machines",
    tag: "Margins and feature lifting",
    description:
      "Fit a zero-intercept soft-margin kernel classifier. The 2D contours are decision scores of −1, 0 and +1. The third coordinate is the learned signed score.",
    controls: [
      ...q,
      o("dataset", "Distribution", "ring", ["ring", "class"]),
      o("kernel", "Kernel", "RBF", ["RBF", "Linear"]),
      n("C", "Penalty C", 0.05, 6, 0.05, 1),
      n("gamma", "RBF gamma", 0.1, 3, 0.1, 0.8),
    ],
    run(p) {
      const kind = p.dataset ?? "ring",
        rows = sample(461, 56, kind),
        x = [p.x, p.y],
        model = svm(rows, p.C, p.gamma, p.kernel);
      const frames = model.history.map((alpha, i) => {
        const f = (a, b) => model.predict([a, b], alpha);
        return {
          note: `Dual sweep snapshot ${i} · ${alpha.filter((v) => v > 1e-6).length} support vectors`,
          output: `${label(f(...x) >= 0)} · score ${fmt(f(...x))}`,
          region: (a, b) => sigmoid(f(a, b)),
          contours: { fn: f, levels: [-1, 0, 1] },
          points: basic(rows).map((v, j) => ({
            ...v,
            special: alpha[j] > 1e-6,
          })),
          scene: {
            ...grid(f, ["Feature 1", "Feature 2", "Decision score"]),
            plane: 0,
            points: rows.map(([a, b, c]) => ({ v: [a, b, f(a, b)], c })),
          },
        };
      });
      const test = sample(712, 50, kind),
        stats = classMetrics(
          test.map((r) => r[2]),
          test.map(([a, b]) => +(model.predict([a, b]) >= 0)),
        );
      return {
        ...common,
        query: x,
        frames,
        metrics: [
          ["Support vectors", model.a.filter((v) => v > 1e-6).length],
          ...metricEntries(stats),
        ],
        cm: stats.cm,
        output: frames.at(-1).output,
        details:
          "C bounds each dual coefficient. RBF gamma sets the distance over which a sample influences the boundary. The 3D score coordinate is a learned one-dimensional lift of the kernel decision function.",
      };
    },
  },
  tree: {
    name: "Decision Trees",
    tag: "Inspect a decision path",
    description:
      "Choose how impurity is measured and watch recursive splits carve the input space into regions.",
    controls: [
      ...q,
      n("depth", "Maximum depth", 1, 7, 1, 4),
      o("criterion", "Impurity criterion", "Gini", ["Gini", "Entropy"]),
    ],
    run(p) {
      const rows = sample(),
        model = tree(rows, p.depth, p.criterion),
        query = [p.x, p.y];
      const stats = cls(rows, (x) => traverse(model, x).value);
      const frames = seq(p.depth + 1, (d) => {
        const result = traverse(model, query, d);
        return {
          note:
            d === 0
              ? `Root · ${model.n} samples · impurity ${fmt(model.impurity)}`
              : `Grow splits through depth ${d}.`,
          output: `${label(result.value >= 0.5)} · leaf fraction ${fmt(result.value)}`,
          steps: result.path.map(
            (s) =>
              `Feature ${s.f + 1}: ${fmt(s.value)} ${s.left ? "≤" : ">"} ${fmt(s.t)} · gain ${fmt(s.gain)}`,
          ),
          region: (x, y) => traverse(model, [x, y], d).value,
          tree: model,
          depth: d,
        };
      });
      return {
        ...common,
        points: basic(rows),
        query,
        frames,
        metrics: metricEntries(stats),
        cm: stats.cm,
        output: frames.at(-1).output,
        details:
          "The weighted impurity reduction chooses each split. The tree is greedy and deeper trees can overfit.",
      };
    },
  },
  forest: {
    name: "Random Forests",
    tag: "Demand forecasting",
    description:
      "Train bootstrap trees with random feature subsets and inspect how their mean changes as trees enter the ensemble.",
    controls: [
      ...q,
      n("trees", "Number of trees", 2, 25, 1, 9),
      n("depth", "Maximum depth", 1, 8, 1, 4),
      n("seed", "Bootstrap seed", 1, 100, 1, 42),
    ],
    run(p) {
      const rows = sample(461, 76, "reg", 1.3),
        ensemble = forest(rows, p.trees, p.depth, "MSE", p.seed),
        query = [p.x, p.y],
        values = ensemble.map((t) => traverse(t, query).value),
        test = sample(712, 50, "reg", 1.3);
      const stats = regressionMetrics(
        test.map((r) => r[2]),
        test.map(([a, b]) =>
          mean(ensemble.map((t) => traverse(t, [a, b]).value)),
        ),
      );
      const frames = values.map((v, i) => ({
        note: `Tree ${i + 1} predicts ${fmt(v)} units. Running mean ${fmt(mean(values.slice(0, i + 1)))} units.`,
        bars: values.slice(0, i + 1),
        output: `${fmt(mean(values.slice(0, i + 1)))} units`,
        steps: traverse(ensemble[i], query).path.map(
          (s) => `Feature ${s.f + 1} ${s.left ? "≤" : ">"} ${fmt(s.t)}`,
        ),
      }));
      return {
        ensemble,
        axes: ["Tree number", "Tree prediction (units)"],
        frames,
        metrics: metricEntries(stats),
        output: frames.at(-1).output,
        details:
          "Each tree samples rows with replacement and considers a random subset of available features at each split.",
      };
    },
  },
  pca: {
    name: "Principal Component Analysis",
    tag: "Input dimensionality reduction",
    description:
      "Project three correlated measurements onto the directions of maximum variance.",
    controls: [
      n("dims", "Retained components", 1, 3, 1, 2),
      o("scale", "Feature scaling", "Standardize", [
        "Standardize",
        "Center only",
      ]),
      n("noise", "Third input noise", 0.1, 3, 0.1, 0.7),
    ],
    run(p) {
      const raw = clusterData(1).map(([a, b, c]) => [
        2 * a,
        b,
        a + 0.5 * b + p.noise * c,
      ]);
      const model = pca(raw, p.scale === "Standardize"),
        total = sum(model.axes.map((a) => a.value));
      const retained =
        sum(model.axes.slice(0, p.dims).map((a) => a.value)) / total;
      const frames = [
        {
          note: "Center the input vectors and optionally divide by their training standard deviations.",
          scene: xyz(model.features, null, [
            "Centered input 1",
            "Centered input 2",
            "Centered input 3",
          ]),
        },
        {
          note: "Diagonalize the covariance matrix. The arrows follow eigenvectors scaled to twice their component standard deviations.",
          scene: {
            ...xyz(model.features, null, [
              "Centered input 1",
              "Centered input 2",
              "Centered input 3",
            ]),
            vectors: model.axes.map((a) =>
              a.vector.map((v) => v * 2 * Math.sqrt(a.value)),
            ),
          },
        },
        {
          note: `Keep ${p.dims} component(s) and project. Retained variance: ${fmt(100 * retained, 1)}%.`,
          scene: xyz(
            model.project.map((v) => v.map((x, i) => (i < p.dims ? x : 0))),
            null,
            ["PC1", "PC2", "PC3"],
          ),
        },
      ];
      return {
        model,
        axes: ["PC1", "PC2"],
        points: model.project.map(([x, y]) => ({
          x,
          y: p.dims > 1 ? y : 0,
          c: 0,
        })),
        frames,
        metrics: [
          ["Explained variance", fmt(100 * retained, 1) + "%"],
          ["Eigenvalues", roundLine(model.axes.map((a) => a.value))],
        ],
        output: fmt(retained * 100, 1) + "% variance retained",
        details: `Covariance matrix: ${model.cov.map((r) => "[" + roundLine(r) + "]").join(" ")}.`,
      };
    },
  },
  manifold: {
    name: "Manifold Learning",
    tag: "Swiss roll embeddings",
    description:
      "Rotate the original Swiss roll and compare embeddings that preserve distances or local reconstruction weights.",
    controls: [
      o("method", "Embedding method", "Isomap", ["MDS", "Isomap", "LLE"]),
      n("k", "Neighborhood size", 3, 20, 1, 9),
    ],
    run(p) {
      const raw = swiss(),
        result = manifold(raw, p.method, p.k);
      const points = result.points.map(([x, y], i) => ({
        x,
        y,
        c: Math.min(5, Math.floor((i / raw.length) * 6)),
      }));
      let preservation = "—";
      if (points.length) {
        const near = (rows, i) =>
          rows
            .map((p, j) => [sqDist(rows[i], p), j])
            .filter(([, j]) => j !== i)
            .sort((a, b) => a[0] - b[0])
            .slice(0, 6)
            .map((x) => x[1]);
        preservation =
          fmt(
            mean(
              raw.map(
                (_, i) =>
                  near(raw, i).filter((v) => near(result.points, i).includes(v))
                    .length / 6,
              ),
            ) * 100,
            1,
          ) + "%";
      }
      return {
        result,
        raw,
        axes: ["Embedding coordinate 1", "Embedding coordinate 2"],
        points,
        frames: [
          {
            note: "Start with the measured 3D distances.",
            scene: xyz(
              raw,
              raw.map((_, i) => Math.min(5, Math.floor((i / raw.length) * 6))),
              ["Swiss roll x", "Swiss roll y", "Swiss roll z"],
            ),
          },
          {
            note: result.disconnected
              ? "The neighborhood graph is disconnected. Increase k."
              : `Computed ${p.method} embedding. Compare colors along the roll.`,
            scene: xyz(
              raw,
              raw.map((_, i) => Math.min(5, Math.floor((i / raw.length) * 6))),
              ["Swiss roll x", "Swiss roll y", "Swiss roll z"],
            ),
          },
        ],
        metrics: [["6-neighbor overlap", preservation]],
        output: result.disconnected
          ? "Disconnected graph"
          : p.method + " embedding · " + points.length + " points",
        details:
          "Classical MDS uses Euclidean distances. Isomap uses graph shortest paths before MDS. LLE minimizes the error of preserving local linear reconstruction weights.",
      };
    },
  },
  kmeans: {
    name: "k-Means Clustering",
    tag: "Segment discovery",
    description: "Group synthetic customers by volume, frequency and recency.",
    controls: [
      n("k", "Number of clusters", 2, 6, 1, 4),
      n("seed", "Initialization seed", 1, 90, 1, 43),
      n("noise", "Behavior noise", 0.1, 3, 0.1, 0.65),
      o("data", "Dataset", "Four groups", ["Four groups", "Balanced blobs"]),
    ],
    run(p) {
      const X = clusterData(p.noise, p.data),
        states = kmeans(X, p.k, p.seed, p.centers),
        last = states.at(-1);
      const frames = states.map((s, i) => ({
        note: `Step ${i + 1}. ${s.action}. Inertia ${fmt(sum(X.map((v, j) => sqDist(v, s.centers[s.labels[j]]))))}.`,
        state: s,
        points: X.map(([x, y], j) => ({ x, y, c: s.labels[j] })),
        centers: s.centers,
        scene: {
          ...xyz(X, s.labels, ["Volume", "Frequency", "Recency"]),
          centers: s.centers,
        },
        output: s.action,
      }));
      return {
        axes: ["Volume", "Frequency"],
        frames,
        metrics: [
          [
            "Inertia",
            fmt(sum(X.map((v, j) => sqDist(v, last.centers[last.labels[j]])))),
          ],
          ["Silhouette", fmt(silhouette(X, last.labels))],
          [
            "Cluster sizes",
            last.centers
              .map((_, i) => last.labels.filter((j) => j === i).length)
              .join(" / "),
          ],
        ],
        output: `${p.k} clusters · ${X.length} profiles`,
        details:
          "Inertia sums squared distances to assigned centroids. Silhouette compares within-group distance with the nearest other group.",
      };
    },
  },
};
export const defaults = (id) =>
  Object.fromEntries(experiments[id].controls.map((c) => [c.key, c.value]));
export const gallery3 = [
  "linear",
  "logistic",
  "svm",
  "pca",
  "manifold",
  "kmeans",
];
