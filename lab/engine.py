"""Browser-only numerical engine. Receives data, never user-supplied code."""

import io, json, csv, time, pickle, base64, zipfile, re
import xml.etree.ElementTree as XML
import numpy as np
import sklearn
from sklearn import datasets, metrics as mt
from sklearn.base import clone
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import (
    StandardScaler,
    MinMaxScaler,
    OneHotEncoder,
    PolynomialFeatures,
    KBinsDiscretizer,
)
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression, LinearRegression, Ridge
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.naive_bayes import GaussianNB
from sklearn.svm import SVC, SVR
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.model_selection import train_test_split, StratifiedKFold, KFold
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans, AgglomerativeClustering, DBSCAN
from sklearn.manifold import Isomap, LocallyLinearEmbedding, MDS


def check(ok, msg):
    if not ok:
        raise ValueError(msg)


def excel(raw):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        check(
            sum(i.file_size for i in z.infolist()) < 40_000_000,
            "Expanded workbook exceeds 40 MB.",
        )

        def read(name):
            body = z.read(name)
            check(
                b"<!DOCTYPE" not in body.upper() and b"<!ENTITY" not in body.upper(),
                "Unsupported XML declaration.",
            )
            return XML.fromstring(body)

        strings = (
            ["".join(x.itertext()) for x in read("xl/sharedStrings.xml")]
            if "xl/sharedStrings.xml" in z.namelist()
            else []
        )
        rows = []
        for row in read("xl/worksheets/sheet1.xml").iterfind(".//{*}row"):
            data = []
            for c in row.findall("{*}c"):
                col = 0
                for letter in re.match("[A-Z]+", c.get("r"))[0]:
                    col = col * 26 + ord(letter) - 64
                check(0 < col <= 65, "Use at most 65 columns in sheet1.")
                check(
                    c.find("{*}f") is None,
                    "Paste Excel formulas as values before importing.",
                )
                v = c.findtext("{*}v", "")
                if c.get("t") == "s":
                    v = strings[int(v)]
                if c.get("t") == "inlineStr":
                    v = "".join(c.itertext())
                data += [""] * (col - len(data))
                data[col - 1] = v
            if any(data):
                rows.append(data)
        return [r + [""] * (len(rows[0]) - len(r)) for r in rows]


def number(x):
    try:
        return bool(np.isfinite(float(x)))
    except (ValueError, TypeError):
        return False


def profile(rows):
    global headers, records, trained
    trained = None
    check(31 <= len(rows) <= 10001, "Provide a header and 30–10,000 data rows.")
    headers = [str(h).strip() for h in rows[0]]
    check(
        2 <= len(headers) <= 65 and len(set(headers)) == len(headers) and all(headers),
        "Use 2–65 unique, nonempty column names.",
    )
    check(
        all(len(r) == len(headers) for r in rows),
        "Inconsistent row lengths. Check the delimiter and header.",
    )
    records = [
        tuple(
            (
                ""
                if str(x).strip().lower() in ("", "na", "n/a", "nan", "null", "?")
                else str(x).strip()
            )
            for x in r
        )
        for r in rows[1:]
    ]
    cols = []
    for col in zip(*records):
        vals = set(col) - {""}
        cols.append(
            dict(
                numeric=bool(vals) and all(map(number, vals)),
                unique=len(vals),
                missing=col.count(""),
            )
        )
    return dict(
        headers=headers,
        cols=cols,
        n=len(records),
        duplicates=len(records) - len(set(records)),
        sample=records[:4],
    )


def load(d):
    key = d["key"]
    if key == "xlsx":
        return profile(excel(base64.b64decode(d["data"])))
    if key == "csv":
        s = d["data"].lstrip("\ufeff")
        try:
            delim = csv.Sniffer().sniff(s[:4000], delimiters=",;\t").delimiter
        except csv.Error:
            delim = ","
        return profile(
            [r for r in csv.reader(io.StringIO(s), delimiter=delim) if any(r)]
        )
    ds = {
        "Iris": datasets.load_iris,
        "Wine": datasets.load_wine,
        "Wisconsin": datasets.load_breast_cancer,
        "Digits": datasets.load_digits,
        "Diabetes": datasets.load_diabetes,
    }
    if key in ds:
        b = ds[key]()
        return profile(
            [list(b.feature_names) + ["target"]]
            + [
                list(x) + [b.target_names[y] if "target_names" in b else y]
                for x, y in zip(b.data, b.target)
            ]
        )
    rng = np.random.default_rng(42)

    def a(n):
        return int(rng.integers(1, n + 1))

    def sample():
        x, y, z = a(100), a(100), a(100)
        noise = rng.normal(0, 6)
        return {
            "Students": [
                x / 5,
                y,
                z,
                "pass" if 0.35 * x + 0.25 * y + 0.4 * z + noise >= 55 else "review",
            ],
            "Customers": [x * 1500, y, a(4) * 10 + z // 8],
            "Housing": [
                x * 20 + 500,
                1 + y // 25,
                z // 4,
                round(
                    2500000 + x * 90000 + 200000 * (y // 25) - z * 8000 + noise * 50000
                ),
            ],
            "Retail": [x, y, z, "idle" if z + x - y + noise > 95 else "active"],
            "Harvest": [
                x * 2,
                20 + y / 5,
                z,
                round(
                    max(
                        0.1,
                        2
                        + x * 0.025
                        - 0.02 * (y / 5 - 10) ** 2
                        + z * 0.01
                        + noise * 0.06,
                    ),
                    2,
                ),
            ],
            "Solar": [
                x / 10,
                1 + y // 20,
                z,
                round(x / 10 * (1 + y // 20) * (0.84 - 0.004 * z), 2),
            ],
            "Stockout": [
                x,
                y / 10,
                z // 10 + 1,
                "risk" if x < y / 10 * (z // 10 + 1) + noise else "covered",
            ],
        }[key]

    return profile([d["fields"]] + [sample() for _ in range(320)])


def score(y, p, cls):
    if cls:
        return [
            float(f(y, p, average="macro", zero_division=0))
            for f in (mt.f1_score, mt.precision_score, mt.recall_score)
        ] + [mt.accuracy_score(y, p)]
    return [
        float(np.sqrt(mt.mean_squared_error(y, p))),
        mt.mean_absolute_error(y, p),
        mt.r2_score(y, p),
    ]


def train(d):
    global trained
    trained = None
    ids = d["ids"]
    target = d["target"]
    task = d["task"]
    cls = task == "class"
    uns = task == "explore"
    check(
        ids and (uns or target not in ids), "Choose predictors and exclude the target."
    )
    rows = list(dict.fromkeys(records)) if d["dedup"] else records
    rows = [
        r
        for r in rows
        if (uns or r[target]) and (not d["drop"] or all(r[i] for i in ids))
    ]
    check(len(rows) >= 30, "Need 30 usable observations after cleaning.")
    X = np.array([[r[i] or np.nan for i in ids] for r in rows], dtype=object)
    nums = [j for j, i in enumerate(ids) if i not in d["categories"]]
    cats = [j for j in range(len(ids)) if j not in nums]
    for j in nums:
        check(
            all(number(x) or type(x) != str for x in X[:, j]),
            "Mark non-numeric predictors as categorical.",
        )
        X[:, j] = X[:, j].astype(float)
    check(
        sum(len(set(X[:, j])) for j in cats) + len(nums) <= 180,
        "Too many encoded columns. Exclude identifiers and free text.",
    )
    scale = {"z": StandardScaler(), "min": MinMaxScaler(), "none": "passthrough"}[
        d["scale"]
    ]
    features = d.get("features", "raw")
    check(
        features != "quadratic" or len(nums) <= 12,
        "Use at most 12 numeric predictors for quadratic expansion.",
    )
    expansion = {
        "raw": "passthrough",
        "quadratic": PolynomialFeatures(2, include_bias=False),
        "bins": KBinsDiscretizer(n_bins=4, encode="onehot-dense", strategy="uniform"),
    }[features]
    pre = ColumnTransformer(
        [
            (
                "num",
                make_pipeline(SimpleImputer(strategy=d["fill"]), expansion, scale),
                nums,
            ),
            (
                "cat",
                make_pipeline(
                    SimpleImputer(strategy="most_frequent"),
                    OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                ),
                cats,
            ),
        ]
    )
    seed = d["seed"]
    k = d["k"]
    depth = d["depth"]
    C = d["C"]
    names = [headers[i] for i in ids]
    if uns:
        Z = pre.fit_transform(X)
        m = d["models"][0]
        check(Z.shape[1] >= 2, "Choose at least two usable features.")
        check(
            len(Z) <= 1500 or m in ["PCA", "K-Means"],
            "Use ≤1,500 rows for pairwise methods.",
        )
        check(m != "MDS" or len(Z) <= 350, "MDS supports up to 350 rows.")
        obj = {
            "K-Means": KMeans(n_clusters=k, n_init=5, random_state=seed),
            "PCA": PCA(2),
            "Hierarchical": AgglomerativeClustering(n_clusters=k),
            "DBSCAN": DBSCAN(eps=d["eps"], min_samples=k),
            "Isomap": Isomap(n_neighbors=k, n_components=2, eigen_solver="arpack"),
            "LLE": LocallyLinearEmbedding(
                n_neighbors=k, n_components=2, eigen_solver="arpack", random_state=seed
            ),
            "MDS": MDS(n_components=2, n_init=1, max_iter=80, random_state=seed),
        }[m]
        cluster = hasattr(obj, "fit_predict")
        if cluster:
            labels = obj.fit_predict(Z)
            mask = labels >= 0
            count = len(set(labels[mask]))
            info = {"Groups": count, "Noise rows": int(sum(~mask))}
            if 1 < count < sum(mask):
                info["Silhouette (non-noise)"] = mt.silhouette_score(
                    Z[mask], labels[mask], sample_size=1000, random_state=seed
                )
            if m == "K-Means":
                info["Inertia"] = obj.inertia_
            projection = PCA(min(3, Z.shape[1]), random_state=seed).fit_transform(Z)
            points = projection[:, :2]
        else:
            labels = np.zeros(len(Z), int)
            points = obj.fit_transform(Z)
            info = {"Rows": len(Z), "Dimensions": 2}
            if m == "PCA":
                info["Retained variance"] = sum(obj.explained_variance_ratio_)
            if m == "MDS":
                info["Stress"] = obj.stress_
            if m == "LLE":
                info["Reconstruction error"] = obj.reconstruction_error_
        trained = (make_pipeline(pre, obj), names, None, None, None, None)
        return dict(
            name=m,
            info=info,
            points=np.column_stack([points, labels]).tolist(),
            cluster=cluster,
            third=projection[:, 2].tolist() if cluster and projection.shape[1] == 3 else [],
            n=len(X),
        )
    y = np.array([r[target] for r in rows])
    if cls:
        labels, counts = np.unique(y, return_counts=True)
        check(
            2 <= len(labels) <= 20 and min(counts) >= 10,
            "Choose 2–20 classes with at least 10 rows each.",
        )
    else:
        check(all(map(number, y)), "Regression needs a numeric target.")
        y = y.astype(float)
        check(np.std(y) > 0, "The target is constant.")
    trainX, testX, trainY, testY = train_test_split(
        X, y, test_size=d["test"], random_state=seed, stratify=y if cls else None
    )
    check(
        k <= len(trainY) * 0.66 or "KNN" not in d["models"], "Lower the neighbor count."
    )
    if cls:
        check(
            min(np.unique(trainY, return_counts=True)[1]) >= d["folds"],
            "Reduce the fold count.",
        )
    warnings = []
    for j, name in enumerate(names):
        if all(
            str(x) == str(y) or (number(x) and number(y) and float(x) == float(y))
            for x, y in zip(trainX[:, j], trainY)
        ):
            warnings.append(
                name
                + " duplicates the target on development rows. Remove this predictor before interpreting any score."
            )
        elif len(set(trainX[:, j])) == len(trainY) and re.search(
            r"(^|[ _-])(id|index|roll|serial)([ _-]|$)", name, re.I
        ):
            warnings.append(
                name + " may be an identifier. Verify that it is a legitimate input."
            )
    if len(rows) > len(set(rows)):
        warnings.append(
            "Exact repeats could cross folds. Check whether these rows are independent."
        )
    folds = list(
        (StratifiedKFold if cls else KFold)(
            d["folds"], shuffle=True, random_state=seed
        ).split(trainX, trainY)
    )
    pool = {
        "Baseline": (
            DummyClassifier(strategy="most_frequent") if cls else DummyRegressor()
        ),
        "KNN": (KNeighborsClassifier if cls else KNeighborsRegressor)(n_neighbors=k),
        "Decision tree": (DecisionTreeClassifier if cls else DecisionTreeRegressor)(
            max_depth=depth, random_state=seed
        ),
        "Random forest": (RandomForestClassifier if cls else RandomForestRegressor)(
            max_depth=depth, n_estimators=d["trees"], random_state=seed, n_jobs=1
        ),
        "SVM": SVC(C=C, probability=True, random_state=seed) if cls else SVR(C=C),
        "Logistic": LogisticRegression(C=C, max_iter=600, random_state=seed),
        "Naive Bayes": GaussianNB(),
        "Linear": LinearRegression(),
        "Ridge": Ridge(alpha=C),
    }
    # Cache validation predictions only. Each row is scored once per model.
    audit = {"truth": trainY.tolist(), "fold": [0] * len(trainY)}
    for i, (_, b) in enumerate(folds):
        for index in b:
            audit["fold"][index] = i + 1
    board = []
    for name in ["Baseline"] + d["models"]:
        progress(name)
        t = time.perf_counter()
        scores = []
        predictions = [None] * len(trainY)
        for a, b in folds:
            model = make_pipeline(clone(pre), clone(pool[name])).fit(
                trainX[a], trainY[a]
            )
            held = model.predict(trainX[b])
            for index, prediction in zip(b, held.tolist()):
                predictions[index] = prediction
            scores.append(score(trainY[b], held, cls))
        board.append(
            dict(
                name=name,
                predictions=predictions,
                means=np.mean(scores, axis=0).tolist(),
                folds=np.array(scores)[:, 0].tolist(),
                sd=np.std(scores, axis=0)[0],
                ms=round(1000 * (time.perf_counter() - t)),
            )
        )
    board.sort(key=lambda r: r["means"][0], reverse=cls)
    winner = next(r for r in board if r["name"] != "Baseline")
    if features != "raw" and nums:
        # Change only the expansion step. Never use the final test set to compare features.
        progress("original numeric features")
        original = clone(pre).set_params(
            num=make_pipeline(SimpleImputer(strategy=d["fill"]), clone(scale) if not isinstance(scale, str) else scale)
        )
        audit["original"] = []
        for a, b in folds:
            reference = make_pipeline(clone(original), clone(pool[winner["name"]]))
            reference.fit(trainX[a], trainY[a])
            audit["original"].append(score(trainY[b], reference.predict(trainX[b]), cls)[0])
    model = make_pipeline(pre, pool[winner["name"]]).fit(trainX, trainY)
    trained = (model, names, testX, testY, cls, trainX)
    return dict(
        name=winner["name"],
        board=board,
        audit=audit,
        warnings=warnings,
        n=len(X),
        test=len(testY),
        labels=labels.tolist() if cls else [],
        train=score(trainY, model.predict(trainX), cls),
    )


def evaluate(d):
    model, names, X, y, cls, trainX = trained
    raw = model.predict(X)
    pred = raw.copy()
    out = {}
    if cls:
        labels = model.classes_
        if len(labels) == 2:
            p = model.predict_proba(X)[:, 1]
            pred = labels[(p >= d["threshold"]).astype(int)]
            precision, recall, _ = mt.precision_recall_curve(y, p, pos_label=labels[1])
            out.update(
                auc=mt.roc_auc_score(y, p),
                pr=np.column_stack([recall, precision]).tolist(),
                positive=labels[1],
            )
        out["matrix"] = mt.confusion_matrix(y, pred, labels=labels).tolist()
        out["weighted"] = mt.f1_score(y, pred, average="weighted", zero_division=0)
    else:
        out["residuals"] = np.column_stack([pred, y - pred]).tolist()
    out["metrics"] = score(y, pred, cls)
    rng = np.random.default_rng(52)
    if cls:
        values = (pred == y).astype(float)
    else:
        values = (pred - y) ** 2
    boot = [np.mean(rng.choice(values, len(y))) for _ in range(400)]
    out["interval"] = np.percentile(
        boot if cls else np.sqrt(boot), [2.5, 97.5]
    ).tolist()
    j = d["feature"]
    changed = X.copy()
    changed[:, j] = rng.permutation(X[:, j])
    out["stress"] = score(y, model.predict(changed), cls)[0]
    out["reference"] = score(y, raw, cls)[0]
    out["changed"] = int(sum(raw != model.predict(changed))) if cls else None
    out["examples"] = [[str(a), str(b)] for a, b in zip(y, pred)][:15]
    return out


def explain(d):
    model, names, X, y, cls, trainX = trained
    row = np.array([[v or np.nan for v in d["row"]]], dtype=object)
    est = model[-1]
    trans = model[0]
    z = trans.transform(row)
    features = trans.get_feature_names_out(names)
    out = {"Prediction": str(model.predict(row)[0])}
    if cls:
        out["Probability"] = dict(
            zip(model.classes_, model.predict_proba(row)[0].tolist())
        )
    if hasattr(est, "feature_importances_"):
        out["Global impurity importance"] = dict(
            sorted(
                zip(features, est.feature_importances_.tolist()), key=lambda x: -x[1]
            )[:10]
        )
    if hasattr(est, "tree_"):
        out["Decision path"] = [
            f'{features[est.tree_.feature[t]]} {"≤" if z[0,est.tree_.feature[t]]<=est.tree_.threshold[t] else ">"} {est.tree_.threshold[t]:.4g}'
            for t in est.decision_path(z).indices
            if est.tree_.feature[t] >= 0
        ]
    if hasattr(est, "kneighbors"):
        distances, idx = est.kneighbors(z)
        out["Nearest training rows (index, distance)"] = list(
            zip(idx[0].tolist(), distances[0].tolist())
        )
    if hasattr(est, "coef_"):
        w = np.atleast_2d(est.coef_)
        j = list(model.classes_).index(out["Prediction"]) if cls and len(w) > 1 else 0
        out["Contributions to linear score (binary uses second class)"] = dict(
            zip(features, (z[0] * w[j]).tolist())
        )
        out["Intercept"] = float(np.atleast_1d(est.intercept_)[j])
    return out


def run(d):
    if d["op"] == "load":
        return load(d)
    if d["op"] == "train":
        return train(d)
    if d["op"] == "test":
        return evaluate(d)
    if d["op"] == "predict":
        return explain(d)
    if d["op"] == "save":
        return base64.b64encode(
            pickle.dumps(
                dict(
                    pipeline=trained[0],
                    features=trained[1],
                    version=sklearn.__version__,
                )
            )
        ).decode()
    return sklearn.__version__
