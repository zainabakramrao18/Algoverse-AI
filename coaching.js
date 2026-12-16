const strategies = {
  tree: [
    "Decision tree",
    "Limit tree depth and require more samples per leaf. A larger leaf makes it harder to memorize individual observations.",
    "tree",
    "DecisionTreeClassifier",
    "random_state=42",
    '{"max_depth": [2, 4, None], "min_samples_leaf": [1, 5, 10]}',
  ],
  forest: [
    "Random forest",
    "Increase the minimum leaf size and limit the depth of individual trees. Compare validation scores before adding more trees.",
    "ensemble",
    "RandomForestClassifier",
    "n_estimators=60, random_state=42",
    '{"max_depth": [4, None], "min_samples_leaf": [1, 5]}',
  ],
  knn: [
    "KNN",
    "Try a larger k so individual noisy neighbors have less influence. Scale features inside each training fold.",
    "neighbors",
    "KNeighborsClassifier",
    "",
    '{"kneighborsclassifier__n_neighbors": [1, 5, 11]}',
    true,
  ],
  svm: [
    "SVM",
    "Try smaller C and lower RBF gamma. These settings can produce a smoother boundary.",
    "svm",
    "SVC",
    "",
    '{"svc__C": [0.1, 1, 10], "svc__gamma": ["scale", 0.01]}',
    true,
  ],
  logistic: [
    "Logistic regression",
    "Use regularization. In scikit-learn, a smaller C means stronger regularization.",
    "linear_model",
    "LogisticRegression",
    "max_iter=1000",
    '{"logisticregression__C": [0.01, 0.1, 1, 10]}',
    true,
  ],
  ridge: [
    "Ridge regression",
    "Shrink large coefficients with an L2 penalty. Try larger alpha values and keep the one with the lowest validation error.",
    "linear_model",
    "Ridge",
    "",
    '{"ridge__alpha": [0.1, 1, 10, 100]}',
    true,
  ],
  neural: [
    "Neural network",
    "Use early stopping to stop training when validation performance stalls. Try a smaller hidden layer or stronger L2 regularization.",
    "neural_network",
    "MLPClassifier",
    "early_stopping=True, max_iter=500, random_state=42",
    '{"mlpclassifier__alpha": [0.001, 0.1]}',
    true,
  ],
};
export function coach(query, id, previous, last) {
  const explicit =
    /\bover ?fit(?:ting|ted|s)?\b|memorizing|high training.*low (test|validation)/.test(
      query,
    );
  const python =
    /\b(python|code|sklearn|scikit|implement|program|snippet|coding)\b/.test(
      query,
    );
  const help =
    /\b(how|prevent|avoid|reduce|fix|stop|control|tackle|handle|limit|combat|solve|solution|remedy|deal|mitigate|manage|regularization|detect|check|diagnose|identify|why|cause)\b/.test(
      query,
    );
  const named = /forest/.test(query)
    ? "forest"
    : /tree/.test(query)
      ? "tree"
      : /knn|nearest neigh/.test(query)
        ? "knn"
        : /svm|support vector/.test(query)
          ? "svm"
          : /logistic/.test(query)
            ? "logistic"
            : /ridge|linear regression/.test(query)
              ? "ridge"
              : /neural|mlp/.test(query)
                ? "neural"
                : null;
  if (
    !explicit &&
    !(
      last?.name === "Overfitting" &&
      (named ||
        /^(show|give|can|what about|how|in |python|code|why|example)/.test(
          query,
        )) &&
      !/underfit|precision|recall|centroid/.test(query)
    )
  )
    return;
  if (!help && !python && !named && !previous) return;
  const type =
    named ||
    previous ||
    {
      8: "ridge",
      9: "logistic",
      10: "knn",
      12: "svm",
      13: "tree",
      14: "forest",
      19: "neural",
      ridge: "ridge",
    }[id] ||
    "tree";
  const [title, tip, module, model, args, grid, scale] = strategies[type];
  const reg = type === "ridge",
    dataset = reg ? "diabetes" : "iris";
  const estimator = model + "(" + args + ")";
  const code = `from sklearn.datasets import load_${dataset}
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.${module} import ${model}
${scale ? "from sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\n" : ""}
X, y = load_${dataset}(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42${reg ? "" : ", stratify=y"}
)
model = ${scale ? "make_pipeline(StandardScaler(), " + estimator + ")" : estimator}
search = GridSearchCV(
    model, ${grid},
    cv=5, scoring="${reg ? "neg_root_mean_squared_error" : "accuracy"}",
    return_train_score=True
)
search.fit(X_train, y_train)
print("Best settings", search.best_params_)
print("Train", ${reg ? "-" : ""}search.cv_results_["mean_train_score"][search.best_index_])
print("Validation", ${reg ? "-" : ""}search.best_score_)
print("Test", ${reg ? "-" : ""}search.score(X_test, y_test))`;
  const intro =
    "Overfitting happens when a model learns training-specific noise. A warning sign is 99% training accuracy but only 75% validation accuracy on comparable data.";
  const body = python
    ? title +
      " in Python · scikit-learn\n" +
      tip +
      "\n\nThis example compares settings with five-fold cross-validation. It reports " +
      (reg ? "RMSE (lower is better)." : "accuracy (higher is better).") +
      " Keep the test set for one final check."
    : intro +
      "\n\n1. Reserve a test set before tuning. Compare training and validation results across folds.\n2. Reduce complexity or regularize. " +
      title +
      " example — " +
      tip +
      "\n3. Collect more representative examples if possible. Keep changes that improve validation performance, then evaluate once on the untouched test set.";
  return { type, body, code: python ? code : null };
}
