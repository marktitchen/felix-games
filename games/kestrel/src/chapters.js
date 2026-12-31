// The four chapters: where everything stands, what it looks like and how the weather behaves. Rules are in sim.js.
// short: names on the map. jobs, in the order the game asks for them: [kind, how many, line on the pause card, what to say at the top (first one, later ones)]
const seeded=s=>()=>(s=s*16807%2147483647)/2147483647;
const SOLID={cargo:120,boat:46,tug:46,bow:46,whale:60,flat:74,church:66,house:62,road:96,trawler:58,w_boat:50,w_tug:48,w_buoy:26,w_cargo:120,rig:70,station:72,ship:110,berg:52,boxes:50,habitat:78,shuttle:84,mesa:66,crystal:42,plant:70,factory:80};
const HERON={dx:74,dy:-122,z:48,r:62};
const FLATS=[[1150,760],[2900,1350],[2500,2700],[3450,2500],[560,930],[1750,2300],[2050,440]];
function town(){const r=seeded(77),o=[...FLATS.map(f=>['flat',...f]),['road',1900,3420],['road',1560,1160],['road',3180,3120],['w_cargo',3300,3480],['trawler',1300,2960],['trawler',2700,1750],['w_boat',620,3150],['w_tug',2400,2180],['w_buoy',1020,2600],['w_buoy',1500,1950],['w_buoy',2450,900],['w_buoy',3000,560]],
  keep=[[1550,2650,190],[3350,900,220],[2250,3150,210],[2600,3380,200],[820,640,210],[560,2400,420],[3300,2800,190],[1700,2760,110],[960,560,90],[3000,3050,120]],D=[[1250,850,640],[2650,2550,720],[1500,3250,520],[3150,1100,560],[600,1300,420],[2000,700,420]];
 for(let i=-9;i<10;i++)for(let j=-9;j<10;j++){const x=1920+(i+j)*150+r()*26,y=1920+(i-j)*145+r()*26,k=r(),t=r();if(x<130||y<170||x>3710||y>3720||!D.some(d=>Math.hypot(d[0]-x,d[1]-y)<d[2]*(.6+k*.5)))continue;
  if(Math.abs(y-41-.967*(3000-x))*.72<230||keep.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2])||o.some(q=>Math.hypot(q[1]-x,q[2]-y)<(q[0]=='road'?215:165)))continue;o.push([t<.1?'church':t<.3?'flat':t<.95?'house':'trawler',x|0,y|0])}
 return o}
const scatter=(seed,list,n,keep)=>{const r=seeded(seed),o=[];for(let i=0;i<n*6&&o.length<n;i++){const x=120+r()*3600,y=160+r()*3560;if(keep.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2])||o.some(q=>Math.hypot(q[1]-x,q[2]-y)<330))continue;o.push([list[Math.floor(r()*list.length)],x|0,y|0])}return o};
const CHAPTERS={
1:{n:1,name:'Salt Sea',story:'The sea has dried up and raiders rule the salt. Eight of your crew are stranded out there. Fly out and bring them home.',craft:'Orange rescue helicopter. Carries 6.',place:'on the salt',home:'the Heron',
 ground:'salt',fly:64,base:'base',BASE:{x:620,y:3250},PAD:HERON,heli:'heli',boom4:0,dust:'dust',gold:390,show:[820,980,0],
 skin:{radar:'radar',depot:'depot',jail:'jail',tower:'tower',garage:'garage',tents:'tents',ring:'ring',gun:'gun',buggy:'buggy',bgun:'bgun',sam:'truck',rack:'rack',man:'raider'},wreck:{depot:'depotX',radar:'radarX',jail:'jailX',garage:'rubble',small:'scrap'},
 short:{radar:'Radar',depot:'Fuel depot',jail:'Jail'},
 jobs:[['radar',2,'Destroy both radars','Destroy the first radar truck','Destroy the last radar truck'],['depot',1,'Destroy the fuel depot','Destroy the fuel depot'],['jail',1,'Break open the jail','Break open the jail']],
 spawn:{k:'buggy',at:[2430,2090],home:[2300,2300],needs:'depot',max:6,every:26},
 boss:{name:'the Breaker',spr:'boss',from:[3700,290],stop:930,v:23,ve:17,deck:46,guns:[[160,129],[200,99],[241,65]],head:[108,78],weak:'the bridge',lost:'The Breaker reached the Heron',tip:'Take out its three guns first, then hit the bridge.',retry:'Try the Breaker again'},
 scene:[['cargo',820,980],['light',3250,3080],['boat',1720,3260],['tug',2090,3450],['bow',2380,3190],['boat',1480,3560],['whale',1900,800],['buoy',1240,2700],['buoy',2980,2760],['buoy',420,1900],
 ['spire',1560,1130],['spire',1610,1190],['spire',2560,3560],['spire',330,2500],['spire',3560,1980],['spire',3500,2040],['rocks',1000,2050],['rocks',3480,3380],['rocks',2060,1300],['rocks',340,520],['rocks',3620,560],['bow',3300,430],['tug',1150,440],['rocks',2700,2850],['spire',1960,2480],['whale',3380,2380],['rocks',1800,3640],['buoy',2300,420]],
 beds:['pink','mud','white'],pools:[['pool3',1290,2330],['pool1',2080,1120],['pool2',500,1450],['pool4',980,1260],['pool1',3420,2700],['pool2',2850,3420],['pool4',2900,3300],['pool3',3420,1080],['pool2',1700,540],['pool1',280,2830],['pool4',2620,2380],['pool2',2450,2820],['pool1',1300,3700],['pool3',420,250],['pool4',1840,1960]],
 setup(E,P,I){
 E('radar',1400,1760);E('gun',1540,1870);E('man',1330,1840);E('man',1470,1690);E('buggy',1250,1620);
 E('buggy',1080,1330);E('man',1200,1130);E('man',930,1290);
 E('depot',2260,2130);E('garage',2500,2010);E('gun',2090,2010);E('gun',2420,2270);E('tower',2120,2250);E('man',2330,2280);E('man',2180,2280);E('man',2380,1960);E('buggy',2620,2120);
 E('radar',2720,560);E('sam',2560,640);E('gun',2860,680);E('man',2680,680);E('man',2800,470);E('buggy',2480,480);E('tents',2880,470);
 E('jail',3080,1540);E('tents',3290,1440);E('tower',2930,1480);E('tower',3230,1640);E('gun',3090,1720);E('sam',3330,1610);E('man',3010,1640);E('man',3160,1640);E('man',3230,1520);E('man',2990,1440);E('buggy',2850,1680);
 E('sam',3060,2960);E('gun',3400,2930);E('man',3150,3190);E('buggy',3080,3260);
 P(1060,1210,'blue');P(1095,1190,'green');P(1130,1215,'yellow');P(3330,3180,'yellow');P(3365,3165,'blue');for(const[c,d]of[['green',-26],['blue',0],['yellow',26]])P(3080+d,1590,c,'jail');
 I('drum',[1120,2420],[1700,1480],[2920,2300],[2240,880],[3500,2560],[1900,2860],[560,2150]);I('crate',[1220,1430],[2640,2620],[3420,1240],[1800,2300])}},
2:{n:2,name:'Drowned Town',story:'The rain came back all at once and the town went under. Ten people are up on the rooftops, looters are circling, and the lightning is close.',craft:'Grey storm helicopter with a searchlight. Carries 8.',place:'in the town',home:'the Heron',
 ground:'sea',wet:1,night:.58,weather:'storm',fly:92,base:'w_base',BASE:{x:560,y:2400},PAD:HERON,heli:'heli2',dust:'dust2',gold:420,show:[1150,760,50],max:{arm:700,seats:8},
 skin:{radar:'raft',depot:'barge',jail:'shed',tower:'tower',garage:'rig',tents:'tents',ring:'wring',gun:'gun',buggy:'speed',bgun:'bgun',sam:'mboat',rack:'rack',man:'raider'},wreck:{depot:'bargeX',radar:'raftX',jail:'shedX',garage:'rigX',small:'w_scrap'},
 short:{radar:'Radar raft',depot:'Fuel barge',jail:'Boathouse'},
 jobs:[['radar',2,'Sink both radar rafts','Sink the first radar raft','Sink the last radar raft'],['depot',1,'Sink the fuel barge','Sink the fuel barge'],['jail',1,'Break open the boathouse','Break open the boathouse']],
 buggy:{v:152,idle:70,r:200},samv:20,spawn:{k:'buggy',at:[2520,3260],home:[2300,2900],needs:'depot',max:6,every:24},
 boss:{name:'the salvage ship',spr:'boss2',from:[3000,41],stop:870,v:17.5,ve:13,deck:40,guns:[[192,104],[243,81],[291,58]],head:[85,82],weak:'the bridge',launch:'buggy',lost:'The salvage ship reached the Heron',tip:'Take out its three guns first, then hit the bridge.',retry:'Try the ship again'},
 scene:town(),beds:['deep','shoal','weed','street','street'],pools:[],
 setup(E,P,I){const Z={z:50,fix:1};
 E('radar',1550,2650);E('gun',1710,2760);E('buggy',1350,2500);E('man',1735,2290,Z);E('man',1780,2315,Z);
 E('radar',3350,900);E('sam',3120,1060);E('gun',3500,1040);E('buggy',3050,900);E('gun',3230,740);
 E('depot',2250,3150);E('garage',2600,3380);E('gun',2090,3020);E('gun',2420,3240);E('buggy',2050,2900);E('buggy',2450,2950);E('sam',2850,3230);
 E('jail',820,640);E('gun',970,560);E('gun',690,770);E('sam',900,1090);E('buggy',620,560);E('man',545,920,Z);E('man',585,945,Z);
 E('sam',3300,2800);E('gun',3590,2350);E('buggy',2950,2300);E('man',2045,430,Z);E('gun',2300,560);
 P(1130,755,'blue','wait',50);P(1172,772,'yellow','wait',50);P(2895,1355,'green','wait',50);P(2478,2694,'blue','wait',50);P(2522,2712,'green','wait',50);P(3445,2500,'yellow','wait',50);P(1870,3430,'yellow','wait',55);
 for(const[c,d]of[['green',-26],['blue',0],['yellow',26]])P(820+d,690,c,'jail');
 I('drum',[1250,2150],[2150,1980],[3180,1800],[1500,480],[3050,2600],[1500,3050],[420,1700]);I('crate',[1900,2650],[3600,1500],[1250,1150],[2900,3600])}},
3:{n:3,name:'Frozen Station',story:'An Arctic station is freezing the sea and firing it into space. Eight scientists tried to stop it. Get them out before the next launch.',craft:'Black attack helicopter on skis. More rockets, more bullets.',place:'on the ice',home:'the Heron',
 ground:'snow',weather:'blizzard',fly:66,base:'i_base',BASE:{x:3150,y:3200},PAD:HERON,heli:'heli3',dust:'dust3',gold:420,show:[1650,1800,0],max:{rk:32,gun:1200},
 skin:{radar:'dome',depot:'farm',jail:'boxes',tower:'tower',garage:'hangar',mast:'mast',tents:'tents',ring:'ring3',gun:'gun3',buggy:'cat',bgun:'bgun',sam:'mcat',rack:'rack',man:'white'},wreck:{depot:'farmX',radar:'domeX',jail:'boxesX',garage:'hangarX',mast:'mastX',small:'scrap'},
 short:{radar:'Radar dome',mast:'Radio mast',depot:'Fuel farm',jail:'Containers'},
 jobs:[['radar',2,'Destroy both radar domes','Destroy the first radar dome','Destroy the last radar dome'],['mast',1,'Bring down the radio mast','Bring down the radio mast'],['depot',1,'Destroy the fuel farm','Destroy the fuel farm'],['jail',1,'Free the locked-up scientists','Break open the locked containers']],
 samv:0,spawn:{k:'drone',at:[1700,1330],home:[1900,1500],needs:'mast',max:5,every:15},
 boss:{type:'launch',name:'the launch',spr:'boss3',at:[760,820],time:150,easy:210,deck:28,guns:[[38,163],[128,212],[196,176],[250,143]],head:[133,110],hz:96,headhp:1500,weak:'the rocket',lost:'The rocket got away',tip:'Destroy the four guns on the launch pad, then hit the rocket before the clock runs out.',retry:'Try the launch again'},
 scene:[['station',1650,1800],['station',1430,2030],['ship',1950,3230],['berg',2850,2960],['berg',3560,2900],['berg',2250,3420],['berg',3480,2180],['berg',420,1450],['berg',2700,520],['boxes',1900,1850],['boxes',2950,1600],['boxes',2700,2480],['boxes',1050,560],['ice',3300,820],['ice',1200,3000],['ice',500,3560],
  ...scatter(41,['ice','ice','ice','berg'],20,[[3150,3200,480],[760,820,380],[1600,1750,560],[2450,2350,330],[700,2300,330],[3150,1450,360],[2000,1350,330],[1950,3250,380],[3400,650,250],[420,3350,220]])],
 beds:['blue','drift','drift'],pools:[['lead1',3170,3230],['lead2',2010,3290],['lead2',560,1480],['lead3',3480,2230],['lead3',2720,560],['lead2',1350,3480],['lead4',2500,1650],['lead3',1650,480],['lead4',900,2950],['lead3',3600,1050],['lead1',250,2700],['lead4',2950,2000]],
 setup(E,P,I){
 E('radar',2450,2350);E('gun',2590,2470);E('gun',2320,2230);E('man',2380,2450);E('man',2540,2250);E('buggy',2650,2200);
 E('radar',700,2300);E('sam',880,2150);E('gun',560,2200);E('gun',760,2470);E('man',820,2370);E('man',600,2380);E('buggy',950,2400);
 E('mast',2020,1320);E('garage',1650,1230);E('gun',1880,1420);E('gun',2160,1230);E('drone',2100,1500);E('drone',1900,1100);E('drone',2300,1350);E('man',1960,1420);E('man',1780,1360);
 E('depot',3150,1450);E('sam',3340,1330);E('gun',3010,1330);E('gun',3290,1600);E('man',3050,1580);E('man',3200,1310);E('buggy',2850,1350);
 E('jail',1250,1720);E('gun',1120,1840);E('gun',1390,1640);E('sam',1080,1600);E('man',1180,1860);E('man',1350,1850);E('man',1300,1600);
 E('tents',3400,640);E('buggy',3250,760);E('gun',3530,720);E('buggy',2200,3000);E('man',2150,3130);
 P(2090,3370,'red');P(2130,3390,'red');P(3390,745,'red');P(3430,760,'red');P(420,3350,'red');for(const d of[-26,0,26])P(1250+d,1770,'red','jail');
 I('drum',[2700,2750],[2850,1900],[1800,2350],[1200,2350],[1500,900],[1000,1300],[2600,1050],[900,3300]);I('crate',[2150,1900],[3000,1050],[1000,2750],[1250,1120])}},
4:{n:4,name:'Red Planet',story:'This is where the water went. Twelve miners are trapped, robots guard the stolen sea, and something enormous is digging.',craft:'Four-fan dropship. Heaviest armour, carries 8.',place:'on the red ground',home:'the ship',
 ground:'mars',weather:'devils',fly:72,base:'base4',BASE:{x:1500,y:3350},PAD:{dx:13,dy:-65,z:56,r:62},heli:'heli4',duct:1,dust:'dust4',gold:450,show:[420,1550,0],max:{arm:850,seats:8,rk:28},push:1.55,plasma:1,
 skin:{radar:'relay',depot:'plant',jail:'pods',tower:'pylon',garage:'factory',tents:'tents',ring:'ring4',gun:'gun4',buggy:'hover',sam:'ring4',rack:'rack4',man:'bot'},wreck:{depot:'plantX',radar:'relayX',jail:'podsX',garage:'factoryX',tower:'pylonX',small:'scrap'},
 short:{radar:'Relay tower',depot:'Power plant',garage:'Robot factory',jail:'Cargo pods'},
 jobs:[['radar',2,'Destroy both relay towers','Destroy the first relay tower','Destroy the last relay tower'],['depot',1,'Shut down the power plant','Destroy the power plant'],['garage',1,'Destroy the robot factory','Destroy the robot factory'],['jail',1,'Free the miners in the pods','Break open the cargo pods']],
 kind:{man:[16,11,15]},buggy:{v:118,idle:60,r:190},confuse:1,spawn:{k:'walk',at:[1080,1250],home:[1300,1500],needs:'garage',max:5,every:22},
 boss:{name:'the digger',spr:'boss4',from:[3760,1203],stop:1860,v:16,ve:12,deck:44,guns:[[209,73],[259,49],[302,31]],head:[117,66],headhp:2300,weak:'the control tower',wake:'buggy',lost:'The digger reached the ship',tip:'Take out its three guns first, then hit the control tower.',retry:'Try the digger again'},
 scene:[['shuttle',420,1550],['habitat',3300,3330],['habitat',3520,3130],['habitat',2050,1720],['mesa',500,500],['mesa',620,620],['mesa',1750,520],['mesa',3560,1750],['mesa',250,3500],['crystal',2380,1130],['crystal',2720,1500],['crystal',1000,3100],['crystal',2900,2900],['crystal',1500,1800],
  ...scatter(23,['mesa','crystal','crystal','mesa'],22,[[1500,3350,430],[420,1550,260],[3400,3250,330],[500,520,260],[850,2450,300],[3150,2350,300],[2250,1500,420],[2560,1330,360],[1150,1150,340],[3350,650,340],[3400,1500,250],[3100,1850,250],[2700,2230,260],[2300,2620,260],[1950,2950,260]])],
 beds:['dark','sand','crater1','crater2','crater3'],pools:[['lake',2560,1290],['pond',1950,1330],['chasm1',1150,2050],['chasm1',2800,3400],['chasm2',2150,2350],['chasm3',700,3000],['chasm2',3500,1150],['chasm1',2350,420],['chasm3',1450,700],['chasm2',300,2200],['chasm3',3600,2700]],
 setup(E,P,I){
 E('radar',850,2450);E('gun',720,2330);E('gun',990,2540);E('man',800,2560);E('man',930,2380);E('buggy',1100,2350);E('man',700,2480);
 E('radar',3150,2350);E('sam',3330,2250);E('gun',3010,2460);E('tower',3270,2470);E('man',3080,2250);E('man',3210,2250);E('buggy',2900,2200);
 E('depot',2230,1520);E('gun',2090,1610);E('gun',2380,1640);E('sam',2060,1400);E('tower',2330,1380);E('man',2180,1650);E('man',2300,1660);E('buggy',2500,1750);
 E('garage',1150,1150);E('gun',1000,1270);E('gun',1320,1070);E('sam',1010,1010);E('walk',1300,1350);E('walk',950,1450);E('man',1200,1290);E('man',1080,1330);
 E('jail',3350,650);E('tower',3200,560);E('tower',3490,780);E('gun',3340,830);E('gun',3180,740);E('sam',3500,560);E('man',3270,770);E('man',3420,760);E('walk',3050,800);
 E('buggy',3050,3250);E('gun',3150,3450);E('walk',620,1750);E('gun',640,1480);
 P(500,1660,'suit');P(540,1640,'suit');P(575,1665,'suit');P(3400,3450,'suit');P(3440,3430,'suit');P(3475,3455,'suit');P(560,720,'suit');P(600,735,'suit');for(const d of[-39,-13,13,39])P(3350+d,700,'suit','jail');
 I('drum',[1350,2650],[2600,2650],[1650,1500],[400,2100],[3000,1500],[2650,800],[3600,2900]);I('crate',[1750,2100],[850,1700],[2700,1950],[2950,900],[2250,3100])}},
};
