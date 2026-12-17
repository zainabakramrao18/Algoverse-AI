import assert from "node:assert/strict";
import { path, surfaces } from "./loss.js";
import { fit } from "./project.js";
const near = (a, b) => assert(Math.abs(a - b) < 1e-6);
for (const s of surfaces) {
  let f = s[2],
    h = 0.00001,
    [x, y] = s[3](0.72, -0.41);
  near(x, (f(0.72 + h, -0.41) - f(0.72 - h, -0.41)) / (2 * h));
  near(y, (f(0.72, -0.41 + h) - f(0.72, -0.41 - h)) / (2 * h));
}
near(path(surfaces[0], [1, 1], "Gradient Descent", 0.1, 0, 1)[1][0], 0.8);
for (let name of ["Momentum", "Adam", "SGD", "RMSProp", "Gradient Descent"]) {
  let p = path(surfaces[0], [1, 1], name, 0.05, 0, 100);
  assert(surfaces[0][2](...p.at(-1)) < 0.01);
}
near(
  fit([
    [1, 3],
    [2, 5],
    [3, 7],
  ]).predict(4),
  9,
);
import { book } from "./book.js";
import { cases } from "./cases.js";
import { lessons } from "./lessons.js";
import { run, controls, embed, dist } from "./models.js";
import { regression, classify, clusters } from "./arena.js";
import { execFileSync } from "node:child_process";
const first = [
  3 + 2 * 2,
  2,
  -2 * 2,
  0.4 / (0.4 + 0.1),
  (3 - 1) / 2,
  -Math.log2(0.5),
  2 - 0.1 * 4,
  (-1 - 2) ** 2,
  2 * 3,
  1 / (1 + Math.exp(0)),
  Math.hypot(3, 4),
  2 * 3,
  1 - -2,
  +(1 >= 1),
  [-1, 0, 2].filter((x) => 1 >= x).length,
  (1 + 2 + 6) / 3,
  3 + 1,
  2 * Math.sin(Math.PI / 2),
  1 / 1,
  Math.max(0, 2 * 2 - 1),
  1 + 0.9 * 2,
];
const second = [
  12 / 4,
  2 + 1,
  6 * 1,
  0.16 / 0.32,
  Math.round((8 / 3) * 1000) / 1000,
  1 - 0,
  4 * (1 - 0.5) ** 2,
  68 / 80,
  fit([
    [1, 3],
    [2, 5],
    [3, 7],
  ]).predict(4),
  3 / 4,
  2 / 5,
  4 / 5,
  2 / 5,
  0.5 - 2 * 0.2 * 0.8,
  3 / 5,
  4 * 1,
  9 / 10,
  2 + 3,
  4 / 8,
  (3 - 1) * 4,
  2 + 0.25 * 4,
];
assert.equal(book.length, 21);
for (const [i, l] of lessons.entries()) {
  assert(book[i].length === 8 && book[i].every((x) => String(x).length > 0));
  near(l[5], first[i]);
  near(book[i][5], second[i]);
  execFileSync("python3", ["-c", book[i][7]]);
}
let signatures = new Set();
for (const [i, a] of controls.entries()) {
  assert(a[5] && cases[i].length === 5);
  const m = run(i + 8, 10, a[4]);
  assert(Number.isFinite(m.score) && Number.isFinite(m.result));
  signatures.add(JSON.stringify([m.P, m.L, m.mesh?.(0.2, 0.3)]));
}
assert.equal(signatures.size, 13);
near(run(16, 18, 3).score, 1);
near(run(18, 1, 0.5, undefined, [0, 0, 0]).score, 1);
assert(run(8, 50, 0.14).score < run(8, 1, 0.14).score);
assert(run(15, 12, 3).score <= run(15, 0, 3).score);
for (let mode of ["MDS", "LLE", "Isomap"])
  assert(
    embed(
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      2,
      mode,
    )[0]
      .flat()
      .every(Number.isFinite),
  );
near(
  dist(
    ...embed(
      [
        [0, 0],
        [0, 4],
      ],
      1,
      "MDS",
    )[0],
  ),
  4,
);
near(regression(0)[1][2], 0);
for (let row of classify(0.5))
  assert.equal(
    row[5].split(" / ").reduce((s, x) => s + Number(x), 0),
    30,
  );
assert.equal(clusters(0.5)[0][1], 3);
import { workshops } from "./workshop.js";
import { examples } from "./cases.js";
import fs from "node:fs";
assert.equal(workshops.length, 13);
for (let i = 0; i < 13; i++) {
  assert(workshops[i].every(Boolean) && examples[i]);
  execFileSync("python3", [
    "-c",
    "import ast,sys;ast.parse(sys.argv[1])",
    examples[i],
  ]);
}
for (const file of ["index.html", "app.js", "course.js"]) {
  const src = fs.readFileSync(file, "utf8");
  for (let [, slug] of src.matchAll(/href="#([a-z]+)/g))
    assert(
      [
        "science",
        "proofs",
        "forensics",
        "inventory",
        "train",
        "research",
        "methods",
        "detective",
        "workbench",
        "academy",
        "galaxy",
        "show",
        "project",
        "labs",
        "profile",
        "artifacts",
        "learn",
        "loss",
        "assessments",
      ].includes(slug),
      slug,
    );
}
near((0.25 + 1 + 0.25) / 3, 0.5);
near(0.5 - 0.32, 0.18);
near((25 + 1 + 16) / 9, 14 / 3);
near(-0.018 + 0.45 * (0.365 + 0.018), 0.15435);
