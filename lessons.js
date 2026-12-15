import { line, dot } from "./visual.js";
const { exp, log2, sqrt, abs, cos, sin } = Math;
const sig = (x) => 1 / (1 + exp(-x)),
  H = (p) => (p <= 0 || p >= 1 ? 0 : -p * log2(p) - (1 - p) * log2(1 - p));
export const lessons = [
  [
    "Vectors & dot products",
    "A dot product measures alignment. For v = (3, x) and w = (1, 2), multiply matching entries and add. A zero result means perpendicular directions.",
    "v · w = 3 + 2x",
    (x) => 3 + 2 * x,
    "At x = 2, what is the dot product?",
    7,
    "3 × 1 + 2 × 2 = 7.",
  ],
  [
    "Matrices & eigenvectors",
    "A matrix acts on a vector. A diagonal matrix with entries 2 and 3 maps (x, 1) to (2x, 3). The horizontal basis vector retains its direction.",
    "First output coordinate = 2x",
    (x) => 2 * x,
    "What is the eigenvalue on the horizontal axis?",
    2,
    "Multiplying (1, 0) gives (2, 0), twice the input.",
  ],
  [
    "Derivatives & gradients",
    "Slope describes local change. Subtract x² from (x+h)² and divide by h. As h approaches zero, 2x+h approaches 2x.",
    "d(x²)/dx = 2x",
    (x) => 2 * x,
    "Find the slope at x = −2.",
    -4,
    "Substitute −2 into 2x.",
  ],
  [
    "Probability & Bayes",
    "A positive test has likelihood 0.8 for class A and 0.2 otherwise. Weight each likelihood by its prior probability and normalize. Here x is the prior for A.",
    "P(A | +) = 0.8x / (0.8x + 0.2(1−x))",
    (x) => (4 * x) / (1 + 3 * x),
    "What is the posterior for a prior of 0.5?",
    0.8,
    "0.4 / (0.4 + 0.1) = 0.8.",
    1,
  ],
  [
    "Variance & scaling",
    "Center observations before measuring spread. Standardization divides the centered value by the training standard deviation. Fit these constants before using held-out data.",
    "z = (x − 1) / 2",
    (x) => (x - 1) / 2,
    "Find z when x = 3.",
    1,
    "(3 − 1) / 2 = 1.",
  ],
  [
    "Entropy & information gain",
    "Entropy measures uncertainty in bits. For a binary target, a balanced split of labels has maximum uncertainty. A tree seeks the largest decrease in weighted child entropy.",
    "H(x) = −x log₂ x − (1−x) log₂(1−x)",
    H,
    "How many bits at x = 0.5?",
    1,
    "Two terms of 0.5 bits each sum to 1.",
    1,
  ],
  [
    "Gradient descent",
    "To minimize the square loss, move against its derivative. With step size 0.1 the distance to zero shrinks by 20% per update. Try a second dimension in Loss Landscape.",
    "x next = x − 0.1 × 2x",
    (x) => 0.8 * x,
    "Starting at 2, where do you land after one step?",
    1.6,
    "2 − 0.4 = 1.6.",
  ],
  [
    "ML foundations",
    "Supervised learning predicts labels from features. Unsupervised learning searches for structure. Compare candidates on validation data, then test the selected model once. For true target 2, inspect the squared error of prediction x.",
    "Error = (x − 2)²",
    (x) => (x - 2) ** 2,
    "What is the squared error of prediction −1?",
    9,
    "The residual is −3, so its square is 9.",
  ],
  [
    "Linear Regression",
    "Fit a line through the origin by reducing mean squared error. The four training pairs are (1,2), (2,4), (3,5), (4,8). The slope update uses the average derivative of squared residuals.",
    "w ← w − η · mean[2x(wx−y)]",
    null,
    "For w = 2, what does the model predict at x = 3?",
    6,
    "Multiply slope 2 by feature 3.",
  ],
  [
    "Logistic Regression",
    "Convert a linear score to a class probability with the sigmoid function. A probability threshold of 0.5 places the boundary at score zero. Changing the threshold changes the predicted label.",
    "P(y=1) = 1 / (1 + exp(−x))",
    sig,
    "What is the probability at score 0?",
    0.5,
    "exp(0) = 1, so the denominator is 2.",
  ],
  [
    "k-Nearest Neighbors",
    "For a new point, sort training examples by Euclidean distance and count votes among the closest k. A larger neighborhood smooths local fluctuations. Scale features before measuring distances.",
    "d = √((x₁−x₂)² + (y₁−y₂)²)",
    null,
    "Distance from (0, 0) to (3, 4)?",
    5,
    "√(9 + 16) = 5.",
  ],
  [
    "Naive Bayes",
    "Assume features are conditionally independent given the class. Multiply their likelihood ratios by the prior odds. Here the ratios are 2 and 3, and x is the prior.",
    "Posterior = 6x / (6x + 1 − x)",
    (x) => (6 * x) / (1 + 5 * x),
    "What are the posterior odds for equal priors?",
    6,
    "Prior odds of 1 multiply by 2 and 3.",
    1,
  ],
  [
    "Support Vector Machines",
    "A linear SVM balances margin width with penalties for violations. For signed margin x, the hinge loss vanishes when the point is correctly classified with margin at least one.",
    "Hinge = max(0, 1−x)",
    (x) => Math.max(0, 1 - x),
    "Hinge loss for margin −2?",
    3,
    "1 − (−2) = 3.",
  ],
  [
    "Decision Trees",
    "A tree partitions observations with tests. This stump predicts 0 for values below 1 and 1 for all other values. More splits increase flexibility and can overfit small datasets.",
    "Prediction = 1[x ≥ 1]",
    (x) => +(x >= 1),
    "At x = 1, which class wins?",
    1,
    "The greater-than-or-equal test includes 1.",
  ],
  [
    "Random Forest",
    "Forests train trees on resampled observations and random feature subsets. Inspect a simplified vote from three stumps with thresholds −1, 0 and 2. The curve shows the fraction voting positive.",
    "Vote share = (1[x≥−1] + 1[x≥0] + 1[x≥2])/3",
    (x) => [-1, 0, 2].filter((t) => x >= t).length / 3,
    "How many trees vote positive at 1?",
    2,
    "The thresholds −1 and 0 are met.",
  ],
  [
    "k-Means",
    "Alternate between assigning points to their nearest center and moving each center to its assigned mean. Inspect one-dimensional clustering on the sample values shown. Initialization can change the final partition.",
    "Center = sum of assigned values / count",
    null,
    "Mean of 1, 2 and 6?",
    3,
    "(1 + 2 + 6) / 3 = 3.",
  ],
  [
    "PCA",
    "Principal components are orthogonal directions of maximal remaining variance. For centered samples (−2,−1), (0,0), (2,1), rotate the direction x in radians and inspect population variance after projection.",
    "Variance = 2(2 cos x + sin x)² / 3",
    (x) => (2 * (2 * cos(x) + sin(x)) ** 2) / 3,
    "Total variance for eigenvalues 3 and 1?",
    4,
    "Sum the eigenvalues.",
  ],
  [
    "Manifold Learning",
    "On the unit circle, walking along the surface between angles 0 and x costs |x| for angles up to π. A straight chord cuts through the interior. Isomap approximates surface distances using a neighborhood graph.",
    "Chord = 2 |sin(x / 2)|",
    (x) => 2 * abs(sin(x / 2)),
    "Chord length between opposite points on the unit circle?",
    2,
    "The chord is the diameter.",
  ],
  [
    "Face Detection",
    "A detector proposes bounding boxes. Intersection over union measures agreement with a labeled box. Here two unit squares share vertical alignment and differ horizontally by x. This exercise evaluates boxes only.",
    "IoU = (1−x) / (1+x)",
    (x) => (1 - x) / (1 + x),
    "IoU for identical boxes?",
    1,
    "Intersection and union have equal area.",
    1,
  ],
  [
    "Neural Networks",
    "A neuron combines inputs and a bias before applying a nonlinear activation. This example uses a weight of 2, bias −1 and a rectified linear activation.",
    "ReLU(2x−1) = max(0,2x−1)",
    (x) => Math.max(0, 2 * x - 1),
    "Output at x = 2?",
    3,
    "The weighted sum is 4 − 1.",
  ],
  [
    "Reinforcement Learning",
    "An agent estimates future rewards. With reward 1 and discount factor 0.9, vary the best next-state value x and inspect the one-step Q-learning target.",
    "Target = 1 + 0.9x",
    (x) => 1 + 0.9 * x,
    "Target for next value 2?",
    2.8,
    "Add 1 to 0.9 × 2.",
  ],
];
export function lesson(root, i, pass) {
  const [name, desc, eq, fn, question, answer, why, unit] = lessons[i],
    q = (s) => root.querySelector(s),
    lo = unit ? 0 : -3,
    hi = unit ? 1 : 3;
  root.innerHTML =
    "<p>" +
    desc +
    '</p><div class="split"><article><canvas class="plot" width="760" height="385"></canvas><output></output><div class="row"><button class="primary" id="play">Play</button><button id="step">Step</button><button id="reset">Reset</button><a class="accent" href="#loss">Optimization lab</a></div></article><article><h3>Model X-ray</h3><pre>' +
    eq +
    '</pre><label id="param"></label><input aria-labelledby="param" type="range"><h3>Check your understanding</h3><p>' +
    question +
    '</p><form><input type="number" step="any" required placeholder="Your answer" aria-label="Answer"> <button>Check</button></form><p id="result" aria-live="polite"></p><a class="accent" href="#' +
    (i + 1 < lessons.length ? "learn/" + (i + 1) : "profile") +
    '">Continue →</a></article></div>';
  const el = q("canvas"),
    c = el.getContext("2d"),
    slider = q("[type=range]"),
    blue = "#66acff",
    mint = "#41e4ce",
    pink = "#ff97b5";
  let [label, min, max, step, value] = fn
    ? ["Input x", lo, hi, 0.01, unit ? 0.5 : 1]
    : i === 8
      ? ["Learning rate", 0.005, 0.12, 0.005, 0.025]
      : i === 10
        ? ["Neighbors k", 1, 9, 2, 3]
        : ["Clusters k", 2, 4, 1, 2];
  Object.assign(slider, { min, max, step, value });
  let n = 0,
    timer,
    query = [360, 180];
  const sample = [
    [110, 90],
    [180, 240],
    [300, 127],
    [350, 265],
    [409, 190],
    [467, 100],
    [480, 280],
    [540, 130],
    [610, 215],
  ];
  function draw() {
    let x = +slider.value,
      text = "";
    q("#param").textContent = label + " = " + x;
    c.clearRect(0, 0, 760, 385);
    c.fillStyle = document.body.classList.contains("light")
      ? "#102348"
      : "white";
    c.font = "17px monospace";
    for (let j = 0; j < 760; j += 40)
      line(
        c,
        [j, 0],
        [j, 385],
        document.body.classList.contains("light") ? "#dce5f1" : "#182845",
      );
    for (let j = 0; j < 385; j += 40)
      line(
        c,
        [0, j],
        [760, j],
        document.body.classList.contains("light") ? "#dce5f1" : "#182845",
      );
    if (fn) {
      let xs = Array.from(
          { length: 401 },
          (_, j) => lo + ((hi - lo) * j) / 400,
        ),
        ys = xs.map(fn),
        low = Math.min(0, ...ys),
        high = Math.max(1, ...ys),
        pt = (x, y) => [
          55 + ((x - lo) * 660) / (hi - lo),
          335 - (295 * (y - low)) / (high - low),
        ];
      line(c, pt(lo, 0), pt(hi, 0), "#859ab5");
      line(c, pt(0, low), pt(0, high), "#859ab5");
      xs.slice(1).forEach((v, j) =>
        line(
          c,
          pt(xs[j], ys[j]),
          pt(v, fn(v)),
          document.body.classList.contains("light") ? "#254bc5" : blue,
          3,
        ),
      );
      dot(c, pt(x, fn(x)), 8, mint);
      text = "x = " + x + "   →   output = " + fn(x).toFixed(4);
      c.fillText(lo, 50, 366);
      c.fillText(hi, 706, 366);
      c.fillText(high.toFixed(1), 4, 32);
      c.fillText(low.toFixed(1), 4, 340);
    } else if (i === 8) {
      let w = 0,
        data = [
          [1, 2],
          [2, 4],
          [3, 5],
          [4, 8],
        ],
        pt = (a, b) => [55 + a * 150, 340 - b * 31];
      for (let j = 0; j < n; j++)
        w -= (x * data.reduce((s, [a, b]) => s + 2 * a * (w * a - b), 0)) / 4;
      line(c, pt(0, 0), pt(4.5, 4.5 * w), mint, 4);
      data.forEach(([a, b]) => {
        line(c, pt(a, b), pt(a, a * w), pink, 2);
        dot(c, pt(a, b), 7, blue);
        c.fillText([a, b].join(", "), ...pt(a, b + 0.55));
      });
      text =
        "Step " +
        n +
        " · slope " +
        w.toFixed(4) +
        " · MSE " +
        (data.reduce((s, [a, b]) => s + (a * w - b) ** 2, 0) / 4).toFixed(4);
    } else if (i === 10) {
      let distance = (p) => Math.hypot(p[0] - query[0], p[1] - query[1]),
        near = [...sample]
          .sort((a, b) => distance(a) - distance(b))
          .slice(0, x),
        votes = near.filter((p) => p[0] < 400).length;
      near.forEach((p) => line(c, p, query, "white"));
      sample.forEach((p) => dot(c, p, 10, p[0] < 400 ? blue : pink));
      dot(c, query, 9, "white");
      text =
        "Tap to move the query · blue " +
        votes +
        " vs pink " +
        (x - votes) +
        " → " +
        (votes > x / 2 ? "Blue" : "Pink");
    } else {
      let data = [1, 2, 3, 4, 10, 11, 13, 18, 19, 20],
        centers = data.slice(0, x),
        assign = (v) =>
          centers
            .map((a) => abs(a - v))
            .reduce((best, d, j, arr) => (d < arr[best] ? j : best), 0),
        colors = [mint, pink, blue, "#ffe172"];
      for (let j = 0; j < n; j++)
        centers = centers.map((a, k) => {
          let g = data.filter((v) => assign(v) === k);
          return g.length ? g.reduce((s, b) => s + b) / g.length : a;
        });
      data.forEach((v) => {
        dot(c, [36 + 33 * v, 215], 9, colors[assign(v)]);
        c.fillText(v, 30 + 33 * v, 252);
        line(
          c,
          [36 + 33 * v, 215],
          [36 + 33 * centers[assign(v)], 115],
          colors[assign(v)],
        );
      });
      centers.forEach((v, k) => dot(c, [36 + 33 * v, 115], 13, colors[k]));
      text =
        "Step " +
        n +
        " · centers " +
        centers.map((v) => v.toFixed(2)).join(" / ");
    }
    q("output").textContent = text;
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    q("#play").textContent = "Play";
  }
  function next() {
    n++;
    if (fn)
      slider.value = +slider.value >= hi ? lo : +slider.value + (hi - lo) / 100;
    if (i === 10) slider.value = +slider.value === 9 ? 1 : +slider.value + 2;
    draw();
    if (n >= 100) pause();
  }
  q("#play").onclick = () => {
    if (timer) return pause();
    n %= 100;
    timer = setInterval(next, fn ? 55 : i === 8 ? 260 : 800);
    q("#play").textContent = "Pause";
  };
  q("#step").onclick = () => {
    pause();
    next();
  };
  q("#reset").onclick = () => {
    pause();
    slider.value = value;
    n = 0;
    query = [360, 180];
    draw();
  };
  slider.oninput = () => {
    pause();
    draw();
  };
  if (i === 10)
    el.onclick = (e) => {
      query = [
        (760 * e.offsetX) / el.clientWidth,
        (385 * e.offsetY) / el.clientHeight,
      ];
      draw();
    };
  q("form").onsubmit = (e) => {
    e.preventDefault();
    let ok = abs(+q("[type=number]").value - answer) < 0.0001;
    if (ok) pass();
    q("#result").textContent = ok ? "Correct! " + why : "Try again. " + eq;
  };
  draw();
  window.addEventListener("repaint", draw);
  return () => {
    window.removeEventListener("repaint", draw);
    pause();
  };
}
