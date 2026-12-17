import {proofs} from "./lab/proofs.js"
import {inventory} from "./lab/case.js"
import {forensics} from "./lab/forensics.js"
import {flow,galleryMotion} from "./flow.js"
import { topicFinder } from "./lab/study.js";
import { lab } from "./lab/index.js";
import { research, detective, methods } from "./labui.js";
import { application } from "./science/applied.js";
import { science, bench } from "./science/index.js";
import { arena, dataLab } from "./arena.js";
import "./style.css";
import { chapter, catalog, dashboard, directory } from "./course.js";
import {
  createIcons,
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  Orbit,
  MousePointer2,
  UserRound,
} from "lucide";
import { universe, art } from "./visual.js";
import { landscape } from "./loss";
import { project } from "./project";
import { lessons, lesson } from "./lessons";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  icon = (n) => '<i width="18" height="18" data-lucide="' + n + '"></i>',
  icons = () =>
    createIcons({
      icons: {
        Sun,
        Moon,
        ArrowRight,
        ArrowUpRight,
        Orbit,
        MousePointer2,
        UserRound,
      },
    });
const link = (key, title, cl = "btn") =>
  '<a class="' + cl + '" href="#' + key + '">' + title + "</a>";
const cards = [
  [
    "academy",
    "Mathematics Academy",
    "Build intuition for vectors, gradients and probability.",
  ],
  [
    "galaxy",
    "Algorithm Galaxy",
    "Explore connections between learning algorithms.",
  ],
  ["labs", "Interactive Labs", "Change parameters and watch models respond."],
  [
    "project",
    "Project Studio",
    "Train and compare models on real or sample data.",
  ],
  ["loss", "Loss Landscape", "Follow five optimizers across 3D surfaces."],
  ["profile", "My progress", "Check in and review completed topics."],
  ["show", "Competition Showcase", "Follow the MATH 461 demonstration."],
  ["arena", "Model Arena", "Upload a CSV and compare test errors."],
];
const tiles = (ids) =>
  '<div class="grid">' +
  ids
    .map((i) => {
      let [key, title, desc] = cards[i];
      return link(
        key,
        '<canvas data-art="' +
          i +
          '"></canvas>' +
          icon("arrow-up-right") +
          "<h3>" +
          title +
          "</h3><p>" +
          desc +
          "</p>",
        "tile",
      );
    })
    .join("") +
  "</div>";
const wrap = (title, body, side = "") =>
  '<section class="wrap"><div class="title"><h2>' +
  title +
  "</h2>" +
  side +
  "</div>" +
  body +
  "</section>";
import { progress, record, profile, connect, loggedIn } from "./account.js";
const list = () =>
  '<div class="list">' +
  lessons
    .map(([name], i) =>
      link(
        "learn/" + i,
        (progress().includes(i)
          ? "✓ "
          : String(i + 1).padStart(2, "0") + "　") + name,
        "",
      ),
    )
    .join("") +
  "</div>";
let stop;
function theme() {
  document.body.classList.toggle("light", localStorage.theme === "light");
  $("#theme").innerHTML = icon(localStorage.theme === "light" ? "moon" : "sun");
  icons();
}
$("#theme").onclick = () => {
  localStorage.theme = localStorage.theme === "light" ? "dark" : "light";
  theme();
  window.dispatchEvent(new Event("repaint"));
};
$("#menu").onclick = () => $("nav").classList.toggle("open");
function render() {
  stop?.();
  stop = null;
  scrollTo(0, 0);
  $("nav").classList.remove("open");
  let [page, id] = location.hash.slice(1).split("/");
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle("active", a.getAttribute("href") === "#" + page),
    );
  $("#account").innerHTML =
    icon("user-round") +
    (loggedIn() || localStorage.student ? "My progress" : "Check in");
  if (["proofs","inventory","forensics"].includes(page)) {
    main.innerHTML = '<section class="wrap forge"><div class="switch"><a href="#labs">Interactive Labs</a><a href="#show">Competition showcase</a></div><div id="studio"></div></section>';
    ({proofs,inventory,forensics})[page]($("#studio"),id);
  } else if (page === "train") stop = lab(main, id);
  else if (["research", "detective", "methods"].includes(page)) {
    main.innerHTML = '<section class="wrap" id="researchRoot"></section>';
    ({ research, detective, methods })[page]($("#researchRoot"));
  } else if (page === "apply") stop = application(main, id);
  else if (page === "science") stop = science(main, id);
  else if (page === "workbench") stop = bench(main, id);
  else if (!page || page === "galaxy") {
    const home = !page;
    main.innerHTML =
      '<section class="hero"><canvas id="space" tabindex="0" aria-label="Rotate with arrow keys or press Enter for lesson list"></canvas><div class="copy"><div class="eyebrow">' +
      (home ? "Machine Learning Academy" : "Interactive knowledge map") +
      "</div><h1>" +
      (home
        ? "Beyond Theory.<br><span>Into Intelligence.</span>"
        : "Algorithm<br><span>Galaxy</span>") +
      "</h1><p>" +
      (home
        ? "Explore the mathematics behind machine learning through interactive 3D visualizations, live simulations, and hands-on projects."
        : "Hover over a node to see its topic. Select it to start a lesson, or search the full index below.") +
      '</p><div class="row">' +
      link("academy", "Start Learning " + icon("arrow-right"), "btn primary") +
      link(
        home ? "galaxy" : "labs",
        icon("orbit") + (home ? "Explore Galaxy" : "Open Labs"),
      ) +
      '</div></div><div class="ctrl row"><button class="round" id="pause" aria-label="Toggle rotation">II</button> Drag to rotate · Click a node</div></section>' +
      (home
        ? wrap(
            "Explore the platform",
            tiles([0, 1, 2, 3]) +
              "<br>" +
              link("train", "Train ML →") +
              " " +
              link("research", "Experiment Studio") +
              " " +
              link("show", "Competition Showcase →"),
            link("all", "View all " + icon("arrow-up-right"), ""),
          )
        : wrap(
            "Topic index",
            '<input id="search" placeholder="Search topics">' + list(),
          ));
    stop = universe(
      $("#space"),
      lessons.map((l) => l[0]),
    );
    if (!home)
      $("#search").oninput = (e) =>
        document
          .querySelectorAll(".list a")
          .forEach(
            (a) =>
              (a.hidden = !a.textContent
                .toLowerCase()
                .includes(e.target.value.toLowerCase())),
          );
  } else if (page === "profile") {
    main.innerHTML = wrap(
      "Student check-in",
      '<article><form><label for="name">Display name</label><input id="name" required maxlength="30" pattern=".*\\S.*"> <button class="primary">Save profile</button></form><p>Guest access is open. Your name and progress stay in this browser on this device.</p><h3 id="student"></h3><progress value="' +
        progress().length +
        '" max="' +
        lessons.length +
        '"></progress> ' +
        progress().length +
        " / " +
        lessons.length +
        " quizzes passed</article>" +
        list(),
    );
    $("#name").value = localStorage.student || "";
    $("#student").textContent = localStorage.student || "Guest";
    $("form").onsubmit = (e) => {
      e.preventDefault();
      localStorage.student = $("#name").value.trim();
      render();
    };
    profile();
    dashboard(main);
  } else if (page === "show") {
    main.innerHTML = wrap(
      "Competition Showcase",
      '<div class="eyebrow">MATH 461 · Machine Learning</div><p>From Mathematical Knowledge to Interactive Digital Artifacts</p><h3>Zainab Akram</h3><p>BS Mathematics · Semester VII · CASPAM<br>Bahauddin Zakariya University, Multan</p><article><h3>Rubric evidence &amp; demo sequence</h3>' +
        [
          ["research", "Live study · prepare, train, validate and explain"],
          [
            "research/retail",
            "Industry lab · simulated inventory decisions in PKR",
          ],
          ["detective", "ML Detective · diagnose overfitting"],
          ["methods", "Technical documentation & viva"],
          ["apply/dbscan", "Real datasets · three applications"],
          ["science", "Scientific labs · visual inventory"],
          ["workbench", "Mathematical workbench · 21 concepts"],
          ["academy", "01　Mathematics · Solve a vector problem"],
          [
            "learn/8/2",
            "02　Animation · Fit a regression line one step at a time",
          ],
          ["loss", "03　3D simulation · Compare Adam and gradient descent"],
          ["learn/10/5", "04　What if · Vary the neighborhood size"],
          [
            "project",
            "05　Applied project · Test a predictor and export results",
          ],
          ["learn/8/8", "06　Assessment · Answer eight questions"],
          ["learn/16/3", "07　PCA · Inspect projection and reconstruction"],
          ["learn/17/3", "08　Manifolds · Compare three embeddings"],
          ["artifacts", "09　Applications · Inspect synthetic examples"],
          ["arena", "10　Evaluation · Compare held-out errors"],
          ["data", "11　Data quality · Check missing values"],
          ["python", "12　Coding · Modify a worked example"],
        ]
          .map(([k, t]) => "<p>" + link(k, t + " →", "accent") + "</p>")
          .join("") +
        "</article>",
    );
    const guide = document.createElement("section");
    guide.className = "forge";
    guide.innerHTML = '<h3>Judge’s walkthrough</h3><p>Follow the evidence from a mathematical claim to a decision on unseen data.</p><div class="guideList">' + [
      ["academy","Course coverage","Explore the 21 chapters, worked examples and quizzes."],
      ["proofs/8","Mathematical reasoning","Derive the least-squares slope and check the three-point example."],
      ["train/data","Data preparation","Inspect a table and send its rows to the training lab."],
      ["train/Wine","Implementation","Compare three classifiers with the same folds and a majority baseline."],
      ["train/Customers","Visualization","Run K-Means. Rotate the PCA view and track the same row in both projections."],
      ["train/Iris","Scientific validation","Train, filter validation disagreements by fold, then reveal the reserved test once."],
      ["train/stress","What-if analysis","Change model flexibility and repeat the bias and variance experiment."],
      ["forensics","Original investigation","Diagnose a misleading score and export a paired comparison."],
      ["inventory","Applied project","Compare 91 inventory cutoffs and defend a decision using false alarm and miss costs."],
      ["train/viva","Viva","Explain one result and its limitations aloud."]
    ].map(([route,title,description])=>'<section>'+link(route,title+' →','accent')+'<p>'+description+'</p></section>').join('')+'</div>';
    main.querySelector("article").before(guide);
  } else if (page === "loss") {
    main.innerHTML = wrap("Loss Landscape", '<div id="lab"></div>');
    stop = landscape($("#lab"));
  } else if (page === "arena" || page === "data") {
    main.innerHTML = wrap(
      page === "arena" ? "Model Arena" : "Data Laboratory",
      '<a class="btn" href="#research">Experiment Studio · CSV preprocessing, five-fold validation & error analysis →</a><section id=workspace></section>',
    );
    (page === "arena" ? arena : dataLab)($("#workspace"));
  } else if (page === "project") {
    main.innerHTML = wrap(
      "Project Studio",
      '<a class=btn href="#research">Experiment Studio · multivariable models →</a><div id="lab"></div>',
    );
    stop = project($("#lab"), (report) => record(8, "project", report));
  } else if (page === "learn" && lessons[+id]) {
    stop = chapter(main, +id);
  } else if (
    [
      "academy",
      "math",
      "artifacts",
      "animations",
      "simulations",
      "whatif",
      "python",
      "assessments",
    ].includes(page)
  )
    {catalog(main, page);
     if(["academy","animations","simulations","math","artifacts"].includes(page))stop=galleryMotion($(".catalog"))
    }
  else directory(main);
  document
    .querySelectorAll("[data-art]")
    .forEach((el) => art(el, +el.dataset.art));
  if (
    [
      "research",
      "arena",
      "labs",
      "project",
      "artifacts",
      "assessments",
      "show",
      "data",
    ].includes(page)
  ) {
    const div = document.createElement("div");
    div.className = "row";
    div.style.cssText = "padding:16px var(--pad) 0;flex-wrap:wrap";
    div.innerHTML =
      link("train", "Universal ML Training Lab →", "btn primary") +
      link("train/portfolio", "Project gallery") +
      link("train/viva", "Viva practice");
    main.prepend(div);
    if (page === "labs") {
      div.insertAdjacentHTML("afterbegin",link("forensics","ML Forensics")+link("proofs/8","Derivations")+link("inventory","DeadStock case study"));
      main.insertAdjacentHTML("afterbegin", `
        <section class="hero">
          <canvas id="space" tabindex="0"></canvas>
          <div class="copy">
            <div class="eyebrow">Machine Learning Academy</div>
            <h1>Interactive<br><span>Labs</span></h1>
            <p>Explore five moving shapes. Select a scene and open its lesson, or run an experiment with your own data.</p>
            <div class="row">
              ${link("science", "Scientific labs " + icon("arrow-right"), "btn primary")}
              ${link("simulations", "Simulations")}
            </div>
          </div>
          <div class="ctrl row"></div>
        </section>`);
      stop = flow($("#space"));
    }
  }
  icons();
}
topicFinder();
theme();
window.onhashchange = render;
render();

connect(render);
import "./tutor.js";
