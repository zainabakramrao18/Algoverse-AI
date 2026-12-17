import { lessons } from "../lessons.js";
// Claim, reasoning, worked check, answer, explanation, boundary of the claim.
const cards = [
  [
    "Why does a dot product measure alignment?",
    "Expand ‖u−v‖² as (u−v)·(u−v) to get ‖u‖²+‖v‖²−2u·v.",
    "The cosine rule gives the same expression with 2‖u‖‖v‖cos θ in the last term. Equating them yields u·v=‖u‖‖v‖cos θ.",
    "Find (3,4)·(4,−3).",
    0,
    "12−12=0, so these nonzero vectors are perpendicular.",
    "The zero vector has no direction. Computing the dot product takes one pass through d entries.",
  ],
  [
    "How can a matrix preserve a direction?",
    "An eigenvector v ≠ 0 satisfies Av=λv. Rearranging gives (A−λI)v=0.",
    "A nonzero solution exists exactly when the square matrix is singular. For A=[[2,1],[1,2]], det(A−λI)=(2−λ)²−1.",
    "What is the larger eigenvalue?",
    3,
    "2−λ=±1 gives 1 and 3. Multiplying (1,1) by A returns (3,3).",
    "A general real matrix may lack real eigenvalues. Real symmetric matrices have an orthonormal eigenbasis.",
  ],
  [
    "Why does the gradient point uphill?",
    "For a differentiable loss, L(x+hu)−L(x)=h∇L(x)·u+o(h). Divide by h and take the limit.",
    "For unit u, Cauchy–Schwarz bounds the directional derivative by ‖∇L‖. Equality holds along the nonzero gradient.",
    "For L=x²+2y² at (1,2), find the y component.",
    8,
    "The gradient is (2x,4y)=(2,8). The steepest descent direction is the negative normalized gradient.",
    "A zero gradient alone cannot distinguish a minimum from a saddle.",
  ],
  [
    "Why does Bayes require the base rate?",
    "Write P(A∩B) both as P(A|B)P(B) and P(B|A)P(A). Divide by positive P(B).",
    "Partition B by A and its complement. For prevalence 0.1, sensitivity 0.9 and false positive rate 0.1, P(B)=0.09+0.09.",
    "What fraction of positives are true positives?",
    0.5,
    "0.09 / 0.18 = 0.5. In 100 cases expect nine true and nine false alarms.",
    "A change in prevalence changes this posterior even if the test characteristics remain fixed.",
  ],
  [
    "Why does standardization give variance one?",
    "For Z=(X−μ)/σ, linearity gives E[Z]=(μ−μ)/σ=0.",
    "Var(Z)=E[(X−μ)²]/σ²=σ²/σ²=1 when σ>0.",
    "For population values 2 and 6, compute the z-score of 6.",
    1,
    "Mean 4, variance (4+4)/2=4, so z=(6−4)/2=1.",
    "Fit the mean and scale on training rows only. A constant column needs special handling.",
  ],
  [
    "How many bits does a split save?",
    "An event of probability p carries −log₂ p bits. Averaging gives H(Y)=−Σp log₂ p, with zero terms defined by continuity.",
    "After observing branch B, average child entropy is Σ P(b)H(Y|b). Subtract it from H(Y) to obtain information gain.",
    "A balanced binary node splits into pure children. Find the gain in bits.",
    1,
    "Parent entropy is −2×0.5×(−1)=1. Both child entropies vanish.",
    "Many-valued identifiers can give large training gain without useful generalization.",
  ],
  [
    "When does gradient descent converge?",
    "For L(w)=aw²/2 with a>0, the derivative is aw. One step gives wₜ₊₁=(1−ηa)wₜ.",
    "Iterating yields wₜ=(1−ηa)ᵗw₀. Nonzero starts converge to zero exactly when |1−ηa|<1, or 0<η<2/a.",
    "With a=4, η=0.3 and w₀=5, find w₁.",
    -1,
    "(1−1.2)×5=−1. The sign flips but the magnitude shrinks.",
    "The bound is exact for this quadratic. General nonlinear losses have varying curvature.",
  ],
  [
    "Why can test error remain high?",
    "Let Y=f(x)+ε with independent zero-mean noise of variance σ². Expand E[(Y−ĝ)²] at fixed x.",
    "Insert and subtract E[ĝ]. Cross terms vanish by centering and independence. Expected error equals squared bias + variance + σ².",
    "Bias is 2, variance is 3 and noise variance is 1. Find expected squared error.",
    8,
    "2²+3+1=8. More training examples can reduce variability but cannot remove independent label noise.",
    "This decomposition uses squared error over repeated training samples.",
  ],
  [
    "Where does least squares come from?",
    "Minimize L=Σ(yᵢ−b−wxᵢ)². Setting ∂L/∂b=−2Σ(yᵢ−b−wxᵢ)=0 gives b=ȳ−wx̄.",
    "Substitute and differentiate in w. The zero gives w=Σ(xᵢ−x̄)(yᵢ−ȳ)/Σ(xᵢ−x̄)². Positive denominator makes the centered quadratic strictly convex.",
    "For (1,3), (2,5), (3,7), find the fitted slope.",
    2,
    "Means are 2 and 5. Cross-products sum to 4, squares to 2. The line is y=1+2x.",
    "Constant x makes the slope unidentified. A single predictor needs O(n) arithmetic.",
  ],
  [
    "Why is the logistic gradient so simple?",
    "Let z=w·x+b and p=1/(1+exp(−z)). Differentiation gives dp/dz=p(1−p).",
    "Bernoulli negative log likelihood is −y log p−(1−y)log(1−p). Its derivative in p is (p−y)/(p(1−p)). Chain the factors to get ∂L/∂w=(p−y)x.",
    "If z=0, y=1 and x=4, find the weight gradient.",
    -2,
    "p=0.5, so (0.5−1)×4=−2. Gradient descent increases this weight.",
    "One dense pass costs O(nd). Separable training data can give unbounded unregularized estimates.",
  ],
  [
    "Why does the nearest-neighbor vote work locally?",
    "Assign the k nearest observations equal mass 1/k. Predicting class c makes a mistake on every neighbor outside c.",
    "Local zero-one loss is 1−count(c)/k. Minimizing it selects the most frequent class.",
    "The five labels are A,A,B,A,B. Give the local error for predicting A.",
    0.4,
    "Two of five disagree. The vote is A with share 0.6.",
    "This is a local empirical error. Scale features before measuring distance. Brute-force distances cost O(nd) per query.",
  ],
  [
    "Why does Naive Bayes add log probabilities?",
    "Bayes gives P(c|x) proportional to P(c)P(x|c). Conditional independence factors the likelihood into ∏P(xⱼ|c).",
    "Log is increasing, so maximize log P(c)+Σ log P(xⱼ|c). The shared evidence cancels when comparing classes.",
    "Equal priors. Class likelihoods are 0.8×0.5 and 0.2×0.5. Find the first posterior.",
    0.8,
    "Normalize 0.4 and 0.1 to get 0.4/0.5=0.8.",
    "Correlated predictors can double-count evidence. For discrete counts, smoothing avoids zero probabilities.",
  ],
  [
    "Why maximize the SVM margin?",
    "For a linear boundary w·x+b=0, moving x along w/‖w‖ changes its score by ‖w‖ per unit distance.",
    "The supporting planes at scores ±1 are separated by 2/‖w‖. Maximizing that distance minimizes ‖w‖²/2 under yᵢ(w·xᵢ+b)≥1.",
    "For w=(3,4), find the full margin width.",
    0.4,
    "‖w‖=5, hence width 2/5. Each plane lies 0.2 from the boundary.",
    "Hard margins require separability. Soft margins penalize slack by C. The training lab uses an RBF kernel.",
  ],
  [
    "Why does a tree prefer a pure child?",
    "Two independent draws from a node match with probability Σpⱼ². Gini impurity is the mismatch probability 1−Σpⱼ².",
    "Subtract child impurities weighted by their sample fractions. A split that isolates classes lowers this quantity.",
    "A 50/50 parent splits into equally sized children with positive shares 0.8 and 0.2. Find the gain.",
    0.18,
    "Parent 0.5. Each child has 1−0.64−0.04=0.32. Gain is 0.18.",
    "Greedy splits optimize one step. A deeper tree can memorize noise. Prediction costs one path traversal.",
  ],
  [
    "Why can averaging trees reduce variance?",
    "Assume T tree scores have variance σ² and common pairwise correlation ρ. Expand Var(Σscores/T).",
    "There are T variance terms and T(T−1) covariance terms. Divide by T² to obtain σ²[ρ+(1−ρ)/T].",
    "For T=4, σ²=1 and ρ=0.2, compute the variance.",
    0.4,
    "0.2+0.8/4=0.4. As more trees are added the limit is 0.2.",
    "The formula applies to averaged scores. Classification error after thresholding need not follow the same curve.",
  ],
  [
    "Why move each center to its mean?",
    "For fixed assignments, minimize J(μ)=Σ‖xᵢ−μ‖² for one nonempty cluster. The gradient is 2nμ−2Σxᵢ.",
    "Setting it to zero gives μ=x̄. The Hessian 2nI is positive definite. Nearest-center reassignment also cannot increase J.",
    "Find the optimal center for 1, 2 and 6.",
    3,
    "(1+2+6)/3=3. Squared distances sum to 4+1+9=14.",
    "Alternation may reach a local optimum. One assignment pass costs O(nkd).",
  ],
  [
    "Why does PCA choose the leading eigenvector?",
    "For centered data with covariance S, variance along a unit vector v is vᵀSv. Constrain vᵀv=1 to prevent arbitrary scaling.",
    "Differentiating vᵀSv−λ(vᵀv−1) gives Sv=λv. In an orthonormal eigenbasis the variance is a weighted average of eigenvalues, bounded by the largest.",
    "Eigenvalues are 8 and 2. What fraction does PC1 retain?",
    0.8,
    "8/(8+2)=0.8. Reversing an eigenvector changes its sign but preserves variance.",
    "Variance depends on units. High variance does not guarantee a useful class distinction.",
  ],
  [
    "How does classical MDS recover inner products?",
    "For centered points with Gram matrix G, squared distance D²ᵢⱼ=Gᵢᵢ+Gⱼⱼ−2Gᵢⱼ. Let J=I−11ᵀ/n.",
    "Multiplying on both sides by J eliminates the row and column offsets. Thus G=−JD²J/2. Positive eigenpairs give coordinates. Isomap substitutes graph distances.",
    "Two points are 6 apart. What is the first diagonal entry of their centered Gram matrix?",
    9,
    "Centered positions are −3 and 3. The squared norm is 9.",
    "Graph distances need not be Euclidean. The training lab’s iterative metric MDS minimizes stress separately.",
  ],
  [
    "How does overlap filtering remove duplicate boxes?",
    "Add both box areas. Their intersection was counted twice, so subtract it once to get union area.",
    "IoU=intersection/union. Greedy non-maximum suppression keeps the highest score and removes lower-scored boxes exceeding the overlap threshold.",
    "Each box has area 60 and they overlap by 40. Find IoU.",
    0.5,
    "Union=60+60−40=80. At a threshold of 0.4 the lower-scored box is suppressed.",
    "This is postprocessing. It cannot recover missed detections and can merge nearby faces.",
  ],
  [
    "How does a neuron learn through ReLU?",
    "Write z=wx+b, a=max(0,z) and L=(a−y)²/2. Backpropagation starts with ∂L/∂a=a−y.",
    "For z≠0, multiply by 1[z>0] and ∂z/∂w=x to get (a−y)1[z>0]x.",
    "For w=2, x=3, b=−1 and y=4, find the weight gradient.",
    3,
    "z=5 and a=5, so (5−4)×3=3. A step of 0.1 gives w=1.7.",
    "At zero choose a subgradient. Persistently negative inputs can stop a ReLU from learning.",
  ],
  [
    "Why does Q-learning use a discounted target?",
    "Separate the first reward from Gₜ=ΣγʲRₜ₊ⱼ₊₁. This gives Gₜ=Rₜ₊₁+γGₜ₊₁.",
    "For optimal control, estimate future value by maxₐ Q(s′,a). Move the old estimate toward r+γ max Q by fraction α. Terminal states have zero continuation.",
    "Old Q=2, reward=1, γ=0.9, next maximum=4 and α=0.5. Find the new Q.",
    3.3,
    "Target 4.6. New Q=2+0.5(4.6−2)=3.3.",
    "A single update is noisy. Tabular convergence needs sufficient exploration and suitable learning rates.",
  ],
];
export function proofs(root, id) {
  let i = Number(id);
  if (!Number.isInteger(i) || !cards[i]) i = 0;
  const [claim, start, finish, question, value, solution, limit] = cards[i];
  root.innerHTML = `<div class="eyebrow">Derivations / ${i + 1} of ${cards.length}</div><h2>Mathematical reasoning</h2>
 <label>Chapter<select id="theorem">${lessons.map(([name], j) => '<option value="' + j + '" ' + (j === i ? "selected" : "") + ">" + name + "</option>").join("")}</select></label>
 <article><h3>${claim}</h3><p>${start}</p><details open><summary>Follow the derivation</summary><p>${finish}</p></details>
 <form><label>${question}<input type="number" required step="any" placeholder="Enter a number"></label><button class="primary">Check answer</button> <output aria-live="polite"></output></form>
 <details><summary>Worked solution</summary><p>${solution}</p></details></article><article><h3>When does this apply?</h3><p>${limit}</p><div class="switch"><a href="#learn/${i}">Read chapter</a><a href="#learn/${i}/2">Experiment</a><a href="#proofs/${(i + 1) % cards.length}">Next derivation →</a></div></article>`;
  root.querySelector("select").onchange = (e) =>
    (location.hash = "proofs/" + e.target.value);
  root.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const ok = Math.abs(+root.querySelector("input").value - value) < 0.0001;
    root.querySelector("output").textContent = ok
      ? "Correct. " + solution
      : "Try again. Review the derivation or open the worked solution.";
  };
}
