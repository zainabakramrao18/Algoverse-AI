const tutorials = [
  [
    "Projection and residuals",
    "For a nonzero direction u, choose a scalar c to minimize the squared length of x − cu. Expanding gives x·x − 2c(x·u) + c²(u·u). Setting the derivative to zero gives c = (x·u)/(u·u). Positive curvature guarantees a minimum.",
    "Take x = (3, 4) and u = (1, 2). The projected point is (2.2, 4.4). The remaining vector (0.8, −0.4) has zero dot product with u. This orthogonality explains why adding more of u cannot improve the fit.",
    "Double u. What happens to the projected point?",
    "The coefficient halves, so the point stays fixed. The zero direction would make the quotient undefined.",
  ],
  [
    "When a linear map loses information",
    "A matrix transforms each basis vector into its corresponding column. If the columns are proportional, different input combinations collapse to the same output. This matters when a design matrix includes both a price in rupees and the same price in thousands.",
    "For A with rows (1,2) and (2,4), multiplying by (2,−1) gives zero. Adding any multiple of that vector to a solution leaves its fitted value unchanged. The determinant 4 − 4 vanishes.",
    "Can accurate fitted values coexist with ambiguous coefficients?",
    "Yes. The prediction can be unique even when infinitely many coefficient vectors produce it.",
  ],
  [
    "Choosing a finite difference",
    "For a smooth loss, Taylor expansion at x gives f(x+h) = f(x) + hf′(x) + h²f″(x)/2 plus higher powers. Subtracting the expansion at x−h cancels the even terms. Dividing by 2h leaves a derivative estimate with error of order h².",
    "For f(x) = x³ at x = 2 and h = 0.1, the central estimate is (9.261 − 6.859)/0.2 = 12.01. The exact derivative is 12. This is a useful independent check of a coded gradient.",
    "Why avoid an extremely small h?",
    "Nearly equal floating-point numbers can lose significant digits during subtraction.",
  ],
  [
    "The base-rate effect",
    "Imagine a quality filter that flags 90% of defective parts and 5% of sound parts. Conditional probability asks which population forms the denominator. Given a flag, consider all flagged parts, including false alarms.",
    "Among 2,000 parts with 1% defective, the expected counts are 18 correct flags and 99 false alarms. The conditional probability of a defect given a flag is 18/117, about 15.4%.",
    "How many defects escape the filter?",
    "Two in expectation. Measuring recall alone hides the large review workload.",
  ],
  [
    "Why sample variance divides by n − 1",
    "For independent draws with common mean μ and variance σ², the sum of squared deviations from the sample mean equals the sum about μ minus n times the squared error of the sample mean. Taking expectations removes n·σ²/n = σ².",
    "For 2, 4 and 6 the sample mean is 4 and squared deviations total 8. Dividing by three gives the variance of this finite population. Dividing by two gives 4 as an unbiased estimate of the source variance under the sampling assumptions.",
    "What happens if you shift every value by 10?",
    "The mean moves by 10 and each deviation stays unchanged.",
  ],
  [
    "Measuring the value of a split",
    "Entropy measures expected surprise in bits when the logarithm uses base two. The information gained from a split is the parent entropy minus the size-weighted mean of child entropies. A tiny pure child alone may explain little.",
    "Start with four positives and four negatives. Remove two positives into a pure leaf. The remaining six have positive fraction 1/3 and entropy about 0.918. Gain equals 1 − (6/8)·0.918 ≈ 0.311 bits.",
    "What if both children are balanced?",
    "Each retains one bit of uncertainty, so the gain is zero.",
  ],
  [
    "When a descent step overshoots",
    "For L(w) = (w−3)² the update error obeys eₜ₊₁ = (1−2η)eₜ where eₜ = wₜ−3. Iterating gives a geometric sequence. Convergence from any starting point requires |1−2η| below one.",
    "With η = 0.75 and w₀ = 1, the next two values are 4 and 2.5. The parameter crosses the minimum on each step while the loss falls from 4 to 1 to 0.25.",
    "What happens at η = 1?",
    "The error changes sign with equal magnitude. Except at the minimum the iterates oscillate forever.",
  ],
  [
    "Protecting a model evaluation",
    "Split observations before learning any preprocessing statistics. In cross-validation fit the scaler and the model again inside each training fold. Reserve the final test set until every model choice is fixed.",
    "Suppose 900 rows come from 90 devices with ten readings each. A random row split can put a device on both sides. To estimate performance on unseen devices, hold out complete devices, for example 18 of the 90.",
    "How should you evaluate forecasts for the same devices next month?",
    "Use a chronological cutoff and construct features using only information available at each forecast time.",
  ],
  [
    "Why residuals balance",
    "With an intercept, differentiating the unpenalized squared-error objective with respect to b gives −2Σ(yᵢ−ŷᵢ). At the least-squares optimum this vanishes. Differentiation with respect to each slope similarly makes the residual orthogonal to that column.",
    "For x = 0, 1, 2 and y = 1, 2, 5, the fitted slope is 2 and intercept 2/3. Residuals are 1/3, −2/3 and 1/3. Their sum and their dot product with x both vanish.",
    "Must a partially trained gradient-descent fit satisfy these equations?",
    "No. Their size measures how far the gradient is from zero.",
  ],
  [
    "From likelihood to the gradient",
    "For binary y the negative log likelihood is −y log p − (1−y) log(1−p). Its probability derivative is (p−y)/(p(1−p)). Multiplying by the sigmoid derivative p(1−p) cancels the denominator, leaving p−y for the score derivative.",
    "A positive example with p = 0.2 and x = 3 contributes (0.2−1)·3 = −2.4 to the slope gradient. A single-example step of size 0.1 increases that slope by 0.24.",
    "Does moving the decision threshold affect this derivative?",
    "No. The threshold is used after fitting to convert a score into a decision.",
  ],
  [
    "Local averaging and variance",
    "For a fixed neighborhood of k independent binary labels with common positive probability p, the vote fraction has expectation p and variance p(1−p)/k. Real neighborhoods can cross class boundaries, making a larger neighborhood less representative.",
    "At p = 0.6 the conditional variance decreases from 0.24 for one vote to 0.048 for five. This benefit can disappear if the next four observations come from a different local population.",
    "Why exclude the query itself during leave-one-out validation?",
    "Its distance is zero. Including it can make a one-neighbor classifier look perfect even when it generalizes poorly.",
  ],
  [
    "Posterior odds as a product",
    "Under conditional independence the posterior odds equal the prior odds times one likelihood ratio per feature. Taking logs turns multiplication into addition and reduces numerical underflow. A likelihood ratio below one supplies evidence for class zero.",
    "Begin with prior odds 1 to 4. Likelihood ratios 6 and 2 yield posterior odds 3 to 1. Converting odds to probability gives 3/(3+1) = 0.75.",
    "What if the second measurement merely copies the first?",
    "The independence assumption fails. Counting duplicate evidence can produce an overconfident posterior.",
  ],
  [
    "The geometry of a margin",
    "For linear score w·x+b, moving by s along the unit normal w/‖w‖ changes the score by s‖w‖. The planes with scores −1 and +1 therefore have separation 2/‖w‖. Minimizing the squared norm widens this margin subject to the constraints.",
    "With w = (3,4), the norm is 5. The full margin is 0.4. A positive point with score 0.6 lies on the correct side but incurs hinge loss max(0,1−0.6) = 0.4.",
    "Does a correct prediction guarantee zero hinge loss?",
    "Only if the signed score reaches at least one.",
  ],
  [
    "Finding the best numerical threshold",
    "Sort the feature and test gaps between distinct values. Within a gap the assignments remain unchanged, so one midpoint represents the entire interval. Maintain running class counts to evaluate impurity without repeatedly rebuilding each child.",
    "Feature values 1, 2, 4, 7 with labels 0, 0, 1, 1 permit thresholds 1.5, 3 and 5.5. At 3 both leaves are pure. The Gini gain equals the full parent impurity of 0.5 when two-row leaves are allowed.",
    "Could a minimum leaf size of three allow that split?",
    "No. Both children would have only two rows.",
  ],
  [
    "How much averaging helps",
    "Suppose each of B trees has variance σ² and every pair has correlation ρ. Adding B variances and B(B−1) covariance terms, then dividing by B², gives ensemble variance σ²[ρ + (1−ρ)/B].",
    "With variance 9, correlation 0.2 and ten trees the variance becomes 2.52. Even infinitely many such trees leave 1.8. Random feature selection can reduce shared variation.",
    "If all tree outputs are identical, what changes with more trees?",
    "Nothing. Correlation one removes the averaging benefit.",
  ],
  [
    "Why the mean wins",
    "For a fixed group with mean m, expand each squared distance to c as the squared norm of (x−m)+(m−c). The cross terms sum to zero because the centered observations sum to zero. The remaining penalty for moving away from m is n‖m−c‖².",
    "For observations 1, 2, 6 the mean is 3. At center 3 the squared errors total 14. At center 4 the cost is 17, exactly three units higher.",
    "What center minimizes absolute distance in this example?",
    "The median 2. Changing the distance objective changes the correct update rule.",
  ],
  [
    "A constrained variance maximum",
    "For centered measurements with covariance S, the variance along a unit vector v is vᵀSv. Introduce a multiplier for vᵀv = 1. Differentiation yields Sv = λv. Multiplying by vᵀ shows that λ is the variance along this direction.",
    "The matrix with diagonal 3 and off-diagonal 1 has eigenvalues 4 and 2. Keeping the normalized direction (1,1) retains 4/6 of total variance. The orthogonal direction accounts for the other third.",
    "Does reversing the first axis change reconstruction?",
    "No. The coordinate and the axis both change sign, leaving their product unchanged.",
  ],
  [
    "Recovering coordinates from distances",
    "Classical MDS squares the pairwise distances and subtracts each row mean and column mean, then adds the grand mean. Multiplying by −1/2 recovers the centered Gram matrix for Euclidean distances. Positive eigenvalues determine the embedding scale.",
    "Two points separated by 4 have squared distance matrix with off-diagonal 16. Double centering and scaling gives diagonal 4 and off-diagonal −4. The leading eigenvalue is 8 and the recovered coordinates are −2 and 2 up to reflection.",
    "Why can two different plots both be correct?",
    "Rotation, reflection and translation preserve every pairwise Euclidean distance.",
  ],
  [
    "Evaluating a detector",
    "Match proposals in descending score order to unused annotations at a fixed intersection-over-union threshold. Count a matched box once. Additional proposals for that same annotation are false positives. Unmatched annotations become false negatives.",
    "With five annotated faces and six proposals, suppose four match uniquely. Precision is 4/6 and recall is 4/5. The harmonic mean equals 8/11. These calculations require labeled images.",
    "Can confidence alone provide recall for an uploaded photo?",
    "No. Missed faces have no proposal score. Ground truth is needed to count them.",
  ],
  [
    "Backpropagation needs the old weights",
    "All derivatives for a gradient step refer to the same parameter vector. Cache activations, propagate the output derivative through the current weights, then update every parameter. Updating the output weights early changes the gradient seen by earlier units.",
    "For h = 0.5, v = 2, input 3 and error −0.4, the derivative for v is −0.2. The input-weight derivative is −0.4·2·(1−0.25)·3 = −1.8. A rate of 0.1 adds 0.02 and 0.18 respectively.",
    "What happens to the input gradient near h = 1?",
    "The factor 1−h² approaches zero. The incoming weights learn very slowly.",
  ],
  [
    "Why a terminal transition is different",
    "Q-learning updates one state-action entry toward reward plus the discounted maximum next value. A terminal transition has no future reward in that episode. Resetting the environment starts another episode and contributes no bootstrap value to the completed one.",
    "For current Q = 0.2, reward −0.04, discount 0.9 and best next value 0.6, the target is 0.5. With step size 0.45 the updated value is 0.335. A terminal reward of 1 from the same current Q would give 0.56.",
    "Why might the training agent choose a lower-value action?",
    "Exploration deliberately samples alternatives. A greedy evaluation can disable exploration to measure the learned policy.",
  ],
];
export function tutorial(i) {
  let [title, theory, example, question, answer] = tutorials[i];
  return (
    "<article class=tutorial><h3>" +
    title +
    "</h3><p>" +
    theory +
    "</p><h4>Work through the numbers</h4><p>" +
    example +
    "</p><details><summary>" +
    question +
    "</summary><p>" +
    answer +
    "</p></details></article>"
  );
}
