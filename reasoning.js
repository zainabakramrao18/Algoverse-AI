// Local scalar examples complement the full multivariate simulations.
const rules = [
  [
    "Explain a continuous response with additive effects. Outliers pull the fit. Compare with trees for interactions.",
    "One gradient step",
    "η|learning rate|0.1|0.01|0.5|0.01",
    "e|prediction minus observation",
    "x|feature value",
    "Set x = 2, y = 3 and w = b = 0. Differentiate e² by the chain rule to get 2ex and 2e.",
    (a) => [
      "e = 0 − 3 = −3",
      "w′ = 0 − η(−12) = " + f(12 * a),
      "b′ = 6η = " + f(6 * a),
      "ŷ′ = 2w′ + b′",
      30 * a,
    ],
    "3",
    "What is the updated prediction when η = 0.1?",
  ],
  [
    "Estimate a binary probability when log odds are linear. Try trees for interactions. Complete separation can destabilize unregularized fitting.",
    "From odds to probability",
    "z|linear score|1|-5|5|0.1",
    "p|positive probability",
    "exp|natural exponential",
    "Start with log(p/(1−p)) = z. Exponentiate and collect terms in p.",
    (a) => [
      "Odds = exp(z) = " + f(Math.exp(a)),
      "p(1 + exp(z)) = exp(z)",
      "p = 1 / (1 + exp(−z))",
      1 / (1 + Math.exp(-a)),
    ],
    ".5",
    "What is p at z = 0?",
  ],
  [
    "Use local similarity with scaled features. Irrelevant dimensions distort neighborhoods. Compare logistic regression for faster inference.",
    "Neighbor vote",
    "k|neighbors|3|1|5|1",
    "d|Euclidean distance",
    "q|query location",
    "At q = 0 sort coordinates by distance. The sorted labels are 1, 0, 1, 1, 0.",
    (a) => [
      "Distances = 1, 2, 3, 4, 5",
      "Votes = " + [1, 0, 1, 1, 0].slice(0, a).join(", "),
      "Positive fraction = sum / k",
      [1, 0, 1, 1, 0].slice(0, a).reduce((s, v) => s + v) / a,
    ],
    ".75",
    "Positive fraction for k = 4?",
  ],
  [
    "Use class-conditional independence as a baseline. Correlated predictors can exaggerate certainty. Compare calibrated logistic regression.",
    "Normalize Bayes scores",
    "π|prior probability|0.3|0.01|0.99|0.01",
    "E|observed evidence",
    "P|probability",
    "Use likelihoods 0.8 and 0.2. Divide the positive joint probability by total evidence.",
    (a) => [
      "P(+, E) = 0.8π = " + f(0.8 * a),
      "P(−, E) = 0.2(1−π) = " + f(0.2 * (1 - a)),
      "Posterior = positive joint / sum",
      (0.8 * a) / (0.8 * a + 0.2 * (1 - a)),
    ],
    ".8",
    "Posterior at equal priors?",
  ],
  [
    "Use margins for scaled, high-dimensional classes. Kernel fitting can require quadratic storage. Prefer logistic regression for direct probabilities.",
    "Hinge loss",
    "s|signed margin|0.5|-2|3|0.1",
    "y|label ±1",
    "f|decision score",
    "A correct sign is insufficient inside the unit margin. Penalize only its shortfall.",
    (a) => [
      "s = y f(x) = " + f(a),
      "Shortfall = " + f(1 - a),
      "Hinge = max(0, 1 − s)",
      Math.max(0, 1 - a),
    ],
    "0",
    "Hinge at margin 2?",
  ],
  [
    "Use interpretable thresholds and nonlinear rules. Deep trees memorize noise. Compare a pruned tree with a forest.",
    "Split gain",
    "p|positive share in left child|0.8|0|1|0.05",
    "G|Gini impurity",
    "Δ|impurity decrease",
    "Split a balanced parent equally into children with positive shares p and 1−p.",
    (a) => [
      "G(parent) = 0.5",
      "Both child impurities = 2p(1−p) = " + f(2 * a * (1 - a)),
      "Δ = parent − weighted children",
      0.5 - 2 * a * (1 - a),
    ],
    ".5",
    "Gain for pure children?",
  ],
  [
    "Average diverse trees for noisy tabular data. Correlated trees cap the gain. Choose a single tree when a transparent rule is essential.",
    "Variance of an average",
    "ρ|pairwise correlation|0.2|0|1|0.05",
    "T|tree count",
    "σ²|individual variance",
    "With T = 10 and σ² = 1, sum 10 variance terms and 90 ordered covariances. Divide by T².",
    (a) => [
      "Covariance sum = " + f(90 * a),
      "Var(mean) = (10 + 90ρ)/100",
      "This applies to mean scores, before thresholding.",
      0.1 + 0.9 * a,
    ],
    ".1",
    "Variance for independent trees?",
  ],
  [
    "Use compact groups in scaled Euclidean space. Outliers and curved shapes can mislead. Compare DBSCAN.",
    "Update one centroid",
    "x|third location|5|0|10|1",
    "μ|cluster center",
    "J|within-cluster squared error",
    "For fixed members 1, 3 and x, differentiate the sum of squared distances with respect to μ.",
    (a) => [
      "J′ = 6μ − 2(4 + x)",
      "Set J′ = 0. J″ = 6 > 0.",
      "μ = (4 + x)/3",
      (4 + a) / 3,
    ],
    "3",
    "Center when x = 5?",
  ],
  [
    "Compress centered measurements with linear structure. Variance need not predict labels. Compare manifold methods for curvature.",
    "Explained variance",
    "λ₁|largest eigenvalue|6|2|10|0.5",
    "λ₂|second eigenvalue",
    "S|sample covariance",
    "For a two-dimensional covariance matrix with λ₂ = 2, total variance equals the trace.",
    (a) => [
      "trace(S) = λ₁ + 2 = " + f(a + 2),
      "Keep the first axis.",
      "Retained fraction = λ₁ / trace(S)",
      a / (a + 2),
    ],
    ".75",
    "Fraction for eigenvalues 6 and 2?",
  ],
  [
    "Explore curved structure with local neighborhoods. Disconnected graphs undermine Isomap. Compare PCA against a linear baseline.",
    "Isomap graph distance",
    "d|second edge length|3|1|10|1",
    "D|shortest path distance",
    "k|neighborhood size",
    "Two candidate paths connect A to C. Compare A–B–C with A–D–C before double centering squared distances.",
    (a) => [
      "Via B = 2 + d = " + f(2 + a),
      "Via D = 4 + 3",
      "Minimum path length",
      Math.min(2 + a, 7),
    ],
    "7",
    "Shortest distance for d = 9?",
  ],
  [
    "Evaluate localization when ground-truth boxes are available. Occlusion hurts recall. Image classification alone cannot locate a face.",
    "Box overlap",
    "I|intersection area|40|0|100|5",
    "U|union area",
    "IoU|intersection over union",
    "Two boxes each have area 100. Subtract the double-counted intersection once.",
    (a) => ["U = 200 − I = " + (200 - a), "IoU = I / U", a / (200 - a)],
    "1",
    "IoU for identical boxes?",
  ],
  [
    "Model nonlinear interactions with sufficient data. Monitor validation loss for overfitting. Compare a simpler regularized baseline.",
    "Backpropagation",
    "h|tanh activation|0.5|-1|1|0.05",
    "v|output weight",
    "δ|output logit gradient",
    "With input 2, v = 1 and δ = 0.5, multiply local derivatives along one path.",
    (a) => [
      "tanh derivative = " + f(1 - a * a),
      "Gradient = δ v (1 − h²) × 2",
      1 - a * a,
    ],
    ".75",
    "Gradient at h = 0.5?",
  ],
  [
    "Use sequential feedback with a Markov state. Sparse rewards slow learning. Compare supervised prediction for fixed labeled examples.",
    "Temporal difference",
    "α|learning rate|0.3|0|1|0.05",
    "γ|discount factor",
    "Q|action value",
    "Take a nonterminal transition with reward 1, γ = 0.9, next maximum 4 and current Q = 2.",
    (a) => [
      "Target = 1 + 0.9 × 4 = 4.6",
      "Error = 4.6 − 2 = 2.6",
      "Q′ = 2 + 2.6α",
      2 + 2.6 * a,
    ],
    "4.6",
    "Updated Q with α = 1?",
  ],
];
const f = (n) => Number(n.toFixed(4));
export function reasoning(root, i, tab) {
  const rule = rules[i - 8];
  if (!rule || tab > 1) return;
  const [use, title, spec, b, c, why, calc, answer, question] = rule;
  const box = document.createElement("div");
  box.className = "research";
  if (tab === 0) {
    box.innerHTML =
      "<article><h3>When to use this algorithm</h3><p>" +
      use +
      '</p><a class="accent" href="#learn/' +
      i +
      '/1">Try the calculation →</a></article>';
    root.prepend(box);
    return;
  }
  const [sym, name, v, min, max, step] = spec.split("|");
  box.innerHTML = `<article><div class="eyebrow">Derivation lab / ${i - 7}</div><h3>${title}</h3>${[
    spec,
    b,
    c,
  ]
    .map((s) => {
      let [n, d] = s.split("|");
      return (
        "<details><summary>" + n + " · notation</summary>" + d + "</details>"
      );
    })
    .join(
      "",
    )}<p>${why}</p><label>${sym} · ${name}<input type=range min="${min}" max="${max}" step="${step}" value="${v}"></label><div class="duo"><div class="note"></div><div class="curve"></div></div><label>${question}<input type=number step=any placeholder="Enter a number"></label><button>Check answer</button> <span role=status></span></article>`;
  root.prepend(box);
  const slider = box.querySelector("input"),
    a = Array.from({ length: 101 }, (_, j) =>
      calc(+min + ((max - min) * j) / 100).at(-1),
    ),
    lo = Math.min(...a),
    hi = Math.max(...a),
    y = (z) => 104 - (92 * (z - lo)) / (hi - lo || 1);
  slider.oninput = () => {
    let x = +slider.value,
      lines = calc(x),
      result = lines.pop();
    box.querySelector(".note").innerHTML =
      sym +
      " = " +
      x +
      "<br>" +
      lines.join("<br>") +
      "<strong>" +
      f(result) +
      "</strong>";
    box.querySelector(".curve").innerHTML =
      `<svg viewBox="0 0 240 126"><polyline fill="none" stroke="var(--blue)" stroke-width="2" points="${a.map((z, j) => [12 + j * 2.1, y(z)].join(",")).join(" ")}"/><circle cx="${12 + (210 * (x - min)) / (max - min)}" cy="${y(result)}" r="5" fill="var(--mint)"/><text x="8" y="122" font-size="10" fill="currentColor">${sym} · ${min} to ${max} → result ${f(lo)} to ${f(hi)}</text></svg>`;
  };
  slider.oninput();
  box.querySelector("button").onclick = () =>
    (box.querySelector("[role=status]").textContent =
      Math.abs(box.querySelector("input[type=number]").valueAsNumber - answer) <
      0.001
        ? "Correct. Explain the intermediate step."
        : "Try the value in the question on the slider.");
}
export const pseudo = [
  "predict → compute residuals → descend along negative gradient",
  "logits → sigmoid → compute log loss and update → threshold",
  "measure distances → sort → retain k → vote",
  "estimate priors and likelihoods → add log scores → normalize",
  "check signed margin → apply hinge penalty → regularize",
  "enumerate candidate cuts → maximize impurity reduction → recurse",
  "resample rows → sample features per split → aggregate trees",
  "assign closest center → recompute means → repeat",
  "center → decompose covariance → project → reconstruct",
  "compute distances or neighbors → form embedding matrix → extract coordinates",
];

export function frameMath(id, frame, p, t) {
  const formula = {
    knn: "p̂ = positive votes / neighbors visited",
    bayes: "P(c | x) ∝ πc ∏ⱼ p(xⱼ | c)",
    svm: "hinge = max(0, 1 − y f(x))",
    tree: "gain = parent impurity − weighted child impurity",
    forest: "ensemble score = mean of tree scores",
    kmeans: "μⱼ = sum of assigned vectors / cluster size",
    pca: "component score = centered row · principal direction",
    manifold:
      "MDS uses centered squared distances. Isomap uses paths. LLE uses reconstruction weights.",
  };
  let rule = formula[id];
  if (frame.w && ["linear", "logistic"].includes(id)) {
    const [b, u, v] = frame.w;
    rule =
      "z = " +
      f(b) +
      " + (" +
      f(u) +
      ") × " +
      f(p.x) +
      " + (" +
      f(v) +
      ") × " +
      f(p.y) +
      " = " +
      f(b + u * p.x + v * p.y) +
      (id === "logistic" ? " · p = 1 / (1 + exp(−z))" : " · ŷ = z");
  }
  return rule
    ? '<div class="accent">Frame ' + (t + 1) + " · " + rule + "</div>"
    : "";
}
