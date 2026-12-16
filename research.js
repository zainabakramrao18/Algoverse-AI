// All learned transforms are fitted afresh inside each fold.
import data from "./science/measurements.json" with { type: "json" };
export const iris = data[0].map((x, i) => [
  ...x.map(String),
  i >= 100 ? "virginica" : "other",
]);
export const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
export const sd = (a) => {
  const m = mean(a);
  return Math.sqrt(mean(a.map((x) => (x - m) ** 2)));
};
export const numeric = (x) => x !== "" && Number.isFinite(Number(x));
export function shuffle(rows, seed) {
  const out = rows.slice();
  for (let i = out.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function quant(a, p) {
  const x = p * (a.length - 1),
    i = Math.floor(x);
  return a[i] + (x - i) * ((a[i + 1] ?? a[i]) - a[i]);
}
export function profile(rows, j) {
  const xs = rows.map((r) => r[j]).filter((x) => x !== ""),
    counts = new Map();
  for (const x of xs) counts.set(x, (counts.get(x) || 0) + 1);
  const mode = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
  const a = xs
      .filter(numeric)
      .map(Number)
      .sort((a, b) => a - b),
    box = [0, 0.25, 0.5, 0.75, 1].map((p) => quant(a, p)),
    w = 1.5 * (box[3] - box[1]);
  return {
    missing: rows.length - xs.length,
    levels: [...counts.keys()],
    mode,
    a,
    box,
    out: a.filter((x) => x < box[1] - w || x > box[3] + w).length,
    num: a.length === xs.length,
  };
}
export function transform(train, c) {
  const names = [],
    rules = c.cols.map((j) => {
      const { num, a, box, levels, mode } = profile(train, j);
      if (!levels.length)
        throw Error(
          "A training fold has an entirely missing column. Remove it or supply more values.",
        );
      if (!num || c.cat.includes(j)) {
        if (levels.length > 30)
          throw Error(
            "More than 30 categories. Remove identifiers or group rare values.",
          );
        names.push(...levels.map((v) => c.names[j] + " = " + v));
        return (r) => levels.map((v) => Number((r[j] || mode) === v));
      }
      const fill =
        c.fill === "median"
          ? box[2]
          : c.fill === "mode"
            ? Number(mode)
            : mean(a);
      const values = train.map((r) => (r[j] === "" ? fill : +r[j])),
        mu = c.scale === "z" ? mean(values) : c.scale === "minmax" ? box[0] : 0,
        den =
          c.scale === "z"
            ? sd(values)
            : c.scale === "minmax"
              ? box[4] - box[0]
              : 1;
      names.push(c.names[j]);
      return (r) => [((r[j] === "" ? fill : +r[j]) - mu) / (den || 1)];
    });
  if (names.length > 60)
    throw Error("Select fewer predictors (60 encoded columns maximum).");
  return { names, apply: (r) => rules.flatMap((fn) => fn(r)) };
}
export function fit(train, c) {
  const start = performance.now(),
    tr = transform(train, c),
    X = train.map(tr.apply),
    Y = train.map(c.y),
    history = [];
  let predict, trace;
  if (c.model === "knn") {
    const near = (r) => {
      const x = tr.apply(r);
      return X.map((a, i) => ({
        i,
        d: Math.sqrt(a.reduce((s, v, j) => s + (v - x[j]) ** 2, 0)),
        y: Y[i],
      }))
        .sort((a, b) => a.d - b.d)
        .slice(0, c.k);
    };
    predict = (r) => mean(near(r).map((p) => p.y));
    trace = (r) =>
      near(r).map(({ i, d, y }, j, a) => [
        i + 1,
        d,
        y,
        mean(a.slice(0, j + 1).map((v) => v.y)),
      ]);
  } else if (c.model === "mean") {
    predict = () => mean(Y);
    trace = () => [[Y.length, mean(Y)]];
  } else {
    const w = Array(tr.names.length + 1).fill(0);
    const score = (x) => w.slice(1).reduce((s, v, j) => s + v * x[j], w[0]);
    const output = (x) => (c.binary ? 1 / (1 + Math.exp(-score(x))) : score(x));
    for (let epoch = 0; epoch < c.epochs; epoch++) {
      const g = w.map(() => 0);
      let loss = 0;
      X.forEach((x, i) => {
        let p = output(x),
          e = p - Y[i];
        loss += c.binary
          ? -Math.log(Math.max(1e-15, Y[i] ? p : 1 - p))
          : (e * e) / 2;
        g[0] += e;
        x.forEach((v, j) => (g[j + 1] += v * e));
      });
      history.push([
        epoch,
        loss / X.length +
          (c.lambda * w.slice(1).reduce((s, v) => s + v * v, 0)) / 2,
        ...w,
      ]);
      w.forEach(
        (v, j) => (w[j] -= c.rate * (g[j] / X.length + (j ? c.lambda * v : 0))),
      );
      if (w.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e8))
        throw Error(
          "Optimization diverged. Standardize inputs or lower the learning rate.",
        );
    }
    predict = (r) => output(tr.apply(r));
    trace = () => [...history, [c.epochs, "Final", ...w]];
  }
  return { ...tr, predict, trace, ms: performance.now() - start };
}
export function metrics(pairs, c) {
  const errors = pairs.map(([y, p]) => y - p);
  if (!c.binary) {
    const mse = mean(errors.map((x) => x * x)),
      v = sd(pairs.map((r) => r[0])) ** 2;
    return {
      RMSE: Math.sqrt(mse),
      MAE: mean(errors.map(Math.abs)),
      MSE: mse,
      "R²": v ? 1 - mse / v : null,
    };
  }
  let tn = 0,
    fp = 0,
    fn = 0,
    tp = 0;
  for (const [y, p] of pairs)
    if (p >= c.threshold) y ? tp++ : fp++;
    else y ? fn++ : tn++;
  return {
    F1: (2 * tp) / (2 * tp + fp + fn || 1),
    Accuracy: (tp + tn) / pairs.length,
    Precision: tp / (tp + fp || 1),
    Recall: tp / (tp + fn || 1),
    tn,
    fp,
    fn,
    tp,
  };
}
export function curves(pairs) {
  const sorted = pairs.slice().sort((a, b) => b[1] - a[1]),
    pos = sorted.filter((r) => r[0]).length,
    neg = pairs.length - pos;
  let tp = 0,
    fp = 0,
    auc = 0,
    ap = 0,
    roc = [[0, 0]],
    pr = [[0, 1]];
  if (!pos || !neg) return null;
  sorted.forEach(([y, p], i) => {
    y ? tp++ : fp++;
    if (sorted[i + 1]?.[1] === p) return;
    const [x0, y0] = roc.at(-1),
      x = fp / neg,
      t = tp / pos,
      prec = tp / (tp + fp);
    auc += ((x - x0) * (t + y0)) / 2;
    ap += (t - y0) * prec;
    roc.push([x, t]);
    pr.push([t, prec]);
  });
  return { auc, ap, roc, pr };
}
export function evaluate(rows, c, final = false) {
  const metric = c.binary ? "F1" : "RMSE",
    groups = c.binary
      ? [0, 1].map((y) => rows.filter((r) => c.y(r) === y))
      : [rows];
  if (rows.length < 30 || groups.some((g) => g.length < 10))
    throw Error("Need 30 complete targets and at least 10 examples per class.");
  const pool = [],
    test = [];
  groups.forEach((g) => {
    const split = shuffle(g, 42);
    test.push(...split.filter((_, i) => i % 5 === 0));
    pool.push(
      ...shuffle(
        split.filter((_, i) => i % 5 !== 0),
        c.seed,
      ),
    );
  });
  const dev = shuffle(pool, c.seed + 1);
  const run = (train, val, config = c) => {
    const m = fit(train, config),
      pairs = val.map((r) => [c.y(r), m.predict(r)]);
    return {
      m,
      pairs,
      train,
      val,
      stats: metrics(pairs, config),
      training: metrics(
        train.map((r) => [c.y(r), m.predict(r)]),
        config,
      )[metric],
    };
  };
  const folds = Array.from({ length: 5 }, (_, i) => {
    const split = pool.filter((_, j) => j % 5 === i);
    return run(
      shuffle(
        pool.filter((_, j) => j % 5 !== i),
        c.seed,
      ),
      split,
    );
  });
  const scores = folds.map((f) => f.stats[metric]),
    active = final ? run(dev, test) : folds[0];
  const comparison = ["mean", "knn", "gradient"].map((model) => {
    try {
      const xs =
        model === c.model
          ? scores
          : folds.map(
              (f) => run(f.train, f.val, { ...c, model }).stats[metric],
            );
      return [model, mean(xs), sd(xs)];
    } catch {
      return [model, "Unstable", "—"];
    }
  });
  const learning = [0.4, 0.6, 0.8, 1].map((f) => {
    const a = folds[0],
      size = Math.floor(a.train.length * f);
    try {
      const b = run(a.train.slice(0, size), a.val);
      return [size, b.training, b.stats[metric]];
    } catch {
      return [size, null, null];
    }
  });
  return { ...active, comparison, learning, metric, scores, dev, test, folds };
}
