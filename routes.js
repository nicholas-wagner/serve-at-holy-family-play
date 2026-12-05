"use strict";
// Coordinates describe the server's feet, not the item or visual pin.
const WAY={
 ...LOC,
 missalLane:{x:424,y:384}, rightLane:{x:534,y:384}, deaconLane:{x:566,y:384},
 missalPost:{x:424,y:372}, chalicePost:{x:534,y:372}, corporalPost:{x:482,y:372},
 deaconPost:{x:566,y:378}, priestAisle:{x:482,y:438}, priestFamily:{x:355,y:366}, giftLeft:{x:528,y:454}, giftRight:{x:435,y:454},
 lower:{x:482,y:442}, middle:{x:482,y:433}, upper:{x:482,y:423},
 landing:{x:482,y:413}, center:{x:482,y:384}, west:{x:155,y:384},
 amboSide:{x:285,y:384}, amboEdge:{x:285,y:346}, amboBack:{x:283,y:327}, westAmbo:{x:270,y:384}, westChair:{x:306,y:384},
 westFamily:{x:322,y:384}, eastAltar:{x:500,y:384}, eastPriest:{x:610,y:384},
 eastTab:{x:650,y:384}, eastChair:{x:727,y:384}, eastEdge:{x:805,y:384}, tabernacleLane:{x:780,y:384}, sideStairs:{x:866,y:375}, sideAisle:{x:910,y:454},
 sideRamp:{x:910,y:402}, sideTurn:{x:888,y:357}, sideApproach:{x:867,y:341}
};
const LINKS=[
 ["gift","back","aisle","lower","middle","upper","landing","center"],
 ["west","westAmbo","amboSide","westChair","westFamily","center","eastAltar","eastPriest","eastTab","eastChair","eastEdge","sideStairs","sideTurn"],
 ["aisle","sideAisle","sideRamp","sideTurn","sideApproach","sac"],
 ["lower","priestAisle"],["westFamily","priestFamily"],["aisle","giftLeft"],["aisle","giftRight"],["center","missalLane","missalPost"],["eastAltar","rightLane","chalicePost"],["center","corporalPost"],["eastAltar","deaconLane","deaconPost"],
 ["west","cred"],["amboSide","amboEdge","amboBack","candle"],["westAmbo","ambo"],["westChair","leftChair"],
 ["westFamily","family"],["eastAltar","altar"],["eastPriest","priest"],["eastTab","tab"],["eastEdge","tabernacleLane","tabernacle"],["eastChair","chair"]
];
const ADJ=Object.fromEntries(Object.keys(WAY).map(k=>[k,[]]));
for(const row of LINKS)for(let i=1;i<row.length;i++){ADJ[row[i-1]].push(row[i]);ADJ[row[i]].push(row[i-1]);}
function route(from,to){
 const queue=[from], parent={[from]:null};
 for(let i=0;i<queue.length&&!(to in parent);i++)for(const k of ADJ[queue[i]])if(!(k in parent)){parent[k]=queue[i];queue.push(k);}
 if(!(to in parent))throw Error("No walking route: "+from+" → "+to);
 const path=[];for(let k=to;k!=null;k=parent[k])path.push(k);
 return path.reverse();
}
// Bow at the marked point on the path, not at a detour to the altar.
// The sanctuary center connects either side to each other or to the stairs.
// At the foot of the stairs, entering or leaving via the side aisle also
// counts, including when the center-aisle station is the start or destination.
const SANCTUARY_APPROACH={westFamily:"west",missalLane:"west",eastAltar:"east",landing:"nave"};
function altarCrossingIndex(path){
 const sanctuary=path.findIndex((key,i)=>{
  if(key!=="center")return false;
  const before=SANCTUARY_APPROACH[path[i-1]],after=SANCTUARY_APPROACH[path[i+1]];
  return before&&after&&before!==after;
 });
 if(sanctuary>=0)return sanctuary; // At most one bow per pass.
 return path.findIndex((key,i)=>{
  if(key!=="aisle")return false;
  const before=path[i-1],after=path[i+1];
  const mainAisle=leg=>leg===undefined||leg==="back"||leg==="lower";
  return (before==="sideAisle"&&mainAisle(after))||(after==="sideAisle"&&mainAisle(before));
 });
}
function approach(id,spot){
 if(id==="cexit")return ["candle",spot];
 if(id==="xexit")return ["sac",spot];
 // Bring the vessel/book from its real starting side instead of materializing at the altar.
 if(id==="cprep"||id==="xprep")return ["cred",spot];
 if(id==="xclear")return ["altar",spot];
 // Approach the altar via the center aisle before peeling off toward the side door.
 if(id==="xent")return ["landing","sideStairs",spot];
 return [spot];
}
function routeThrough(from,stops){
 const path=[from];
 for(const stop of stops)path.push(...route(path.at(-1),stop).slice(1));
 return path;
}
// Keep 44px targets distinct. At small sizes, dots move a little and a line ties each to its station.
function layoutPins(keys,width,height,locations=LOC){
 const inset=23, step=4, gap=45;
 const clamp=(n,lo,hi)=>Math.min(Math.max(n,lo),hi);
 const occupied=[];
 for(const key of keys){
  const {x,y}=locations[key], anchorX=x*width/960,anchorY=y*height/640;
  const px=clamp(anchorX,inset,width-inset),py=clamp(anchorY,inset,height-inset);
  const open=(cx,cy)=>occupied.every(p=>Math.abs(p.x-cx)>=gap||Math.abs(p.y-cy)>=gap);
  let best={x:px,y:py},score=Infinity;
  if(!open(px,py)){
   // Search near the station first, with a whole-board fallback.
   for(const radius of [64,Math.ceil(Math.max(width,height))]){
    for(let dx=-radius;dx<=radius;dx+=step)for(let dy=-radius;dy<=radius;dy+=step){
     const x=px+dx,y=py+dy,dist=(x-anchorX)**2+(y-anchorY)**2*1.12;
     if(dist>=score||x<inset||x>width-inset||y<inset||y>height-inset||!open(x,y))continue;
     best={x,y};score=dist;
    }
    if(Number.isFinite(score))break;
   }
  }
  occupied.push({key,...best,anchorX,anchorY});
 }
 return occupied;
}
