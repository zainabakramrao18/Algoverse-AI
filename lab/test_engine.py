import engine as e

e.progress = lambda name: None
options = dict(
    ids=[0, 1, 2, 3],
    target=4,
    task="class",
    dedup=True,
    drop=False,
    categories=[],
    scale="z",
    fill="median",
    seed=42,
    k=5,
    depth=5,
    C=1,
    trees=20,
    test=0.2,
    folds=3,
    eps=0.5,
)
e.load(dict(key="Iris"))
for m in ["Logistic", "Naive Bayes", "Random forest", "KNN", "Decision tree", "SVM"]:
    result = e.train(dict(options, models=[m]))
    assert result["name"] == m
    scores = e.evaluate(dict(feature=0, threshold=0.5))
    assert sum(map(sum, scores["matrix"])) == result["test"]
    assert "Prediction" in e.explain(dict(row=["4", "3", "2", "1"]))
for m in ["K-Means", "PCA", "Isomap", "MDS", "LLE", "Hierarchical", "DBSCAN"]:
    result = e.train(dict(options, task="explore", models=[m]))
    assert len(result["points"]) == result["n"]
e.load(dict(key="Diabetes"))
for m in ["Linear", "Ridge", "Decision tree", "KNN", "Random forest", "SVM"]:
    result = e.train(dict(options, task="reg", target=10, models=[m]))
    assert len(e.evaluate(dict(feature=0))["residuals"]) == result["test"]
e.load(
    dict(
        key="csv",
        data="a,b,c\n"
        + "\n".join(f'{i},{"X" if i%2 else "Y"},{i%2}' for i in range(100)),
    )
)
result = e.train(
    dict(options, models=["Logistic"], ids=[0, 1], target=2, categories=[1])
)
assert e.evaluate(dict(feature=1, threshold=0.5))["auc"] > 0.99
assert "Prediction" in e.explain(dict(row=["0", "Z"]))
try:
    e.train(dict(options, models=["KNN"], ids=[0, 2], target=2))
    raise AssertionError("Target leakage accepted")
except ValueError:
    pass
print("Engine checks passed")
e.load(
    dict(
        key="csv",
        data="a,copy,target\n" + "\n".join(f"{i},{i%2},{i%2}" for i in range(100)),
    )
)
for method in ["quadratic", "bins"]:
    result = e.train(
        dict(options, models=["Logistic"], ids=[0, 1], target=2, features=method)
    )
    assert result["warnings"] and "duplicates the target" in result["warnings"][0]
