// All comparisons use the same development rows, in the same order.
export function inspectRun(root, r, cls, table, fmt) {
  const panel = document.createElement("article");
  root.firstElementChild.after(panel);
  const q = (s) => panel.querySelector(s);
  if (!r.board) {
    if (!r.third.length) {
      panel.remove();
      return;
    }
    panel.innerHTML = `<h3>One clustering, two views</h3>
    <p>Left shows PC1 and PC2. Right rotates the same points through PC3. The cluster labels stay fixed. Two points that overlap in the first view can be far apart in depth.</p>
    <div class="duo"><canvas aria-label="First two principal components"></canvas><canvas aria-label="Rotatable three-dimensional PCA projection"></canvas></div>
    <div class="gridF"><label>Turn<input type="range" min="-180" max="180" value="38" id="yaw"></label><label>Tilt<input type="range" min="-90" max="90" value="25" id="tilt"></label>
    <label>Highlight observation<input type="number" min="1" max="${Math.min(2000, r.n)}" value="1" id="point"></label></div><output></output>`;
    const points = r.points
      .slice(0, 2000)
      .map(([x, y, g], i) => [x, y, r.third[i], g]);
    const radius = Math.max(
      1e-9,
      ...points.map(([x, y, z]) => Math.hypot(x, y, z)),
    );
    function draw() {
      const selected = Math.max(
        0,
        Math.min(points.length - 1, Math.trunc(+q("#point").value) - 1),
      );
      panel.querySelectorAll("canvas").forEach((c, j) => {
        c.width = 720;
        c.height = 640;
        c.style.cssText =
          "width:100%;min-width:0;background:var(--bg);border-radius:16px";
        const ctx = c.getContext("2d"),
          a = (j * q("#yaw").value * Math.PI) / 180,
          b = (j * q("#tilt").value * Math.PI) / 180;
        const dots = points.map(([x, y, z, g], i) => {
          const u = x * Math.cos(a) - z * Math.sin(a),
            v = x * Math.sin(a) + z * Math.cos(a);
          return [
            360 + (u * 290) / radius,
            320 - ((y * Math.cos(b) - v * Math.sin(b)) * 290) / radius,
            y * Math.sin(b) + v * Math.cos(b),
            g,
            i,
          ];
        });
        for (const [x, y, z, g, i] of dots.sort(
          (a, b) => (a[4] === selected) - (b[4] === selected) || a[2] - b[2],
        )) {
          ctx.fillStyle =
            g < 0 ? "#90949f" : "hsl(" + ((g * 137 + 205) % 360) + " 78% 55%)";
          ctx.beginPath();
          ctx.arc(
            x,
            y,
            i === selected ? 12 : 5 + (2 * j * z) / radius,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          if (i === selected) {
            ctx.strokeStyle = getComputedStyle(c).color;
            ctx.lineWidth = 4;
            ctx.stroke();
          }
        }
      });
      const p = points[selected];
      q("output").textContent =
        "Row " +
        (selected + 1) +
        " of " +
        points.length +
        " shown · " +
        (p[3] < 0 ? "Noise" : "Cluster " + p[3]) +
        " · PC1, PC2, PC3 = " +
        p.slice(0, 3).map(fmt).join(", ");
    }
    panel.oninput = draw;
    draw();
    return;
  }
  const { truth, fold } = r.audit;
  panel.innerHTML = `<h3>Inspect validation errors</h3>
    <p>Every prediction comes from a fold excluded from fitting. Development row numbers refer to the shuffled split. The final test set stays sealed.</p>
    <div class="gridF"><label>Model<select id="inspectModel">${r.board.map((m, i) => '<option value="' + i + '">' + m.name + "</option>").join("")}</select></label>
    <label>Validation fold<select id="inspectFold"><option value="0">All folds</option>${r.board[0].folds.map((_, i) => "<option>" + (i + 1) + "</option>").join("")}</select></label>
    <label>Show<select id="inspectScope"><option>Errors first</option><option>All rows</option><option>Model disagreements</option></select></label></div>
    <p role="status"></p><div class="cases"></div><button id="backRows">Previous</button> <button id="moreRows">Next</button>
    <small>JSON exports include observed outcomes and validation predictions. Keep sensitive reports private.</small>`;
  if (r.audit.original) {
    const raw = r.audit.original;
    const expanded = r.board.find((row) => row.name === r.name).folds;
    const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
    panel.insertAdjacentHTML(
      "afterend",
      `<article><h3>Did feature engineering help?</h3>
    <p>${r.name} · identical folds, scaling and settings. ${cls ? "Higher macro F1" : "Lower RMSE"} is better. Only the numeric transformation changes.</p>
    ${table(
      ["Features", ...raw.map((_, i) => "Fold " + (i + 1)), "Mean"],
      [
        ["Original", ...raw, mean(raw)],
        ["Engineered", ...expanded, mean(expanded)],
      ],
    )}
    <p>Mean change (engineered − original) · ${fmt(mean(expanded) - mean(raw))}. This comparison uses the folds that selected the estimator. Confirm the final choice on new data.</p></article>`,
    );
  }
  let start = 0;
  function render() {
    const m = r.board[+q("#inspectModel").value],
      f = +q("#inspectFold").value,
      scope = q("#inspectScope").selectedIndex;
    const all = truth
      .map((t, i) => [
        i + 1,
        fold[i],
        t,
        ...r.board.map((b) => b.predictions[i]),
        cls ? Number(t !== m.predictions[i]) : t - m.predictions[i],
      ])
      .filter((row) => !f || row[1] === f);
    const err = (row) => Math.abs(row.at(-1));
    let rows = all.slice();
    if (scope === 0) rows.sort((a, b) => err(b) - err(a));
    if (scope === 2)
      rows = rows.filter((row) => new Set(row.slice(3, -1)).size > 1);
    const sum = all.reduce((n, row) => n + err(row), 0);
    q("p[role]").textContent =
      m.name +
      " · " +
      (cls
        ? sum + " wrong out of " + all.length
        : "Mean absolute error " + fmt(sum / all.length)) +
      " · " +
      (rows.length
        ? start +
          1 +
          "–" +
          Math.min(start + 12, rows.length) +
          " of " +
          rows.length
        : "No matching cases");
    q(".cases").innerHTML = table(
      [
        "Row",
        "Fold",
        "Observed",
        ...r.board.map((b) => b.name),
        m.name + (cls ? " wrong (1)" : " residual"),
      ],
      rows.slice(start, start + 12),
    );
    q("#backRows").disabled = !start;
    q("#moreRows").disabled = start + 12 >= rows.length;
  }
  panel.onchange = () => {
    start = 0;
    render();
  };
  q("#backRows").onclick = () => {
    start -= 12;
    render();
  };
  q("#moreRows").onclick = () => {
    start += 12;
    render();
  };
  render();
}
