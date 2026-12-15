import { PerspectiveCamera, Vector3 } from "three";
import { seq, clamp } from "./ml.js";
const fix = (n) => Number(n.toFixed(2));
export function plot(canvas, d, three, cam) {
  const c = canvas.getContext("2d"),
    W = 960,
    H = 610,
    light = document.body.classList.contains("light");
  const ink = light ? "#102348" : "#e5eeff",
    grid = light ? "#cbd9ec" : "#283955",
    palette = light
      ? ["#2157ce", "#007368", "#ac295a", "#834cc4", "#a75a08", "#12788e"]
      : ["#729eff", "#38e3c8", "#ff87ab", "#c2a0ff", "#ffbc61", "#44daff"];
  const color = (k) => palette[k % 6] || palette[0];
  c.clearRect(0, 0, W, H);
  const path = (pts, col, width = 1, fill) => {
    c.beginPath();
    for (let a of pts) c.lineTo(a[0], a[1]);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke();
  };
  const text = (str, x, y, size = 17) => {
    c.fillStyle = ink;
    c.font = size + "px Inter Variable, sans-serif";
    c.fillText(str, x, y);
  };
  const picks = [];
  function dot(xy, col, r, special, tag, v, idx) {
    let [x, y] = xy;
    if (!Number.isFinite(x + y)) return;
    if (!light && r > 5) {
      c.shadowColor = col;
      c.shadowBlur = 9;
    }
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = col;
    c.fill();
    c.shadowBlur = 0;
    c.lineWidth = special ? 3 : 1;
    c.strokeStyle = special ? ink : light ? "#ffffff" : "#0e1930";
    c.stroke();
    if (tag) picks.push({ x, y, tag, v, idx });
  }
  if (three) {
    let s = d.scene,
      pts = s.points || [],
      rows = s.rows || [],
      centers = s.centers || [],
      vectors = s.vectors || [];
    let all = [
      ...pts.map((o) => o.v),
      ...rows.flat(),
      ...centers,
      ...vectors,
      ...(s.rings || []).flat(),
      ...(s.planes || []).flatMap((a) => a.poly),
    ];
    if (s.query) all.push(s.query);
    if (!all.length) return { picks };
    let lim = seq(3, (i) => {
      let a = all.map((v) => v[i]);
      let lo = Math.min(...a, 0),
        hi = Math.max(...a, 0);
      return [lo, lo === hi ? hi + 1 : hi];
    });
    if (s.plane != null) {
      lim[2][0] = Math.min(s.plane, lim[2][0]);
      lim[2][1] = Math.max(s.plane, lim[2][1]);
    }
    if (s.rings) {
      let m = Math.max(...all.flat().map(Math.abs));
      lim = lim.map(() => [-m, m]);
    }
    const camera = new PerspectiveCamera(37, W / H, 0.1, 100);
    camera.position.set(
      5.2 * Math.cos(cam.a) * Math.cos(cam.b),
      5.2 * Math.sin(cam.a) * Math.cos(cam.b),
      5.2 * Math.sin(cam.b),
    );
    camera.up.set(0, 0, 1);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const screen = (v) => {
      let u = new Vector3(...v).multiplyScalar(cam.z).project(camera);
      return [((u.x + 1) * W) / 2 + cam.x, ((1 - u.y) * H) / 2 + cam.y, u.z];
    };
    const pr = (v) =>
      screen(
        v.map((x, i) => (2 * (x - lim[i][0])) / (lim[i][1] - lim[i][0]) - 1),
      );
    let o = [-1, -1, -1];
    for (let j = 0; j <= 10; j++) {
      let a = j / 5 - 1;
      path([screen([a, -1, -1]), screen([a, 1, -1])], grid);
      path([screen([-1, a, -1]), screen([1, a, -1])], grid);
    }
    for (let j = 0; j < 3; j++) {
      let a = o.slice();
      a[j] = 1;
      let end = screen(a);
      path([screen(o), end], ink + "88", 1.4);
      text(
        s.axes[j] + " " + fix(lim[j][1]),
        clamp(end[0], 15, 780),
        clamp(end[1] - 7, 28, 585),
        16,
      );
    }
    let faces = [...(s.planes || [])];
    if (s.plane != null)
      faces.push({
        poly: [
          [-3, -3],
          [3, -3],
          [3, 3],
          [-3, 3],
        ].map((p) => [...p, s.plane]),
        c: 2,
      });
    rows
      .slice(1)
      .forEach((r, j) =>
        r
          .slice(1)
          .forEach((v, i) =>
            faces.push({
              poly: [rows[j][i], rows[j][i + 1], v, r[i]],
              c: (v[2] - lim[2][0]) / (lim[2][1] - lim[2][0]) > 0.5 ? 1 : 0,
            }),
          ),
      );
    faces
      .map((f) => ({ ...f, p: f.poly.map(pr) }))
      .sort((a, b) => b.p[0][2] - a.p[0][2])
      .forEach((f) =>
        path(f.p, color(f.c) + "99", 1, color(f.c) + (s.planes ? "25" : "48")),
      );
    for (let l of s.segments || []) path(l.map(pr), ink + "59", 1.6);
    for (let l of s.rings || []) path(l.map(pr), color(4), 2);
    vectors.forEach((v, j) =>
      path([pr(v.map((x) => -x)), pr(v)], color(j + 1), 4),
    );
    pts
      .map((p, i) => ({ ...p, i, u: pr(p.v) }))
      .sort((a, b) => b.u[2] - a.u[2])
      .forEach(({ u, c, v, i }) => dot(u, color(c), 6, false, "Sample", v, i));
    centers.forEach((v, j) => dot(pr(v), color(j), 12, true, "Center", v, j));
    if (s.query) dot(pr(s.query), color(4), 10, true, "Query", s.query, 0);
    return { picks };
  }
  const {
    points = [],
    lines = [],
    segments = [],
    bars = [],
    centers = [],
    contours,
    axes = ["x", "y"],
  } = d;
  let all = [
    ...points.map((o) => [o.x, o.y]),
    ...lines.flatMap((o) => o.points),
    ...centers,
    ...bars.map((x, i) => [i + 1, x]),
  ];
  let get = (i) => {
    let a = all.map((x) => x[i]),
      m = Math.min(...a, 0),
      M = Math.max(...a, 0),
      r = M - m || 1;
    return [m - 0.1 * r, M + 0.1 * r];
  };
  let [x0, x1, y0, y1] = d.bounds || [...get(0), ...get(1)];
  let px = (x) => 85 + ((x - x0) * 830) / (x1 - x0),
    py = (y) => 536 - ((y - y0) * 477) / (y1 - y0),
    pr = ([x, y]) => [px(x), py(y)];
  const world = ([x, y]) => [
    x0 + ((x - 85) / 830) * (x1 - x0),
    y0 + ((536 - y) / 477) * (y1 - y0),
  ];
  text(axes[1], 32, 32, 19);
  text(axes[0], 410, 596, 19);
  for (let i = 0; i <= 6; i++) {
    let x = x0 + ((x1 - x0) * i) / 6,
      y = y0 + ((y1 - y0) * i) / 6;
    path(
      [
        [px(x), 59],
        [px(x), 536],
      ],
      grid,
    );
    path(
      [
        [85, py(y)],
        [915, py(y)],
      ],
      grid,
    );
    text(fix(x), px(x) - 12, 562);
    text(fix(y), 19, py(y) + 5);
  }
  c.save();
  c.beginPath();
  c.rect(85, 59, 830, 477);
  c.clip();
  if (d.region) {
    for (let i = 0; i < 37; i++)
      for (let j = 0; j < 29; j++) {
        let x = 85 + (i * 830) / 37,
          y = 59 + (j * 477) / 29,
          v = d.region(...world([x + 11, y + 8]));
        c.fillStyle = color(+(v >= 0.5)) + "31";
        c.fillRect(x, y, 23, 17);
      }
  }
  if (contours) {
    const N = 32,
      V = seq(N + 1, (i) =>
        seq(N + 1, (j) => {
          let x = x0 + (i * (x1 - x0)) / N,
            y = y0 + (j * (y1 - y0)) / N;
          return [x, y, contours.fn(x, y)];
        }),
      );
    for (let level of contours.levels)
      for (let i = 0; i < N; i++)
        for (let j = 0; j < N; j++) {
          let cell = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]],
            hits = [];
          cell.forEach((a, k) => {
            let b = cell[(k + 1) % 4];
            if (a[2] >= level !== b[2] >= level) {
              let f = (level - a[2]) / (b[2] - a[2]);
              hits.push(
                pr([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]),
              );
            }
          });
          for (let k = 1; k < hits.length; k += 2)
            path(
              [hits[k - 1], hits[k]],
              level === 0 ? ink : color(level > 0 ? 1 : 0),
              level === 0 ? 3 : 2,
            );
        }
  }
  for (let l of lines) path(l.points.map(pr), color(l.color ?? 1), 4);
  bars.forEach((v, i) => {
    let w = Math.min(58, 550 / bars.length);
    c.fillStyle = color(i === bars.length - 1 ? 1 : 0);
    c.fillRect(px(i + 1) - w / 2, py(v), w, py(0) - py(v));
  });
  for (let l of segments)
    path(l.map(pr), ink + (segments.length > 70 ? "32" : "9a"), 1.6);
  points.forEach(({ x, y, c, special }, i) =>
    dot(pr([x, y]), color(c), special ? 8 : 6, special, "Sample", [x, y], i),
  );
  centers.forEach((p, i) => dot(pr(p), color(i), 12, true, "Center", p, i));
  if (d.query) dot(pr(d.query), color(4), 11, true, "Query", d.query, 0);
  c.restore();
  return { picks, world };
}
