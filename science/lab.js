import { pseudo, frameMath } from "../reasoning.js";
import { ids, registry, compute } from "./engine.js";
import { plot } from "./plot.js";
import { extra } from "./extra.js";
import "./lab.css";
const clean = () => ({ a: -0.9, b: 0.54, z: 1, x: 0, y: 0 });
const clip = (n, l, h) => Math.max(l, Math.min(h, n));
const hints = [
  "Drag a response in 2D. How far does one outlier pull the plane?",
  "Raise the threshold. Does the trained surface change?",
  "Move the amber query. Compare distances under the two metrics.",
  "Compare each density with the posterior. Try an extreme prior.",
  "Compare the radial lift with the learned score at low C.",
  "Raise depth until the query path stops growing.",
  "Scrub to inspect each bootstrap tree. Change the seed and compare means.",
  "Drag a center in 2D to start a fresh run. Compare inertia.",
  "Keep one component. Compare reconstruction before and after scaling.",
  "Compare MDS, Isomap and LLE at the same neighborhood size.",
];
const sessions = new Map();
export function lab(root, i, tab, save) {
  const id = ids[i - 8] || i,
    def = extra[id] || registry[id],
    q = (s) => root.querySelector(s);
  const init = () =>
    Object.fromEntries(def.controls.map((c) => [c.key, c.value]));
  let p = sessions.get(id)?.p || init(),
    m,
    t = sessions.get(id)?.t || 0,
    timer,
    three = tab === 3,
    cam = clean(),
    surface,
    hover,
    drag,
    anim,
    velocity = 0;
  root.innerHTML =
    '<section class="scientific"><div class="params"><small>SYNTHETIC DATA</small><h3>' +
    def.name +
    "</h3>" +
    def.controls
      .map(
        ({ label, key, min, max, step, options }) =>
          "<label>" +
          label +
          " " +
          (options
            ? '<select name="' +
              key +
              '">' +
              options.map((v) => "<option>" + v + "</option>").join("") +
              "</select>"
            : '<output></output><input type=range name="' +
              key +
              '" min="' +
              min +
              '" max="' +
              max +
              '" step="' +
              step +
              '">') +
          "</label>",
      )
      .join("") +
    "<button id=restore>Reset parameters</button><p>" +
    def.description +
    '</p></div><div class=scope><div class=row><button id=view></button><button id=camera>Reset camera</button><button id=full>Fullscreen</button><a href="#science">All labs ↗</a></div><div class=plots><canvas tabindex=0 aria-label="Plot. Arrow keys orbit. Plus and minus zoom. Shift arrows pan." width=960 height=610></canvas></div><div class=probe></div><div class=row><button id=reset>Restart</button><button id=back>Previous</button><button id=play>Play</button><button id=step>Next</button><select aria-label=Speed id=speed><option>0.5×</option><option selected>1×</option><option>2×</option><option>4×</option></select><label><input type=checkbox id=loop> Loop</label></div><div class=row><input type=range min=0 id=frame aria-label="Animation step"><strong id=count></strong></div><article id=trace></article><h3>Algorithm X-Ray</h3><div id=inspect></div><h3>Final model · evaluation</h3><div id=stats></div><div id=matrix></div><div class=row><button id=export>Export JSON</button><button id=saveRun>Save experiment</button></div><h3>Try it</h3><p>' +
    (hints[i - 8] || def.hint) +
    '</p><div class=row><a href="#learn/' +
    (def.chapter ?? i) +
    '">Read chapter →</a><a href="#learn/' +
    (def.chapter ?? i) +
    '/6">Related application →</a></div></div></section>';
  if (extra[id])
    q('.scope a[href$="/6"]').insertAdjacentHTML(
      "afterend",
      '<a href="#apply/' + id + '">Real dataset application →</a>',
    );
  const canvas = q("canvas"),
    frame = q("#frame");
  function paint() {
    let d = { ...m, ...m.frames[t] };
    surface = plot(canvas, d, three && !!d.scene, cam);
  }
  function update(n) {
    t = clip(n, 0, m.frames.length - 1);
    frame.max = m.frames.length - 1;
    frame.value = t;
    q("#count").textContent = t + 1 + " / " + m.frames.length;
    let f = m.frames[t];
    q("#trace").textContent = (f.note || "") + " " + (f.output || "");
    q("#inspect").innerHTML =
      frameMath(id, f, p, t) +
      (pseudo[ids.indexOf(id)]
        ? "<b>" + pseudo[ids.indexOf(id)] + "</b><br>"
        : "") +
      (f.steps || []).join("<br>") +
      "<p>" +
      (m.details || "") +
      "</p>";
    q("#view").textContent = three ? "View 2D" : "View 3D";
    q(".probe").textContent = three
      ? "Drag to orbit · Shift + drag to pan · Wheel to zoom · Tap to inspect"
      : "Select a point to inspect coordinates" +
        (f.query || m.query ? " · Click to move query" : "");
    paint();
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    q("#play").textContent = "Play";
  }
  function start() {
    pause();
    if (t == m.frames.length - 1) update(0);
    q("#play").textContent = "Pause";
    timer = setInterval(
      () => {
        if (t == m.frames.length - 1) {
          if (q("#loop").checked) update(0);
          else pause();
        } else update(t + 1);
      },
      550 / parseFloat(q("#speed").value),
    );
  }
  function run(n = 0) {
    pause();
    for (let el of root.querySelectorAll(".params [name]")) {
      el.value = p[el.name];
      if (el.previousElementSibling) el.previousElementSibling.value = el.value;
    }
    m = extra[id] ? def.run(p) : compute(id, p);
    q("#stats").innerHTML =
      (m.metrics || [])
        .map(([k, v]) => "<b>" + k + "　" + v + "</b>")
        .join(" ") +
      (m.cm ? "<p>Confusion matrix · " + JSON.stringify(m.cm) + "</p>" : "");
    if (id === "manifold") {
      let { D, G, weights } = m.result;
      q("#matrix").innerHTML = [
        ["Euclidean distances", D],
        ["Model distances", G],
        ["Reconstruction weights", weights],
      ]
        .filter((o) => o[1])
        .map(
          ([title, A]) =>
            "<details><summary>" +
            title +
            "</summary><pre>" +
            A.map(
              (row, j) =>
                j + 1 + " │ " + row.map((v) => v.toFixed(3)).join("   "),
            ).join("\n") +
            "</pre></details>",
        )
        .join("");
    }
    update(n);
  }
  const report = () => ({
    title: def.name,
    step: t,
    parameters: structuredClone(p),
    details: m.frames[t].note,
    result: m.frames[t].output,
    finalMetrics: m.metrics,
  });
  q("#saveRun").hidden = !save;
  q("#saveRun").onclick = () => {
    save(report());
    q(".probe").textContent = "Saved to dashboard.";
  };
  q("#export").onclick = () => {
    let a = document.createElement("a");
    a.href =
      "data:application/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(report(), null, 2));
    a.download = id + ".json";
    a.click();
  };
  q(".params").oninput = (e) => {
    let el = e.target;
    p[el.name] = el.tagName === "INPUT" ? +el.value : el.value;
    delete p.centers;
    if (["count", "noise"].includes(el.name)) delete p.rows;
    run(t);
  };
  q("#view").onclick = () => {
    three = !three;
    update(t);
  };
  q("#restore").onclick = () => {
    p = init();
    cam = clean();
    run();
  };
  q("#camera").onclick = () => {
    cancelAnimationFrame(anim);
    cam = clean();
    paint();
  };
  q("#full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : q(".scientific").requestFullscreen();
  q("#play").onclick = () => (timer ? pause() : start());
  q("#speed").onchange = () => timer && start();
  for (let [k, fn] of Object.entries({
    back: () => t - 1,
    step: () => t + 1,
    reset: () => 0,
  }))
    q("#" + k).onclick = () => {
      pause();
      update(fn());
    };
  frame.oninput = () => {
    pause();
    update(+frame.value);
  };
  function move(dx, dy, pan) {
    if (pan) {
      cam.x += dx;
      cam.y += dy;
    } else {
      cam.a -= dx * 0.008;
      cam.b = clip(cam.b + dy * 0.008, -1.5, 1.5);
    }
    paint();
  }
  function zoom(f) {
    cam.z = clip(cam.z * f, 0.35, 3);
    paint();
  }
  canvas.onwheel = (e) => {
    if (three) {
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * 0.001));
    }
  };
  canvas.onkeydown = (e) => {
    let k = e.key;
    if (k.startsWith("Arrow")) {
      e.preventDefault();
      move(
        k === "ArrowLeft" ? -12 : k === "ArrowRight" ? 12 : 0,
        k === "ArrowUp" ? -12 : k === "ArrowDown" ? 12 : 0,
        e.shiftKey,
      );
    }
    if ("+-=".includes(k)) zoom(k === "-" ? 0.9 : 1.1);
  };
  function pos(e) {
    let r = canvas.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * 960) / r.width,
      ((e.clientY - r.top) * 610) / r.height,
    ];
  }
  function hit([x, y]) {
    let dist = (o) => Math.hypot(o.x - x, o.y - y),
      a = surface.picks
        .filter((o) => dist(o) < 19)
        .sort((a, b) => dist(a) - dist(b) || (b.tag === "Center" ? 1 : -1))[0];
    if (a) {
      q(".probe").textContent =
        a.tag +
        " " +
        (a.idx + 1) +
        " · (" +
        a.v.map((v) => Number(v).toFixed(3)).join(", ") +
        ")";
      let c = canvas.getContext("2d");
      c.beginPath();
      c.arc(a.x, a.y, 15, 0, 7);
      c.strokeStyle = "#ffae38";
      c.lineWidth = 3;
      c.stroke();
    }
    return a;
  }
  function edit(xy) {
    if (!surface.world) return;
    let [x, y] = surface.world(xy),
      f = m.frames[t],
      a = drag.a;
    if (id === "linear" && a) {
      p.rows = m.rows.map((r) => r.slice());
      let r = p.rows[a.idx];
      r[2] = y + f.w[2] * r[1];
      run(t);
    } else if (id === "kmeans" && a?.tag === "Center") {
      p.centers = f.state.centers.map((r) => r.slice());
      p.centers[a.idx].splice(0, 2, x, y);
      run();
    } else if ((f.query || m.query) && "x" in p && (!a || a.tag === "Query")) {
      for (let [k, v] of [
        ["x", x],
        ["y", y],
      ]) {
        let el = q("[name=" + k + "]");
        el.value = v;
        p[k] = +el.value;
      }
      run(t);
    }
  }
  let fingers = new Map(),
    gap = () => {
      let [a, b] = fingers.values();
      return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    };
  canvas.onpointerdown = (e) => {
    cancelAnimationFrame(anim);
    velocity = 0;
    canvas.setPointerCapture(e.pointerId);
    let xy = pos(e);
    fingers.set(e.pointerId, xy);
    drag = { xy, a: hit(xy) };
    if (!three && !drag.a) edit(xy);
  };
  canvas.onpointermove = (e) => {
    let xy = pos(e);
    if (!drag) {
      if (hover) paint();
      hover = hit(xy);
      return;
    }
    if (fingers.size === 2 && three) {
      let g = gap();
      fingers.set(e.pointerId, xy);
      zoom(gap() / g);
      return;
    }
    let dx = xy[0] - drag.xy[0],
      dy = xy[1] - drag.xy[1];
    drag.xy = xy;
    fingers.set(e.pointerId, xy);
    if (three) {
      move(dx, dy, e.shiftKey);
      velocity = e.shiftKey ? 0 : clip(dx, -7, 7);
    } else edit(xy);
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    fingers.delete(e.pointerId);
    drag = null;
    function coast() {
      if (three && Math.abs(velocity) > 0.2) {
        move((velocity *= 0.8), 0, false);
        anim = requestAnimationFrame(coast);
      }
    }
    coast();
  };
  run(t);
  window.addEventListener("repaint", paint);
  return () => {
    sessions.set(id, { p, t });
    pause();
    cancelAnimationFrame(anim);
    window.removeEventListener("repaint", paint);
  };
}
