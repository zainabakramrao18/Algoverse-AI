// Chapter | term and aliases | explanation | worked example
export const terms =
  `0|Vector|An ordered list of numbers representing one object.|A house with three bedrooms and two bathrooms can be encoded as (3, 2).
0|Dot product|Multiply corresponding entries, then sum. A model uses this to combine features with weights.|(2, 3) · (4, 1) = 8 + 3 = 11.
0|Norm,magnitude|A measure of vector size. The Euclidean norm is the square root of the sum of squares.|The length of (3,4) is 5.
1|Matrix,matrices|A rectangular array of numbers. In a data matrix, rows often represent observations and columns features.|30 students with 4 scores each form a 30 × 4 matrix.
1|Eigenvector|A nonzero vector whose direction stays on the same line under a matrix transformation, unless it maps to zero.|If Av = 3v, then v is an eigenvector.
1|Eigenvalue|The factor by which a matrix scales a particular eigenvector.|If Av = −2v, the eigenvalue is −2. The direction reverses.
2|Derivative|The instantaneous rate at which a function changes.|For f(x) = x² the derivative is 2x, so at x = 3 the slope is 6.
2|Gradient,nabla|A vector of partial derivatives. It points toward the fastest local increase in a function under Euclidean distance.|For x² + y² at (2,3), the gradient is (4,6).
2|Partial derivative|How a function changes with one input while other inputs stay fixed.|For x² + 3y, the partial derivative with respect to x is 2x.
3|Probability|A number from 0 to 1 expressing how likely an event is.|A fair die gives a 1/6 chance of rolling 4.
3|Conditional probability|The chance of an event given that another event has happened.|If 8 of 10 rainy days were cloudy, the observed P(cloudy given rain) is 0.8.
3|Bayes theorem,bayes rule,bayes|Update a prior using evidence. P(A given B) = P(B given A) × P(A) / P(B).|With likelihood 0.8, prior 0.2 and evidence probability 0.4, the posterior is 0.4.
4|Variance|Average squared distance from the mean for a population.|For 2 and 6 the mean is 4 and population variance is 4.
4|Standard deviation|The square root of variance, expressed in the original units.|Variance 9 cm² means a standard deviation of 3 cm.
4|Standardization,standardisation,z score,scaling|Subtract the training mean and divide by the training standard deviation to express a feature in standard deviation units.|A score of 80 with mean 70 and standard deviation 5 becomes 2.
4|Normalization,normalisation,min max|Min-max scaling maps the training range to [0,1] by subtracting the minimum and dividing by the range.|For values from 10 to 30, a value of 15 becomes 0.25.
5|Entropy|How uncertain a class label is. With base-2 logs, H = −Σ p log₂ p.|Two equally likely classes give one bit. A pure node has zero bits.
5|Information gain|The decrease in entropy after a split, weighting children by their sizes.|If parent entropy is 1 and weighted child entropy is 0.3, gain is 0.7 bits.
6|Gradient descent,gd|An optimizer that subtracts a scaled gradient from the current parameters to reduce loss.|Starting at 5 with gradient 4 and rate 0.1 gives 5 − 0.4 = 4.6.
6|Learning rate,step size,eta|Controls the size of each update. A large rate can overshoot and a tiny rate can slow learning.|With gradient 3 and rate 0.01, subtract 0.03 from the weight.
6|Loss function,loss,cost function|A rule that assigns a penalty to a prediction. Training tries to reduce the average penalty.|Squared loss for prediction 8 and target 5 is (8 − 5)² = 9.
7|Machine learning,ml|Learning patterns from examples to make predictions or find structure.|Learn to estimate house prices from past sales.
7|Feature,input variable,predictor|One measurable input supplied to a model.|Floor area is a feature for predicting rent.
7|Label,target,dependent variable|The known answer a supervised model learns to predict.|For an email filter the label might be spam.
7|Supervised learning|Learning a mapping from inputs to known targets.|Train on houses paired with sale prices.
7|Unsupervised learning|Finding structure in data without target labels.|Group shoppers using their purchase histories.
7|Classification|Predicting a category.|Classify a message as spam or legitimate.
7|Regression|Estimating a numerical response.|Predict tomorrow’s temperature in degrees.
7|Overfitting,overfit|Learning quirks of training examples that fail to generalize. Try simpler models, regularization or more representative data.|99% training accuracy and 65% validation accuracy suggests overfitting.
7|Underfitting,underfit|Missing useful structure even in the training data.|A straight line may miss a U-shaped pattern.
7|Training set,training data|Examples used to estimate the model parameters.|Fit coefficients on 80 historical sales.
7|Test set,test data,holdout|Unseen examples reserved for final evaluation.|Score the fitted model on 20 sales excluded from training.
7|Validation set,validation data|Examples used to choose settings before final testing.|Choose k based on validation accuracy.
7|Cross validation|Repeat fitting and validation with different held-out portions, then summarize the scores.|In five-fold validation each fifth serves as validation once.
7|Parameter|A model value usually learned from training data.|The slope of a fitted line is a parameter.
7|Hyperparameter|A setting chosen outside the fitting step.|The maximum depth of a decision tree is a hyperparameter.
7|Accuracy|Correct predictions divided by all predictions.|18 correct out of 20 gives 90%.
7|Precision|Of predicted positives, the fraction that really are positive. TP / (TP + FP).|8 genuine spam messages among 10 flagged gives 80% precision.
7|Recall,sensitivity,true positive rate|Of actual positives, the fraction the model found. TP / (TP + FN).|8 detected among 16 actual spam messages gives 50% recall.
7|F1 score,f1|The harmonic mean of precision and recall. F1 = 2PR / (P + R) when P + R is positive.|Precision 1 and recall 0.5 give F1 ≈ 0.667.
7|Confusion matrix|A table comparing actual classes with predicted classes.|In a binary task it counts true positives, false positives, true negatives and false negatives.
8|Linear regression|Fits a weighted sum of features plus an intercept to predict a number.|With price = 20 + 3 × area, area 5 predicts 35.
8|Slope,coefficient|Change in the prediction for a one-unit increase in a feature while other features stay fixed in a linear model.|In y = 3x + 2 the slope is 3.
8|Intercept|The prediction when every input is zero in a linear model.|In y = 3x + 2 the intercept is 2.
8|Residual|Observed value minus fitted value.|If actual rent is 50 and predicted rent is 46, the residual is 4.
8|Mean squared error,mse|Average of squared prediction errors. Large mistakes receive extra weight.|Errors 1 and 3 give MSE = (1 + 9)/2 = 5.
8|Root mean squared error,rmse|Square root of mean squared error, in target units.|MSE of 25 cm² gives RMSE of 5 cm.
8|Mean absolute error,mae|Average magnitude of the errors.|Errors −2 and 4 give MAE of 3.
8|R squared,r2,coefficient of determination|Compares squared error with predicting the evaluation mean. R² = 1 − SSE/SST when the target varies.|SSE of 20 and SST of 100 give R² = 0.8.
9|Logistic regression|Maps a linear score through a sigmoid to estimate the probability of a positive class.|A probability of 0.7 clears a 0.5 decision threshold.
9|Sigmoid,logistic function|The S-shaped function 1 / (1 + exp(−z)) turns a score into a number between 0 and 1.|A score of 0 gives probability 0.5.
9|Decision threshold,threshold,cutoff|The minimum score for predicting the positive class. Raising it generally reduces positive predictions.|A score of 0.65 passes 0.5 but falls below 0.8.
9|Log loss,cross entropy,binary cross entropy|Penalizes low probability assigned to the true class using the negative logarithm.|For a true positive with p = 0.8 the loss is −ln(0.8) ≈ 0.223.
9|Decision boundary|Where the predicted class changes as the input moves.|At a 0.5 logistic cutoff the boundary is where the linear score equals zero.
10|K nearest neighbors,knn,k nearest neighbours|Predict from the closest labeled examples. Classification commonly uses a majority vote.|Three neighbors labeled A, B, A predict A.
10|K in KNN,k,neighbors,neighbours|The number of nearby examples consulted. Smaller k is more local and can be sensitive to noise.|At k = 5, three A votes and two B votes predict A.
10|Euclidean distance,l2 distance|Straight-line distance, the square root of the sum of squared coordinate differences.|From (0,0) to (3,4) it is 5.
10|Manhattan distance,l1 distance|Sum of absolute coordinate differences, like traveling along city blocks.|From (0,0) to (3,4) it is 7.
11|Naive Bayes,gaussian naive bayes,nb|Combines a class prior with feature likelihoods assuming conditional independence given the class. Gaussian variants use bell curves.|A spam filter combines each word’s evidence with the spam prior.
11|Prior|Probability assigned before seeing the current evidence.|If 1 in 5 messages is spam, start with a prior of 0.2.
11|Likelihood|How well a proposed model or class accounts for the observed evidence.|If 70% of spam messages contain “offer”, P(offer given spam) = 0.7.
11|Posterior|Updated probability after observing evidence.|A message may start with 20% spam probability and rise to 85% after its words are considered.
12|Support vector machine,svm|A classifier that seeks a wide separating margin while allowing controlled violations.|A linear SVM can separate two clusters using a line in two dimensions.
12|Support vector|A training example with a nonzero dual coefficient that helps determine the SVM boundary.|Moving a point on the margin can shift the separator.
12|Margin|The separation between the two supporting planes of an SVM, often expressed as 2 / ‖w‖.|For ‖w‖ = 4 the full margin is 0.5.
12|Kernel,kernel trick|Computes similarity as an inner product in a transformed feature space without explicitly constructing all coordinates.|An RBF kernel can separate a central group from a surrounding ring.
12|RBF,radial basis function,rbf kernel|A similarity function exp(−γ‖x−z‖²) that decreases with distance.|Identical inputs have similarity 1.
12|Gamma,γ|Controls how quickly RBF similarity fades. Larger gamma makes influence more local.|At distance 1, gamma 1 gives similarity about 0.37.
12|C in SVM,c|Penalty on margin violations. A larger C makes violations more costly relative to margin width.|Compare C = 0.1 and 10 on the same noisy data.
13|Decision tree|A sequence of feature tests that routes an observation to a prediction at a leaf.|Split orders by quantity, then by delivery distance.
13|Gini impurity,gini,gini index|Measures class mixing at a node. Compute 1 − Σp² using the class proportions.|A 50/50 binary split of labels has impurity 0.5. A pure node has 0.
13|Leaf,leaf node|A terminal node containing a prediction.|A leaf with 9 positive examples out of 10 can predict 0.9.
13|Depth,max depth|The number of edges from the root to a node. Limiting maximum depth can reduce overfitting.|The root has depth zero and its children depth one.
14|Random forest|Combines many trees fitted with resampled data and random feature subsets. Aggregation can reduce variance.|For regression, tree predictions 4, 6 and 8 average to 6.
14|Bootstrap,bootstrapping,bagging|A bootstrap sample draws rows with replacement. Bagging combines models fitted to such samples.|From A, B, C one bootstrap sample might be B, B, A.
15|K means,kmeans,k means clustering|Alternates between assigning samples to the nearest center and moving each center to the mean of its group.|Values 1, 2, 9, 10 can form groups centered at 1.5 and 9.5.
15|Centroid,cluster center,centre|The coordinate-wise mean of the points in a cluster.|The centroid of (2,4) and (6,8) is (4,6).
15|K in K means,k|The number of groups the algorithm is asked to form.|At k = 3 the algorithm maintains three centers.
15|Inertia,wcss|Total squared distance from each sample to its assigned centroid.|For 1 and 3 around center 2, inertia is 1² + 1² = 2.
15|Silhouette score,silhouette|Compares average distance inside a cluster with average distance to the nearest other cluster. Values near 1 suggest separation.|If within distance is 2 and nearest other distance is 6, score = (6−2)/6 ≈ 0.67.
16|Principal component analysis,pca|Rotates centered data onto directions ordered by variance. Retaining fewer directions reduces dimension.|Compress ten correlated features into two components for a scatter plot.
16|Principal component,pc1|A direction of variation. The first maximizes projected variance and later ones are orthogonal to earlier ones.|For points along y = x the first component runs diagonally.
16|Covariance|How two quantities vary together around their means.|When both tend to rise together, covariance is positive.
16|Explained variance|The share captured by an axis is its eigenvalue divided by the sum of eigenvalues.|Eigenvalues 8 and 2 give the first component an 80% share.
17|Manifold learning,manifold|Finds a low-dimensional representation of data that lies along a curved structure.|Unroll a curved sheet while keeping nearby points close.
17|Isomap|Estimates distances along a neighborhood graph before embedding the points.|Nearby layers of a Swiss roll can be far apart along the sheet.
17|MDS,multidimensional scaling|Places points in fewer dimensions to approximate pairwise distances.|Reconstruct a map from a table of distances between cities.
17|LLE,locally linear embedding|Finds weights that reconstruct each point from neighbors, then preserves those weights in fewer dimensions.|A point halfway between two neighbors should stay near their midpoint.
18|Face detection|Locates faces using boxes and scores without identifying anyone.|Two faces in a photo may give two boxes.
18|IoU,intersection over union|Overlap area divided by the area covered by either box.|Intersection 20 and union 50 give IoU = 0.4.
18|Non maximum suppression,nms|Keeps higher-scoring detections while removing strongly overlapping duplicates.|Two boxes around one face can become one accepted detection.
19|Neural network,nn,ann|Layers of weighted computations that learn patterns by adjusting their parameters.|A small network can fit a curved relationship between two measurements.
19|Neuron|Computes a weighted sum plus bias and applies an activation function.|With input 3, weight 2 and bias 1, the activation receives 7.
19|Activation function,activation,relu|Transforms a neuron’s score. Nonlinear activations allow curved relationships. ReLU returns max(0,x).|ReLU changes −3 to 0 and leaves 4 unchanged.
19|Bias|A learned offset added before activation. In model evaluation, statistical bias instead means systematic prediction error.|For an input of zero the score of a single neuron equals its bias.
19|Weight|A learned multiplier controlling an input’s contribution.|An input of 3 with weight 2 contributes 6 to the score.
19|Backpropagation,backprop,back propagation|Uses the chain rule to compute gradients from the output backward through the network. An optimizer then updates weights.|If dL/dh = 3 and dh/dw = 2, then dL/dw = 6.
19|Forward propagation,forward pass|Computes the prediction by passing inputs through each layer in order.|Inputs → hidden activations → output score.
19|Epoch|One full pass through the training dataset.|With 100 samples and batches of 10, one epoch takes 10 batches.
20|Reinforcement learning,rl|An agent learns which actions yield higher cumulative reward through interaction.|A robot learns a route by receiving a reward at the goal.
20|Q learning,qlearning|Updates an estimate of the long-term value of an action using reward and the best estimated next action value.|With terminal reward 1, old Q of 0 and rate 0.5, new Q is 0.5.
20|Reward|Immediate feedback after taking an action.|Each move costs 0.04 and reaching the goal earns 1.
20|Policy|A rule for selecting actions given the state.|A greedy policy chooses an action with the highest estimated value.
20|Discount factor,gamma,γ|Controls the importance of future rewards.|With gamma 0.9 a reward of 10 one step later contributes 9 now.
20|Exploration,epsilon|Trying alternatives to learn about them. In epsilon-greedy learning, ε sets the chance of a random action.|At ε = 0.1 about one in ten actions is random.
dbscan|DBSCAN|Forms groups by expanding dense neighborhoods and marks isolated points as noise.|A remote observation outside every dense area can be flagged for review.
dbscan|Epsilon,eps,radius|The maximum distance used to count neighbors in DBSCAN.|With ε = 0.5, a point 0.4 units away is included.
dbscan|MinPts,minimum points|The minimum neighborhood count, including the sample itself, needed for a core point.|With MinPts = 4 a sample needs three other nearby observations.
hierarchy|Hierarchical clustering,agglomerative clustering|Builds nested groups. The agglomerative approach repeatedly merges the closest groups.|Starting with five singletons, two merges leave three groups.
hierarchy|Linkage,single linkage,average linkage|Defines group distance. Single uses the minimum cross-group distance and average uses the mean.|Distances 2 and 6 give single linkage 2 and average linkage 4.
hierarchy|Dendrogram|A tree diagram showing the order and distances of hierarchical merges.|Cut across it at a chosen height to read off groups.
ridge|Ridge regression,polynomial ridge regression,ridge,polynomial regression|Ridge penalizes squared coefficients to discourage extreme weights. Polynomial regression adds powers of inputs. The lab combines them.|A quadratic fit uses 1, x and x², with a penalty on the nonconstant coefficients.
ridge|Regularization,regularisation,lambda|Adds a penalty to the training objective to control complexity. Lambda sets its strength in ridge regression.|Larger lambda pulls penalized coefficients closer to zero.
7|Algorithm|A sequence of steps for solving a problem. A learning algorithm uses data to fit a model.|A tree algorithm searches for useful splits. The resulting tree is the model.
7|Model|A learned rule or representation that captures patterns in data.|After fitting, the line y = 2x + 1 is a model.
7|Dataset,data set|A collection of observations used for analysis or learning.|The Iris dataset contains 150 flower measurements, one row per specimen.
7|False positive,fp|An actual negative incorrectly predicted as positive.|A legitimate message gets flagged as spam.
7|False negative,fn|An actual positive missed by the model.|A spam message reaches the inbox.
7|Data leakage,leakage|Training uses information that should be unavailable when predicting new cases. Evaluation may look unrealistically good.|Fitting a scaler on both train and test rows leaks test statistics.
7|Outlier|An observation far from most others under the chosen measurement. It can be genuine or a recording error.|A height listed as 1700 cm deserves a units check.
7|Bias variance tradeoff|A very rigid model can systematically miss patterns. A very flexible model can change sharply with different training samples.|Increasing tree depth may reduce training error while making predictions less stable.
9|Log odds,logit|The natural logarithm of p divided by 1−p, written ln(p/(1−p)). Logistic regression models this value as a linear score.|When p = 0.5 the odds equal 1 and the logit is 0.
11|Conditional independence|Once the class is known, observing one feature leaves the probability of another unchanged under the model.|For two independent features with probabilities 0.4 and 0.5 in one class, their joint probability there is 0.2.
12|Hyperplane|A flat decision surface defined by w·x + b = 0 with nonzero w.|In two dimensions a hyperplane is a line such as x + y = 2.
13|Node,root node|A point in the tree where a test is performed or a prediction is returned. The root is the first node.|The root might ask whether age is above 18.
14|Ensemble|A group of models whose predictions are combined.|A random forest aggregates the predictions of many trees.
15|Cluster,clustering|A cluster is a group of similar observations under the chosen features and distance. Clustering discovers such groups without supplied labels.|Group customers by visit frequency and purchase amount.
16|Dimensionality reduction|Representing data with fewer coordinates while preserving useful structure.|Use PCA to turn four flower measurements into two plotting coordinates.
16|Correlation|Pearson correlation is covariance divided by the product of the standard deviations. It measures linear association from −1 to 1.|For nonconstant x, y = 2x + 3 has correlation 1 with x.
18|Bounding box|A rectangle describing where a detected object lies in an image.|A box starting at pixel (10,20) with width 40 and height 50 ends at (50,70).
19|Batch,batch size,mini batch|A group of examples processed together. Batch size counts those examples.|With 96 examples and batch size 32, an epoch contains three batches.
19|Hidden layer|An intermediate layer between inputs and outputs that learns useful representations.|A layer with eight neurons produces eight activations per input.
20|Agent|The decision maker that chooses actions and receives rewards.|A robot navigating a grid is the agent.
20|State|The information used to describe the current situation for a decision.|In a simple grid the state may be the current cell.
20|Action|A choice available to an agent in a particular state.|In the grid the agent can move up, down, left or right.
20|Q value|Estimated cumulative discounted reward for taking an action in a state and then following a policy.|If moving right ends the episode with reward 1, its true action value is 1.
dbscan|Core point|A sample with at least MinPts observations in its radius, counting itself.|With MinPts 3 a point with two neighbors qualifies.`
    .split("\n")
    .map((row) => {
      let [id, names, definition, example] = row.split("|");
      let [name, ...aliases] = names.split(",");
      return { id, name, aliases, definition, example };
    });
