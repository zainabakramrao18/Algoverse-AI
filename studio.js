import { cases } from "./cases.js";
import { run, controls, dataset, fmt, dist } from "./models.js";
import { dot, line } from "./visual.js";
export function studio(root, id, tab, save) {
  let [param, min, max, step, initial, title, why] = controls[id - 8],
    three = tab === 3 || tab === 6,
    compare = tab === 5,
    artifact = tab === 6,
    limit =
      id === 20
        ? 500
        : id === 11
          ? 2
          : id === 18
            ? 3
            : id === 10
              ? 14
              : id === 13
                ? 6
                : id === 14
                  ? 24
                  : id === 15
                    ? 12
                    : id === 17
                      ? 30
                      : 50;
  let D = dataset(id),
    starts = [],
    angle = 0.63,
    tilt = 0.55,
    zoom = 1,
    offset = [0, 0],
    timer,
    drag,
    points = [],
    data;
  const q = (s) => root.querySelector(s);
  const slider = (key, title, min, max, step, val) =>
    "<label>" +
    title +
    ' <b></b><input type="range" id="' +
    key +
    '" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    val +
    '"></label>';
  root.innerHTML =
    "<h3>" +
    (artifact
      ? title
      : compare
        ? "What changes when you adjust " + param.toLowerCase() + "?"
        : three
          ? "3D Animation"
          : tab === 4
            ? "Simulation"
            : "2D Animation") +
    "</h3><p>" +
    why +
    "</p>" +
    (artifact
      ? "<details><summary>Dataset and assumptions</summary><p>Seeded synthetic demonstration. The inputs use normalized units from −1 to 1. Results describe these examples only. Classification accuracy is measured on training rows.</p><pre></pre></details>"
      : "") +
    '<div class="plots">' +
    (compare
      ? "<div>Baseline · " +
        initial +
        '<canvas width="680" height="450"></canvas><output></output></div>'
      : "") +
    "<div>" +
    (compare ? "Modified" : "") +
    '<canvas width="680" height="450" tabindex="0" aria-label="Interactive plot"></canvas><output></output></div></div>' +
    '<div class="row tools"><button id="play" class="primary">Play</button><button id="back">Previous</button><button id="step">Next step</button><button id="reset">Restart</button><select aria-label="Speed" id="speed"><option value="600">0.5×</option><option value="300" selected>1×</option><option value="90">3×</option></select>' +
    (three ? '<button id="camera">Reset view</button>' : "") +
    '<button id="full">Fullscreen</button></div>' +
    slider("frame", "Step", 0, limit, 1, tab >= 4 ? limit : 0) +
    slider("param", param, min, max, step, compare ? max : initial) +
    (id === 17
      ? '<select aria-label="Embedding" id="mode"><option>Isomap</option><option>MDS</option><option>LLE</option></select>'
      : "") +
    (![17, 20].includes(id)
      ? slider("x", "Query x", -1, 1, 0.01, 0.2) +
        slider("y", "Query y", -1, 1, 0.01, 0.3) +
        (id === 10 || id === 15 || id === 16
          ? slider("z", "Query z", -1, 1, 0.01, 0)
          : "")
      : "") +
    "<p>" +
    (three ? "Drag to rotate, Shift-drag to pan and scroll to zoom. " : "") +
    (id === 8
      ? "Drag a sample to change its response. "
      : id === 15
        ? "Drag a center to reseed it. "
        : "") +
    'Tap a plotted point to inspect its coordinates.</p><output id="read"></output><h3>Algorithm X-ray</h3><output id="trace"></output><div class="row"><button id="saveRun">Save experiment</button><button id="export">Export JSON</button><button id="restore">Reset inputs</button></div>';
  let caseStudy = cases[id - 8];
  if (artifact) root.querySelector("p").textContent = caseStudy[1];
  q("#trace").insertAdjacentHTML(
    "afterend",
    "<p>" +
      caseStudy[2] +
      '</p><pre id="logic"></pre><h3>Investigate</h3><p>' +
      caseStudy[3] +
      "</p>",
  );
  q("#logic").textContent = caseStudy[4];
  if (artifact)
    root.querySelector("details pre").textContent =
      id === 18
        ? "Unit reference square and translated proposal"
        : id === 20
          ? "4 × 4 grid · goal 15 · step cost −0.04"
          : D.slice(0, 5)
              .map((a) => a.map(fmt).join("   "))
              .join("\n");
  const canvases = [...root.querySelectorAll("canvas")],
    el = canvases.at(-1),
    F = q("#frame"),
    S = q("#param"),
    value = (k) => +(q("#" + k)?.value || 0);
  function paint(canvas, m) {
    const c = canvas.getContext("2d"),
      light = document.body.classList.contains("light"),
      colors = light
        ? ["#184ac4", "#007368", "#bc235b", "#627290", "#a04d00", "#7726c1"]
        : ["#739fff", "#40e7c8", "#ff86b1", "#8294ba", "#ffc257", "#d591ff"];
    c.clearRect(0, 0, 680, 450);
    let sc = (three ? 137 : 160) * zoom,
      C = Math.cos(angle),
      B = Math.sin(angle),
      T = Math.sin(tilt),
      U = Math.cos(tilt);
    const proj = ([x, y, z = 0]) => [
      340 + offset[0] + sc * (three ? x * C - y * B : x),
      225 +
        offset[1] -
        sc *
          (three ? z * U + (x * B + y * C) * T : id === 8 || id === 19 ? z : y),
    ];
    const edge = (a, b, k, w = 1) => line(c, proj(a), proj(b), colors[k], w);
    c.globalAlpha = 0.23;
    for (let j = -5; j <= 5; j++) {
      let u = j / 5;
      edge([u, -1, -1], [u, 1, 1], 3);
      edge([-1, u, u], [1, u, u], 3);
    }
    c.globalAlpha = 1;
    if (m.mesh) {
      const p = (x, y) => [x, y, m.mesh(x, y)];
      if (three) {
        for (let a = -10; a < 10; a++)
          for (let b = -10; b < 10; b++) {
            let x = a / 10,
              y = b / 10,
              Z = [p(x, y), p(x + 0.1, y), p(x + 0.1, y + 0.1), p(x, y + 0.1)];
            c.beginPath();
            Z.forEach((v) => c.lineTo(...proj(v)));
            c.closePath();
            c.fillStyle = colors[Z[0][2] > 0 ? 1 : 0] + "44";
            c.fill();
            c.strokeStyle = colors[1] + "80";
            c.stroke();
          }
      } else if (id === 8 || id === 19)
        for (let i = -50; i < 50; i++)
          edge(p(i / 50, 0), p((i + 1) / 50, 0), 1, 3);
    }
    c.globalAlpha = 0.64;
    m.L.forEach(([a, b, k]) => edge(a, b, k, id === 18 ? 3 : 1.5));
    c.globalAlpha = 1;
    points = m.P.map(([p, k, r], j) => ({ p, k, r, j, xy: proj(p) }));
    for (const { xy, k, r } of points.slice().sort((a, b) => a.r - b.r)) {
      c.globalAlpha = r < 2 ? 0.5 : 1;
      dot(c, xy, r, colors[k]);
    }
    c.globalAlpha = 1;
    c.fillStyle = light ? "#152847" : "#dceaff";
    c.font = "16px monospace";
    c.fillText(
      three
        ? "x₁ · x₂ · z"
        : id === 8 || id === 19
          ? "feature →   response ↑"
          : "x →   y ↑",
      15,
      27,
    );
  }
  function draw() {
    root
      .querySelectorAll("label b")
      .forEach((b) => (b.textContent = b.nextElementSibling.value));
    let query = ["x", "y", "z"].map(value),
      base;
    try {
      canvases.forEach((canvas) => {
        let h = canvas === el ? +S.value : initial,
          m = run(
            id,
            +F.value,
            h,
            D,
            query,
            q("#mode")?.value,
            three || artifact,
            starts,
          );
        paint(canvas, m);
        canvas.nextElementSibling.textContent =
          m.metric +
          " " +
          fmt(m.score) +
          " · " +
          [
            "Prediction",
            "Pass probability",
            "Positive vote",
            "Posterior",
            "Class",
            "Class",
            "Positive vote",
            "Cluster index",
            "Reconstruction error",
            "Endpoint distance",
            "Match",
            "Output",
            "Start value",
          ][id - 8] +
          " " +
          fmt(m.result);
        if (canvas !== el) base = m.score;
        else {
          data = {
            title,
            step: +F.value,
            parameter: h,
            query,
            metric: m.metric,
            score: m.score,
            result: m.result,
            details: m.info,
          };
          q("#trace").textContent =
            (compare
              ? "Change in " + m.metric + " " + fmt(m.score - base) + "\n"
              : "") + m.info;
        }
      });
    } catch (e) {
      pause();
      canvases.forEach((c) => {
        c.getContext("2d").clearRect(0, 0, 680, 450);
        c.nextElementSibling.textContent = e.message;
      });
      q("#trace").textContent = "";
      data = null;
    }
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    q("#play").textContent = "Play";
  }
  function next() {
    F.value = +F.value + 1;
    draw();
    if (+F.value === limit) pause();
  }
  function play() {
    if (timer) return pause();
    if (+F.value === limit) F.value = 0;
    timer = setInterval(next, value("speed"));
    q("#play").textContent = "Pause";
  }
  q("#play").onclick = play;
  q("#step").onclick = () => {
    pause();
    next();
  };
  q("#back").onclick = () => {
    pause();
    F.value = +F.value - 1;
    draw();
  };
  q("#reset").onclick = () => {
    pause();
    F.value = 0;
    draw();
  };
  q("#speed").onchange = () => {
    if (timer) {
      pause();
      play();
    }
  };
  root.oninput = draw;
  q("#full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : root.requestFullscreen?.();
  if (id === 15) {
    const add = document.createElement("button"),
      undo = document.createElement("button");
    add.textContent = "Add query to data";
    undo.textContent = "Remove last added point";
    q(".tools").append(add, undo);
    add.onclick = () => {
      D.push(["x", "y", "z"].map(value));
      draw();
    };
    undo.onclick = () => {
      if (D.length > 48) {
        D.pop();
        draw();
      }
    };
  }
  if (three)
    q("#camera").onclick = () => {
      angle = 0.63;
      tilt = 0.55;
      zoom = 1;
      offset = [0, 0];
      draw();
    };
  q("#restore").onclick = () => {
    pause();
    D = dataset(id);
    starts = [];
    root.querySelectorAll("input").forEach((s) => (s.value = s.defaultValue));
    draw();
  };
  q("#saveRun").onclick = () => {
    if (data) {
      save(data);
      q("#read").textContent = "Saved to dashboard.";
    }
  };
  q("#export").onclick = () => {
    if (data) {
      let a = document.createElement("a");
      a.href =
        "data:application/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(data, null, 2));
      a.download = "experiment.json";
      a.click();
    }
  };
  const coord = (e) => [
    (e.offsetX * 680) / el.clientWidth,
    (e.offsetY * 450) / el.clientHeight,
  ];
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    let xy = coord(e),
      p = points
        .filter((v) => v.r >= 4 && dist(v.xy, xy) < 17)
        .sort((a, b) => b.r - a.r)[0];
    drag = { xy, p };
    if (p) q("#read").textContent = "Point " + p.p.map(fmt).join(" · ");
  };
  el.onpointermove = (e) => {
    if (!drag) return;
    let xy = coord(e),
      dx = xy[0] - drag.xy[0],
      dy = xy[1] - drag.xy[1],
      p = drag.p;
    drag.xy = xy;
    if (id === 8 && p && p.j < D.length) {
      D[p.j][2] -= dy / (16 * zoom);
    } else if (id === 15 && p?.r === 11) {
      let a = starts[p.k] || p.p;
      starts[p.k] = [a[0] + dx / 160, a[1] - dy / 160, a[2]];
      F.value = 0;
    } else if (e.shiftKey) {
      offset[0] += dx;
      offset[1] += dy;
    } else if (three) {
      angle += dx * 0.01;
      tilt = Math.max(-1.4, Math.min(1.4, tilt + dy * 0.01));
    } else if (q("#x")) {
      q("#x").value = (xy[0] - 340) / 160;
      q("#y").value = (225 - xy[1]) / 160;
    }
    draw();
  };
  el.onpointercancel = el.onpointerup = () => (drag = null);
  el.onkeydown = (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") q("#back").click();
  };
  if (three)
    el.onwheel = (e) => {
      e.preventDefault();
      zoom = Math.min(3, Math.max(0.4, zoom - e.deltaY * 0.001));
      draw();
    };
  window.addEventListener("repaint", draw);
  draw();
  return () => {
    pause();
    window.removeEventListener("repaint", draw);
  };
}
