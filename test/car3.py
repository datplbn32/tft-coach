import sys,json; sys.path[:0]=['tft']
import carousel,items,roster,bench
it=items.Items('data'); bn=bench.Bench('data/empty_bench.png','test/ts.json')
t=roster.Team(bn,'data/panel.json','x'); t.extra=json.load(open('data/learned.json',encoding='utf8'))
t.board=[(1,1,'Kennen'),(2,2,'Neeko'),(3,3,'Nasus'),(4,4,'Ezreal')]; t.star={(1,1):True,(3,3):True}
K=['TFT_Item_'+k for k in ('GiantsBelt','BFSword','NegatronCloak','NeedlesslyLargeRod','TearOfTheGoddess','RecurveBow')]
for load in ({(1,1):3},{(1,1):3,(2,2):3},{(1,1):3,(2,2):3,(4,4):3},{(1,1):3,(2,2):3,(3,3):3,(4,4):3}):
    t.load=load; print(load,carousel.pick(K,[],it,t))
t.load={(1,1):3,(2,2):1}; print('có Gậy',carousel.pick(K,['TFT_Item_NeedlesslyLargeRod'],it,t))
