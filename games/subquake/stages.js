// The eight stages. Each event is [where along the stage, what, depth or null, extras]; a 'lock' holds the screen until its wave is sunk.
const WORLD=300,SEA=70;
const row=(x,k,n,dx,y,dy=0,o={})=>Array.from({length:n},(_,i)=>[x+i*dx,k,y+i*dy,o]);
const wing=(x,y,o={})=>[[x,'wing',y,o]];
// Things in a column, one above another, are there to be caught in a single strike from below.
const STAGES=[
{n:'SUNSET CITY',w:0,len:2900,say:'Dive under the cold layer and go quiet. Then come up hard, right underneath them.',ev:[
 [520,'freight'],[900,'patrol'],[900,'mini',140],...wing(1060,130),[1130,'freight'],
 [1300,'lock',null,{wave:[[0,'patrol'],[.6,'mini',140],[2.4,'freight'],[3,'mini',150],[5,'wing',150]]}],
 ...row(1460,'mine',4,44,214,8),[1600,'plane'],[1640,'patrol'],[1720,'plane'],...wing(1800,120),[1900,'ship'],[1930,'mini',140],[2120,'crab'],[2170,'patrol'],[2180,'mini',120],[2190,'mini',160],...wing(2280,160),
 [2420,'lock',null,{wave:[[0,'ship'],[1,'mini',140],[3.5,'wing',130],[5,'plane'],[5.6,'freight'],[6,'mini',150]]}],...row(2600,'mine',3,50,140,34),[2740,'freight']]},
{n:'IRON HORIZON',w:0,len:2300,boss:'dread',say:'A sonar ring gives you away if you move. Hold still until it has passed.',ev:[
 [400,'buoy'],[430,'freight'],[640,'ship'],[660,'mini',140],[780,'crab'],[860,'plane'],[900,'plane'],...row(960,'mine',5,34,130,24),[1120,'patrol'],[1130,'mini',120],[1140,'mini',160],
 [1260,'lock',null,{wave:[[0,'patrol'],[.8,'ship'],[2.5,'wing',140],[4,'mini',150],[5,'plane'],[6,'patrol']]}],
 [1440,'buoy'],[1470,'freight'],[1600,'ship'],...wing(1660,150),...row(1740,'mine',4,44,226,-28),[1880,'mini',130],[1890,'mini',170],[1960,'plane']]},
{n:'NEON HARBOUR',w:1,len:3000,hump:[[1010,150,52],[2210,150,56]],say:'Aircraft are dropping sonar buoys. In the shallows there is nowhere to hide.',ev:[
 ...row(400,'jelly',2,70,130,30),[560,'buoy'],[600,'patrol'],[620,'mini',140],[760,'turret'],[820,'plane'],[960,'hunter',150],...wing(1100,170),...row(1180,'jelly',3,54,120,24),
 [1300,'lock',null,{wave:[[0,'hunter',140],[1,'patrol'],[2,'mini',160],[3,'mini',120],[5,'plane'],[6,'ship']]}],
 [1480,'turret'],[1520,'freight'],[1540,'jelly',140],[1680,'ship'],...wing(1760,150),[1840,'freight'],...row(1920,'mine',5,36,232,-22),[2080,'hunter',160],[2180,'plane'],[2230,'plane'],
 [2480,'lock',null,{wave:[[0,'hunter',120],[.5,'hunter',165],[3,'wing',140],[4,'freight'],[5,'plane'],[7,'patrol'],[7.500,'mini',140]]}],...row(2660,'jelly',3,60,170,-24),[2820,'freight']]},
{n:'THE LONG EEL',w:1,len:2300,boss:'eel',hump:[[900,140,50]],say:'It is blind and hunts by sound. Let it bite the place where you were.',ev:[
 ...wing(380,140),[480,'patrol'],[490,'mini',130],[600,'turret'],[660,'buoy'],[740,'hunter',150],...row(880,'jelly',4,50,110,22),[1100,'patrol'],[1130,'ship'],[1140,'mini',150],
 [1280,'lock',null,{wave:[[0,'crab'],[0,'ship'],[2,'hunter',150],[4,'plane'],[5,'freight'],[5.500,'mini',140],[7,'wing',150]]}],
 [1460,'freight'],[1480,'jelly',130],[1540,'turret'],...row(1600,'mine',5,38,130,24),[1800,'hunter',160],[1840,'buoy'],[1850,'patrol'],[1980,'jelly',150]]},
{n:'WHITE SHELF',w:2,len:3000,ceil:1,hump:[[1130,130,40]],say:'Ice above you. Hit it from below and it comes down on them.',ev:[
 ...row(400,'berg',4,50,0),[520,'mini',150],[560,'mini',180],...wing(660,170),...row(780,'berg',2,60,0),[900,'hunter',160],...row(1000,'mine',4,44,150,20),[1160,'crab'],
 [1280,'lock',null,{wave:[[0,'hunter',150],[1,'mini',170],[2.500,'mini',140],[3,'crab'],[5,'hunter',170],[6,'wing',160]]}],
 ...row(1460,'berg',4,48,0),[1540,'mini',150],[1580,'mini',170],[1640,'turret'],[1720,'jelly',160],[1760,'jelly',180],...wing(1840,150),[2000,'hunter',150],[2010,'hunter',180],[2080,'turret'],...row(2140,'berg',4,50,0),[2280,'crab'],[2300,'mini',150],[2330,'mini',170],
 [2460,'lock',null,{wave:[[0,'hunter',140],[0,'hunter',180],[2,'crab'],[3,'mini',150],[3.200,'mini',175],[5,'hunter',160],[7,'wing',170]]}],...row(2640,'mine',4,42,236,-24)]},
{n:'ICE DRILL',w:2,len:2400,ceil:1,boss:'drill',say:'It charges the last sound it heard. If you are silent when it does, it jams in the rock.',ev:[
 ...row(380,'berg',3,60,0),[500,'mini',140],[510,'mini',175],...wing(660,170),[780,'turret'],[860,'hunter',160],...row(960,'berg',4,44,0),[1080,'mini',150],[1100,'jelly',180],[1140,'jelly',150],
 [1260,'lock',null,{wave:[[0,'crab'],[.5,'mini',160],[1.500,'hunter',150],[3,'hunter',175],[5,'mini',150],[5.200,'mini',180],[6.500,'wing',170]]}],
 ...row(1440,'mine',5,36,140,22),[1620,'turret'],[1680,'crab'],...wing(1760,160),[1880,'hunter',170],[1890,'hunter',140],...row(1960,'berg',4,44,0)]},
{n:'THE MACHINE',w:3,len:3100,ceil:1,hump:[[1060,150,42],[1720,130,40],[2220,150,44]],say:'This is where they are built. Every wall is listening.',ev:[
 [400,'turret'],[440,'cturret'],[520,'hunter',150],[640,'cturret'],[680,'hunter',170],...row(800,'jelly',4,44,130,16),[1000,'turret'],[1080,'cturret'],...wing(1140,140),[1220,'cturret'],[1230,'mini',150],
 [1320,'lock',null,{wave:[[0,'hunter',140],[.5,'hunter',175],[2,'mini',150],[3.500,'crab'],[5,'hunter',160],[6,'wing',150],[8,'mini',170],[8.300,'mini',140]]}],
 ...row(1500,'mine',6,32,130,20),[1700,'cturret'],[1740,'turret'],[1800,'hunter',170],...wing(1880,170),[1980,'crab'],[2060,'cturret'],[2110,'cturret'],...row(2240,'jelly',4,40,180,-18),[2400,'hunter',150],[2420,'hunter',175],
 [2540,'lock',null,{wave:[[0,'hunter',130],[0,'hunter',165],[1,'crab'],[4,'mini',140],[4.200,'mini',170],[6.500,'hunter',150],[8,'wing',160]]}],...row(2740,'mine',5,40,236,-24)]},
{n:'KRAKEN',w:3,len:1900,ceil:1,boss:'kraken',say:'It only opens its eye to look for you. Go quiet, wait for the eye, then strike.',ev:[
 ...wing(380,140),[480,'hunter',160],[560,'hunter',170],[640,'cturret'],[660,'turret'],...row(760,'jelly',3,50,130,20),[920,'crab'],[950,'mini',150],
 [1080,'lock',null,{wave:[[0,'hunter',140],[0,'hunter',175],[2,'mini',160],[4,'mini',140],[4.300,'mini',170],[6,'hunter',150],[7,'wing',170]]}],
 [1260,'turret'],[1300,'cturret'],[1340,'turret'],...row(1420,'mine',5,36,140,24)]}];
if(typeof module!='undefined')module.exports={STAGES,WORLD,SEA};
