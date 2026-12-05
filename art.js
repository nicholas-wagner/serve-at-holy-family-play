const ctx=document.querySelector("#scene").getContext("2d");
let sceneWidth=ctx.canvas.clientWidth;
const bg=document.createElement("canvas");bg.width=960;bg.height=640;
let c=bg.getContext("2d"),seed=27;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const fill=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const shape=(col,pts,stroke=null,lw=1)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
const line=(col,pts,w=1)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=col;c.lineWidth=w;c.lineJoin="round";c.lineCap="round";c.stroke()};
const oval=(col,x,y,rx,ry)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()};
const grad=(x,y,x2,y2,stops)=>{const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([n,col])=>g.addColorStop(n,col));return g};
function box(x,y,w,h,d,colors){const [front,top,side]=colors;shape(side,[[x+w,y],[x+w+d,y-d*.54],[x+w+d,y+h-d*.54],[x+w,y+h]]);fill(front,x,y,w,h);shape(top,[[x,y],[x+d,y-d*.54],[x+w+d,y-d*.54],[x+w,y]]);}
const halo=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");return g};
function inset(points,draw){
 c.save();c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();draw();c.restore();
}
function glass(x,y,w,h){
 box(x-8,y-7,w+16,h+12,7,["#493a2f","#9a7851","#2c2d2c"]);
 fill("#141f35",x-2,y-2,w+4,h+4);
 const pal=["#154b85","#2164aa","#397eda","#503c85","#2485b0","#81c5d9","#202d66","#a14f64","#e5bd69","#84a88e"];
 const divisions=[0,.33,.67,1], cuts=[];
 for(let j=0;j<=12;j++){
  const dy=h*j/12;
  cuts.push(divisions.map((v,i)=>[x+w*v+(i&&i<3?(rnd()-.5)*11:0),y+dy+(j&&j<12&&i?(rnd()-.5)*8:0)]));
 }
 for(let j=0;j<12;j++)for(let i=0;i<3;i++){
  const poly=[cuts[j][i],cuts[j][i+1],cuts[j+1][i+1],cuts[j+1][i]];
  const highlight=(i===1&&[2,8,9].includes(j))||(j===4&&i===2);
  const col=highlight?pal[j===4?7:8]:pal[Math.floor(rnd()*7)];
  shape(grad(x,y+h*j/12,x+w,y+h*(j+1)/12,[[0,col],[1,col+"8a"]]),poly,"#162437",2);
  inset(poly,()=>{
   fill(grad(x,y+5,x+w,y+h,[[0,"#f2ffff48"],[.65,"#ffffff00"],[1,"#050a3533"]]),x,y,w,h);
   for(let k=0;k<11;k++){const px=x+i*w/3+(rnd()-.3)*w/2,py=y+h*j/12+rnd()*h/11;fill("#e1f2ff25",px,py,1+rnd()*3,.8);}
  });
 }
 line("#9f8662",[[x-5,y+h+4],[x+w+6,y+h+4]],2);
 line("#bed6de7a",[[x+1,y+1],[x+1,y+h-1]],1);
}
function mural(x,y,theme){
 const plaque=[[x-37,y-22],[x-9,y-35],[x+16,y-30],[x+36,y-11],[x+32,y+23],[x+4,y+39],[x-28,y+25],[x-38,y+4]];
 shape("#674b33",plaque,"#a77e43",4);
 inset(plaque,()=>{
  const pal=["#204b59","#4e7780","#6a9b91","#b8a164","#d8be81","#42606e"];
  for(let i=0;i<17;i++){
   const angle=(i-1)*Math.PI/8,p=[x+56*Math.cos(angle),y+56*Math.sin(angle)],q=[x+58*Math.cos(angle+.43),y+58*Math.sin(angle+.43)];
   shape(pal[i%pal.length],[[x,y],p,q]);
  }
  for(let i=0;i<205;i++){const a=x-40+rnd()*80,b=y-40+rnd()*80;fill(i%3?"#e2d2a433":"#171e234f",a,b,1.4+rnd()*1.4,1.5);}
  if(theme==="family"){
   const persons=[[-15,1,"#786457"],[13,0,"#487789"],[0,13,"#bd9361"]];
   for(const [u,v,col] of persons){
    const t=x+u,r=y+v;oval("#e4c885",t,r-12,7,7);
    shape(col,[[t-4,r-7],[t+4,r-7],[t+8,r+15],[t-9,r+15]],"#e1c890",.9);
    oval("#d3a87c",t,r-10,4.5,5.4);
   }
  }else{
   oval("#eee0b1",x+1,y-11,10,10);line("#aa8752",[[x+1,y-16],[x+1,y-6]],1);
   shape("#e0b761",[[x-13,y+1],[x+13,y+1],[x+8,y+14],[x+2,y+15],[x+2,y+24],[x+10,y+25],[x-10,y+25],[x-2,y+24],[x-2,y+15],[x-8,y+14]],"#624a35",1);
  }
 });
}
function candle(x,y,s=1,lit=true){oval("#292a25a0",x,y+2,12*s,3*s);oval("#8b682d",x,y,9*s,3*s);line("#c39a49",[[x,y-2*s],[x,y-32*s]],3.4*s);oval("#e1bc66",x,y-31*s,5*s,2*s);line("#fff2cb",[[x,y-31*s],[x,y-49*s]],4.6*s);if(lit){const g=c.createRadialGradient(x,y-54*s,0,x,y-54*s,16*s);g.addColorStop(0,"#ffdb80ae");g.addColorStop(1,"#ffdb8000");oval(g,x,y-54*s,16*s,16*s);oval("#ffd26e",x,y-53*s,2.1*s,4*s);}}
function door(x,y,w,h){box(x-6,y-6,w+12,h+6,6,["#926846","#bd9467","#60462d"]);fill(grad(x,y,x+w,y,[[0,"#876144"],[.55,"#a47c4f"],[1,"#765336"]]),x,y,w,h);for(let u=4;u<w;u+=7)line("#67472d36",[[x+u,y],[x+u,y+h]],1);line("#644629",[[x+w*.54,y+20],[x+w*.54,y+56]],4);line("#644629",[[x+w*.35,y+32],[x+w*.72,y+32]],4);oval("#e1b86c",x+w-8,y+h*.64,2,3);}
function chair(x,y,s){line("#61452c",[[x-8*s,y+8*s],[x-10*s,y+25*s]],3*s);line("#5f432e",[[x+12*s,y+6*s],[x+13*s,y+25*s]],3*s);box(x-12*s,y-15*s,25*s,18*s,6*s,["#895c3d","#b9835a","#694430"]);box(x-12*s,y+7*s,25*s,4*s,7*s,["#5a4140","#795555","#463130"]);}
function pulpit(x,y){oval("#24291e70",x+6,y+5,36,9);shape("#d3ccba",[[x-15,y-47],[x+14,y-47],[x+7,y],[x-19,y]]);shape("#8b8c80",[[x+14,y-47],[x+24,y-52],[x+18,y-8],[x+7,y]]);line("#889190",[[x-16,y-11],[x+12,y-37]],.8);box(x-26,y-57,55,12,11,["#9e7449","#c4a274","#694a31"]);line("#201f19",[[x+10,y-60],[x+10,y-71],[x+15,y-75]],1.4);}
function table(x,y,w){for(const t of [x-3,x+w-8])box(t,y-34,7,35,5,["#8e6948","#bc9468","#473e2d"]);box(x-10,y-36,w+8,7,14,["#a68154","#d3aa76","#6d5739"]);}
function buildScene(){
 c=bg.getContext("2d");seed=57;
 fill("#423a2e",0,0,960,640);
 naveArchitecture();
 door(274,232,55,88);door(650,232,55,88);door(836,258,39,73);
 // The far-right exterior-to-sanctuary passage is distinct from the two sanctuary doors.
 line("#b3a18173",[[856,335],[888,355],[911,401],[912,450]],4);
 // Floor perspective, green sanctuary and steps, tile aisle, and oak pews.
 shape(grad(0,310,0,640,[[0,"#ad9575"],[.63,"#897052"],[1,"#866b4c"]]),[[87,320],[873,320],[960,460],[960,640],[0,640],[0,460]]);
 shape(grad(170,500,735,550,[[0,"#ddc09900"],[.51,"#d6ae794d"],[1,"#a9826100"]]),[[87,320],[873,320],[960,480],[960,640],[0,640],[0,480]]);
 shape("#256bb32a",[[98,322],[138,317],[274,492],[126,503],[56,456]]);
 shape("#336cc62c",[[829,324],[854,320],[927,450],[848,486],[697,468]]);
 shape("#487ea43f",[[112,358],[127,354],[168,406],[137,410]]);
 shape("#3e80ab43",[[849,366],[860,366],[891,412],[869,415]]);
 for(let x=-560;x<=1510;x+=54){line("#3a31254e",[[480+(x-480)*.42,320],[x,640]],1);}
 for(const y of [357,384,414,449,490,537,589,638])line("#49352866",[[0,y],[960,y]],1);
 shape("#2d3a2e",[[144,309],[817,309],[877,419],[95,419]]);
 shape("#263829",[[94,417],[877,417],[883,428],[87,428]]);
 shape("#556b50",[[87,428],[883,428],[895,437],[75,437]]);
 shape("#304635",[[75,437],[895,437],[895,447],[75,447]]);
 for(const [y,x,z] of [[417,94,877],[428,87,883],[437,75,895],[447,75,895]])line("#b4b58775",[[x,y],[z,y]],1.1);
 shape(grad(0,308,0,418,[[0,"#62745b"],[1,"#3b503e"]]),[[145,310],[817,310],[877,417],[94,417]]);
 shape("#52624c",[[816,377],[849,365],[871,371],[838,384]]);
 line("#9b9d80",[[838,384],[871,371],[881,365]],2);
 line("#636d53",[[842,389],[875,376],[883,370]],3);
 for(let i=0;i<400;i++){const y=312+rnd()*103,x=146-(y-311)*.5+rnd()*(671+(y-311)*1.05);fill(i%2?"#d5d9b313":"#17281920",x,y,2,.8);}
 for(const side of [-1,1])for(let j=0;j<4;j++){const y=470+j*33,x=side<0?98-j*8:586+j*8,w=side<0?260-j*4:266-j*4;
 oval("#33291d88",x+w*.54,y+20,w*.52,9);
 box(x,y,w,10,17,[grad(x,y,x,y+10,[[0,"#8e5937"],[1,"#613d28"]]),"#c99260","#5e3c28"]);
 line("#e3b17b",[[x+2,y],[x+w-1,y]],1.8);
 line("#412b236e",[[x+5,y+7],[x+w-4,y+7]],1.2);
 box(x+4,y+13,w,9,16,["#755035","#a46f44","#462f24"]);
 for(let k=0;k<8;k++){const u=x+13+rnd()*(w-90);line(k%2?"#44291c38":"#dfaa7044",[[u,y+3+k%5],[u+19+rnd()*40,y+3+k%5]],.67);}
 for(const u of [.28,.67])box(x+w*u,y+12,9,5,4,["#5e4129","#b2a286","#513923"]);
 box(side<0?x+w-13:x,y-7,11,38,5,["#272b2b","#553f35","#202222"]);
 const tip=side<0?x+w-13:x;
 line("#b89c76",[[tip+1,y-5],[tip+1,y+27]],.82);
 line("#c6a46a",[[tip+5.5,y-1],[tip+5.5,y+12]],1.22);line("#c6a46a",[[tip+2.8,y+3],[tip+8.2,y+3]],1.12);
 }
 table(141,355,63);box(139,343,58,4,13,["#956b49","#c69666","#594332"]);
 candle(124,339,1.21,true);
 chair(304,312,1);chair(585,325,1.23);chair(692,338,1);chair(727,342,1);chair(761,343,1);
 const st=772;
 box(st-13,311,39,6,8,["#d4d6cc","#f4eade","#777d78"]);
 shape("#cbc8bf",[[st-9,317],[st-4,317],[st-9,340],[st-14,340]]);
 shape("#a4aba5",[[st+17,317],[st+22,317],[st+21,340],[st+16,340]]);
 box(st-5,285,29,26,4,["#545853","#9b9380","#3e463f"]);
 oval("#292e2d",st+9,298,12.7,11.5);oval("#7f7156",st+9,298,11.5,10.5);
 for(let i=0;i<16;i++){const a=i*Math.PI/8;line(i%3?"#c2af80":"#605d4d",[[st+9+2.4*Math.cos(a),298+2.1*Math.sin(a)],[st+9+10.6*Math.cos(a),298+9.6*Math.sin(a)]],.85);}
 oval("#e1c18a",st+9,298,2.7,2.4);oval("#d1ad6b",st+15,304,1.7,1.9);
 const lx=804,ly=273;oval(halo(lx,ly,18,"#f151558c"),lx,ly,18,20);
 fill(grad(lx,ly-7,lx,ly+8,[[0,"#a9283a"],[.63,"#cb4760"],[1,"#ffba55"]]),lx-3,ly-8,6,16);
 oval("#f7d5a8",lx,ly-8,3,1.25);line("#b2874a",[[lx-6,ly+9],[lx+5,ly+9],[lx,ly+16]],1.2);
 oval("#242e217d",487,351,137,17);box(385,313,171,13,16,[grad(385,313,556,326,[[0,"#d3caac"],[.53,"#fff1d4"],[1,"#afa68f"]]),"#fff2d7","#aaa18c"]);
 for(let i=0;i<22;i++){const x=389+rnd()*164,y=314+rnd()*9;line(i%3?"#6e807935":"#5c747364",[[x,y],[Math.min(554,x+2+rnd()*11),Math.min(325,y+2.3)]],.6);}
 line("#fff4db",[[385,313],[556,313]],1.8);
 for(const t of [397,524]){
  shape("#999e98",[[t+20,325],[t+26,326],[t+13,353],[t+7,354]]);
  shape(grad(t,326,t+22,354,[[0,"#ece7d7"],[1,"#acb1a9"]]),[[t,325],[t+22,325],[t+13,339],[t+20,354],[t-5,354],[t-1,342],[t+8,332]]);
  inset([[t,325],[t+22,325],[t+13,339],[t+20,354],[t-5,354],[t-1,342],[t+8,332]],()=>{for(let i=0;i<8;i++)line("#5e797568",[[t-5,333+i*3],[t+24,320+i*4]],.55);});
 }
 shape("#e8e0c4",[[457,318],[493,318],[493,354],[485,360],[457,356]]);line("#9f8552",[[474,329],[474,345]],2);line("#9f8552",[[467,336],[481,336]],2);
 // Altar candles are drawn live; their flames depend on rehearsal progress.
 box(640,430,72,18,24,["#a37c54","#e4d7c0","#695340"]);
 shape("#948777",[[645,428],[661,418],[730,418],[712,428]],"#eee2ce",1.3);
 shape(grad(650,422,717,424,[[0,"#cbc296"],[.52,"#bbb392"],[1,"#8e8975"]]),[[653,426],[664,420],[724,420],[712,426]]);
 line("#f0e1c4",[[640,431],[711,431],[735,419]],2.4);
 for(let i=0;i<7;i++)line("#6d4c36a0",[[644,434+i*1.8],[706,433+i*1.9]],.45);
 for(const [x,y] of [[123,404],[842,405]]){
  const dir=x<480?-1:1;line("#3e3b33",[[x,y],[x+dir*25,y+19],[x+dir*43,y+31]],2.15);
  line("#b4996a",[[x,y-25],[x+dir*24,y-7],[x+dir*42,y+5]],2.45);
  line("#545240",[[x,y-25],[x,y]],1.65);line("#545240",[[x+dir*24,y-7],[x+dir*24,y+19]],1.65);
  line("#545240",[[x+dir*42,y+5],[x+dir*42,y+31]],1.65);
 }
 table(650,627,73);for(const x of [657,673,693])oval("#d9c59a",x,588,4,2);
 const g=c.createRadialGradient(480,294,215,480,325,580);g.addColorStop(0,"#14152100");g.addColorStop(1,"#17121fb0");fill(g,0,0,960,640);
}
// One head model for the map sprites and the larger gesture illustrations.
// Coordinates are in neck space. The side view mirrors around the same pivot.
function actorHead(x,y,s,facing,kind="server",pitch=0){
 const adult=kind==="priest"||kind==="deacon";
 const hair=kind==="priest"?"#55483c":kind==="deacon"?"#625348":"#483629";
 const hairLight=kind==="priest"?"#8b7966":kind==="deacon"?"#978474":"#79583f";
 function form(color,start,segments){
  c.beginPath();c.moveTo(...start);
  for(const p of segments) p.length===2?c.lineTo(...p):c.bezierCurveTo(...p);
  c.closePath();c.fillStyle=color;c.fill();
 }
 function ink(color,start,curve,width){
  c.beginPath();c.moveTo(...start);c.bezierCurveTo(...curve);
  c.lineWidth=width;c.lineCap="round";c.strokeStyle=color;c.stroke();
 }
 c.save();c.translate(x,y);c.scale(s,s);
 const profile=facing==="left"||facing==="right";
 if(facing==="left")c.scale(-1,1);
 const skin=grad(-10,-18,10,-4,[[0,"#efc19a"],[.53,"#dba580"],[1,"#bc8264"]]);
 // Neck connects the silhouette to the alb, including when the head nods.
 form("#b58062",[-4,-8],[[-3,-3,-4,-1,-5,0],[5,0],[4,-2,4,-5,4,-8]]);
 if(facing==="up"){
  // Pitch into the sanctuary rather than rolling to either side. As the face
  // turns away and down, the visible contour becomes the crown of the head.
  const dip=pitch*.31, crown=pitch*2;
  c.scale(1+.06*pitch,1-dip);
  oval("#c38c6e",-9,-10-crown,1.9,2.8-.9*pitch);
  oval("#c38c6e",9,-10-crown,1.9,2.8-.9*pitch);
  form(hair,[-9,-8],[[-11,-12,-12,-19,-8,-23],[-4,-27,3,-27,8,-23],[12,-20,11,-14,9,-8],[6,-8,4+crown,-5,0,-5],[-4-crown,-5,-7,-8,-9,-8]]);
  ink(hairLight,[-8,-18],[-5,-24,1,-26,6,-23],1.25);
  ink("#ffffff20",[-6,-13],[-5,-17-crown,-2,-18-crown,0,-18-crown],.65+.2*pitch);
 }else if(profile){
  form(skin,[-8,-16],[[-8,-23,0,-26,6,-22],[9,-20,8,-17,8.5,-14],[9,-12,11,-11,10.3,-10],[9.7,-9.2,8.7,-9.6,8.4,-9],[8.1,-7.1,8.4,-5.2,6.5,-4.5],[3,-2.8,-1,-4.5,-4,-7],[-7,-9,-9,-13,-8,-16]]);
  form(hair,[-7,-8],[[-11,-11,-12,-18,-8.8,-22.1],[-5.6,-26.4,1.6,-27,5.9,-24.2],[8.1,-23.3,9.4,-21.5,8.6,-19.6],[7.2,-19.4,5.8,-20.4,4.1,-21.2],[2.4,-19,-.3,-17.6,-2.6,-16.7],[-2.9,-14,-3.3,-12,-4.8,-11.2],[-5.1,-9.2,-5.7,-8.4,-7,-8]]);
  ink(hairLight,[-8.7,-18.7],[-7.4,-22.4,-2.9,-24.8,2.8,-24],1.3);
  oval("#cf9674",-3.6,-12.3,2.1,2.85);
  ink("#9a664d",[-4.4,-11.3],[-4.8,-13.1,-3.6,-14,-2.9,-12.5],.65);
  ink("#855e48",[3.8,-16.3],[4.9,-16.9,6.1,-16.9,6.7,-16.5],.74);
  ink("#4d392c",[4.25,-14.5],[5,-15,5.9,-15.1,6.45,-14.6],.86);
  oval("#4d392c",5.55,-14.05,.57,.71);
  ink("#8d5949",[5.65,-7.25],[6.5,-7.1,7.2,-7.35,7.85,-7.5],.69);
 }else{
  oval("#c58d6d",-9,-11.6,2.15,3);oval("#bd8063",9,-11.6,2,2.9);
  form(skin,[-9,-16],[[-9,-23,-4,-25,0,-25],[6,-25,10,-21,9.6,-15],[9.5,-10,8,-6,5,-4.6],[2,-2.9,-2.7,-3,-5.2,-5],[-8,-6.9,-9.2,-10.8,-9,-16]]);
  form(hair,[-9.2,-11],[[-11,-14,-11,-20,-8.4,-23],[-5.8,-26.2,-1.8,-26.9,1.9,-26.2],[6.5,-26.2,10.5,-22.9,10.5,-18.4],[10.8,-15,9.7,-12.9,9.1,-11.5],[8.5,-13.9,8.1,-16.2,8,-18.5],[6.1,-18.7,3.8,-19.4,2.8,-21.1],[-.3,-18.6,-4,-17.5,-7.6,-17.7],[-7.7,-15.3,-8.6,-12.6,-9.2,-11]]);
  ink(hairLight,[-8.4,-20.2],[-6.1,-24,-2,-25,2.4,-24.4],1.2);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   ink("#875e46",[2.6,-15.4],[3.5,-16,5,-16,5.9,-15.45],.78);
   ink("#523a2f",[2.8,-13.35],[3.65,-13.9,4.85,-13.9,5.65,-13.4],.87);
   oval("#523a2f",4.23,-12.98,.58,.71);
   c.restore();
  }
  ink("#ad7558",[.15,-12.6],[.1,-11.8,-.75,-10.25,-.28,-9.8],.72);
  ink("#925d4a",[-2.15,-7.2],[-.9,-6.7,.95,-6.7,2.15,-7.32],.77);
  if(adult)ink("#bd896c",[-2,-5.7],[-1,-5.55,1,-5.55,2,-5.7],.45);
 }
 c.restore();
}
// The rear/foreground camera has no lateral component. Project pitch
// around the belt; the lower robe, feet, and floor marker do not travel.
function mapBowPoint(facing,amount,dx,dy){
 const hip=-25;
 if(dy>=hip||amount===0)return [dx,dy];
 const neck=dy-hip;
 const angle=.97*amount;
 const alongSide=facing==="left"?-1:facing==="right"?1:0;
 const depth=facing==="up"?.15:facing==="down"?-.14:0;
 const foreshortening=Math.cos(angle)+depth*Math.sin(angle)**2;
 return [dx-alongSide*neck*Math.sin(angle), hip+neck*foreshortening];
}
function actor(x,y,kind,{prop="",head=0,bow=0,knee=0,facing="down",stride=0,phase=0,seated=false,gesture="",uncapped=false,handles=false}={}){
 const size=.68+y/1350;const s=size;
 oval("#1d211b75",x+4,y+3,22*s,7*s);
 const foot=Math.sin(phase)*stride*2.4;
 const clergy=kind==="priest"||kind==="deacon", cleric=kind==="deacon"?"#68816d":"#a28a4d";
 c.save();c.translate(0,(-knee*6-Math.abs(foot)*.7)*s);
 if(seated){c.translate(x,y);c.scale(1,.77);c.translate(-x,-y);}
 if(knee){c.translate(x,y);c.scale(1,1-knee*.45);c.translate(-x,-y);}
 const profile=facing==="left"||facing==="right",sign=facing==="left"?-1:1;
 const bend=(dx,dy)=>{
  const [u,v]=mapBowPoint(facing,bow,dx,dy);
  return [x+u*s,y+v*s];
 };
 const robe=points=>points.map(([dx,dy])=>bend(dx,dy));
 const textile=grad(x-20*s,y,x+21*s,y,[[0,clergy?cleric:kind==="guest"?"#365761":"#84968f"],[.51,kind==="guest"?"#76a3aa":"#fff0d2"],[.79,kind==="guest"?"#528089":"#e5d6b9"],[1,kind==="guest"?"#2f515a":"#979d8a"]]);
 shape(textile,robe([[-10,-52],[9,-52],[15,-43],[13,-25],[18,-5],[9,0],[-9,0],[-18,-5],[-13,-25],[-15,-42]]));
 line("#f4e7c771",robe([[-9,-48],[-13,-39],[-12,-25],[-16,-11]]),.9*s);
 line("#68645165",robe([[11,-40],[11,-25],[11,-13],[14,-4]]),.85*s);
 line("#fff1d450",robe([[-6,-41],[-6,-25],[-6,-11],[-8,-3]]),.85*s);
 line("#625f5254",robe([[4,-45],[3,-25],[3,-8]]),.75*s);
 if(clergy){shape(kind==="deacon"?"#51725d":"#9a7d45",robe([[-7,-51],[7,-51],[8,-25],[9,-4],[-8,-4],[-7,-25]]));line("#eed18d",robe([[0,-46],[0,-25],[0,-12]]),1.8*s);}
 else{line("#8b7951",[[x-12*s,y-25*s],[x+13*s,y-25*s]],2*s);line("#aaa68b",[[x+5*s,y-22*s],[x+7*s,y-2*s]],.8*s);}
 if(!clergy&&kind!=="guest"&&facing!=="up"&&!seated&&!gesture&&!prop){
  line("#fff6da",robe([[-13,-40],[-7,-32],[0,-36],[7,-32],[13,-40]]),4.7*s);
  oval("#d1a47c",...bend(0,-35),3.3*s,2.5*s);
 }
 c.restore();
 if(knee>.02){
  const dir=facing==="left"?-1:1;
  const a=[x+dir*8*s,y-20*s],b=[x+dir*(7+10*knee)*s,y-19*s*knee],en=[x+dir*(6+10*knee)*s,y-3*s];
  line("#c9bd9f",[a,b,en],7*s);oval("#38362c",en[0]+dir*2*s,y,6*s,2.7*s);
  const k=[x-dir*(5+5*knee)*s,y-13*s*(1-knee)];line("#a7a595",[[x-dir*4*s,y-23*s],k,[x-dir*(8+12*knee)*s,y]],6*s);
  oval("#424033",x-dir*(8+13*knee)*s,y,5.5*s,2.4*s);
 }else{
  oval("#322e24",x-7*s,y+foot,5*s,2.5*s);oval("#322e24",x+7*s,y-foot,5*s,2.5*s);
 }
 const [neckX,neckY]=bend(0,-51);
 c.save();c.translate(neckX,neckY+(knee*25+(seated?15:0))*s-Math.abs(foot)*.7);
 if(profile)c.rotate(sign*(.97*bow+.29*head));
 else if(facing==="down")c.scale(1,1-.12*head-.14*bow);
 actorHead(0,0,s,facing,kind,Math.max(bow,head*.72));
 c.restore();
 if(prop==="candle"){line("#e7c584",[[x+15*s,y-14*s],[x+15*s,y-61*s]],2.2*s);oval("#ffd57f",x+15*s,y-66*s,2.5*s,4*s);}
 if(prop==="cross"){line("#ad874a",[[x+15*s,y-14*s],[x+15*s,y-84*s]],3*s);line("#dcb674",[[x+6*s,y-74*s],[x+24*s,y-74*s]],3*s);}
 if(prop==="book"&&!gesture){chObject("book",x+12*s,y-33*s,s*.8);}
 if(prop&&prop!=="book"&&prop!=="cross"&&prop!=="candle")chObject(prop,x+(facing==="left"?-13:13)*s,y-32*s,s*.9,{uncapped,flip:handles&&facing==="left"});
 if(gesture){
  const stop=gesture==="stop", hy=y-(stop?37:30)*s, hx=x-16*s;
  line("#fcf1d1",[[x+4*s,y-40*s],[hx,hy+1*s],[hx-8*s,hy]],5*s);
  line("#d6a57d",[[hx-5*s,hy],[hx-12*s,hy-(stop?7:0)*s]],5*s);
  line("#d6a57d",[[hx+1*s,hy+5*s],[hx-9*s,hy+(stop?3:5)*s]],4*s);
  if(stop){line("#ffdb91",[[hx-16*s,hy-3*s],[hx-19*s,hy-8*s]],1.5);line("#ffdb91",[[hx-11*s,hy-9*s],[hx-12*s,hy-15*s]],1.5);}
 }

}
function chObject(type,x,y,s=1,{uncapped=false,flip=false}={}){
 const lineAt=(clr,points,w=1)=>line(clr,points.map(([dx,dy])=>[x+dx*s,y+dy*s]),w*s);
 const ovalAt=(clr,dx,dy,w,h)=>oval(clr,x+dx*s,y+dy*s,w*s,h*s);
 if(type==="cross"){
  lineAt("#ac8146",[[0,0],[0,-29]],2);
  lineAt("#f0d1a0",[[-6,-22],[6,-22]],2);
 }else if(type==="candle"){
  lineAt("#be9557",[[0,0],[0,-20]],2);
  lineAt("#fff1ca",[[0,-20],[0,-26]],3);
  ovalAt("#ffcf75",0,-29,1.8,3.3);
 }else if(type==="book"){
  box(x-9*s,y-11*s,18*s,10*s,5*s,["#842e2b","#efdfab","#3f2628"]);
  lineAt("#e7ba61",[[0,-10],[0,-4]],1.2);lineAt("#e7ba61",[[-3,-8],[3,-8]],1);
 }else if(type==="chalice"||type==="other"){
  if(type==="other"){chObject("chalice",x-8*s,y,s*.72);chObject("chalice",x+8*s,y,s*.72);return;}
  ovalAt("#d5ab57",0,0,6,1.8);lineAt("#dfb665",[[0,-2],[0,-10]],2.8);
  shape(grad(x-7*s,y,x+7*s,y,[[0,"#ac7c36"],[.32,"#f0cd80"],[.6,"#d4a651"],[1,"#a87532"]]),[[x-7*s,y-20*s],[x+7*s,y-20*s],[x+6*s,y-15*s],[x+3*s,y-11*s],[x,y-10*s],[x-3*s,y-11*s],[x-6*s,y-15*s]]);
  ovalAt("#f2ce79",0,-6,2.6,1.4);
  ovalAt("#f7d887",0,-20,7,2.6);
 }else if(type==="ciborium"||type==="tray"){
  if(type==="tray"){ovalAt("#bc9c5c",0,0,14,3.5);chObject("ciborium",x+3*s,y-2*s,s*.75);return;}
  ovalAt("#aa7739",0,-3,10,5);ovalAt("#e4bd74",0,-7,11,3.7);ovalAt("#ffe0a3",0,-12,2.6,2.7);ovalAt("#956830",0,1,6,1.4);
 }else if(type==="wine"||type==="water"){
  const col=type==="wine"?"#af5462":"#82bbcf";
  c.beginPath();c.ellipse(x+(flip?-7:7)*s,y-9*s,4*s,5*s,0,0,Math.PI*2);c.strokeStyle="#d3d7ce";c.lineWidth=1.4*s;c.stroke();
  ovalAt(col,0,-7,6,7);lineAt("#c9d9d1",[[0,-10],[0,-20]],4);if(!uncapped)lineAt("#e4c084",[[-2,-20],[2,-20]],2);
 }else if(type==="pitcher"){
  c.beginPath();c.ellipse(x-1*s,y-10*s,4.8*s,4.4*s,0,0,Math.PI*2);c.strokeStyle="#cbdfd9";c.lineWidth=1.7*s;c.stroke();
  ovalAt("#d5ddd1",6,1,11,4);ovalAt("#708c88",6,0,8,2);
  ovalAt("#8fbcbe",-6,-9,7,8);lineAt("#c0d7d4",[[-14,-16],[-8,-13],[-4,-17]],3);
 }else if(type==="towel"){
  shape("#c4cbbc",[[x-12*s,y-12*s],[x+8*s,y-15*s],[x+12*s,y-7*s],[x+8*s,y],[x-12*s,y]]);
  shape("#f3ecda",[[x-12*s,y-13*s],[x+6*s,y-15*s],[x+10*s,y-8*s],[x-8*s,y-6*s]]);
  lineAt("#fff8e8",[[-11,-10],[-8,-6],[10,-8]],1.2);
  lineAt("#9ca49b",[[-11,-3],[8,-3],[11,-6]],1.2);
 }else if(type==="corporal"){
  shape("#e9dcbb",[[x-15*s,y-5*s],[x-6*s,y-20*s],[x+15*s,y-16*s],[x+9*s,y+1*s]]);
  shape("#faf1d8",[[x-13*s,y-6*s],[x-5*s,y-18*s],[x+13*s,y-15*s],[x+8*s,y-1*s]],"#baa981",.7*s);
  lineAt("#b89f7a",[[-3,-17],[-8,-4]],.64);lineAt("#b89f7a",[[-10,-11],[10,-8]],.64);
  lineAt("#a6534a",[[2,-8],[1,-4]],.8);lineAt("#a6534a",[[0,-7],[4,-6]],.8);
 }
}
function drawVesselIcon(canvas,kind,options){
 if(!canvas)return;
 const saved=c; c=canvas.getContext("2d");
 const w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);
 oval(halo(w/2,h*.53,w*.48,"#efd29b32"),w/2,h*.53,w*.49,h*.52);
 oval("#181e1a88",w/2,h*.79,w*.23,h*.05);
 const tall=kind==="cross"||kind==="candle";
 chObject(kind,w/2,h*(tall ? .86 : .78),Math.min(w/37,h/(tall ? 37 : 30)),options);
 c=saved;
}
function drawCruetHandoff(canvas,kind){
 const previous=c;c=canvas.getContext("2d");c.save();
 c.scale(canvas.width/118,canvas.height/53);
 // The server supports the upright vessel. The open loop faces the receiving hand.
 shape("#f2ead5",[[0,35],[20,31],[24,42],[0,50]],"#b8b39b",1);
 shape("#c29670",[[21,33],[34,29],[40,24],[43,25],[39,31],[52,32],[56,37],[52,40],[39,41],[32,39],[24,42]]);
 c.beginPath();c.ellipse(61,25,7.7,8.4,0,0,Math.PI*2);c.strokeStyle="#e1ebe0";c.lineWidth=3;c.stroke();
 shape("#c2d8d5",[[44,9],[54,9],[53,18],[58,26],[57,36],[53,40],[43,40],[39,35],[39,27],[45,17]]);
 shape(kind==="wine"?"#a24e5e":"#6eabbc",[[41,27],[56,27],[55,35],[52,38],[44,38],[41,35]]);
 oval("#ebeee0",49,9,5.7,2.1);oval("#586b66",49,9,3.9,1);
 line("#f2f3dc",[[44,23],[42,29],[43,33]],1.4);
 line("#deaf88",[[33,34],[41,32],[46,34]],3.4);
 shape("#ddb38e",[[118,18],[100,19],[90,18],[79,21],[72,25],[73,27],[82,24],[89,24],[81,28],[75,31],[77,33],[88,29],[83,34],[86,35],[96,30],[103,27],[118,28]]);
 shape("#d3c18c",[[104,17],[118,14],[118,31],[105,30]],"#a08c5c",1);
 line("#f3e8c9",[[105,18],[106,29]],2);
 c.restore();c=previous;
}
// Side-view teaching pose: both feet stay planted. A head bow turns only
// the neck; a profound bow takes the neck, shoulders, and folded hands with the torso.
function drawProfileBow(nod,waist,prop){
 line("#657260",[[12,75],[83,75]],1);
 const legs=grad(29,60,50,60,[[0,"#aeb19e"],[.6,"#f0e5ce"],[1,"#c8c1ab"]]);
 line("#403d34",[[40,73],[48,73]],3.5);line("#494439",[[35,74],[43,74]],3.6);
 shape(legs,[[35,43],[46,43],[47,55],[49,70],[39,71],[30,69],[33,55]]);
 line("#b0aa92",[[39,51],[36,67]],.75);
 c.save();c.translate(40,46);c.rotate(.94*waist);
 const silk=grad(-9,-15,9,-12,[[0,"#a6ab97"],[.55,"#f5ead1"],[1,"#d6cbb0"]]);
 shape(silk,[[-5,-26],[4,-26],[8,-21],[8,-9],[5,0],[0,3],[-6,0],[-8,-14],[-8,-21]]);
 line("#f4ecd4",[[-5,-22],[-6,-16],[-5,-5]],1.1);
 line("#b19a63",[[-5,-1],[5,-2]],1.6);
 line("#b5b29b",[[2,-20],[5,-11],[10,-13]],5.4);
 line("#eee3c8",[[2,-20],[5,-11],[10,-13]],3.7);
 if(!prop)oval("#dbaa82",10.3,-13.9,2.6,1.9);
 c.save();c.translate(.6,-25);c.rotate(.31*nod);
 actorHead(0,0,.73,"right");c.restore();
 c.restore();
 // Candle and processional cross stay upright during the head bow.
 if(prop==="candle"||prop==="cross"){
  line("#93764d",[[51,69],[51,prop==="cross"?8:18]],2.8);
  line("#e4c990",[[51,66],[51,prop==="cross"?8:18]],1.35);
  if(prop==="cross")line("#e4c990",[[44.5,16],[57.5,16]],2.35);
  else{line("#f8ead0",[[51,21],[51,13]],3.9);oval("#ffcf78",51,9,1.8,3);}
  oval("#dbaa82",50.8,32.3,2.75,1.95);
 }
}
// Right-side profile. The hip, neck and near knee each have a distinct pivot.
function drawReverenceIcon(canvas,kind,amount=1,prop=""){
 const previous=c;c=canvas.getContext("2d");
 const w=canvas.width,h=canvas.height,scale=Math.min(w/94,h/84);
 c.clearRect(0,0,w,h);c.save();c.translate((w-94*scale)/2,(h-84*scale)/2);c.scale(scale,scale);
 if(kind==="head"||kind==="body"){
  drawProfileBow(kind==="head"?amount:0,kind==="body"?amount:0,prop);
  c.restore();c=previous;return;
 }
 const kneel=amount;
 const hipY=46+13*kneel,frontX=45+17*kneel,nearKnee=60+11*kneel,heel=37-17*kneel;
 line("#657260",[[12,75],[82,75]],1);
 // The far (left) foot stays planted. The near (right) shin folds back to the floor.
 line("#a2a798",[[41,hipY],[frontX,59-5*kneel],[frontX,72]],7);
 line("#403f35",[[frontX-1,73],[frontX+6,73]],4);
 line("#eee3c9",[[38,hipY],[38,nearKnee],[heel,71]],7);
 line("#48463b",[[heel-3,72],[heel+3,73]],4);
 shape("#e0d6bc",[[34,hipY-3],[46,hipY-3],[frontX+3,60-5*kneel],[40,nearKnee+2],[31,nearKnee]],"#aaa78f",1);
 c.save();c.translate(40,hipY);
 shape("#ede5ce",[[-6,-25],[4,-26],[8,-19],[7,0],[4,4],[-8,3],[-8,-15]],"#a6aa94",1);
 line("#ad9767",[[-7,-2],[6,-2]],2);
 line("#c3bfa8",[[-3,-21],[-3,-11],[4,-8],[10,-14]],5);
 line("#eee5ce",[[-3,-21],[-3,-12],[4,-10],[10,-15]],3.5);
 oval("#dcae83",10,-15,2.7,2.2);
 c.translate(0,-25);
 actorHead(0,0,.65,"right");
 c.restore();
 if(prop==="candle"||prop==="cross"){
  line("#dec18a",[[55,68],[55,prop==="cross"?6:17]],2.5);
  if(prop==="cross")line("#dec18a",[[48,14],[62,14]],2.7);
  else{line("#fff1d2",[[55,24],[55,12]],3.5);oval("#ffce72",55,8,1.8,3.5);}
  line("#dcae83",[[50,32],[54,32]],3.1);
 }
 if(kneel>.85)line("#ebc780",[[34,75],[42,75]],2);
 c.restore();c=previous;
}
function chapterCaption(text,x,y){
 const font=Math.max(10,9*960/(sceneWidth*sceneCamera.z||960));
 c.font="650 "+font+"px system-ui";
 const w=c.measureText(text).width+font*.8;
 fill("#19271fee",x-w/2,y-font,w,font*1.36);c.fillStyle="#fff0cd";c.textAlign="center";c.fillText(text,x,y);c.textAlign="start";
}
function chapterSceneArt(m){
 const onShelf={chalice:m.credChalice,book:m.credBook,other:!m.altarOther&&m.held!=="other",tray:!m.altarTray&&m.held!=="tray",
  pitcher:!m.washPicked||m.washed,towel:!m.washPicked||m.washed};
 for(const [key,spot] of Object.entries(CREDENCE_ITEMS))if(onShelf[key])chObject(key,spot.x,spot.y,spot.scale);
 if(m.returnedCruet)chObject(m.partnerTask,162,321,.63,{uncapped:m.uncapped});
 if(m.altarCorporal)chObject("corporal",481,318,.87);
 if(m.altarChalice)chObject("chalice",527,313,.92);
 if(m.altarBook)chObject("book",420,315,.92);
 if(m.altarOther)chObject("other",547,315,.7);
 if(m.altarTray)chObject("tray",441,319,.8);
 if(m.altarCiborium)chObject("ciborium",503,317,1);
 if(m.deacon){
  const shift=m.deaconAction==="placed"?.2:m.deaconShift||0;
  const x=566-shift*35,y=342+shift*12;
  actor(x,y,"deacon",{prop:m.deaconAction==="carrying"?"chalice":"",facing:"left"});chapterCaption("Deacon",x,y-79);
 }
 const p=m.priestXY;
 if(!m.reverence||m.held){actor(p.x,p.y,"priest",{facing:m.priestFacing,stride:m.priestStride||0,phase:m.phase||0,gesture:m.gesture||"",knee:m.reverence&&m.held?1:0});
 chapterCaption("Priest",p.x,p.y-80);}
 if(m.reverence){
  const isTab=m.reverenceTarget==="tabernacle",x=isTab?782:480,y=isTab?271:289;
  chapterCaption(isTab?"TABERNACLE":"ALTAR",x,y);
 }
 if(m.assemblySeated){actor(322,493,"guest",{seated:true,facing:"up"});actor(628,494,"guest",{seated:true,facing:"up"});chapterCaption("Assembly seated",387,490);}
 if(m.giftOffered){
  actor(481,501,"guest",{facing:"up"});
  for(const [key,spot] of Object.entries(OFFERED_GIFTS))chObject(key,spot.x,spot.y,spot.scale);
 }
 if(m.candlePlayers||m.partner==="joining"){
  const front=m.priestNode==="priestAisle";
  const x=front?403:281,y=front?455:380;
  const prop=front?(m.partnerTask==="water"?"wine":"water"):m.gesture?(m.partnerTask==="water"?"towel":"pitcher"):"";
  if(!m.washed){actor(x,y,"server",{prop,facing:"right"});chapterCaption("Candle partner",x,y-77);}
  if(m.role==="cross"&&!m.washed&&!front)actor(306,408,"server",{prop:m.gesture?"towel":"",facing:"right"});
 }
 if(m.assist==="candle-setup")actor(438,349,"server",{facing:"up",prop:"book"});
 if(m.assist==="cross-setup")actor(527,353,"server",{facing:"up",prop:"chalice"});
 if(m.presented){
  // The cruet handle is on the priest's side and the top has been removed.
  oval("#ceb873",355,331,5,2);line("#8ebdd4",[[346,325],[352,330]],1.8);
 }
 if(m.pouring){
  line("#b3d5dc",[[333,343],[332,351],[337,358]],2);oval("#d3ddd4",336,365,10,3);
 }
 if(m.towelOffered){chObject("towel",342,351,1.08);}
}
// Floor stands live against the wall, behind the front plane of the ambo.
function processionalStands(occupied){
 for(const [i,x] of [221,243].entries()){
  const y=319;
  if(i===1&&occupied){
   line("#f4e8bc",[[x,y-12],[x,y-58]],3);
   oval(halo(x,y-63,13,"#ffc5668c"),x,y-63,13,13);
   oval("#ffdb81",x,y-62,1.8,3.3);
  }
  oval("#242722",x,y,8,3);
  line("#292c26",[[x,y],[x,y-25]],3.25);
  oval("#454841",x,y-25,4,2);
  oval("#1e201c",x,y-24.6,2.35,1.35);
 }
}
function renderArt(px,py,visual={}){
 c=ctx;c.setTransform(sceneCamera.z,0,0,sceneCamera.z,-sceneCamera.x*sceneCamera.z,-sceneCamera.y*sceneCamera.z);
 c.drawImage(bg,0,0);
 if(visual.showRoute&&visual.routePath.length>1){
  const points=visual.routePath.map(k=>[WAY[k].x,WAY[k].y]);
  c.save();
  line("#29372cda",points,7);c.setLineDash([8,5]);line("#f4d597",points,3.6);c.restore();
  const [x,y]=points.at(-1);oval("#384334",x,y,6,4);oval("#f8dfac",x,y,3.6,2.3);
 }
 if(!visual.chapter)for(const x of [145,155,165,176]){oval("#d3b36b",x,317,4,2);line("#946939",[[x,318],[x,324]],2);}
 processionalStands(visual.parkedCandle);
 const behindAmbo=px>219&&px<278&&py<355;
 if(!behindAmbo)pulpit(248,358);
 candle(378,347,.98,!!visual.lit);candle(571,344,.98,!!visual.lit);
 if(visual.chapter)chapterSceneArt(visual.chapter);
 if(visual.showPriest){
  const line=visual.procession;
  actor(line?482:599,line?403:337,"priest",{facing:line?(visual.priestFacing||"up"):"down",bow:visual.priestBow||0,knee:visual.priestKnee||0});
 }
 oval("#ead29030",px,py+3,18,7);line("#ffde9b",[[px-10,py+4],[px-3,py+6],[px+3,py+6],[px+10,py+4]],1.4);
 if(visual.chapter?.highlightPlayer){
  oval("#edc78545",px,py+4,24,9);
  line("#f8d98c",[[px-18,py+3],[px-9,py+8],[px+9,py+8],[px+18,py+3]],2.6);
  if(!visual.stride)chapterCaption("YOU",px,py+23);
 }
 actor(px,py,"server",visual.chapter?{...visual,prop:visual.chapter.held,seated:visual.chapter.seated,uncapped:visual.chapter.uncapped,handles:visual.chapter.presented}:visual);
 if(behindAmbo)pulpit(248,358);
 c.setTransform(1,0,0,1,0,0);
}
buildScene();
