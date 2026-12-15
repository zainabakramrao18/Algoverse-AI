import Papa from "papaparse";
import { line, dot, seed } from "./visual.js";
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export function fit(rows) {
  const xs = rows.map((p) => p[0]),
    mu = mean(xs),
    avg = mean(rows.map((p) => p[1])),
    d = xs.reduce((s, x) => s + (x - mu) ** 2, 0);
  if (!d) throw Error("Choose a feature with variation in the training rows.");
  const slope = rows.reduce((s, [x, y]) => s + (x - mu) * (y - avg), 0) / d;
  return {
    slope,
    intercept: avg - slope * mu,
    predict: (x) => avg + slope * (x - mu),
  };
}
export function project(root, saveProject) {
  root.innerHTML =
    '<h3>Predict daily electricity use from temperature</h3><p>Start with 60 synthetic households, or upload a CSV with numeric columns. Train on 60%, tune k on 20%, and evaluate on the final 20% after a reproducible shuffle. All processing stays in this tab.</p><div class="split"><article><canvas class="plot" width="760" height="400"></canvas><output></output><button id="save">Download project report</button> <button id="saveProject">Save report to dashboard</button></article><article><label for="csv">CSV with header · up to 1 MB</label><input type="file" accept=".csv" id="csv"><label>Feature</label><select></select><label>Target</label><select></select><label for="input">Predict for</label><input id="input" type="number" step="any" value="38"><p id="status" role="status"></p><button id="sample">Restore example</button></article></div>';
  const q = (s) => root.querySelector(s),
    [X, Y] = root.querySelectorAll("select"),
    c = q("canvas").getContext("2d"),
    status = q("#status"),
    input = q("#input");
  let rows, source;
  function load(data, name) {
    source = name;
    rows = data.slice(1);
    for (let sel of [X, Y])
      sel.replaceChildren(...data[0].map((s, i) => new Option(s, i)));
    Y.selectedIndex = 1;
    run();
  }
  function run() {
    c.clearRect(0, 0, 760, 400);
    q("output").textContent = "";
    q("#save").disabled = true;
    try {
      if (X.value === Y.value) throw Error("Choose two different columns.");
      let data = rows
        .map((r) => [r[X.value], r[Y.value]])
        .filter((pair) =>
          pair.every(
            (v) => v?.trim() && Number.isFinite(+v) && Math.abs(+v) < 1e12,
          ),
        )
        .map((p) => p.map(Number));
      if (data.length < 15 || data.length > 5000)
        throw Error(
          "Use 15 to 5,000 complete numeric pairs with magnitudes below 10¹².",
        );
      let rand = seed();
      for (let i = data.length - 1; i > 0; i--) {
        let j = Math.floor(rand() * (i + 1));
        [data[i], data[j]] = [data[j], data[i]];
      }
      const n = Math.floor(data.length * 0.6),
        m = Math.floor(data.length * 0.8),
        train = data.slice(0, n),
        val = data.slice(n, m),
        test = data.slice(m),
        model = fit(train);
      const knn = (k) => (x) =>
        mean(
          [...train]
            .sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))
            .slice(0, k)
            .map((r) => r[1]),
        );
      const mse = (set, f) => mean(set.map(([x, y]) => (y - f(x)) ** 2));
      let k = [1, 3, 5, 7]
        .map((k) => [k, mse(val, knn(k))])
        .sort((a, b) => a[1] - b[1])[0][0];
      let xs = data.map((r) => r[0]),
        ys = data.map((r) => r[1]),
        lo = Math.min(...xs),
        hi = Math.max(...xs),
        bottom = Math.min(...ys),
        top = Math.max(...ys);
      const pt = (x, y) => [
        60 + (640 * (x - lo)) / (hi - lo),
        344 - (280 * (y - bottom)) / (top - bottom || 1),
      ];
      const light = document.body.classList.contains("light");
      c.fillStyle = light ? "#102348" : "white";
      c.font = "16px monospace";
      c.fillText("Blue train   ·   Teal validation   ·   Pink test", 28, 27);
      data.forEach(([x, y], i) =>
        dot(
          c,
          pt(x, y),
          4,
          light
            ? i < n
              ? "#254bc5"
              : i < m
                ? "#00736c"
                : "#ae2052"
            : i < n
              ? "#709aff"
              : i < m
                ? "#52edce"
                : "#ff99be",
        ),
      );
      line(
        c,
        pt(lo, model.predict(lo)),
        pt(hi, model.predict(hi)),
        light ? "#102348" : "white",
        2,
      );
      c.fillText(lo.toFixed(1), 40, 380);
      c.fillText(hi.toFixed(1), 660, 380);
      c.fillText(top.toFixed(1), 4, 62);
      c.fillText(bottom.toFixed(1), 4, 345);
      status.textContent =
        data.length +
        " usable rows · " +
        (rows.length - data.length) +
        " omitted. " +
        (+input.value < lo || +input.value > hi
          ? "Outside observed feature range."
          : "");
      let report = [
        source,
        X.selectedOptions[0].text + " → " + Y.selectedOptions[0].text,
        status.textContent,
        "Training / validation / test = " +
          [n, m - n, data.length - m].join(" / "),
        "Training feature mean " + mean(train.map((r) => r[0])).toFixed(3),
        "Linear fit y = " +
          model.slope.toFixed(3) +
          "x + (" +
          model.intercept.toFixed(3) +
          ")",
        "k chosen by validation MSE from 1, 3, 5, 7",
      ];
      for (let [name, f] of [
        ["Linear", model.predict],
        ["kNN k=" + k, knn(k)],
        ["Mean baseline", () => mean(train.map((p) => p[1]))],
      ])
        report.push(
          name +
            " · test RMSE " +
            Math.sqrt(mse(test, f)).toFixed(3) +
            " · prediction at " +
            input.value +
            " = " +
            f(+input.value).toFixed(3),
        );
      report.push(
        "Lower RMSE means smaller typical errors. One feature cannot account for all variation. Random splits assume independent rows. Avoid time series, identifiers and target leakage.",
      );
      q("output").textContent = report.join("\n");
      q("#save").disabled = false;
    } catch (e) {
      status.textContent = e.message;
    }
  }
  q("#save").onclick = () => {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([q("output").textContent], { type: "text/plain" }),
    );
    a.download = "AlgoVerse-report.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  q("#csv").onchange = async (e) => {
    let f = e.target.files[0];
    if (!f) return;
    if (f.size > 1048576) {
      status.textContent = "File too large. Previous results retained.";
      return;
    }
    let csv = Papa.parse(await f.text(), { skipEmptyLines: true });
    if (csv.errors.length || csv.data[0]?.length < 2 || !csv.data.length) {
      status.textContent = "Check CSV formatting. Previous results retained.";
      return;
    }
    load(csv.data, f.name);
  };
  input.oninput = X.onchange = Y.onchange = run;
  function sample() {
    q("#csv").value = "";
    input.value = 38;
    let r = seed();
    load(
      [
        ["Temperature °C", "Daily kWh"],
        ...Array.from({ length: 60 }, () => {
          let x = 20 + 25 * r();
          return [
            x.toFixed(2),
            (7 + 0.85 * Math.max(0, x - 25) + 4 * r()).toFixed(2),
          ];
        }),
      ],
      "Synthetic household energy",
    );
  }
  q("#sample").onclick = sample;
  q("#saveProject").onclick = () => {
    if (q("output").textContent) {
      saveProject(q("output").textContent.slice(0, 4000));
      q("#saveProject").textContent = "Saved to dashboard";
    }
  };
  sample();
  window.addEventListener("repaint", run);
  return () => window.removeEventListener("repaint", run);
}
