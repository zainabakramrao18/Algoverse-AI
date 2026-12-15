import { Matrix, EVD, solve } from "ml-matrix";
import { seed } from "./visual.js";
export const range = (n) => Array.from({ length: n }, (_, i) => i),
  sum = (a) => a.reduce((s, v) => s + v, 0),
  avg = (a) => sum(a) / a.length,
  dot = (a, b) => sum(a.map((x, i) => x * b[i])),
  dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])),
  sig = (x) => 1 / (1 + Math.exp(-x)),
  argmin = (a) => a.indexOf(Math.min(...a));
const center = (D) => D[0].map((_, i) => avg(D.map((x) => x[i])));
const subtract = (a, b) => a.map((x, i) => x - b[i]);
export const controls = [
  [
    "Learning rate",
    0.01,
    0.45,
    0.01,
    0.14,
    "House price index",
    "Increasing the step multiplies every residual contribution and can overshoot the optimum.",
  ],
  [
    "Threshold",
    0.05,
    0.95,
    0.05,
    0.5,
    "Student pass probability",
    "Raising the cutoff shrinks the positive region while preserving fitted probabilities.",
  ],
  [
    "Neighbors",
    1,
    15,
    2,
    5,
    "Similar products",
    "Increasing k includes more distant examples. The vote changes only when new labels change the majority.",
  ],
  [
    "Prior for class 1",
    0.05,
    0.95,
    0.05,
    0.5,
    "Gaussian signal classifier",
    "Prior odds multiply the likelihood ratio even when the class densities stay fixed.",
  ],
  [
    "Radial feature weight",
    0,
    2,
    0.1,
    1,
    "Nonlinear separation",
    "Lifting by squared radius lets a plane separate rings. At zero the model can only draw a straight boundary.",
  ],
  [
    "Maximum depth",
    1,
    6,
    1,
    3,
    "Demand category",
    "Each level allows smaller regions. Training accuracy can improve while generalization deteriorates.",
  ],
  [
    "Trees",
    1,
    25,
    1,
    9,
    "Inventory risk",
    "Bootstrap samples change individual decisions. Each tree contributes one vote.",
  ],
  [
    "Clusters",
    2,
    6,
    1,
    3,
    "Customer segmentation",
    "Extra centers can reduce inertia. Compare the assignments before interpreting the change.",
  ],
  [
    "Components",
    1,
    3,
    1,
    2,
    "Feature reconstruction",
    "Each omitted direction contributes its eigenvalue to the lost variance.",
  ],
  [
    "Neighbors",
    3,
    10,
    1,
    5,
    "Similarity map",
    "Larger neighborhoods can shortcut the roll. Classical MDS ignores k.",
  ],
  [
    "IoU cutoff",
    0.1,
    0.95,
    0.05,
    0.5,
    "Detection evaluator",
    "Increasing the cutoff makes matching harder and lets more overlapping proposals survive suppression.",
  ],
  [
    "Hidden units",
    1,
    8,
    1,
    4,
    "Nonlinear response",
    "Each hidden unit adds another learned tanh function to the weighted sum.",
  ],
  [
    "Exploration ε",
    0,
    1,
    0.05,
    0.25,
    "Grid navigation",
    "Random actions discover alternatives but can lengthen an episode.",
  ],
];
export function dataset(id) {
  const r = seed(71);
  return range(48).map((i) => {
    let x = r() * 2 - 1,
      y = r() * 2 - 1,
      z = r() * 2 - 1;
    if (id === 17) {
      let a = 1.5 * Math.PI * (1 + (2 * i) / 47);
      return [(a * Math.cos(a)) / 14, y * 0.65, (a * Math.sin(a)) / 14];
    }
    if (id === 16) return [x, 0.72 * x + 0.26 * y, 0.5 * x + 0.25 * z];
    if (id === 15) {
      let a = (i % 3) * 2.094;
      return [
        0.63 * Math.cos(a) + 0.27 * x,
        0.63 * Math.sin(a) + 0.27 * y,
        0.38 * ((i % 3) - 1) + 0.28 * z,
      ];
    }
    return [x, y, z];
  });
}
function spectral(A) {
  const e = new EVD(A, { assumeSymmetric: true });
  return e.realEigenvalues
    .map((v, i) => [v, e.eigenvectorMatrix.getColumn(i)])
    .sort((a, b) => b[0] - a[0]);
}
export function embed(D, k, kind) {
  let n = D.length,
    I = range(n),
    A = D.map((a) => D.map((b) => dist(a, b))),
    near = A.map((row, i) =>
      I.filter((j) => j !== i)
        .sort((a, b) => row[a] - row[b])
        .slice(0, k),
    );
  if (kind === "LLE") {
    let W = Matrix.eye(n);
    near.forEach((ns, i) => {
      let X = new Matrix(ns.map((j) => subtract(D[j], D[i]))),
        C = X.mmul(X.transpose()).add(Matrix.eye(k).mul(0.001)),
        w = solve(C, Matrix.ones(k, 1)).getColumn(0);
      ns.forEach((j, t) => W.set(i, j, -w[t] / sum(w)));
    });
    let axes = spectral(W.transpose().mmul(W)).reverse().slice(1, 3);
    return [I.map((i) => axes.map(([, v]) => (v[i] * Math.sqrt(n)) / 2)), near];
  }
  if (kind === "Isomap") {
    A = A.map((row, i) =>
      row.map((v, j) =>
        i === j || near[i].includes(j) || near[j].includes(i) ? v : Infinity,
      ),
    );
    for (let l of I)
      for (let i of I)
        for (let j of I) A[i][j] = Math.min(A[i][j], A[i][l] + A[l][j]);
    if (A.some((row) => row.includes(Infinity)))
      throw Error("Disconnected graph. Increase neighbors.");
  }
  let H = Matrix.eye(n).sub(Matrix.ones(n, n).mul(1 / n)),
    B = H.mmul(new Matrix(A.map((row) => row.map((x) => x * x))))
      .mmul(H)
      .mul(-0.5);
  let axes = spectral(B).slice(0, 2);
  return [
    I.map((i) => axes.map(([v, a]) => a[i] * Math.sqrt(Math.max(0, v)))),
    near,
  ];
}
export function tree(D, depth, r) {
  let p = avg(D.map((d) => d[1])),
    best = 0,
    cut;
  if (depth && p > 0 && p < 1) {
    for (let j of r ? [Math.floor(r() * 2)] : [0, 1]) {
      let sorted = D.map((d) => d[0][j]).sort((a, b) => a - b);
      for (let i = 1; i < sorted.length; i++) {
        let v = (sorted[i - 1] + sorted[i]) / 2,
          L = D.filter((d) => d[0][j] < v),
          R = D.filter((d) => d[0][j] >= v);
        if (!L.length || !R.length) continue;
        let gain =
          2 * p * (1 - p) -
          sum(
            [L, R].map((g) => {
              let q = avg(g.map((d) => d[1]));
              return (g.length * 2 * q * (1 - q)) / D.length;
            }),
          );
        if (gain > best) {
          best = gain;
          cut = { j, v, L, R };
        }
      }
    }
  }
  if (!cut)
    return Object.assign(() => +(p >= 0.5), { rule: "Leaf " + p.toFixed(2) });
  let { j, v, L, R } = cut,
    a = tree(L, depth - 1, r),
    b = tree(R, depth - 1, r);
  return Object.assign((x) => (x[j] < v ? a(x) : b(x)), {
    rule:
      "x" + (j + 1) + " < " + v.toFixed(2) + " · Gini gain " + best.toFixed(3),
  });
}
export function run(
  id,
  t,
  h,
  D = dataset(id),
  q = [0.2, 0.3, 0],
  mode = "Isomap",
  three = true,
  starts = [],
) {
  let P = [],
    L = [],
    mesh,
    info = "",
    metric = "",
    score = 0,
    result = 0,
    r = seed(19),
    n = D.length;
  const point = (a, color = 0, size = 5) => P.push([a, color, size]),
    line = (a, b, color = 3) => L.push([a, b, color]);
  if (id === 8 || id === 19) {
    let X = D.map(([x, y]) => [1, x, three ? y : 0]),
      Y = D.map(([x, y, z]) =>
        id === 8
          ? 0.15 + 0.55 * x + (three ? 0.32 * y : 0) + 0.1 * z
          : 0.6 * Math.sin(3 * x) + (three ? 0.28 * y : 0),
      );
    let w = [0, 0, 0],
      H = range(id === 19 ? h : 0).map(() => [
        r() - 0.5,
        2 * r() - 1,
        2 * r() - 1,
        r() - 0.5,
      ]);
    const forward = (a) => H.map((u) => Math.tanh(dot(a, u)));
    const f = (a) =>
      id === 8 ? dot(a, w) : sum(forward(a).map((v, j) => v * H[j][3])) + w[0];
    for (let j = 0; j < t; j++) {
      let err = X.map((a, i) => f(a) - Y[i]);
      if (id === 8)
        w = w.map((v, k) => v - 2 * h * avg(X.map((a, i) => a[k] * err[i])));
      else {
        let A = X.map(forward);
        H = H.map((u, k) =>
          u.map(
            (v, m) =>
              v -
              0.14 *
                avg(
                  X.map(
                    (a, i) =>
                      err[i] *
                      (m === 3 ? A[i][k] : u[3] * (1 - A[i][k] ** 2) * a[m]),
                  ),
                ),
          ),
        );
        w[0] -= 0.14 * avg(err);
      }
    }
    mesh = (x, y) => f([1, x, three ? y : 0]);
    result = mesh(...q);
    score = avg(X.map((a, i) => (f(a) - Y[i]) ** 2));
    metric = "MSE";
    X.forEach((a, i) => {
      let p = [a[1], a[2], Y[i]];
      point(p);
      line(p, [a[1], a[2], f(a)], 2);
    });
    info =
      id === 8
        ? "Intercept and slopes " + w.map(fmt).join(" · ")
        : "Hidden activations " +
          forward([1, q[0], three ? q[1] : 0])
            .map(fmt)
            .join(" · ");
    if (id === 19) {
      const A = X.map(forward),
        err = X.map((a, i) => f(a) - Y[i]);
      info += "\nBackward pass · half mean squared error · step size 0.14";
      H.forEach((u, k) => {
        const go = avg(err.map((e, i) => e * A[i][k]));
        const gi = avg(
          err.map((e, i) => e * u[3] * (1 - A[i][k] ** 2) * X[i][1]),
        );
        info +=
          "\nUnit " +
          (k + 1) +
          " · x weight " +
          fmt(u[1]) +
          " · gradient " +
          fmt(gi) +
          " → " +
          fmt(u[1] - 0.14 * gi) +
          " · output weight " +
          fmt(u[3]) +
          " · gradient " +
          fmt(go) +
          " → " +
          fmt(u[3] - 0.14 * go);
      });
    }
    point([q[0], q[1], result], 4, 8);
  } else if (id <= 14) {
    let X = D.map(([x, y, z]) => [
      [x, y, id === 10 && three ? z : 0],
      +(id === 12
        ? x * x + y * y > 0.58
        : id >= 13
          ? (x > 0.2 || y > 0.35) && y > -0.6
          : x + 0.65 * y + 0.4 * z > 0),
    ]);
    let predict,
      cut = id === 9 ? h : 0.5;
    if (id === 9 || id === 12) {
      let w = [0, 0, 0, 0],
        lift = ([x, y]) => [1, x, y, id === 12 ? h * (x * x + y * y) : 0];
      for (let j = 0; j < t; j++) {
        let g = w.map((v, k) => (id === 12 && k ? 0.015 * v : 0));
        X.forEach(([p, y]) => {
          let a = lift(p),
            s = dot(a, w),
            b = 2 * y - 1,
            e = id === 9 ? sig(s) - y : b * s < 1 ? -b : 0;
          a.forEach((x, k) => (g[k] += (e * x) / n));
        });
        w = w.map((v, k) => v - 0.7 * g[k]);
      }
      predict = (p) =>
        id === 9 ? sig(dot(w, lift(p))) : +(dot(w, lift(p)) >= 0);
      info = "Weights " + w.map(fmt).join(" · ");
      if (id === 12) {
        let a = Math.min(1, t / 12);
        X.forEach(([p, y]) => point([p[0], p[1], lift(p)[3] * a - 0.6], y));
        if (Math.abs(w[3]) > 0.001)
          mesh = (x, y) => -(w[0] + w[1] * x + w[2] * y) / w[3] - 0.6;
      }
    } else if (id === 10) {
      let count = Math.min(h, t + 1),
        sort = (p) =>
          X.map((row) => [row, dist(p, row[0])])
            .sort((a, b) => a[1] - b[1])
            .map((pair) => pair[0]),
        query = [q[0], q[1], three ? q[2] : 0],
        near = sort(query).slice(0, count);
      predict = (p) =>
        avg(
          sort(p)
            .slice(0, count)
            .map((a) => a[1]),
        );
      near.forEach(([p]) => line(query, p, 4));
      let radius = dist(query, near.at(-1)[0]);
      for (let d = 0; d < (three ? 3 : 1); d++) {
        let ring = (a) => {
          let p = query.slice();
          p[d] += radius * Math.cos(a);
          p[(d + 1) % 3] += radius * Math.sin(a);
          return p;
        };
        for (let j = 0; j < 64; j++)
          line(ring(j * 0.098175), ring((j + 1) * 0.098175), 1);
      }
      info =
        "Nearest distances " +
        near.map((a) => fmt(dist(query, a[0]))).join(" · ");
      q = query;
    } else if (id === 11) {
      let stats = [0, 1].map((c) =>
        [0, 1].map((j) => {
          let vals = X.filter((a) => a[1] === c).map((a) => a[0][j]),
            m = avg(vals);
          return [m, avg(vals.map((x) => (x - m) ** 2)) + 0.001];
        }),
      );
      predict = (p) => {
        let a = stats.map(
          (s, c) =>
            Math.log(c ? h : 1 - h) +
            sum(
              s
                .slice(0, Math.min(2, t))
                .map(([m, v], j) => -0.5 * (Math.log(v) + (p[j] - m) ** 2 / v)),
            ),
        );
        return sig(a[1] - a[0]);
      };
      info = "Prior → " + Math.min(2, t) + " feature likelihoods → posterior";
    } else {
      let trees =
        id === 13
          ? [tree(X, Math.min(t, h))]
          : range(Math.min(t + 1, h)).map(() =>
              tree(
                X.map(() => X[Math.floor(r() * n)]),
                4,
                r,
              ),
            );
      predict = (p) => avg(trees.map((f) => f(p)));
      info = trees.length + " tree(s) · " + trees.at(-1).rule;
    }
    result = predict(q);
    let cm = [0, 0, 0, 0];
    X.forEach(([p, y]) => {
      cm[2 * y + +(predict(p) >= cut)]++;
      if (id !== 12) point(id === 10 ? p : [p[0], p[1], y - 0.5], y);
    });
    score = (cm[0] + cm[3]) / n;
    metric = "Training accuracy";
    info += " · TN, FP, FN, TP = " + cm.join(", ");
    if (id !== 12 && id !== 10) mesh = (x, y) => predict([x, y, 0]) - 0.5;
    if (!three || id === 10)
      for (let i = -10; i <= 10; i++)
        for (let j = -10; j <= 10; j++) {
          let p = [i / 10, j / 10, q[2]];
          point(p, predict(p) >= cut ? 1 : 0, 1.6);
        }
    point(id === 10 ? q : [q[0], q[1], result - 0.5], 4, 9);
  } else if (id === 15) {
    if (!three) {
      D = D.map(([x, y]) => [x, y, 0]);
      q = [q[0], q[1], 0];
    }
    let C = range(h).map((i) => starts[i] || D[i * 3]),
      groups;
    for (let j = 0; j <= t; j++) {
      groups = D.map((p) => argmin(C.map((v) => dist(p, v))));
      if (j === t) break;
      C = C.map((p, k) => {
        let g = D.filter((_, i) => groups[i] === k);
        return g.length ? center(g) : p;
      });
    }
    D.forEach((p, i) => {
      point(p, groups[i]);
      line(p, C[groups[i]], groups[i]);
    });
    C.forEach((p, i) => point(p, i, 11));
    score = sum(D.map((p, i) => dist(p, C[groups[i]]) ** 2));
    metric = "Inertia";
    result = argmin(C.map((p) => dist(p, q)));
    info = "Query distances " + C.map((p) => fmt(dist(p, q))).join(" · ");
    point(q, 4, 7);
  } else if (id === 16) {
    let m = center(D),
      X = new Matrix(D.map((p) => subtract(p, m))),
      axes = spectral(
        X.transpose()
          .mmul(X)
          .mul(1 / (n - 1)),
      ),
      a = Math.min(1, t / 18);
    const project = (p) =>
      range(3).map(
        (j) =>
          sum(axes.slice(0, h).map(([, v]) => v[j] * dot(v, subtract(p, m)))) +
          m[j],
      );
    D.forEach((p) => {
      let b = project(p);
      line(p, b, 2);
      point(p.map((v, j) => v + a * (b[j] - v)));
    });
    axes.forEach(([, v], j) => line(m, v, j));
    score = sum(axes.slice(0, h).map((x) => x[0])) / sum(axes.map((x) => x[0]));
    metric = "Variance retained";
    result = dist(q, project(q));
    info =
      "Query reconstruction error · eigenvalues " +
      axes.map((x) => fmt(x[0])).join(" · ");
  } else if (id === 17) {
    let [xy, neighbors] = embed(D, h, mode),
      a = Math.min(1, t / 30),
      coords = D.map((p, i) =>
        p.map((v, j) => v * (1 - a) + (xy[i][j] || 0) * a),
      );
    coords.forEach((p, i) => {
      point(p, Math.floor(i / 8));
      neighbors[i].forEach((j) => line(p, coords[j]));
    });
    score = avg(
      neighbors.map((ns, i) => avg(ns.map((j) => dist(xy[i], xy[j])))),
    );
    metric = "Mean embedded neighbor distance";
    result = dist(xy[0], xy.at(-1));
    info = mode + " · distance between first and last embedded points";
  } else if (id === 18) {
    const box = (x, y, s, z, col) => {
      let b = [
        [x, y, z],
        [x + s, y, z],
        [x + s, y + s, z],
        [x, y + s, z],
      ];
      b.forEach((p, i) => line(p, b[(i + 1) % 4], col));
    };
    for (let i = 0; i <= Math.min(t, 3); i++)
      box(
        -0.9 + i * 0.16,
        -0.9 + i * 0.16,
        1.8 - i * 0.32,
        -0.95 + i * 0.23,
        3,
      );
    let x = q[0] * 0.6,
      y = q[1] * 0.6,
      A = (1 - Math.abs(x)) * (1 - Math.abs(y));
    box(-0.5, -0.5, 1, 0, 1);
    box(x - 0.5, y - 0.5, 1, 0, 2);
    score = A / (2 - A);
    result = +(score >= h);
    metric = "IoU";
    info =
      "Reference in teal · proposal in pink · depth shows pyramid scale. Match = " +
      result;
  } else {
    let Q = range(16).map(() => [0, 0, 0, 0]),
      s = 0,
      goals = 0,
      reward = 0,
      transition = "No transition yet",
      act = 0;
    const move = (s, a) =>
        [
          s % 4 < 3 ? s + 1 : s,
          s < 12 ? s + 4 : s,
          s % 4 ? s - 1 : s,
          s >= 4 ? s - 4 : s,
        ][a],
      best = (s) => Q[s].indexOf(Math.max(...Q[s]));
    for (let j = 0; j < t; j++) {
      act = r() < h ? Math.floor(r() * 4) : best(s);
      let u = move(s, act);
      reward = u === 15 ? 1 : -0.04;
      let target = reward + (u === 15 ? 0 : 0.9 * Math.max(...Q[u]));
      transition =
        "From " +
        s +
        " to " +
        u +
        " · target " +
        fmt(target) +
        " · TD error " +
        fmt(target - Q[s][act]) +
        " · updated Q " +
        fmt(Q[s][act] + 0.45 * (target - Q[s][act]));
      Q[s][act] +=
        0.45 * (reward + (u === 15 ? 0 : 0.9 * Math.max(...Q[u])) - Q[s][act]);
      if (u === 15) goals++;
      s = u === 15 ? 0 : u;
    }
    let pos = (i) => [
      (i % 4) * 0.5 - 0.75,
      0.75 - Math.floor(i / 4) * 0.5,
      Math.max(...Q[i]),
    ];
    Q.forEach((v, i) => {
      let p = pos(i);
      line([p[0], p[1], -0.35], p);
      point(p, i === s ? 4 : i === 15 ? 1 : 0, i === s ? 12 : 6);
      if (i !== 15) line(p, pos(move(i, best(i))), 1);
    });
    result = Math.max(...Q[0]);
    score = goals;
    metric = "Goals reached";
    info =
      "State " +
      s +
      " · last action " +
      ["right", "down", "left", "up"][act] +
      " · reward " +
      reward +
      " · Q " +
      Q[s].map(fmt).join(" ") +
      "\n" +
      transition +
      "\nGreedy policy · ties favor the first action\n" +
      range(4)
        .map((row) =>
          range(4)
            .map((col) =>
              row * 4 + col === 15 ? "G" : "→↓←↑"[best(row * 4 + col)],
            )
            .join("　"),
        )
        .join("\n");
  }
  return { P, L, mesh, info, metric, score, result };
}
export const fmt = (x) => Number(x.toFixed(4)).toString();
