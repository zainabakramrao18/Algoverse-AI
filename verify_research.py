"""Compare the browser engine's default Iris run with independent reference models."""
import json
import subprocess
import numpy as np
from sklearn.datasets import load_iris
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import roc_auc_score, average_precision_score
from sklearn.preprocessing import StandardScaler

script = """
import {iris, evaluate, curves,fit} from './research.js'
const c={cols:[0,1,2,3],cat:[],names:['a','b','c','d'],binary:true,model:'gradient',
seed:42,scale:'z',rate:.1,lambda:.01,epochs:80,k:5,threshold:.5,y:r=>+(r[4]==='virginica')}
const a=evaluate(iris,c,true), knn=fit(a.train,{...c,model:'knn'})
console.log(JSON.stringify({train:a.train.map(r=>iris.indexOf(r)),test:a.val.map(r=>iris.indexOf(r)),
pred:a.pairs.map(r=>r[1]),neighbors:a.val.map(knn.predict),...curves(a.pairs)}))
"""
a = json.loads(subprocess.check_output(['node','--input-type=module','-e',script]))
x, labels = load_iris(return_X_y=True)
y = (labels == 2).astype(float)
train, test = a['train'], a['test']
assert len(set(train+test)) == 150 and not set(train).intersection(test)
scaler = StandardScaler().fit(x[train])
X, T = scaler.transform(x[train]), scaler.transform(x[test])
knn = KNeighborsClassifier(n_neighbors=5).fit(X, y[train])
np.testing.assert_allclose(knn.predict_proba(T)[:,1],a['neighbors'])
w = np.zeros(4)
b = 0
for _ in range(80):
    error = 1/(1+np.exp(-(X@w+b))) - y[train]
    b -= .1 * error.mean()
    w -= .1 * (X.T@error/len(train)+.01*w)
scores = 1/(1+np.exp(-(T@w+b)))
np.testing.assert_allclose(scores,a['pred'])
np.testing.assert_allclose([roc_auc_score(y[test],scores),average_precision_score(y[test],scores)],[a['auc'],a['ap']])
print('Verified 30 held-out logistic and neighbor scores, ROC AUC and average precision.')
