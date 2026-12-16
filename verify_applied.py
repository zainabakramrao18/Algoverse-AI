import json,subprocess,numpy as np
from sklearn.cluster import DBSCAN,AgglomerativeClustering
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import adjusted_rand_score
from sklearn.linear_model import Ridge
a,b=np.array(json.load(open('science/measurements.json'))[0]),np.array(json.load(open('science/measurements.json'))[1])
script="""import{cluster,fit}from './science/applied.js';console.log(JSON.stringify([cluster('dbscan',{eps:.5,min:5}).labels,cluster('hierarchy',{k:3,link:'Average'}).labels,fit(3,.1,4.2)]))"""
u,v,r=json.loads(subprocess.check_output(['node','--input-type=module','-e',script]))
for model,X,y in [(DBSCAN(),a[:,:3],u),(AgglomerativeClustering(n_clusters=3,linkage='average'),b,v)]:
 z=model.fit_predict(StandardScaler().fit_transform(X))
 print(type(model).__name__,adjusted_rand_score(z,y))
 assert adjusted_rand_score(z,y)==1
x=((a[:,2:3]-4)/3)**np.arange(1,4)
test=np.arange(len(a))%5==0
m=Ridge(alpha=.1).fit(x[~test],a[~test,3])
rmse=np.mean((m.predict(x[test])-a[test,3])**2)**.5
print('RMSE',rmse,r['error'])
assert abs(rmse-r['error'])<1e-9
