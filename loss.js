import { line, dot, seed } from "./visual.js";
export const surfaces = [
  [
    "Convex bowl",
    "x² + 0.5y²",
    (x, y) => x * x + 0.5 * y * y,
    (x, y) => [2 * x, y],
    6,
  ],
  [
    "Double well",
    "(x² − 1)² + y²",
    (x, y) => (x * x - 1) ** 2 + y * y,
    (x, y) => [4 * x * (x * x - 1), 2 * y],
    13,
  ],
  ["Saddle", "x² − y²", (x, y) => x * x - y * y, (x, y) => [2 * x, -2 * y], 8],
  [
    "Ripples",
    "x² + y² + sin(4x) sin(4y)",
    (x, y) => x * x + y * y + Math.sin(4 * x) * Math.sin(4 * y),
    (x, y) => [
      2 * x + 4 * Math.cos(4 * x) * Math.sin(4 * y),
      2 * y + 4 * Math.sin(4 * x) * Math.cos(4 * y),
    ],
    9,
  ],
  [
    "Valley",
    "0.1x² + (y − x)²",
    (x, y) => 0.1 * x * x + (y - x) ** 2,
    (x, y) => [2.2 * x - 2 * y, 2 * (y - x)],
    17,
  ],
];
export function path(surface, start, method, rate, noise, n) {
  let rand = seed(),
    m = [0, 0],
    v = [0, 0],
    p = [start];
  for (let t = 1; t <= n; t++) {
    let a = p.at(-1),
      g = surface[3](...a);
    let b = a.map((x, i) => {
      let z = g[i] + (method === "SGD" ? noise * (rand() - 0.5) * 2 : 0);
      if (method === "Momentum") z = m[i] = 0.85 * m[i] + z;
      if (method === "RMSProp") {
        v[i] = 0.9 * v[i] + 0.1 * z * z;
        z /= Math.sqrt(v[i]) + 1e-8;
      }
      if (method === "Adam") {
        m[i] = 0.9 * m[i] + 0.1 * z;
        v[i] = 0.999 * v[i] + 0.001 * z * z;
        z = m[i] / (1 - 0.9 ** t) / (Math.sqrt(v[i] / (1 - 0.999 ** t)) + 1e-8);
      }
      return x - rate * z;
    });
    p.push(b);
    if (b.some((x) => Math.abs(x) > 2)) break;
  }
  return p;
}
export function landscape(root) {
  root.innerHTML =
    '<div class="split"><article><canvas tabindex="0" class="plot" width="850" height="570"></canvas><p>Drag to orbit · Scroll to zoom · Click the mesh to set a start point. The bright or dark trace follows your optimizer. Pink shows plain gradient descent. The mesh runs from deep blue at low loss to teal at high loss.</p><div class="row"><button class="primary" id="play">Play</button><button id="prev">Previous</button><button id="step">Step</button><button id="reset">Reset</button></div><input aria-label="Iteration" type="range" id="time" min="0" max="100" value="0"></article><article><label>Objective</label><select id="fn">' +
    surfaces.map(([s]) => "<option>" + s + "</option>").join("") +
    '</select><label>Optimizer</label><select id="method"><option>Adam</option><option>Gradient Descent</option><option>SGD</option><option>Momentum</option><option>RMSProp</option></select><label>Learning rate</label><input id="rate" type="range" min=".005" step=".005" max=".3" value=".08"><label>SGD noise amplitude</label><input id="noise" type="range" min="0" max="2" step=".1" value=".5"><output></output><pre id="update"></pre></article></div>';
  root.insertAdjacentHTML(
    "beforeend",
    '<article><h3>Contours and loss history</h3><canvas id="history" width="850" height="300" class="plot"></canvas><p>Left · contours viewed from above. The arrow points downhill. Right · loss from the initial point to this step. A flat trace can mean a tiny gradient or a step size too small to make progress. Oscillations can indicate overshooting.</p></article>',
  );
  const q = (s) => root.querySelector(s),
    el = q("canvas"),
    c = el.getContext("2d"),
    time = q("#time");
  let a = 0.68,
    z = 1,
    start = [1.6, 1.3],
    drag,
    timer,
    points;
  function draw() {
    const light = document.body.classList.contains("light"),
      ink = light ? "#102348" : "white";
    const s = surfaces[q("#fn").selectedIndex],
      f = s[2],
      rate = +q("#rate").value,
      n = +time.value;
    function project(x, y) {
      let u = x * Math.cos(a) - y * Math.sin(a),
        v = y * Math.cos(a) + x * Math.sin(a);
      return [
        425 + 125 * z * u,
        330 + 65 * z * v - (160 * z * f(x, y)) / s[4],
        v,
      ];
    }
    c.clearRect(0, 0, 850, 570);
    points = [];
    for (let i = -20; i < 20; i++)
      for (let j = -20; j < 20; j++) {
        let x = i / 10,
          y = j / 10;
        points.push({
          x,
          y,
          p: [
            project(x, y),
            project(x + 0.1, y),
            project(x + 0.1, y + 0.1),
            project(x, y + 0.1),
          ],
        });
      }
    points.sort((a, b) => a.p[0][2] - b.p[0][2]);
    for (let { x, y, p } of points) {
      let h = (f(x, y) + (s === surfaces[2] ? 4 : 0)) / s[4];
      c.fillStyle = "hsl(" + (232 - 62 * h) + " 78% " + (39 + 15 * h) + "%)";
      c.strokeStyle = "#b3eaff70";
      c.lineWidth = 0.85;
      c.beginPath();
      p.forEach(([u, v]) => c.lineTo(u, v));
      c.closePath();
      c.fill();
      c.stroke();
    }
    function trace(method, col) {
      let p = path(s, start, method, rate, +q("#noise").value, n),
        prev;
      p.forEach(([x, y]) => {
        if (Math.max(Math.abs(x), Math.abs(y)) > 2) return;
        let pt = project(x, y);
        if (prev) line(c, prev, pt, col, 3);
        dot(c, pt, 3, col);
        prev = pt;
      });
      dot(c, prev, 7, col);
      return p.at(-1);
    }
    let base = trace("Gradient Descent", "#ff91bc"),
      b = trace(q("#method").value, ink),
      g = s[3](...b),
      out = b.some((x) => Math.abs(x) > 2);
    c.fillStyle = ink;
    c.font = "18px monospace";
    c.fillText("L = " + s[1], 22, 35);
    for (let [x, y, l] of [
      [2, 0, "x"],
      [0, 2, "y"],
    ]) {
      let [u, v] = project(x, y);
      c.fillText(l, u, v);
    }
    let fmt = (b) => b.map((v) => v.toFixed(3)).join(", ");
    q("output").textContent = [
      "Step " + n + " · η " + rate,
      "Noise ±" + q("#noise").value,
      "Point (" + fmt(b) + ")",
      "∇L (" + fmt(g) + ")",
      "Loss " + f(...b).toFixed(5),
      "GD loss " + f(...base).toFixed(5),
      out ? "Exited mesh. Reduce η or reset." : "",
    ].join("\n");
    q("#update").textContent = [
      "m ← .9m + .1g, v ← .999v + .001g². Divide corrected m by √corrected v + ε.",
      "w ← w − ηg",
      "w ← w − η(g + uniform noise)",
      "m ← .85m + g, w ← w − ηm",
      "v ← .9v + .1g², w ← w − ηg/(√v + ε)",
    ][q("#method").selectedIndex];
    let ctx = q("#history").getContext("2d"),
      xy = ([x, y]) => [160 + 65 * x, 150 - 65 * y],
      tr = path(s, start, q("#method").value, rate, +q("#noise").value, n),
      vals = tr.map((p) => f(...p)),
      low = Math.min(...vals),
      high = Math.max(...vals);
    ctx.clearRect(0, 0, 850, 300);
    for (let x = -2; x < 2; x += 0.05)
      for (let y = -2; y < 2; y += 0.05) {
        let level = Math.floor((f(x, y) * 16) / s[4]);
        ctx.fillStyle =
          "hsl(" + (232 - 4 * level) + " 65% " + (40 + level) + "%)";
        ctx.fillRect(...xy([x, y]), 4, 4);
      }
    ctx.fillStyle = ink;
    ctx.font = "16px monospace";
    ctx.fillText("Loss  " + low.toFixed(3) + " to " + high.toFixed(3), 350, 32);
    ctx.fillText("Iterations 0 to " + n, 350, 285);
    const plot = (i) => [
      355 + (i * 460) / (tr.length - 1 || 1),
      247 - (185 * (vals[i] - low)) / (high - low || 1),
    ];
    tr.forEach((p, i) => {
      if (i) {
        line(ctx, plot(i - 1), plot(i), "#588aff", 3);
        line(ctx, xy(tr[i - 1]), xy(p), "white", 2);
      }
      dot(ctx, plot(i), 3, ink);
    });
    if (!out) {
      let [x, y] = xy(b),
        theta = Math.atan2(g[1], -g[0]);
      dot(ctx, [x, y], 4, "white");
      if (Math.hypot(...g) > 1e-5) {
        let tip = [x + 24 * Math.cos(theta), y + 24 * Math.sin(theta)];
        line(ctx, [x, y], tip, "#ffce58", 3);
        for (let a of [-0.5, 0.5])
          line(
            ctx,
            tip,
            [
              tip[0] - 9 * Math.cos(theta + a),
              tip[1] - 9 * Math.sin(theta + a),
            ],
            "#ffce58",
            2,
          );
      }
    }
    if (n >= 100 || out) pause();
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    q("#play").textContent = "Play";
  }
  function step() {
    time.value = +time.value + 1;
    draw();
  }
  q("#play").onclick = () => {
    if (timer) return pause();
    if (+time.value === 100) time.value = 0;
    timer = setInterval(step, 110);
    q("#play").textContent = "Pause";
  };
  q("#prev").onclick = () => {
    pause();
    time.value = +time.value - 1;
    draw();
  };
  q("#step").onclick = () => {
    pause();
    step();
  };
  function reset() {
    pause();
    time.value = 0;
    draw();
  }
  q("#reset").onclick = reset;
  root
    .querySelectorAll("select,input")
    .forEach((i) => (i.oninput = i === time ? draw : reset));
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = [e.clientX, a];
  };
  el.onpointermove = (e) => {
    if (drag) {
      a = drag[1] + (e.clientX - drag[0]) * 0.012;
      draw();
    }
  };
  el.onpointerup = (e) => {
    if (drag && Math.abs(e.clientX - drag[0]) < 4) {
      let dist = 19;
      for (let { x, y, p } of points) {
        let d = Math.hypot(
          (e.offsetX * 850) / el.clientWidth - p[0][0],
          (e.offsetY * 570) / el.clientHeight - p[0][1],
        );
        if (d < dist) {
          dist = d;
          start = [x, y];
        }
      }
      reset();
    }
    drag = null;
  };
  el.onwheel = (e) => {
    e.preventDefault();
    z = Math.max(0.6, Math.min(2, z - e.deltaY * 0.001));
    draw();
  };
  el.onkeydown = (e) => {
    a += e.key === "ArrowRight" ? 0.1 : -0.1;
    draw();
  };
  draw();
  window.addEventListener("repaint", draw);
  return () => {
    window.removeEventListener("repaint", draw);
    pause();
  };
}
