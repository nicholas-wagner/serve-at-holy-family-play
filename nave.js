/* Reference-informed architectural layer. The rehearsal geometry stays in routes.js. */
function naveArchitecture(){
 const rear=[[145,219],[480,107],[815,219],[815,322],[145,322]];
 const left=[[0,303],[145,219],[145,322],[0,461]],right=left.map(([x,y])=>[960-x,y]);
 const ceiling=[[0,0],[960,0],[960,303],[815,219],[480,107],[145,219],[0,303]];
 const wall=(poly,x0,x1,y0,y1,base,lights)=>{
  shape(base,poly);
  inset(poly,()=>{
   for(let j=0;j<Math.ceil((y1-y0)/6);j++)for(let i=0;i<Math.ceil((x1-x0)/18)+1;i++){
    const px=x0+i*18+(j%2?9:0)-9,py=y0+j*6;
    fill(lights[Math.floor(rnd()*lights.length)],px,py,17.45,5.52);
    if(i%4===0&&j%2===0)fill("#f3dfc334",px+1,py,9,.7);
   }
  });
 };
 wall(rear,141,818,107,324,grad(0,112,0,322,[[0,"#a98e75"],[.55,"#bda38a"],[1,"#997f67"]]),["#674a3729","#d3aa8a36","#ffdfbe2b","#9b684335"]);
 for(const poly of [left,right])wall(poly,0,960,200,460,grad(0,207,0,448,[[0,"#b59a81"],[1,"#776454"]]),["#77503c20","#402d2444","#b8926c23","#f5d5a128"]);
 for(const side of [-1,1]){
  const hx=x=>480+side*x;
  for(const [d,y] of [[355,319],[381,336],[413,354],[447,374]]){
   const x=hx(d);line("#604e42",[[x,y-22],[x,y-12]],1.1);oval("#695846",x,y,7,10);
   shape("#394643",[[x-4,y-5],[x+4,y-7],[x+5,y+5],[x-3,y+7]],"#c9ad7a66",1);
   line("#d6b986aa",[[x,y-3],[x,y+3]],.8);
  }
 }
 const panel=[[400,134],[480,107],[560,134],[560,313],[400,313]];
 shape(grad(390,116,570,280,[[0,"#ad9270"],[.53,"#e0c994"],[1,"#b59b73"]]),panel,"#d3b98e",1);
 inset(panel,()=>{
  const tones=["#8b6f4443","#f7e0a68a","#a2825653","#fff1c477","#a69d8588","#dec89965"];
  for(let j=0;j<56;j++)for(let i=0;i<55;i++)fill(tones[Math.floor(rnd()*6)],399+i*3,108+j*3.8,2.6,3.35);
  oval(halo(484,224,101,"#fff0bbbd"),484,224,101,105);
  for(let i=0;i<95;i++){
   const x=402+rnd()*155,y=134+rnd()*172,len=4+rnd()*42;
   line(["#756f5f9d","#748c9d81","#93695e72","#aa9568a2","#efe1bbad"][i%5],[[x,y],[x+(i%3?0:len*.46),y+(i%3?len:0)]],i%7===0?1.25:.59);
  }
 });
 // Bright cobalt columns at the far wall and the angled west/east glass in the nave.
 glass(157,219,34,102);glass(771,219,34,102);
 for(const side of [-1,1]){
  const xx=side<0?2:913,sign=side<0?1:-1;
  const x=i=>side<0?xx+i:xx+47-i;
  const corners=[[x(0),313],[x(42),287],[x(42),360],[x(0),389]];
  shape("#28384b",corners,"#d4b999",3);
  inset(corners,()=>{
   const colors=["#276caf","#2365b5","#37558e","#79bed7","#9d4870","#dda85b"];
   for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    const a=x(i*15),b=x((i+1)*15),y=315+j*15-i*8;
    shape(colors[(i+2*j)%6],[[a,y],[b,y-11],[b,y+4],[a,y+14]],"#13293d",1.3);
   }
  });
 }
 // Converging timber courses and broad painted trusses are the main depth cue.
 shape(grad(0,0,0,300,[[0,"#b59575"],[.53,"#ae8d6d"],[1,"#d2b597"]]),ceiling);
 inset(ceiling,()=>{
  for(let k=-42;k<=42;k++){
   const p=k*29,fx=480+p*.265;
   line(k%4?"#614a3b60":"#4a382da0",[[480+p,-70],[fx,201]],.85);
   line("#f2d9ad53",[[483+p,-70],[fx+1,205]],1.15);
   if(k%2){
    const y=35+(k*k%6)*22;
    line("#dec19768",[[fx+(480+p-fx)*(201-y)/271,y],[fx+(480+p-fx)*(186-y)/271,y+15]],1.1);
   }
  }
 });
 for(const [l,r,ey,py,thick] of [[144,816,220,108,6],[111,849,225,76,8],[56,904,244,38,11],[-25,985,272,-11,16]]){
  const ys=[[l,ey],[480,py],[r,ey]];
  line("#392e2b5e",ys.map(([x,y])=>[x,y+thick*.45]),thick+4);
  line("#bcb6a8",ys.map(([x,y])=>[x,y+1]),thick);
  line("#f0ebdf",ys.map(([x,y])=>[x,y-thick*.24]),thick*.57);
  line("#fbf4e1a8",ys.map(([x,y])=>[x,y-thick*.55]),1);
 }
 // Light-colored round ducts, with tapered joints to support the same vanishing point.
 for(const side of [-1,1]){
  const transform=(x,y)=>[480+side*(x-480),y],ax=940,ay=25,bx=802,by=213;
  const d=(x,y)=>transform(x,y);
  const tx=f=>ax+(bx-ax)*f,ty=f=>ay+(by-ay)*f,rad=f=>25-17*f;
  for(let i=13;i>=0;i--){
   const a=i/14,b=(i+1)/14+.006,u=tx(a),v=ty(a),t=tx(b),z=ty(b),r=rad(a),q=rad(b);
   const face=[d(u-r*.84,v-r*.55),d(t-q*.84,z-q*.55),d(t+q*.84,z+q*.55),d(u+r*.84,v+r*.55)];
   const [x1,y1]=face[0],[x2,y2]=face[3];
   shape(grad(x1,y1,x2,y2,[[0,"#aca699"],[.29,"#d7d1c1"],[.56,"#ebe4d6"],[.83,"#cbc2af"],[1,"#9d9483"]]),face,"#9e9489",.54);
   line("#f6eed36e",[d(u-r*.79,v-r*.52),d(u+r*.79,v+r*.52)],.8);
  }
  for(const i of [.21,.66]){
   const x=tx(i),y=ty(i);
   shape("#788285",[d(x-13,y+9),d(x-3,y-7),d(x+5,y-3),d(x-4,y+14)],"#f3e8d4",1.12);
   for(let k=0;k<5;k++)line("#bac6c7", [d(x-10+k*1.45,y+8+k*.63),d(x-2+k*1.45,y-5+k*.63)],.55);
  }
 }
 const pend=(x,y,len,s)=>{
  const b=y+len;
  oval("#6a6156",x,y,6*s,2.6*s);line("#5a5047",[[x,y],[x,b]],1*s);
  oval(halo(x,b+7*s,24*s,"#fff1d66b"),x,b+7*s,24*s,27*s);
  fill(grad(x-4*s,b,x+4*s,b,[[0,"#cbc8be"],[.2,"#fffff0"],[.68,"#fffef8"],[1,"#c9d3d3"]]),x-4.4*s,b,8.8*s,18*s);
  oval("#f5f6ee",x,b+17.6*s,4.38*s,1.7*s);line("#c4c1b2",[[x-3.4*s,b+15*s],[x+3.4*s,b+15*s]],.75);
 };
 for(const [x,y,len,s] of [[480,105,21,.75],[480,45,27,1.05],[480,3,25,1.42],[339,130,26,.74],[621,130,26,.74],[283,104,32,.9],[677,104,32,.9],[210,56,44,1.14],[750,56,44,1.14],[113,161,36,1],[847,161,36,1],[64,240,26,.75],[896,240,26,.75]])pend(x,y,len,s);
 // Figurative wood tones from the central crucifix; deliberately a painted silhouette.
 fill("#5d443255",477,170,10,134);fill("#62503a66",440,202,88,10);
 fill("#61432e",473,166,12,139);fill("#765136",435,195,90,12);
 fill("#ad7951",474,168,3,136);fill("#be8e60",437,196,84,2);
 fill("#cea86f",469,178,18,8);line("#6b4a33",[[471,182],[484,182]],.76);
 oval("#d7b978a3",480,199,11,11);
 line("#94734f",[[442,196],[453,204],[474,215],[487,215],[507,203],[520,194]],6.4);
 line("#daa977",[[442,194],[455,202],[474,212],[486,212],[507,201],[520,193]],4.3);
 oval("#c89561",480,203,6.5,8.2);
 shape("#d1a271",[[469,210],[490,210],[487,225],[483,240],[485,257],[480,273],[475,278],[472,273],[476,257],[475,243],[470,229]]);
 shape("#efe1bb",[[470,235],[488,233],[487,241],[480,248],[472,244]]);
 line("#8d674f",[[479,242],[480,260],[475,274]],.88);
 // Side mosaics: here simplified as symbolic tiles, not copies of photographed people.
 mural(219,250,"family");mural(740,250,"eucharist");
 for(const x of [284,626]){
  const y=183,w=35;
  line("#b39463",[[x-4,y],[x+w+4,y]],2);
  shape(grad(x,y,x+w,y,[[0,"#2e4e45"],[.45,"#47675a"],[1,"#23453e"]]),[[x,y+2],[x+w,y+2],[x+w,y+39],[x+w/2,y+49],[x,y+39]]);
  line("#e6d4ac",[[x+w/2,y+10],[x+w/2,y+37]],1.7);line("#e6d4ac",[[x+10,y+19],[x+w-10,y+19]],1.7);
 }
 // Cool tint on the blue-light edges; crop to the far brick walls.
 inset(rear,()=>{oval(halo(167,277,73,"#418eb94b"),167,277,73,90);oval(halo(791,282,73,"#438ed04d"),791,282,73,90);});
}
