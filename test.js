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
