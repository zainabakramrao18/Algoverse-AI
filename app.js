import "./style.css";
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
  ["data", "Model Arena", "Upload a CSV and compare test errors."],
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
const progress = () => JSON.parse(localStorage.completed || "[]");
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
    icon("user-round") + (localStorage.student ? "My progress" : "Check in");
  if (!page || page === "galaxy") {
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
  } else if (page === "show") {
    main.innerHTML = wrap(
      "Competition Showcase",
      '<div class="eyebrow">MATH 461 · Machine Learning</div><p>From Mathematical Knowledge to Interactive Digital Artifacts</p><h3>Zainab Akram</h3><p>BS Mathematics · Semester VII · CASPAM<br>Bahauddin Zakariya University, Multan</p><article><h3>Rubric evidence &amp; demo sequence</h3>' +
        [
          ["academy", "01　Mathematics · Solve a vector problem"],
          [
            "learn/8",
            "02　Animation · Fit a regression line one step at a time",
          ],
          ["loss", "03　3D simulation · Compare Adam and gradient descent"],
          ["learn/10", "04　What if · Vary the neighborhood size"],
          [
            "project",
            "05　Applied project · Test a predictor and export results",
          ],
          ["profile", "06　Assessment · Review saved progress"],
        ]
          .map(([k, t]) => "<p>" + link(k, t + " →", "accent") + "</p>")
          .join("") +
        "</article>",
    );
  } else if (page === "loss") {
    main.innerHTML = wrap("Loss Landscape", '<div id="lab"></div>');
    stop = landscape($("#lab"));
  } else if (["project", "data"].includes(page)) {
    main.innerHTML = wrap(
      "Project Studio · Model Arena",
      '<div id="lab"></div>',
    );
    project($("#lab"));
  } else if (page === "learn" && lessons[+id]) {
    main.innerHTML = wrap(
      lessons[+id][0],
      '<div id="lab"></div>',
      link("academy", "All lessons →", ""),
    );
    stop = lesson(
      $("#lab"),
      +id,
      () =>
        (localStorage.completed = JSON.stringify([
          ...new Set([...progress(), +id]),
        ])),
    );
  } else if (page === "academy" || page === "labs") {
    main.innerHTML = wrap(
      page === "labs" ? "Interactive Labs" : "Learning roadmap",
      (page === "labs"
        ? tiles([4, 7, 1, 3])
        : "<p>Begin with the foundations, then try each model and check your understanding.</p>") +
        "<article><h3>Mathematics &amp; machine learning</h3>" +
        list() +
        "</article>" +
        link("loss", "Explore the 3D loss landscape →"),
    );
  } else
    main.innerHTML = wrap(
      "Explore the platform",
      tiles([0, 1, 2, 3, 4, 5, 6, 7]),
    );
  document
    .querySelectorAll("[data-art]")
    .forEach((el) => art(el, +el.dataset.art));
  icons();
}
theme();
window.onhashchange = render;
render();
