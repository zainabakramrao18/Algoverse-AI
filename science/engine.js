import { experiments } from "./experiments.js";
import {
  sample,
  seq,
  mean,
  sum,
  tree,
  traverse,
  sigmoid,
  neighbors,
  bayes,
  seeded,
  classMetrics,
  regressionMetrics,
  clusterData,
  sqDist,
  silhouette,
  manifold,
} from "./ml.js";
import { Matrix, solve } from "ml-matrix";
const num = (key, label, min, max, step, value) => ({
  key,
  label,
  min,
  max,
  step,
  value,
});
const choice = (key, label, options) => ({
  key,
  label,
  options,
  value: options[0],
});
const params = [num("z", "Feature 3", -3, 3, 0.1, 0.1)];
export const ids = [
  "linear",
  "logistic",
  "knn",
  "bayes",
  "svm",
  "tree",
  "forest",
  "kmeans",
  "pca",
  "manifold",
];
export const registry = { ...experiments };
for (const key of ["knn", "tree"]) registry[key].controls.push(...params);
registry.svm.controls.push(
  choice("view", "Surface", ["Learned score", "Radial lift"]),
);
registry.bayes.controls.push(
  choice("curve", "Display", [
    "Posterior",
    "Feature 1 density",
    "Feature 2 density",
  ]),
);
const fmt = (x) => +x.toFixed(3),
  axis = ["Feature 1", "Feature 2", "Feature 3"];
const mesh = (f) =>
  seq(23, (j) =>
    seq(23, (i) => [
      (i - 11) * 0.28,
      (j - 11) * 0.28,
      f((i - 11) * 0.28, (j - 11) * 0.28),
    ]),
  );
const points = (X, labels) => X.map((v, i) => ({ v, c: labels?.[i] ?? 0 }));
const flat = (pts) => pts.map(({ v, c }) => ({ x: v[0], y: v[1], c }));
const metrics = (o) =>
  Object.entries(o)
    .filter(([k, v]) => typeof v === "number")
    .map(([k, v]) => [k, fmt(v)]);
const data = (n, seed) => {
  const rand = seeded(seed + 5);
  return sample(seed, n).map(([x, y]) => {
    let z = 6 * rand() - 3;
    return [x, y, z, +(x + 0.6 * y + 0.7 * z > 0)];
  });
};
function spatial(p, id) {
  let D = data(p.count || 64, 461),
    X = D.map((r) => r.slice(0, 3)),
    Y = D.map((r) => r[3]),
    query = [p.x, p.y, p.z],
    pts = points(X, Y),
    test = data(50, 712);
  const common = {
    axes: axis,
    points: flat(pts),
    query,
    bounds: [-3.3, 3.3, -3.3, 3.3],
  };
  let predict, frames, details;
  if (id === "knn") {
    const near = (v, k) =>
        neighbors(D, v, k, p.metric).map((a) => ({ ...a, label: Y[a.i] })),
      sorted = near(query, p.k);
    predict = (v, k = p.k) => mean(near(v, k).map((r) => r.label));
    frames = sorted.map((a, i) => {
      let sub = sorted.slice(0, i + 1),
        r = a.distance,
        segments = sub.map((row) => [query, X[row.i]]),
        v = predict(query, i + 1);
      let rings = seq(3, (j) =>
        seq(65, (k) => {
          let b = (k * Math.PI) / 32,
            u = Math.cos(b),
            w = Math.sin(b),
            s = p.metric === "Manhattan" ? r / (Math.abs(u) + Math.abs(w)) : r,
            P = query.slice();
          P[j] += s * u;
          P[(j + 1) % 3] += s * w;
          return P;
        }),
      );
      return {
        note:
          "Added sample " +
          (a.i + 1) +
          " at distance " +
          fmt(r) +
          " · " +
          sum(sub.map((row) => row.label)) +
          " positive votes out of " +
          sub.length,
        output: "Vote " + fmt(v),
        segments,
        region: (x, y) => predict([x, y, p.z], i + 1),
        steps: sub.map(
          (row) =>
            "#" +
            (row.i + 1) +
            " · d = " +
            fmt(row.distance) +
            " · class " +
            row.label,
        ),
        scene: { points: pts, segments, rings, query, axes: axis },
      };
    });
    details =
      "The map slices a three-feature model at the selected third coordinate. The three cross-sections show the current distance boundary. Ties go to class 1.";
  } else {
    const model = tree(D, p.depth, p.criterion);
    predict = (v, d = p.depth) => traverse(model, v, d).value;
    frames = seq(p.depth + 1, (d) => {
      let planes = [],
        segs = [];
      function split(node, l, h, k) {
        if (!node.left || k >= d) return;
        let f = node.f,
          t = node.t,
          a = (f + 1) % 3,
          b = (f + 2) % 3;
        let poly = [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ].map(([u, v]) => {
          let x = l.slice();
          x[f] = t;
          x[a] = u ? h[a] : l[a];
          x[b] = v ? h[b] : l[b];
          return x;
        });
        planes.push({ poly, c: k % 4 });
        if (f !== 2 && p.z >= l[2] && p.z <= h[2]) {
          let x = l.slice(),
            y = h.slice();
          x[f] = y[f] = t;
          segs.push([x, y]);
        }
        let L = h.slice(),
          R = l.slice();
        L[f] = R[f] = t;
        split(node.left, l, L, k + 1);
        split(node.right, R, h, k + 1);
      }
      split(model, [-3, -3, -3], [3, 3, 3], 0);
      let result = traverse(model, query, d);
      return {
        note:
          "Depth " +
          d +
          " · " +
          planes.length +
          " partitions · root impurity " +
          fmt(model.impurity),
        output: "Positive fraction " + fmt(result.value),
        region: (x, y) => predict([x, y, p.z], d),
        segments: segs,
        scene: { points: pts, planes, axes: axis, query },
        steps: [
          ...result.path.map(
            (s) =>
              "Feature " +
              (s.f + 1) +
              " " +
              (s.left ? "≤ " : "> ") +
              fmt(s.t) +
              " · gain " +
              fmt(s.gain),
          ),
          "Best root candidates",
          ...(model.candidates || [])
            .slice()
            .sort((a, b) => b.gain - a.gain)
            .slice(0, 4)
            .map(
              (s) =>
                "Feature " +
                (s.f + 1) +
                " ≤ " +
                fmt(s.t) +
                " · gain " +
                fmt(s.gain),
            ),
        ],
      };
    });
    details =
      "Each translucent rectangle cuts its parent region. The 2D slice fixes feature 3 while observations show all depths. Minimum child size is three.";
  }
  return {
    ...common,
    frames,
    metrics: metrics(
      classMetrics(
        test.map((r) => r[3]),
        test.map((r) => +(predict(r.slice(0, 3)) >= 0.5)),
      ),
    ),
    details,
  };
}
export function compute(id, p) {
  if (["tree", "knn"].includes(id)) return spatial(p, id);
  const result = registry[id].run(p),
    query = [p.x, p.y],
    F = result.frames;
  if (id === "bayes") {
    const model = bayes(sample(), p.prior),
      j = p.curve === "Feature 2 density" ? 1 : 0;
    for (const [i, f] of F.entries()) {
      const prob = (x, y) => {
        let e = model.explain([x, y]);
        return i === 0 ? p.prior : sigmoid(e.logs[1] - e.logs[0]);
      };
      f.scene = {
        rows: mesh(prob),
        axes: ["x₁", "x₂", "P(class 1)"],
        query: [...query, prob(...query)],
      };
      f.region = prob;
      if (j || p.curve === "Feature 1 density") {
        f.bounds = undefined;
        f.axes = ["Feature " + (j + 1), "Density"];
        f.region = null;
        f.points = [];
        f.query = null;
        f.lines = model.stats.map((s, c) => {
          let [m, v] = s[j];
          return {
            color: c,
            points: seq(81, (k) => {
              let x = k / 10 - 4;
              return [
                x,
                Math.exp((-0.5 * (x - m) ** 2) / v) /
                  Math.sqrt(2 * Math.PI * v),
              ];
            }),
          };
        });
      }
    }
  }
  if (id === "forest")
    F.forEach((f, i) => {
      const predict = (x, y) =>
        mean(
          result.ensemble.slice(0, i + 1).map((t) => traverse(t, [x, y]).value),
        );
      f.scene = {
        rows: mesh(predict),
        query: [...query, predict(...query)],
        axes: ["x₁", "x₂", "Mean response"],
      };
    });
  if (id === "logistic")
    F.forEach((f) => {
      let [b, w, v] = f.w;
      f.scene.plane = p.threshold;
      f.scene.query = [...query, sigmoid(b + w * p.x + v * p.y)];
    });
  if (id === "linear")
    F.forEach((f) => {
      let [b, w, v] = f.w;
      f.scene.query = [...query, b + w * p.x + v * p.y];
    });
  if (id === "svm" && p.view === "Radial lift")
    F.forEach((f, i) => {
      let lift = (x, y) => ((x * x + y * y) * i) / (F.length - 1);
      f.scene = {
        axes: ["x₁", "x₂", "Scaled radius²"],
        points: f.points.map(({ x, y, c }) => ({ v: [x, y, lift(x, y)], c })),
        rows: mesh(lift),
      };
      f.note +=
        " · Geometric illustration of squared radius, independent of the learned score.";
    });
  if (id === "kmeans")
    F.forEach((f) => {
      f.steps = [
        "Group sizes " +
          f.state.centers
            .map((_, j) => f.state.labels.filter((v) => v === j).length)
            .join(" · "),
        "Silhouette " +
          fmt(
            silhouette(
              f.scene.points.map((p) => p.v),
              f.state.labels,
            ),
          ),
      ];
    });
  if (id === "pca") {
    let m = result.model;
    for (let f of F) f.points = flat(f.scene.points);
    let X = m.features,
      R = m.project.map((v) =>
        seq(3, (j) =>
          sum(m.axes.slice(0, p.dims).map((a, k) => v[k] * a.vector[j])),
        ),
      );
    for (let t = 0; t <= 12; t++) {
      let pts = points(
          X.map((a, i) => a.map((x, j) => x + ((R[i][j] - x) * t) / 12)),
        ),
        segments = X.map((x, i) => [x, R[i]]);
      F.push({
        points: flat(pts),
        axes: ["Centered feature 1", "Centered feature 2"],
        segments,
        note:
          "Reconstruction path " +
          Math.round((t / 12) * 100) +
          "% · average final squared distance " +
          fmt(mean(X.map((x, i) => sqDist(x, R[i])))),
        scene: {
          points: pts,
          axes: axis,
          segments,
          vectors: F[1].scene.vectors,
        },
      });
    }
    F[0].axes = F[1].axes = ["Centered feature 1", "Centered feature 2"];
  }
  if (id === "manifold" && !result.result.disconnected) {
    let {
      raw,
      result: { points: Y, near, D, G, weights },
    } = result;
    let details = [
      "Distances from point 1 · " + D[0].slice(0, 7).map(fmt).join(", "),
    ];
    if (G)
      details.push("Model distances · " + G[0].slice(0, 7).map(fmt).join(", "));
    if (weights)
      details.push(
        "Local weights · " + near[0].map((j) => fmt(weights[0][j])).join(", "),
      );
    let scale =
      Math.max(...raw.flat().map(Math.abs)) /
      Math.max(...Y.flat().map(Math.abs));
    result.frames = seq(21, (t) => {
      let pts = raw.map((a, i) => ({
        c: Math.min(5, Math.floor(i / 11)),
        v: a.map(
          (x, j) => x * (1 - t / 20) + ((Y[i][j] || 0) * scale * t) / 20,
        ),
      }));
      let segments = near.flatMap((ns, i) =>
        ns.map((j) => [pts[i].v, pts[j].v]),
      );
      return {
        scene: { points: pts, segments, axes: ["x", "y", "z"] },
        points: flat(pts),
        segments,
        steps: details,
        note:
          p.method +
          " · " +
          t * 5 +
          "% from original to computed embedding. Playback interpolates coordinates, with uniform scaling for display.",
      };
    });
  }
  return result;
}
