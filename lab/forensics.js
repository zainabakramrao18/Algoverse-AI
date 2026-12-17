import { table, save } from "./index.js";
const cases = [
  [
    "Perfect attendance model",
    "The school wants an early warning in September. The inputs include hours studied and a pass flag entered after the final exam.",
    "Target leakage",
    "Remove the future flag. The lower score is a more credible estimate because only features known at prediction time remain.",
  ],
  [
    "Two exports",
    "An export was appended twice. Every evaluation record also has an identical copy in training.",
    "Duplicate observations",
    "Quarantine all copies of the evaluation records. For real repeated customers, split by customer ID before fitting.",
  ],
  [
    "A quiet alarm",
    "About 5% of cases require action before label noise is added. The current classifier always predicts no action. Inspect the missed cases.",
    "Class imbalance",
    "Compare the majority rule with a local vote. Accuracy can fall while recall rises. Decide how much a missed case costs before choosing the metric.",
  ],
  [
    "Distance in rupees",
    "A normalized activity score competes with an unrelated account balance measured in thousands. Both enter Euclidean distance.",
    "Unequal feature scales",
    "Standardize both coordinates using training statistics only. Scaling removes the units advantage. It cannot make a useless predictor informative.",
  ],
  [
    "Perfect recall in training",
    "The model memorizes every training label, including erroneous ones. Only its closest example votes.",
    "Overfitting",
    "Increase the neighborhood from one to eleven. Smoothing can reduce variance but may erase small groups. Compare training and evaluation accuracy.",
  ],
  [
    "A different semester",
    "The evaluation population changed. The score separating the classes moved from 0.5 to 0.75.",
    "Concept drift",
    "Compare a historical fit with a fit on independent recent examples. Validate changes on later cohorts before adopting the update.",
  ],
];
export function runCase(id, seed, noise) {
  let state = seed + 1;
  const random = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const sample = (n, cut) =>
    Array.from({ length: n }, () => {
      const x = random(),
        z = random(),
        y = Number((x > cut) !== (random() < noise));
      return { x, z, y };
    });
  const train = sample(180, id === 2 ? 0.95 : 0.5),
    test = sample(100, id === 2 ? 0.95 : id === 5 ? 0.75 : 0.5);
  function score(fixed) {
    const rows =
      id === 1 && !fixed
        ? train.concat(test)
        : id === 5 && fixed
          ? sample(180, 0.75)
          : train;
    const vector = (r) =>
      id === 0 && !fixed ? [r.x, r.y] : id === 3 ? [r.x, 10000 * r.z] : [r.x];
    const raw = rows.map(vector);
    const scales = raw[0].map((_, j) => {
      const mean = raw.reduce((s, p) => s + p[j], 0) / rows.length;
      return (
        Math.sqrt(
          raw.reduce((s, p) => s + (p[j] - mean) ** 2, 0) / rows.length,
        ) || 1
      );
    });
    const k = id === 1 || (id === 4 && !fixed) ? 1 : id === 4 ? 11 : 5;
    function vote(row) {
      if (id === 2 && !fixed) return 0;
      const q = vector(row);
      const rank = raw
        .map((v, i) => [
          v.reduce(
            (s, x, j) =>
              s + ((x - q[j]) / (id === 3 && fixed ? scales[j] : 1)) ** 2,
            0,
          ),
          rows[i].y,
        ])
        .sort((a, b) => a[0] - b[0]);
      return Number(rank.slice(0, k).reduce((s, r) => s + r[1], 0) > k / 2);
    }
    const matrix = [0, 0, 0, 0];
    test.forEach((r) => matrix[2 * r.y + vote(r)]++);
    const [tn, fp, fn, tp] = matrix;
    return {
      method: id === 2 && !fixed ? "Majority" : k + "-NN",
      train: rows.filter((r) => vote(r) === r.y).length / rows.length,
      accuracy: (tn + tp) / test.length,
      recall: tp + fn ? tp / (tp + fn) : null,
      tn,
      fp,
      fn,
      tp,
    };
  }
  return [score(false), score(true)];
}
export function forensics(root) {
  const q = (s) => root.querySelector(s);
  root.innerHTML = `<div class="eyebrow">Experiment / Model reliability</div><h2>ML Forensics Lab</h2>
 <p>Diagnose the failure, predict the effect of a repair and rerun the experiment. A lower score can be the more honest result.</p>
 <article><div class="gridF"><label>Investigation<select id="caseNo">${cases.map(([name], i) => '<option value="' + i + '">' + (i + 1) + " · " + name + "</option>").join("")}</select></label>
 <label>Random seed<input id="seedCase" type="number" min="0" max="9999" value="42" required></label>
 <label>Label noise (%)<input id="noiseCase" type="number" min="0" max="40" value="10" required></label></div>
 <p id="clue"></p><div id="metrics"></div>
 <form><div class="gridF"><label>Diagnosis<select required id="cause"><option value="">Choose a cause</option>${cases
   .map((c) => c[2])
   .sort()
   .map((c) => "<option>" + c + "</option>")
   .join("")}</select></label>
 <label>Expected evaluation accuracy<select id="direction"><option>Lower</option><option>Higher</option><option>Unchanged</option></select></label></div>
 <button class="primary">Test diagnosis & rerun</button></form><div id="finding" aria-live="polite"></div></article>
 <article><h3>How the evidence is generated</h3><p>Each seed generates 180 training and 100 evaluation observations. Labels follow a threshold on a uniform score. Noise flips each label independently. Default predictions use five nearest neighbors. The duplicate case adds copies of all evaluation observations to training before repair.</p>
 <p>Recall = TP / (TP + FN). The evaluation rows stay fixed within each pair. Using these results repeatedly makes this a teaching experiment. For a final estimate, reserve a separate test cohort.</p>
 <div class="switch"><a href="#train/stress">Study bias and variance</a><a href="#train">Audit your own data →</a></div></article>`;
  let pair;
  function draw(reveal = false) {
    const num = +q("#caseNo").value;
    q("#clue").textContent = cases[num][1];
    q("#finding").replaceChildren();
    const valid =
      q("#noiseCase").checkValidity() && q("#seedCase").checkValidity();
    q("form button").disabled = !valid;
    if (!valid) {
      q("#metrics").textContent =
        "Use integers from 0 to 9999 for the seed and 0 to 40 for noise.";
      return;
    }
    const seed = +q("#seedCase").value,
      noise = +q("#noiseCase").value / 100;
    pair = runCase(num, seed, noise);
    const pct = (v) => (v === null ? "Undefined" : (v * 100).toFixed(1) + "%");
    q("#metrics").innerHTML = table(
      [
        "Run",
        "Rule",
        "Training",
        "Evaluation",
        "Recall",
        "False alarms",
        "Misses",
      ],
      pair
        .slice(0, reveal ? 2 : 1)
        .map((r, i) => [
          i ? "Repaired" : "Original",
          r.method,
          pct(r.train),
          pct(r.accuracy),
          pct(r.recall),
          r.fp,
          r.fn,
        ]),
    );
    if (!reveal) return;
    const delta = pair[1].accuracy - pair[0].accuracy,
      actual = delta > 0 ? "Higher" : delta < 0 ? "Lower" : "Unchanged";
    q("#finding").innerHTML =
      `<h3>${q("#cause").value === cases[num][2] ? "Correct diagnosis" : "Review the evidence"} · ${cases[num][2]}</h3><p>${cases[num][3]}</p><p>Your prediction was ${q("#direction").value.toLowerCase()}. Observed change · ${(delta * 100).toFixed(1)} percentage points. Try another seed to check stability.</p><button id="saveCase">Export experiment</button> <button id="nextCase">Next case →</button>`;
    q("#saveCase").onclick = () =>
      save(
        "forensics.json",
        JSON.stringify(
          {
            case: cases[num][0],
            seed,
            noise,
            diagnosis: cases[num][2],
            original: pair[0],
            repaired: pair[1],
          },
          null,
          2,
        ),
        "application/json",
      );
    q("#nextCase").onclick = () => {
      q("#caseNo").value = (num + 1) % cases.length;
      q("form").reset();
      draw();
    };
  }
  for (const el of root.querySelectorAll("input,#caseNo"))
    el.oninput = () => {
      q("form").reset();
      draw();
    };
  q("form").onchange = () => draw();
  q("form").onsubmit = (e) => {
    e.preventDefault();
    draw(true);
  };
  draw();
}
