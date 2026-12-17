import data from "./evidence.json";
import { table, save } from "./index.js";
const source =
  "https://github.com/zainabakramrao18/Deadstock-Detective/blob/3508b3a46bb5e55e517ea887ede9e3940e47f95f/";
const pct = (x) => (100 * x).toFixed(1) + "%";
export function inventory(root) {
  const q = (s) => root.querySelector(s);
  const results = Object.entries(data.validation_results);
  root.innerHTML = `
 <div class="eyebrow">Applied research / Retail inventory</div><h2>DeadStock Detective</h2>
 <p>Project lead Zainab Akram · Teammate Rebiya Ismail</p>
 <article><h3>01 · Which items deserve a review?</h3>
 <p>At each snapshot, predict whether a stock record will have zero net units sold over the next 30 days. A positive prediction sends it for review. A false alarm wastes staff time. A miss leaves slow stock unnoticed.</p>
 <div class="guideList"><section>Train<h3>152,308</h3>Earlier snapshots</section><section>Validate<h3>31,595</h3>27 January 2026</section><section>Test<h3>29,392</h3>26 February 2026</section></div>
 <p>Build features using history through the cutoff. Sum future sales only to label outcomes. Keeping the latest snapshot separate tests performance as time moves forward. Repeated products mean rows can still be correlated.</p>
 <details><summary>13 predictors and their limitations</summary><p>${data.features.join(" · ")}</p><p>Unit cost, record age and margin led the saved importance ranking. Correlated sales windows can share predictive information. Changing a price may have a different effect from shuffling it.</p></details></article>
 <article><h3>02 · Choose a model before tuning the cutoff</h3>
 ${table(
   ["Validation", "ROC-AUC", "F1", "Balanced accuracy"],
   results.map(([k, v]) => [k, v.roc_auc, v.f1_score, v.balanced_accuracy]),
 )}
 <p>Random Forest ranked highest by ROC-AUC. Gradient Boosting had a slightly higher F1 at the initial decision rule. The majority rule achieves high F1 by flagging every item, leaving no ability to distinguish active stock.</p></article>
 <article><h3>03 · What does an error cost?</h3><p>Replay 91 recorded validation cutoffs. The project chose 0.79 to maximize balanced accuracy, the mean of sensitivity and specificity. Set hypothetical costs in PKR to try a different objective.</p>
 <div class="gridF"><label>Decision threshold<input id="cut" type="range" min="5" max="95" value="79"></label><label>False alarm · PKR<input id="false" type="number" min="0" max="1000000" value="100"></label><label>Miss · PKR<input id="miss" type="number" min="0" max="1000000" value="500"></label></div>
 <div id="impact" aria-live="polite"></div><div class="switch"><button id="best">Use lowest estimated cost</button><button id="restoreCut">Project cutoff</button><button id="record">Save analysis</button></div>
 <small>Scenario cost = false alarms × review cost + misses × missed opportunity cost. These assumptions do not measure realized savings.</small></article>
 <article><h3>04 · Did it generalize?</h3>
 ${table(
   [
     "February test",
     "Balanced accuracy",
     "F1",
     "Recall",
     "Specificity",
     "False alarms",
   ],
   [
     ["Majority", data.baseline_test_metrics],
     ["Forest 0.50", data.default_test_metrics],
     ["Forest 0.79", data.test_metrics],
   ].map(([name, m]) => [
     name,
     m.balanced_accuracy,
     m.f1_score,
     m.recall,
     m.specificity,
     m.false_positives,
   ]),
 )}
 <p>The 0.79 rule caught fewer inactive items but reduced false alarms. Its test F1 fell below the majority rule. Positive prevalence also fell from 79.4% to 69.0%. Check newer snapshots and store-level errors before using this rule for purchasing.</p>
 <p>Only the original test results are shown. The slider replays validation results from the repository. The separate practice lab trains on synthetic data.</p>
 <div class="switch"><a href="${source}src/prediction.py">Training code ↗</a><a href="${source}models/model_metrics.json">Metrics ↗</a><a href="${source}models/threshold_analysis.csv">Cutoff data ↗</a><a href="#train/Retail">Practice with simulated inventory →</a></div></article>`;
  function update() {
    const a = q("#false"),
      b = q("#miss");
    const ok = [a, b].every((el) => el.value !== "" && el.validity.valid);
    q("#best").disabled = q("#record").disabled = !ok;
    if (!ok) {
      q("#impact").textContent = "Enter whole costs from 0 to 1,000,000.";
      return;
    }
    const cost = (row) => row[2] * a.value + row[3] * b.value;
    const best = data.curve.reduce((x, y) => (cost(x) <= cost(y) ? x : y));
    const row = data.curve[+q("#cut").value - 5],
      [threshold, tn, fp, fn, tp] = row;
    q("#impact").innerHTML =
      `<h3>Cutoff ${threshold.toFixed(2)} · PKR ${cost(row).toLocaleString("en-US")}</h3>
   ${table(
     ["Observed", "Keep", "Review"],
     [
       ["Active", tn, fp],
       ["Inactive", fn, tp],
     ],
   )}
   <p>Recall ${pct(tp / (tp + fn))} · Specificity ${pct(tn / (tn + fp))} · Balanced accuracy ${pct((tp / (tp + fn) + tn / (tn + fp)) / 2)}</p>
   <p>Lowest cost on this grid at ${best[0]} · PKR ${cost(best).toLocaleString("en-US")}. Changing the cutoff moves the decision boundary without refitting the forest.</p>`;
    q("#best").onclick = () => {
      q("#cut").value = Math.round(best[0] * 100);
      update();
    };
    q("#record").onclick = () =>
      save(
        "inventory-review.json",
        JSON.stringify(
          {
            source,
            split: "validation",
            threshold,
            tn,
            fp,
            fn,
            tp,
            reviewPKR: +a.value,
            missPKR: +b.value,
            estimatedCost: cost(row),
            lowestCostThreshold: best[0],
          },
          null,
          2,
        ),
        "application/json",
      );
  }
  q("#restoreCut").onclick = () => {
    q("#cut").value = 79;
    update();
  };
  root.oninput = update;
  update();
}
