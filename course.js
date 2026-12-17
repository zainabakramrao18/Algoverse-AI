import { reasoning } from "./reasoning.js";
import { tutorial } from "./science/tutorial.js";
import { links } from "./science/applied.js";
import { guide } from "./science/guide.js";
import { lab } from "./science/lab.js";
import { detector } from "./science/face.js";
import { workshops } from "./workshop.js";
import { cases, examples } from "./cases.js";
import katex from "katex";
import "katex/dist/katex.min.css";
import { lessons, lesson } from "./lessons.js";
import { book, modules } from "./book.js";
import { studio } from "./studio.js";
import { controls } from "./models.js";
import { record, events, complete, progress } from "./account.js";
const math = String.raw;
const equations = [
  math`v^Tw=\sum_j v_jw_j`,
  math`Av=\lambda v`,
  math`\nabla f=(\partial_x f,\partial_y f)`,
  math`P(A|E)=\frac{P(E|A)P(A)}{P(E)}`,
  math`z=\frac{x-\mu}{\sigma}`,
  math`H=-\sum_j p_j\log_2 p_j`,
  math`w_{t+1}=w_t-\eta\nabla L(w_t)`,
  math`\mathrm{MSE}=\frac1n\sum_i(y_i-\hat y_i)^2`,
  math`\hat y=b+wx,\quad w=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sum_i(x_i-\bar x)^2}`,
  math`p=\frac{1}{1+e^{-(w^Tx+b)}}`,
  math`\hat c=\arg\max_c\sum_{i\in N_k(q)}\mathbf1[y_i=c]`,
  math`P(c|x)\propto\pi_c\prod_j P(x_j|c)`,
  math`\frac12\|w\|^2+C\sum_i\max(0,1-y_i f(x_i))`,
  math`G=1-\sum_c p_c^2`,
  math`\hat p=\frac1T\sum_{t=1}^T\mathbf1[h_t(x)=1]`,
  math`J=\sum_i\|x_i-\mu_{c_i}\|^2`,
  math`Sv=\lambda v,\quad S=\frac{X^TX}{n-1}`,
  math`B=-\frac12 H D^{\circ 2}H,\quad H=I-\frac1n\mathbf1\mathbf1^T`,
  math`\mathrm{IoU}=\frac{|A\cap B|}{|A\cup B|}`,
  math`\frac{\partial L}{\partial W_{ji}}=(o-y)v_j(1-h_j^2)x_i`,
  math`Q(s,a)\gets Q(s,a)+\alpha[r+\gamma\max_b Q(s',b)-Q(s,a)]`,
];
const concepts = [
  "Which operation produces a scalar?|Dot product|Vector addition|Matched components multiply and sum.",
  "Which value must be nonzero in an eigenpair?|Eigenvector|Eigenvalue|Zero is a valid eigenvalue of a singular matrix.",
  "Which direction gives the steepest local decrease?|Negative gradient|Positive gradient|The first-order dot product must be as negative as possible.",
  "Which term normalizes a posterior?|Evidence|Prior alone|All possible explanations contribute to the denominator.",
  "Where should scaling parameters be learned?|Training split|Entire table|Held-out measurements would leak information.",
  "Which node has zero entropy?|Pure node|Balanced binary node|A certain outcome has zero surprise.",
  "Which quantity sets update size for a fixed gradient?|Learning rate|Training label count alone|The rate multiplies the gradient.",
  "Which split tunes model settings?|Validation|Final test|Reserve the test split for an independent estimate.",
  "What is the fitted mean at x=0?|Intercept|Slope|Multiplication by zero removes the slope term.",
  "What does raising the cutoff usually reduce?|Number predicted positive|Fitted coefficients|The threshold acts after fitting.",
  "What happens as k approaches the sample count?|Votes become global|Votes become more local|The neighborhood covers nearly every example.",
  "What is assumed independent given class?|Features|Class and all evidence|The conditional joint likelihood factors by feature.",
  "Which points incur hinge loss?|Signed margin below one|Signed margin above one|Loss clips negative values to zero.",
  "Why weight child impurity?|Children differ in size|All children are equally large|Each record should carry equal weight.",
  "Why randomize feature selection?|Reduce correlation|Guarantee identical trees|Correlated errors survive averaging.",
  "What minimizes squared distance for a fixed group?|Mean|Most frequent value|Setting the derivative to zero gives the centroid.",
  "What determines the first axis?|Largest covariance eigenvalue|Smallest variance|The unit direction maximizes projected variance.",
  "Which method uses graph shortest paths?|Isomap|Classical MDS alone|Graph distances approximate paths along the surface.",
  "Which quantity measures box overlap?|IoU|Class confidence|Confidence does not specify geometric agreement.",
  "Why use nonlinear hidden units?|Learn curved boundaries|Merge layers into one affine map|Affine maps alone compose into another affine map.",
  "What is future value after termination?|Zero|Maximum previous reward|The return contains no further steps.",
].map((s) => s.split("|"));
const refs = [
  "Mathematics for Machine Learning · Deisenroth, Faisal & Ong",
  "https://mml-book.github.io/",
  "An Introduction to Statistical Learning · James et al.",
  "https://www.statlearning.com/",
  "Dive into Deep Learning · Zhang et al.",
  "https://d2l.ai/",
  "Reinforcement Learning · Sutton & Barto",
  "https://incompleteideas.net/book/the-book-2nd.html",
];
export const tabs = [
  "Learn",
  "Mathematics",
  "2D Animation",
  "3D Animation",
  "Simulation",
  "What-If Analysis",
  "Digital Artifacts",
  "Python Code",
  "Assessment",
  "References",
];
const url = (i, t = 0) => "#learn/" + i + "/" + t;
const section = (title, content) =>
  "<h3>" + title + "</h3><p>" + content + "</p>";
const prerequisite = [
  7, 0, 0, 7, 0, 3, 2, 0, 4, 3, 0, 3, 0, 5, 13, 0, 1, 16, 7, 2, 7,
];
const names = lessons.map((l) => l[0]);
const topics = [
  "Continuous target",
  "Binary outcome",
  "Local vote",
  "Conditional evidence",
  "Margin",
  "Recursive split",
  "Bootstrap ensemble",
  "Centroid",
  "Variance axis",
  "Neighborhood geometry",
  "Bounding box",
  "Hidden activation",
  "Delayed reward",
];
const pythonLib = [
  "numpy.dot",
  "numpy.linalg.eigh",
  "numpy.gradient",
  "scipy.stats.binom",
  "numpy.std",
  "scipy.stats.entropy",
  "scipy.optimize.minimize",
  "sklearn.model_selection.train_test_split",
  "sklearn.linear_model.LinearRegression",
  "sklearn.linear_model.LogisticRegression",
  "sklearn.neighbors.KNeighborsClassifier",
  "sklearn.naive_bayes.GaussianNB",
  "sklearn.svm.SVC",
  "sklearn.tree.DecisionTreeClassifier",
  "sklearn.ensemble.RandomForestClassifier",
  "sklearn.cluster.KMeans",
  "sklearn.decomposition.PCA",
  "sklearn.manifold.Isomap",
  "torchvision.ops.box_iou",
  "sklearn.neural_network.MLPRegressor",
  "gymnasium.make",
];
function coding(root, i) {
  const code = book[i][7];
  root.innerHTML =
    '<h3>Python laboratory</h3><p>Edit this worked computation. The first run downloads Pyodide in a sandboxed frame. Only standard Python is loaded. Set a new input, predict the output and check your calculation.</p><textarea rows="12" spellcheck="false" aria-label="Python source"></textarea><div class="row"><button class="primary">Run Python</button><button>Reset</button><button>Download .py</button></div><pre aria-live="polite"></pre>' +
    section("Related library", pythonLib[i]) +
    (i >= 8
      ? "<h3>Vectorized update · reference fragment</h3><pre id=fragment></pre>"
      : "");
  if (i >= 8) {
    root.querySelector("#fragment").textContent = cases[i - 8][4];
    root.insertAdjacentHTML(
      "beforeend",
      '<h3>Library example</h3><p>Run this separate example in a local Python environment with the imported packages installed.</p><pre id="lib"></pre>',
    );
    root.querySelector("#lib").textContent = examples[i - 8];
  }
  let editor = root.querySelector("textarea"),
    out = root.querySelector("pre"),
    [run, reset, download] = root.querySelectorAll("button"),
    frame,
    timer;
  function stop() {
    frame?.remove();
    clearTimeout(timer);
    run.disabled = false;
  }
  const listener = (e) => {
    if (
      frame &&
      e.source === frame.contentWindow &&
      typeof e.data === "string"
    ) {
      out.textContent = e.data;
      stop();
    }
  };
  window.addEventListener("message", listener);
  editor.value = code;
  reset.onclick = () => {
    stop();
    editor.value = code;
    out.textContent = "";
  };
  download.onclick = () => {
    let a = document.createElement("a");
    a.download = "lesson-" + (i + 1) + ".py";
    a.href =
      "data:text/plain;charset=utf-8," + encodeURIComponent(editor.value);
    a.click();
  };
  run.onclick = () => {
    stop();
    run.disabled = true;
    out.textContent = "Starting Python…";
    frame = document.createElement("iframe");
    frame.hidden = true;
    frame.sandbox = "allow-scripts";
    frame.srcdoc =
      '<script src="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js"></script><script>(async()=>{try{let s=[],py=await loadPyodide({stdout:x=>s.push(x)});await py.runPythonAsync(decodeURIComponent("' +
      encodeURIComponent(editor.value) +
      '"));parent.postMessage(s.join("\\n")||"Completed.","*")}catch(e){parent.postMessage(String(e),"*")}})()</script>';
    root.append(frame);
    timer = setTimeout(() => {
      stop();
      out.textContent =
        "Runtime unavailable or timed out. Download the example to run locally.";
    }, 45000);
  };
  return () => {
    stop();
    window.removeEventListener("message", listener);
  };
}
function assessment(root, i) {
  let l = lessons[i],
    b = book[i],
    questions = [concepts[i]];
  if (i >= 8) {
    const other = 8 + ((i - 7) % 13);
    for (const [prompt, a, d, why] of [
      [
        "Which idea is central to " + l[0] + "?",
        topics[i - 8],
        topics[other - 8],
        b[1],
      ],
      [
        "Which setting does the chapter experiment vary?",
        controls[i - 8][0],
        controls[other - 8][0],
        controls[i - 8][6],
      ],
      [
        "Which limitation applies to the method as described?",
        b[3].split(". ")[1],
        book[other][3].split(". ")[1],
        b[3],
      ],
      [
        "Which worked example directly applies this chapter’s rule?",
        b[4],
        book[other][4],
        b[6],
      ],
    ])
      questions.push([prompt, a, d, why]);
  }
  const nums = [l.slice(4, 7), b.slice(4, 7)];
  if (i >= 8)
    nums.push(
      [
        ["At slope 3 and intercept 2, predict at x=4.", 14, "2+3×4=14."],
        ["Probability at odds 1 to 4?", 0.2, "1/(1+4)=0.2."],
        ["Distance from (1,1) to (4,5)?", 5, "The displacement is (3,4)."],
        [
          "Prior odds 3, likelihood ratio 2. Posterior odds?",
          6,
          "Multiply 3 by 2.",
        ],
        ["Hinge loss at margin 0.4?", 0.6, "1−0.4=0.6."],
        ["Gini for a balanced binary node?", 0.5, "1−0.25−0.25=0.5."],
        ["Positive vote share for 7 of 10 trees?", 0.7, "7/10=0.7."],
        [
          "Squared error for value 5 and center 2?",
          9,
          "Square their difference.",
        ],
        ["Variance share of 4 for eigenvalues 4 and 1?", 0.8, "4/(4+1)=0.8."],
        ["Path length for edges 1,3,4?", 8, "Sum the three lengths."],
        [
          "IoU with no overlap and positive box areas?",
          0,
          "Intersection area is zero.",
        ],
        ["ReLU of −3?", 0, "Negative inputs map to zero."],
        [
          "Terminal reward 5. What is the target?",
          5,
          "No future value is added.",
        ],
      ][i - 8],
    );
  const all = [...questions, ...nums];
  root.innerHTML =
    "<h3>Knowledge check</h3><p>Submit all answers. A score of 80% records a pass. Round numerical answers to three decimals where needed.</p><form>" +
    all
      .map(
        ([prompt, a, d], j) =>
          "<fieldset><legend>" +
          (j + 1) +
          ". " +
          prompt +
          "</legend>" +
          (j < questions.length
            ? ((i + j) % 2 ? [d, a] : [a, d])
                .map(
                  (v) =>
                    '<label><input required type="radio" name="q' +
                    j +
                    '" value="' +
                    (v === a ? 1 : 0) +
                    '"> ' +
                    v +
                    "</label>",
                )
                .join("")
            : '<input required aria-label="Answer ' +
              (j + 1) +
              '" type="number" step="any" name="q' +
              j +
              '">') +
          "<p></p></fieldset>",
      )
      .join("") +
    '<button class="primary">Grade assessment</button><output></output></form>' +
    section(
      "Practical assignment",
      "Change " +
        (controls[i - 8]?.[0] || "the formula input") +
        " twice. Explain the change using the derivative or decision rule. Reproduce one calculation in Python. Submit a short report including the starting data, your result and one counterexample to the model assumptions.",
    );
  root.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let count = 0;
    const form = new FormData(e.target);
    root.querySelectorAll("fieldset p").forEach((p, j) => {
      let v = +form.get("q" + j),
        ok = j < questions.length ? v === 1 : Math.abs(v - all[j][1]) < 0.0006;
      if (ok) count++;
      p.textContent =
        (ok ? "Correct. " : "Review. ") + all[j][1] + " · " + all[j].at(-1);
    });
    let passed = count / all.length >= 0.8;
    root.querySelector("output").textContent =
      count +
      " / " +
      all.length +
      (passed ? " · Passed" : " · Review your answers and try again");
    record(i, "quiz", { count, total: all.length });
    if (passed) complete(i);
  };
}
export function chapter(main, i) {
  let tab = +location.hash.split("/")[2] || 0,
    l = lessons[i],
    b = book[i],
    core = i >= 8,
    available = tabs.map((_, j) => j).filter((j) => core || j < 3 || j >= 7);
  if (!available.includes(tab)) tab = 0;
  let mine = events().filter((e) => e.lesson === i),
    done = new Set(
      mine.filter((e) => e.kind === "section").map((e) => e.payload),
    ),
    marked = mine.find((e) => e.kind === "bookmark")?.payload;
  main.innerHTML =
    '<div class="wrap textbook"><div class="row"><a class="accent" href="#academy">Academy</a> / MATH 461 / Chapter ' +
    (i + 1) +
    '</div><div class="title"><h2>' +
    l[0] +
    '</h2><button id="bookmark">' +
    (marked ? "Bookmarked" : "Bookmark") +
    '</button></div><div class="reader"><aside><small>' +
    done.size +
    " of " +
    available.length +
    ' sections studied</small><progress max="' +
    available.length +
    '" value="' +
    done.size +
    '"></progress>' +
    available
      .map(
        (j) =>
          '<a class="' +
          (tab === j ? "current" : "") +
          '" href="' +
          url(i, j) +
          '">' +
          (done.has(j) ? "✓ " : String(j + 1).padStart(2, "0") + "　") +
          tabs[j] +
          "</a>",
      )
      .join("") +
    '</aside><div class="page"><div class="eyebrow">' +
    tabs[tab] +
    " · " +
    Math.max(
      1,
      Math.ceil(
        (b.join(" ") + l[1] + (cases[i - 8]?.join(" ") || "")).split(/\s+/)
          .length / 180,
      ),
    ) +
    ' min chapter read</div><a class="accent" href="#proofs/' + i + '">Derivation and practice →</a><section id="content"></section><hr><div class="row"><button id="studied">' +
    (done.has(tab) ? "Section studied ✓" : "Mark section studied") +
    '</button><a class="accent" href="' +
    url(i, available[available.indexOf(tab) + 1] ?? 0) +
    '">Next section →</a></div><details><summary>Personal notes</summary><textarea aria-label="Personal notes" maxlength="3000"></textarea><button id="note">Save note</button></details><div class="title"><a href="' +
    (i ? url(i - 1) : "#academy") +
    '">← Previous lesson</a><a href="' +
    (i < 20 ? url(i + 1) : "#profile") +
    '">Next lesson →</a></div></div></div></div>';
  const q = (s) => main.querySelector(s),
    root = q("#content");

  q("#bookmark").onclick = (e) => {
    record(i, "bookmark", (marked = !marked));
    e.target.textContent = marked ? "Bookmarked" : "Bookmark";
  };
  q("#studied").onclick = (e) => {
    if (!done.has(tab)) {
      record(i, "section", tab);
      done.add(tab);
      q("progress").value = done.size;
      q("aside small").textContent =
        done.size + " of " + available.length + " sections studied";
      e.target.textContent = "Section studied ✓";
    }
  };
  q("details textarea").value =
    mine.find((e) => e.kind === "note")?.payload || "";
  q("#note").onclick = (e) => {
    record(i, "note", q("details textarea").value);
    e.target.textContent = "Saved";
  };
  if (tab >= 2 && tab <= 4 && i >= 8 && i <= 17)
    return lab(root, i, tab, (data) => record(i, "experiment", data));
  if (i === 18 && [2, 4].includes(tab)) return detector(root);
  const equation =
    '<div class="equation">' +
    katex.renderToString(equations[i], { displayMode: true }) +
    "</div>";
  if (tab === 0)
    root.innerHTML =
      section(b[0], b[1]) +
      (!core
        ? '<a class=accent href="#workbench/' +
          [0, 3, 13, 6, 9, 8, 18, 16][i] +
          '">Open mathematical workbench →</a>'
        : "") +
      '<p>Review first · <a class="accent" href="' +
      url(prerequisite[i]) +
      '">' +
      names[prerequisite[i]] +
      "</a></p>" +
      section(
        "Beginner · build intuition",
        i === 8
          ? "Simple regression uses one feature. Multiple regression assigns a separate coefficient to each feature. A coefficient describes the change associated with a unit increase while holding the others fixed."
          : l[1],
      ) +
      equation +
      (modules[i] || [])
        .map(
          ([a, b]) =>
            "<details><summary>" + a + "</summary><p>" + b + "</p></details>",
        )
        .join("") +
      section("Intermediate · follow the calculation", b[2]) +
      tutorial(i) +
      (core
        ? section(cases[i - 8][0], cases[i - 8][1]) +
          section("Training and prediction", cases[i - 8][2]) +
          section(guide[i - 8][0], guide[i - 8][1]) +
          section("Read the visualization", guide[i - 8][2]) +
          '<a class=accent href="' +
          url(i, 2) +
          '">Test this in the lab →</a>' +
          section("Strengths and limits", guide[i - 8][3])
        : "") +
      section("Advanced · test the assumptions", b[3]) +
      (core ? section("Design an experiment", cases[i - 8][3]) : "") +
      '<a class="btn primary" href="' +
      url(i, 1) +
      '">Work through examples →</a>';
  else if (tab === 1)
    root.innerHTML =
      section("Derivation", b[2]) +
      equation +
      (i === 8
        ? section(
            "Optimization and evaluation",
            "For each prediction subtract the target. Multiply this error by 2 and average for the bias gradient. Multiply by the corresponding feature before averaging for each slope gradient. Subtract η times each gradient simultaneously. RMSE is the square root of mean squared error and shares the target units. For a nonconstant target R² equals one minus the sum of squared residuals divided by the sum of squared deviations from the observed mean. A value below zero means the predictions lose to that constant mean.",
          )
        : "") +
      section("Worked example 01", l[4] + " " + l[6]) +
      section("Worked example 02", b[4] + " " + b[6]) +
      (core
        ? section(workshops[i - 8][0], workshops[i - 8][1]) +
          "<p>" +
          workshops[i - 8][2] +
          "</p><p>" +
          workshops[i - 8][3] +
          "</p>"
        : "") +
      section("Try it yourself", controls[i - 8]?.[6] || l[2]);
  else if (tab === 7) return coding(root, i);
  else if (tab === 8) assessment(root, i);
  else if (tab === 9) {
    let j = i < 7 || i === 17 ? 0 : i === 20 ? 6 : i >= 18 ? 4 : 2;
    root.innerHTML =
      '<h3>Further reading</h3><p><a class="accent" href="' +
      refs[j + 1] +
      '">' +
      refs[j] +
      " ↗</a></p>" +
      (i === 17
        ? '<a class="accent" href="https://scikit-learn.org/stable/modules/manifold.html">Manifold learning · scikit-learn ↗</a>'
        : "") +
      section(
        "Reading question",
        "How would the authors justify this assumption? " + b[3],
      );
  } else if (core)
    return studio(root, i, tab, (data) => record(i, "experiment", data));
  else return lesson(root, i, () => {});
  reasoning(root, i, tab);
}
export function catalog(main, page) {
  let gallery = page === "artifacts",
    target =
      {
        artifacts: 6,
        animations: 2,
        simulations: 4,
        whatif: 5,
        python: 7,
        assessments: 8,
      }[page] || 0;
  main.innerHTML =
    '<section class="wrap"><div class="eyebrow">MATH 461 · ' +
    (gallery ? "Applications" : "Learning roadmap") +
    '</div><h2 style="margin:20px 0">' +
    ({
      artifacts: "Digital Artifacts",
      animations: "Animation Studio",
      simulations: "Simulation Laboratory",
      whatif: "What-If Playground",
      python: "Python Laboratory",
      assessments: "Assessment Center",
      math: "Mathematical Universe",
    }[page] || "Mathematics & machine learning") +
    '</h2><div class="row tools"><input id="find" aria-label="Search" placeholder="Search the curriculum"><select id="category" aria-label="Category"><option>All topics</option><option>Foundations</option><option>Supervised</option><option>Unsupervised</option><option>Applied AI</option></select><select id="level" aria-label="Difficulty"><option>All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div><div class="catalog"></div></section>';
  const q = (s) => main.querySelector(s);
  function render() {
    if (!q(".research"))
      q(".catalog").insertAdjacentHTML(
        "beforebegin",
        '<div class="research">' +
          (gallery
            ? "<h3>Real datasets</h3><div class=list>" + links + "</div>"
            : "") +
          '<div class="row"><a class=accent href="#science">Scientific labs ↗</a><a class=accent href="#workbench">Math workbench ↗</a></div></div>',
      );
    q(".catalog").innerHTML =
      names
        .map((n, i) => {
          let category = i < 8 ? 1 : i < 15 ? 2 : i < 18 ? 3 : 4,
            level = i < 8 ? 1 : i < 16 ? 2 : 3,
            a = gallery ? controls[i - 8]?.[5] : n;
          if (
            !a ||
            (i < 8 && target >= 3 && target <= 6) ||
            (page === "math" && i >= 8) ||
            (q("#category").selectedIndex &&
              q("#category").selectedIndex !== category) ||
            (q("#level").selectedIndex &&
              q("#level").selectedIndex !== level) ||
            !(n + " " + a + " " + book[i][0])
              .toLowerCase()
              .includes(q("#find").value.toLowerCase())
          )
            return "";
          return (
            '<a href="' +
            url(i, target) +
            '"><small>' +
            String(i + 1).padStart(2, "0") +
            "</small><div><h3>" +
            a +
            "</h3><p>" +
            (gallery ? n + " · Synthetic example" : book[i][0]) +
            "</p></div>" + (["academy","animations","simulations","math","artifacts"].includes(page)?'<canvas class="preview" width="320" height="168" aria-hidden="true" data-topic="'+i+'"></canvas>':'')+"<span>" +
            ["", "Beginner", "Intermediate", "Advanced"][level] +
            " →</span></a>"
          );
        })
        .join("") || "<p>No topics match these filters.</p>";
  }
  main.querySelector(".tools").oninput = render;
  render();
}
export function dashboard(main) {
  const all = events(),
    next = names.findIndex((_, i) => !progress().includes(i)),
    pending = all.filter((e) => e.pending).length;
  let panel = document.createElement("article");
  main.querySelector(".list").before(panel);
  panel.innerHTML =
    '<h3>Student dashboard</h3><p>Quiz passes include earlier short checks. Activity below reflects the expanded chapters.</p><a class="accent" href="' +
    (next < 0 ? "#assessments" : url(next)) +
    '">Continue · ' +
    (names[next] || "Review assessments") +
    "</a><p>" +
    pending +
    " activities waiting for sync</p><h3>Bookmarks</h3>" +
    names
      .map((name, i) =>
        all.find((e) => e.lesson === i && e.kind === "bookmark")?.payload
          ? '<p><a class="accent" href="' + url(i) + '">' + name + "</a></p>"
          : "",
      )
      .join("") +
    "<h3>Recent study history</h3>";
  for (let e of all.slice(0, 30)) {
    let p = document.createElement("p");
    p.textContent =
      new Date(e.recorded_at).toLocaleDateString() +
      " · " +
      names[e.lesson] +
      " · " +
      e.kind +
      " · " +
      (e.kind === "section" ? tabs[e.payload] : JSON.stringify(e.payload));
    p.style.overflowWrap = "anywhere";
    panel.append(p);
  }
}
export function directory(main) {
  let paths = {
    science: "Scientific laboratories",
    workbench: "Math workbench",
    academy: "Learning roadmap",
    math: "Mathematical Universe",
    galaxy: "Algorithm Galaxy",
    animations: "Animation Studio",
    simulations: "Simulation Laboratory",
    whatif: "What-If Playground",
    artifacts: "Digital Artifacts",
    loss: "Loss Landscape",
    project: "Project Studio",
    arena: "Model Arena",
    data: "Data Laboratory",
    python: "Python Laboratory",
    assessments: "Assessment Center",
    profile: "Student Dashboard",
    show: "Competition Showcase",
  };
  Object.assign(paths, {
    research: "Experiment Studio",
    detective: "ML Detective",
    methods: "Methods & viva",
  });
  const groups = [
    ["Learn", "academy", "workbench", "python"],
    ["Visualize", "galaxy", "math", "animations", "loss"],
    ["Experiment", "science", "simulations", "whatif", "detective"],
    ["Build", "research", "data", "project"],
    ["Evaluate", "arena", "assessments"],
    ["Apply", "artifacts", "show", "methods"],
    ["My progress", "profile"],
  ];
  main.innerHTML =
    '<section class="wrap research"><h2>Explore the platform</h2><div class="duo">' +
    groups
      .map(
        ([title, ...keys]) =>
          "<article><h3>" +
          title +
          "</h3>" +
          keys
            .map(
              (k) =>
                '<p><a class=accent href="#' +
                k +
                '">' +
                paths[k] +
                " →</a></p>",
            )
            .join("") +
          "</article>",
      )
      .join("") +
    "</div></section>";
}
