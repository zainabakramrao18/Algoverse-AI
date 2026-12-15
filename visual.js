import { Vector3, Euler } from "three";
const { sin, cos, PI, hypot } = Math;
export function seed(n = 21) {
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}
export function line(c, a, b, color, width = 1) {
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}
export function dot(c, [x, y], r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = color;
  c.fill();
}
function glow(c, p, r, col) {
  let g = c.createRadialGradient(...p, 0, ...p, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  dot(c, p, r, g);
}
export function universe(el, names) {
  const galaxy = location.hash === "#galaxy";
  const c = el.getContext("2d"),
    rand = seed(),
    stars = Array.from({ length: 950 }, () => [rand(), rand(), rand()]),
    nodes = Array.from({ length: 460 }, (_, i) => {
      let y = 1 - (2 * (i + 0.5)) / 460,
        t = i * 2.4 + rand() * 0.13,
        r = Math.sqrt(1 - y * y);
      return new Vector3(r * cos(t), y, r * sin(t)).multiplyScalar(
        0.91 + rand() * 0.1,
      );
    }),
    edges = [];
  if (galaxy) {
    const groups = [
      [0, 1, 2, 3, 4, 5, 6],
      [7, 8, 9, 10, 11, 12, 13, 14],
      [15, 16, 17],
      [18, 19, 20],
    ];
    nodes.length = 0;
    groups.forEach((group, j) =>
      group.forEach((id, k) => {
        let t = (k * 2 * PI) / group.length,
          b = (j * PI) / 2 + 0.75;
        nodes[id] = new Vector3(
          0.78 * cos(b) + 0.36 * cos(t),
          0.68 * sin(b) + 0.32 * sin(t),
          0.25 * sin(t + b),
        );
        if (k) edges.push([group[0], id]);
      }),
    );
    edges.push(
      [0, 12],
      [1, 16],
      [3, 11],
      [5, 13],
      [6, 8],
      [6, 9],
      [13, 14],
      [10, 15],
      [9, 19],
      [19, 18],
      [6, 19],
    );
  } else
    nodes.forEach((a, i) =>
      nodes.slice(0, i).forEach((b, j) => {
        if (a.distanceTo(b) < 0.255 + rand() * 0.08) edges.push([i, j]);
      }),
    );
  let angle = 0,
    tilt = 0,
    mx = -100,
    my = -100,
    drag,
    zoom = 1,
    hit = -1,
    go = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    frame,
    tick = 0,
    ox = 0,
    oy = 0;
  el.onpointermove = (e) => {
    mx = e.offsetX;
    my = e.offsetY;
    if (drag) {
      angle += e.movementX * 0.008;
      tilt += e.movementY * 0.008;
    }
  };
  el.onpointerleave = () => {
    mx = my = -100;
  };
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  el.onpointerup = (e) => {
    if (drag && hypot(e.clientX - drag[0], e.clientY - drag[1]) < 6 && hit >= 0)
      location.hash = "learn/" + (hit % names.length);
    drag = null;
  };
  el.onpointercancel = () => (drag = null);
  el.onwheel = (e) => {
    if (e.shiftKey) {
      e.preventDefault();
      zoom = Math.min(1.45, Math.max(0.65, zoom - e.deltaY * 0.001));
    }
  };
  el.onkeydown = (e) => {
    if (e.key === "ArrowLeft") angle -= 0.1;
    if (e.key === "ArrowRight") angle += 0.1;
    if (e.key === "Enter") location.hash = "academy";
  };
  const pause = document.querySelector("#pause");
  pause.onclick = () => {
    go = !go;
    pause.textContent = go ? "II" : "▶";
  };
  if (!go) pause.textContent = "▶";
  function draw() {
    frame = requestAnimationFrame(draw);
    if (el.getBoundingClientRect().bottom < 0) return;
    let w = el.clientWidth,
      h = el.clientHeight,
      d = Math.min(devicePixelRatio, 2),
      light = document.body.classList.contains("light"),
      mobile = w <= 740;
    if (el.width !== Math.floor(w * d) || el.height !== Math.floor(h * d)) {
      el.width = w * d;
      el.height = h * d;
      c.scale(d, d);
    }
    c.clearRect(0, 0, w, h);
    let x = w * (mobile ? 0.5 : 0.744),
      y = mobile ? h - w * 0.5 : h * 0.465,
      r =
        Math.min(w * (mobile ? 0.338 : 0.178), h * 0.386) *
        zoom *
        (1 + Math.min(scrollY / h, 0.9) * 0.35);
    if (go && !drag) {
      tick++;
      angle += galaxy ? 0.0003 : 0.0016;
    }
    ox += ((mx < 0 ? 0 : ((mx - x) / w) * 0.45) - ox) * 0.06;
    oy += ((my < 0 ? 0 : ((my - y) / h) * 0.4) - oy) * 0.06;
    const rot = new Euler(tilt + oy, angle + ox, 0.24);
    const project = (v) => [x + r * v.x, y + r * v.y];
    for (const [a, b, k] of stars) {
      c.globalAlpha =
        (0.28 + 0.22 * sin(tick * 0.02 + a * 400)) *
        Math.min(1, a * 1.6) *
        (light ? 0.45 : 1);
      dot(
        c,
        [a * w, b * h],
        k ** 4 * 1.3 + 0.35,
        light ? "#2856b7" : "#90bbff",
      );
    }
    c.globalAlpha = 1;
    glow(c, [x, y], r * 1.65, light ? "#a4cdff99" : "#1557ff80");
    for (let j = 0; j < 3; j++) {
      let a = -0.36 + j * 0.37,
        rx = r * (1.37 + j * 0.07),
        ry = r * (0.31 + j * 0.08);
      c.beginPath();
      c.ellipse(x, y, rx, ry, a, 0, 7);
      c.lineWidth = 0.85;
      c.strokeStyle = light ? "#285bba44" : "#649aff55";
      c.stroke();
      let b = tick * 0.005 + j * 2.8 + 0.45,
        p = [
          x + rx * cos(b) * cos(a) - ry * sin(b) * sin(a),
          y + rx * cos(b) * sin(a) + ry * sin(b) * cos(a),
        ];
      glow(c, p, 15, "#36baffcf");
      dot(c, p, 2.6, "#80fcff");
    }
    let dist = 23;
    hit = -1;
    const pts = nodes.map((v, i) => {
      let u = v.clone().applyEuler(rot),
        p = project(u),
        ds = hypot(mx - p[0], my - p[1]);
      if (ds < dist && (galaxy || u.z > 0)) {
        dist = ds;
        hit = i;
      }
      return [p, u.z];
    });
    if (!light) c.globalCompositeOperation = "lighter";
    edges.forEach(([i, j], k) => {
      let [a, z] = pts[i],
        [b] = pts[j],
        active = i === hit || j === hit;
      c.globalAlpha = active
        ? 1
        : (0.15 + 0.12 * z + 0.18 * (k % 5 === 0)) * (light ? 1.45 : 1);
      line(
        c,
        a,
        b,
        active ? "#40fff3" : light ? "#1040bd" : k % 6 ? "#427dff" : "#21dcee",
        active ? 1.8 : 0.85,
      );
      if (k % 39 === 0) {
        let f = (tick * 0.009 + k * 0.213) % 1,
          p = a.map((q, l) => q + (b[l] - q) * f);
        c.globalAlpha = 0.85;
        glow(c, p, 6, "#4accff");
        dot(c, p, 1.25, "#a8ffff");
      }
    });
    pts.forEach(([p, z], i) => {
      c.globalAlpha = 0.66 + 0.33 * z;
      let size = galaxy ? 5 : (i % 9 ? 1.35 : 2.9) * (1 + 0.36 * z);
      glow(c, p, size * 5, i % 5 ? "#236fff" : "#1bc6dc");
      dot(c, p, size, light ? "#1751b2" : i % 5 ? "#a4cfff" : "#43efef");
      if (i % 25 === 0) {
        glow(c, p, 22, "#2077ff99");
        dot(c, p, 2.5, "white");
      }
    });
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    if (galaxy) {
      c.fillStyle = light ? "#0f2851" : "#ffffff";
      c.font = "bold 12px sans-serif";
      pts.forEach(([[u, v]], id) =>
        c.fillText(String(id + 1).padStart(2, "0"), u + 8, v - 5),
      );
    }
    if (hit >= 0) {
      let [a, b] = pts[hit][0];
      dot(c, [a, b], 5, "#44fcef");
      a = Math.min(a, w - 184);
      c.fillStyle = "#0c1936";
      c.fillRect(a, b - 42, 175, 30);
      c.fillStyle = "white";
      c.font = "13px sans-serif";
      c.fillText(names[hit % names.length] + " →", a + 9, b - 22);
    }
  }
  draw();
  return () => cancelAnimationFrame(frame);
}
export function art(el, i) {
  el.width = 600;
  el.height = 295;
  const c = el.getContext("2d"),
    rand = seed();
  c.scale(2, 2);
  const color = ["#5995ff", "#2adbd1", "#977bff", "#459aff"][i % 4];
  glow(c, [146, 80], 128, color + "30");
  if (i % 4 === 0) {
    const point = (u, v) => [
      148 + 4 * u + 2.7 * v,
      79 + 1.3 * v - 1 * u - 31 * sin(u * 0.18) * cos(v * 0.14),
    ];
    for (let u = -18; u < 18; u++)
      for (let v = -16; v < 16; v++) {
        c.globalAlpha = 0.65;
        line(c, point(u, v), point(u + 1, v), color, 0.8);
        line(c, point(u, v), point(u, v + 1), "#66ccff", 0.6);
      }
  } else if (i % 4 === 1) {
    let layer = [];
    [3, 5, 5, 2].forEach((n, l) => {
      let next = [];
      for (let j = 0; j < n; j++) {
        let p = [62 + 57 * l, 74 + (j - (n - 1) / 2) * 24];
        layer.forEach((q) => line(c, q, p, color + "80"));
        glow(c, p, 12, color);
        dot(c, p, 3.5, "#91ffef");
        next.push(p);
      }
      layer = next;
    });
  } else if (i % 4 === 2) {
    for (let i = 0; i < 420; i++) {
      let t = rand() * 6.28,
        r = rand() ** 0.6 * 34,
        k = i % 3;
      dot(
        c,
        [93 + k * 56 + r * cos(t), [90, 49, 89][k] + r * sin(t)],
        rand() * 2 + 0.55,
        ["#7976ff", "#cb8fff", "#42cfff"][k],
      );
    }
  } else {
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 20; i++) {
        let x = 60 + i * 9 + j * 7,
          y = 115 - j * 10,
          h = (1.3 + sin(i * 0.39 + j)) * 23 + i;
        line(
          c,
          [x, y],
          [x, y - h],
          ["#325ace", "#4b93fe", "#56e3ed"][j] + "aa",
          5,
        );
      }
  }
}
