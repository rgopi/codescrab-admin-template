import json, sys
def bbox(geom):
    xs=[];ys=[]
    def walk(c):
        if isinstance(c[0],(int,float)): xs.append(c[0]); ys.append(c[1])
        else:
            for x in c: walk(x)
    walk(geom['coordinates']); return (round(min(xs),2),round(min(ys),2),round(max(xs),2),round(max(ys),2)), len(xs)
d=json.load(open(sys.argv[1],encoding='utf-8'))
print(len(d['features']), list(d['features'][0]['properties'].keys()))
for f in d['features']:
    p=f['properties']; b,n=bbox(f['geometry'])
    print({k:p[k] for k in list(p)[:4]}, f['geometry']['type'], b, n)
