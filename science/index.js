import { topics } from "./topics.js";
import { lab } from "./lab.js";
import { extra } from "./extra.js";
import { registry, ids } from "./engine.js";
import { plot } from "./plot.js";
import katex from "katex";
export function science(main, id) {
  main.innerHTML =
    "<section class=wrap><h2>Scientific laboratories</h2><div id=target></div></section>";
  let root = main.querySelector("#target");
  if (Object.hasOwn(extra, id)) return lab(root, id, 2);
  root.innerHTML =
    '<a href="#workbench">21 mathematical workbenches ↗</a><div class=list>' +
    [
      ...ids.map((k) => registry[k].name),
      "Face detection · photo scan",
      "Neural networks · forward and backward passes",
      "Reinforcement learning · Q-learning",
    ]
      .map((n, i) => '<a href="#learn/' + (i + 8) + '/2">' + n + " →</a>")
      .join("") +
    Object.entries(extra)
      .map(([k, v]) => '<a href="#science/' + k + '">' + v.name + " →</a>")
      .join("") +
    '<a href="#loss">Optimization landscape →</a></div>';
}
export function bench(main, id) {
  const i = +id || 0,
    [title, formula, body, calc] = topics[i] || topics[0],
    q = (s) => main.querySelector(s);
  main.innerHTML =
    '<section class="wrap bench"><a href="#science">Scientific laboratories</a><h2>' +
    title +
    '</h2><select aria-label="Concept">' +
    topics
      .map(
        ([n], j) =>
          "<option " + (i === j ? "selected" : "") + ">" + n + "</option>",
      )
      .join("") +
    "</select><article>" +
    katex.renderToString(formula, { displayMode: true }) +
    "<p>" +
    body +
    "</p><div class=row>" +
    ["a", "b"]
      .map(
        (n, j) =>
          "<label>" +
          n +
          ' <output></output><input type=range min=-5 max=5 value="' +
          (j ? 3 : 1) +
          '"></label>',
      )
      .join("") +
    '</div><h3></h3><canvas width=960 height=610></canvas><p id=key></p></article><a href="#workbench/' +
    ((i + 1) % 21) +
    '">Next concept →</a></section>';
  q("select").onchange = (e) =>
    (location.hash = "workbench/" + e.target.selectedIndex);
  let cam = { a: -1, b: 0.55, z: 1, x: 0, y: 0 },
    canvas = q("canvas");
  function paint() {
    let [a, b] = Array.from(
        main.querySelectorAll("input"),
        (e) => +(e.previousElementSibling.value = e.value),
      ),
      [k, v, l, w] = calc(a, b);
    q("h3").textContent = k + " = " + v + "　·　" + l + " = " + w;
    let d = { axes: ["x", "y"], lines: [], points: [] },
      line = (...points) => d.lines.push({ points, color: d.lines.length }),
      pt = (x, y) => d.points.push({ x, y, c: d.points.length }),
      O = [0, 0],
      curve = (f) =>
        line(
          ...Array.from({ length: 81 }, (_, j) => [j / 8 - 5, f(j / 8 - 5)]),
        ),
      key = "";
    if (i <= 5 || i === 12) {
      let u = [a, b],
        r = [
          [2 * a, 2 * b],
          [a + b, a - b],
          [2, -1],
          [2 * a + b, -a + 3 * b],
        ][i];
      if (i === 12) {
        u = [a + b, a + b];
        r = [a - b, b - a];
      }
      line(O, u);
      pt(...u);
      if (r) {
        line(O, r);
        pt(...r);
      }
      if (i === 5) line(O, [a, 0], u);
      if (i === 2) line(u, [(2 * v) / 5, -v / 5]);
      key =
        [
          "Input and doubled vector",
          "Coefficients and basis combination",
          "Input, weight vector and perpendicular projection",
          "Before and after the linear map",
          "Straight-line distance from the origin",
          "Compare the direct path with axis-aligned travel",
        ][i] || "Images of the two diagonal directions";
    } else if (i < 9) {
      d.bars = i === 8 ? [w, v] : [Math.abs(a), Math.abs(b)];
      d.axes = ["Category", i === 8 ? "Probability" : "Count"];
      key =
        i === 8 ? "1 · prior   2 · posterior" : "1 · positive   2 · negative";
    } else if (i === 9) {
      pt(a, 0);
      pt(b, 0);
      line([v, -1], [v, 1]);
      key =
        "The line marks the mean. Squared horizontal distances determine variance.";
    } else if (i <= 11) {
      pt(a, 1);
      pt(b, 3);
      line([a, 1], [b, 3]);
      if (i === 10) line([w, 1], [w, 2], [a, 2], [a, 1]);
      key = "Two paired observations. Swap a and b to reverse the sign.";
    } else if (i === 14 || i === 15) {
      let f = (x, y) => [x, y, x * x + 3 * y * y],
        grid = Array.from({ length: 21 }, (_, j) => j / 2 - 5);
      d.scene = {
        rows: grid.map((y) => grid.map((x) => f(x, y))),
        axes: ["x", "y", "Loss"],
        query: f(a, b),
        segments:
          i === 14
            ? grid.slice(1).map((x, j) => [f(grid[j], b), f(x, b)])
            : [[f(a, b), f(0.8 * a, 0.4 * b)]],
      };
      key =
        i === 14
          ? "Drag to rotate. The section fixes y = b."
          : "Drag to rotate. Segment ends one descent step away at rate 0.1.";
    } else if (i < 19) {
      let f = (x) => (x - b) ** 2;
      curve(f);
      pt(a, f(a));
      d.axes = ["Prediction", "Loss"];
      if (i === 13) line([a - 1, w - v], [a + 1, w + v]);
      if (i === 16) curve((x) => Math.abs(x - b));
      if (i === 17) pt(b, 0);
      if (i === 18) {
        let x = a;
        for (let j = 0; j < 8; j++) {
          x -= 0.3 * (x - b);
          pt(x, f(x));
        }
      }
      key = [
        "Tangent at a",
        "",
        "",
        "Squared and absolute error",
        "Compare the current loss to the minimum",
        "Eight successive descent updates",
      ][i - 13];
    } else if (Number.isFinite(v)) {
      let f = i === 19 ? (x) => (x + 5) / (b + 5) : (x) => (x - b) / 2;
      curve(f);
      pt(a, v);
      d.axes = ["Raw", "Transformed"];
      key = "The selected input moves along the scaling rule.";
    } else key = "Choose a nonzero reference range.";
    q("#key").textContent = key;
    plot(canvas, d, !!d.scene, cam);
  }
  canvas.onpointermove = (e) => {
    if (e.buttons) {
      cam.a += e.movementX * 0.01;
      paint();
    }
  };
  q("article").oninput = paint;
  paint();
  window.addEventListener("repaint", paint);
  return () => window.removeEventListener("repaint", paint);
}
