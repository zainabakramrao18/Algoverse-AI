import { seq, clusterData, mean, sqDist, silhouette } from "./ml.js";
import { Matrix, solve } from "ml-matrix";
const control = (key, label, min, max, step, value) => ({
  key,
  label,
  min,
  max,
  step,
  value,
});
const noise = control("noise", "Noise", 0.1, 1.4, 0.1, 0.5);
function groups(p) {
  const X = p.X ?? clusterData(p.noise).slice(0, 50),
    I = seq(X.length, (i) => i),
    frames = [];
  const dist = (i, j) => Math.sqrt(sqDist(X[i], X[j]));
  let labels = I.map(() => -1);
  function snap(note, edges = []) {
    if (p.X) return;
    let points = X.map((v, i) => ({ v, c: labels[i] < 0 ? 5 : labels[i] })),
      segments = edges.map(([i, j]) => [X[i], X[j]]);
    frames.push({
      scene: { points, segments, axes: ["x", "y", "z"] },
      points: points.map(({ v, c }) => ({ x: v[0], y: v[1], c })),
      segments,
      note,
      output: new Set(labels.filter((x) => x >= 0)).size + " groups",
    });
  }
  if (p.eps) {
    let visited = new Set(),
      k = 0;
    const near = (i) => I.filter((j) => dist(i, j) <= p.eps);
    for (let i of I) {
      if (visited.has(i)) continue;
      visited.add(i);
      let pool = new Set(near(i));
      if (pool.size < p.min) {
        snap("Sample " + (i + 1) + " is provisionally noise.");
        continue;
      }
      labels[i] = k;
      for (let j of pool) {
        if (!visited.has(j)) {
          visited.add(j);
          let N = near(j);
          if (N.length >= p.min) N.forEach((v) => pool.add(v));
        }
        if (labels[j] < 0) labels[j] = k;
        snap(
          "Expand group " +
            (k + 1) +
            " from sample " +
            (j + 1) +
            " · " +
            near(j).length +
            " neighbors including self.",
          near(j).map((v) => [j, v]),
        );
      }
      k++;
    }
  } else {
    let G = I.map((i) => [i]),
      edges = [];
    const distances = I.map((i) => I.map((j) => dist(i, j)));
    while (G.length > p.k) {
      let best = Infinity,
        a,
        b,
        pair;
      for (let i = 0; i < G.length; i++)
        for (let j = i + 1; j < G.length; j++) {
          const d = distances[G[i][0]][G[j][0]];
          if (d < best) {
            best = d;
            a = i;
            b = j;
          }
        }
      const A = G[a],
        B = G[b],
        u = A[0],
        v = B[0];
      if (!p.X)
        pair = A.flatMap((i) => B.map((j) => [i, j])).sort(
          ([i, j], [k, l]) => dist(i, j) - dist(k, l),
        )[0];
      for (const [j] of G) {
        if (j === u || j === v) continue;
        const x = distances[u][j],
          y = distances[v][j];
        distances[u][j] = distances[j][u] =
          p.link === "Single"
            ? Math.min(x, y)
            : (x * A.length + y * B.length) / (A.length + B.length);
      }
      edges.push(pair);
      G[a].push(...G.splice(b, 1)[0]);
      G.forEach((g, j) => g.forEach((v) => (labels[v] = j)));
      snap(
        "Merge at " +
          p.link.toLowerCase() +
          " linkage distance " +
          best.toFixed(3),
        edges,
      );
    }
  }
  let keep = I.filter((i) => labels[i] >= 0),
    n = new Set(keep.map((i) => labels[i])).size;
  return {
    frames,
    labels,
    metrics: [
      ["Groups", n],
      ["Noise", 50 - keep.length],
      [
        "Silhouette (assigned)",
        n > 1 && n < keep.length
          ? silhouette(
              keep.map((i) => X[i]),
              keep.map((i) => labels[i]),
            ).toFixed(3)
          : "undefined",
      ],
    ],
    details:
      "50 synthetic observations. Distances use three features. Colors repeat after six groups. The 2D projection hides depth.",
  };
}
export const extra = {
  dbscan: {
    name: "DBSCAN",
    chapter: 15,
    controls: [
      control("eps", "Radius", 0.1, 3, 0.1, 0.95),
      control("min", "Minimum points", 2, 12, 1, 4),
      noise,
    ],
    description:
      "Expand density-connected sets. Cyan marks unassigned points until they join a cluster.",
    hint: "How does a small radius change the number of noise points?",
    run: groups,
  },
  hierarchy: {
    name: "Hierarchical clustering",
    chapter: 15,
    controls: [
      control("k", "Stop at groups", 2, 6, 1, 3),
      {
        key: "link",
        label: "Linkage",
        value: "Average",
        options: ["Average", "Single"],
      },
      noise,
    ],
    description:
      "Start with singletons. Join the closest two clusters and draw their shortest connecting edge.",
    hint: "Does single linkage chain distant groups together?",
    run: groups,
  },
  ridge: {
    name: "Polynomial ridge regression",
    chapter: 8,
    controls: [
      control("degree", "Highest degree", 1, 8, 1, 5),
      control("lambda", "Penalty", 0, 3, 0.05, 0.1),
      noise,
    ],
    description:
      "Fit increasingly flexible curves by penalized least squares. The intercept stays unpenalized.",
    hint: "Compare the test error at each degree. Does the most flexible fit win?",
    run(p) {
      const truth = (x) => Math.sin(4 * x),
        points = seq(17, (i) => ({
          x: i / 8 - 1,
          y: truth(i / 8 - 1) + p.noise * Math.cos(17 * i),
          c: 0,
        }));
      const frames = seq(p.degree, (k) => {
        const basis = (x) => seq(k + 2, (j) => x ** j),
          X = new Matrix(points.map((o) => basis(o.x))),
          T = X.transpose(),
          A = T.mmul(X);
        for (let j = 1; j < A.rows; j++) A.set(j, j, A.get(j, j) + p.lambda);
        const w = solve(
            A,
            T.mmul(Matrix.columnVector(points.map((o) => o.y))),
          ).to1DArray(),
          f = (x) => basis(x).reduce((s, v, i) => s + v * w[i], 0),
          curve = seq(101, (i) => [i / 50 - 1, f(i / 50 - 1)]);
        return {
          points,
          note:
            "Degree " +
            (k + 1) +
            " · coefficients " +
            w.map((v) => v.toFixed(2)).join(", "),
          output:
            "Grid RMSE " +
            Math.sqrt(mean(curve.map(([x, y]) => (y - truth(x)) ** 2))).toFixed(
              3,
            ),
          lines: [{ points: curve, color: 1 }],
          scene: {
            axes: ["x", "x²", "response"],
            points: points.map(({ x, y }) => ({ v: [x, x * x, y], c: 0 })),
            segments: curve
              .slice(1)
              .map((v, i) => [curve[i], v].map(([x, y]) => [x, x * x, y])),
          },
        };
      });
      return {
        frames,
        details:
          "17 noisy samples of sin(4x). Error uses 101 noiseless grid locations. The lifted view adds x² as a coordinate.",
        metrics: [["Final fit", frames.at(-1).output]],
      };
    },
  },
};
