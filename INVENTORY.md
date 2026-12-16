# Implementation inventory
No chapter meets every item in the full competition specification yet. Theory is condensed. All 21 chapters have a reading view, KaTeX mathematics, two numerically checked introductory examples, a Python exercise, a graded assessment and further reading. The standalone snippets run in local Python. Library examples are syntax checked only. Browser tests exercise section rendering, guest grading, controls and downloads. They do not certify teaching depth, every displayed equation or model validity on real-world data.

| Lesson | 2D and 3D / simulation | Interactive application and what-if | Outstanding |
|---|---|---|---|
| Vectors | Dot product plot | Scalar input | Vector manipulation |
| Matrices | First coordinate | Scalar input | Full matrix editor |
| Derivatives | Slope | Scalar input | Multivariable field |
| Probability | Bayes posterior | Scalar input | Distribution explorer |
| Variance | Scaling | Scalar input | Covariance editor |
| Entropy | Binary entropy | Scalar input | Split editor |
| Gradient descent | Update plot and separate loss lab | Surface, optimizer, noise | Deeper proofs |
| Foundations | Error curve | Scalar input | Cross-validation exercise |
| Linear regression | Residuals, fitted plane | Price index, step size | Coefficient surface and real prices |
| Logistic | Boundary and probability mesh | Pass probability, cutoff | Dedicated sigmoid trace |
| kNN | Vote and 3D sphere | Product neighbors, k | Image classification |
| Naive Bayes | Evidence updates, posterior mesh | Synthetic signals, prior | Separate density surfaces |
| SVM | Regions, radial lift | Ring classification, scale | Additional kernels |
| Tree | Partitions, prediction heights | Demand class, depth | Full node diagram |
| Forest | Ensemble vote surface | Inventory class, tree count | Per-tree diagrams |
| k-Means | Assignments, center updates | Segmentation, group count | Color compression |
| PCA | Reconstruction paths, axes | Retained dimensions | Image compression |
| Manifolds | Computed embeddings, animated interpolation | MDS, Isomap, LLE | Full separate chapters, per-eigenstep trace |
| Face detection | Box overlap and schematic pyramid | Detection IoU threshold | Annotated evaluation set |
| Neural networks | Fitted curve and response surface | Hidden width | Neuron inspection and full backprop animation |
| Reinforcement | Grid and Q heights | Exploration | Maze walls and policy evaluation |

The original application and comparison tabs use their own teaching models. The application views are educational examples. Frame meanings vary from training iteration to feature inclusion, tree count, geometric interpolation or pyramid level. Code fragments explain operations without line-level synchronization. Dashboard supports study history, progress, notes, bookmarks, experiments and saved project summaries. Remaining platform work includes certificates, full project restoration, advanced syllabus, additional projects, richer data transforms, chart accessibility, exhaustive touch tests and live cross-device progress verification.

## Scientific release • December 2026

This section supersedes the visualization column above. Open #science for the index or #show for competition evidence. The chapter comparison and application tabs retain their own synthetic scenarios. They may use different data and parameters from the linked scientific views.

| Route | Calculation and display |
|---|---|
| #workbench/0 through /20 | Scalars and vectors, span, dot product, matrix maps, Euclidean and Manhattan travel, probability, conditioning, Bayes, moments, covariance, correlation, eigendirections, derivatives, partial derivatives, gradients, loss, optimization, descent, min-max and z-score transforms |
| #learn/8/3 | Linear regression, adjusted response and residual plane |
| #learn/9/3 | Logistic loss, probability mesh and threshold plane |
| #learn/10/3 | Ranked 3D neighbor search with Euclidean and Manhattan slices |
| #learn/11/3 | Gaussian evidence, density curves and posterior mesh |
| #learn/12/3 | SVM contours, dual coefficients and separate radial lift |
| #learn/13/3 | Candidate gains, paths and 3D partitions |
| #learn/14/3 | Bootstrap regression trees, individual paths and running means |
| #learn/15/3 | k-means assignments, editable initial centers and evaluation |
| #learn/16/3 | PCA axes and reconstruction |
| #learn/17/3 | Swiss roll, MDS, Isomap, LLE, matrices and interpolated transition |
| #learn/18/2 | Local Tiny Face Detector with crop replay and suppression |
| #learn/19/3 | Network fit, activations, gradients and prospective updates |
| #learn/20/3 | Q table heights, transition target, TD error and greedy policy |
| #science/dbscan | Density expansion and noise |
| #science/hierarchy | Single and average linkage |
| #science/ridge | Penalized polynomial fits and noiseless grid error |

Each extension includes a real dataset application at #apply/dbscan, #apply/hierarchy or #apply/ridge. They have worked examples and self-checks, with grading in the related core chapters. Run python verify_applied.py for independent numerical comparisons and python applied_test.py for browser coverage. The workbench provides focused interactive notes. Neural and Q-learning views use the original chapter controls. The local detector scans photographs only in 2D. The separate 3D pyramid is schematic. No face recognition or production accuracy claim.

Run npm test and npm run build. From the site root run browser_test.py and science_test.py with Playwright and CHROME pointing at Chromium. The latter expects ../astronaut.png and ../coffee.png from scikit-image 0.24.0 data (NASA astronaut and public-domain coffee image). No test photos are bundled. The browser tests sample control endpoints and default timelines, not the Cartesian product of settings.
