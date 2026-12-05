"use strict";
const $=s=>document.querySelector(s), panel=$("#panel"), world=$("#world"), stationLayer=$("#stations"), dialog=$("#dialog");
const KEYS=Object.keys(LOC);const uids=new Map(KEYS.map((k,i)=>[k,i+1]));
const state={view:"home",role:"candles",mode:"guided",steps:[],idx:0,stage:"travel",attempts:[],visited:new Set(),candidate:0,keys:[],wrong:new Set(),answers:[],selected:null,tid:null};
const pos={...WAY.back};let raf=0,moveSeq=0,node="back",visual={};
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let showRoute=false;
function setWalkRoute(path){
 visual.routePath=path;
 const toggle=$("#routeToggle");
 toggle.hidden=path.length<2;
 toggle.setAttribute("aria-pressed",String(showRoute));
 set(toggle,showRoute?"Hide route":"Show route");
}
function resetScene(){
 Object.assign(pos,WAY.back);node="back";
 visual={lit:false,parkedCandle:false,prop:"",head:0,bow:0,knee:0,facing:"up",stride:0,phase:0,procession:false,priestFacing:"up",priestBow:0,priestKnee:0};
 setWalkRoute([]);
}
const qaTrace={routes:[],actions:[],frames:[],bows:[],crossings:[]}; // Active only in the QA harness.
const trace=(what)=>{if(testMode)qaTrace.actions.push(what);};
const qaMode=new URLSearchParams(location.search).get("qa");
const testMode=qaMode==="1"||qaMode==="motion", fastMotion=qaMode==="motion";
if(testMode)window.rehearsalQA=()=>({log:qaTrace,pos:{...pos},camera:{...sceneCamera},node,visual:{...visual},idx:state.idx,view:state.view});
const storageKey=testMode?"serve-holy-family-v1-test":"serve-holy-family-v1";
let saved={};
try{saved=JSON.parse(localStorage.getItem(storageKey)||"{}")||{}}catch{}
const set=(el,text)=>{el.textContent=text};
const mk=(tag,cl,txt)=>{const el=document.createElement(tag);if(cl)el.className=cl;if(txt!==undefined)el.textContent=txt;return el};
const add=(p,tag,cl,txt)=>{const el=mk(tag,cl,txt);p.append(el);return el};
const btn=(p,label,cl,fn)=>{const el=add(p,"button",cl,label);el.type="button";el.onclick=fn;return el};
const say=s=>set($("#srStatus"),s);
const lesson=()=>state.steps[state.idx];
const roleTitle=()=>state.role==="candles"?"Candle bearer":"Cross / book bearer";
const opposite={
 sac:["altar","back","cred"],cred:["gift","sac","altar"],gift:["cred","sac","back"],back:["altar","sac","gift"],aisle:["back","sac","altar"],altar:["gift","sac","back"],candle:["chair","sac","gift"],family:["tab","gift","back"],tab:["family","gift","back"],chair:["cred","sac","back"],priest:["cred","gift","back"],ambo:["altar","gift","tab"],leftChair:["cred","tab","back"],tabernacle:["altar","sac","cred"]};
function rng(arr){const list=[...arr];for(let j=list.length-1;j>0;j--){const i=Math.floor(Math.random()*(j+1));[list[i],list[j]]=[list[j],list[i]]}return list;}
function record(){
 const rs=state.attempts;
 saved[state.role]={total:rs.length,first:rs.filter(x=>!x.retries&&!x.hint).length,mode:state.mode,at:new Date().toISOString()};
 try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
}
let crossingAltar=false;
function stop(){
 moveSeq++;cancelAnimationFrame(raf);clearTimeout(state.tid);
 if(crossingAltar){crossingAltar=false;visual.bow=0;}
}
function art(){
 renderArt(pos.x,pos.y,{...visual,showRoute,showPriest:state.view==="run"&&lesson()?.stage!=="Before Mass"});
}
function refreshCamera(){
 const chapterPlay=state.view==="chapter"&&typeof chapter!=="undefined"&&chapter?.screen==="play";
 const allowed=state.view==="run"||chapterPlay;
 const detail=chapterPlay&&(currentCh().choices.every(isItemChoice)||currentCh().gesture||currentCh().id==="handles"||chapter.scene.gesture);
 sceneCamera.wantsFocus=sceneCamera.preference??Boolean(detail);
 const btn=$("#viewCamera");
 btn.hidden=!allowed;
 btn.setAttribute("aria-pressed",String(sceneCamera.wantsFocus));
 set(btn,sceneCamera.wantsFocus?"Wide view":"Close view");
 let points=[],moving=false;
 if(allowed){
  const w={...pos,y:Math.max(0,pos.y-40)};
  if(chapterPlay){
   // A reverence cue stays at its station. Keep the camera fixed instead of
   // pulling out to the wide walking view while the gesture is in progress.
   moving=!currentCh().gesture&&chapter.locked&&!chapter.demo?.ready&&!chapter.nextReverence;
   points=[w,pos,...currentCh().choices.map(({x,y})=>({x,y}))];
   if(currentCh().gesture){points.push(chapter.scene.reverenceTarget==="tabernacle"?{x:780,y:292}:{x:480,y:307});}
   if(chapter.scene.gesture&&chapter.scene.priestXY)points.push({...chapter.scene.priestXY,y:chapter.scene.priestXY.y-52});
  }else{
   moving=state.stage==="moving";
   points=[w,pos,...state.keys.map(k=>LOC[k])];
  }
 }
 if(allowed&&showRoute)points.push(...visual.routePath.map(k=>WAY[k]));
 presentCamera(points,moving);art();
}
const entrance=l=>["cent","xent"].includes(l.id);
const recession=l=>["cexit","xexit"].includes(l.id);
const roleProp=()=>state.role==="candles"?"candle":"cross";
function home(){
 stop();state.view="home";state.visited=new Set();state.selected=null;resetScene();
 panel.replaceChildren($("#start").content.cloneNode(true));$("input[value="+state.role+"]").checked=true;$("#mode").value=state.mode;
 $("#startBtn").onclick=()=>start($("input[name=role]:checked").value,$("#mode").value);
 $("#discoverBtn").onclick=()=>openDialog("discover");
 $("#reverenceBtn").onclick=()=>openReverence($("#mode").value);
 $("#chapterBtn").onclick=()=>chapterSetup($("input[name=role]:checked").value,$("#mode").value);
 drawVesselIcon($(".chapter-icon"),"chalice");
 const n=Object.values(saved).filter(x=>x&&typeof x.total==="number").length;
 set($("#homeProgress"),n?"Completed on this device: "+n+" of 2 assignments.":"No in-game account. Results stay on this device.");
 set($("#sceneStatus"),"REHEARSAL MAP");set($("#sceneMode"),"SANCTUARY");set($("#mapHelp"),"Tap a numbered station to explore");state.keys=["cred","altar","sac","aisle","back","gift","candle"];renderPins();
}
function start(role,mode){
 stop();state.role=role;state.mode=mode;state.steps=[...prep,...(role==="candles"?candles:cross),...after];state.view="run";state.idx=0;state.attempts=[];state.visited=new Set();resetScene();
 nextLesson(true);say(roleTitle()+" rehearsal started.");
}
function nextLesson(focus){
 const l=lesson();state.stage="travel";visual.head=visual.bow=visual.knee=visual.priestKnee=0;visual.procession=false;visual.priestFacing="up";visual.priestBow=0;visual.prop="";state.wrong=new Set();state.note="";state.hinted=false;state.errors=0;state.selected=null;state.candidate=0;
 state.keys=(state.mode==="guided"?[l.spot,...opposite[l.spot].slice(0,2)]:rng([l.spot,...opposite[l.spot].slice(0,2)]));
 state.answers=rng([l.right,...l.wrong]);
 setWalkRoute(state.mode==="guided"?routeThrough(node,approach(l.id,l.spot)):[]);
 render(focus);
}
function placePins(){
 if(state.view==="chapter"){layoutChapterPins();return;}
 const w=world.clientWidth,h=world.clientHeight;if(!w||!h)return;
 const positions=layoutPins(state.keys,w,h,Object.fromEntries(state.keys.map(k=>[k,scenePoint(LOC[k])])));
 for(const p of positions){
  const b=stationLayer.querySelector('[data-place="'+p.key+'"]');if(!b)continue;
  b.style.left=p.x+"px";b.style.top=p.y+"px";
  b.dataset.tipX=p.x<100?"left":p.x>w-100?"right":"center";
  b.dataset.tipY=(p.y>h-50?"up":"down");
  const dx=p.anchorX-p.x,dy=p.anchorY-p.y;
  b.style.setProperty("--leader",Math.hypot(dx,dy)>9?Math.hypot(dx,dy)+"px":"0px");
  b.style.setProperty("--leader-angle",Math.atan2(dy,dx)+"rad");
 }
}
function renderPins(){
 document.body.dataset.view=state.view;
 world.setAttribute("aria-label","Church training map. Use arrow keys or tap a numbered station.");
 refreshCamera();
 stationLayer.replaceChildren();
 state.keys.forEach((k,i)=>{const t=LOC[k];const b=btn(stationLayer,"","pin",()=>choosePlace(k,true));b.dataset.place=k;b.setAttribute("aria-label",t.name);b.title=t.name;
 add(b,"span","",uids.get(k));
 if(state.selected===k){b.classList.add("visited");b.setAttribute("aria-current","location")}
 if(state.view==="run"&&state.stage==="travel"&&(state.mode==="guided"||state.hinted)&&k===lesson().spot)b.classList.add("current");
 if(i===state.candidate)b.dataset.keyfocus="true";
 if(state.view==="run"&&state.stage!=="travel")b.disabled=true;
 });placePins();
}
function walkingFacing(a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 return Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
}
function walk(k,done){
 stop();
 const path=route(node,k),here=moveSeq;
 if(testMode)qaTrace.routes.push({id:state.view==="run"?lesson().id:null,path:[...path]});
 const prop=visual.chapter?.held??visual.prop;
 // Processional reverences have their own cue; never add a waist bow with a cross or lit candle.
 const at=visual.procession||prop==="cross"||prop==="candle"?-1:altarCrossingIndex(path);
 if(at<0){walkSegment(path,here,done);return;}
 const bowAt=path[at],nextPoint=WAY[path[at+1]];
 // At a destination bow, stay facing the altar after standing upright.
 const direction=nextPoint?walkingFacing(WAY[bowAt],nextPoint):"up";
 const signal=(phase)=>{
  if(testMode)qaTrace.crossings.push({id:state.view==="run"?lesson().id:null,at:bowAt,phase,direction,x:pos.x,y:pos.y,facing:visual.facing,bow:visual.bow,stride:visual.stride});
 };
 const instant=testMode&&!fastMotion;
 const still=walkMotionOff();
 const pause=(ms,callback)=>{
  if(instant){callback();return;}
  state.tid=setTimeout(()=>{if(here===moveSeq)callback();},fastMotion?ms/4:ms);
 };
 walkSegment(path.slice(0,at+1),here,()=>{
  const mapHelp=$("#mapHelp"),previous=mapHelp.textContent;
  crossingAltar=true;visual.facing="up";
  const cue="Face the altar and bow from the waist.";
  set(mapHelp,cue);say(cue);
  if(state.view==="chapter")chapter.log.push({event:"bow",at:bowAt});
  signal("stop");art();
  function resume(){
   crossingAltar=false;visual.bow=0;visual.facing=direction;
   if(mapHelp.textContent===cue)set(mapHelp,previous);
   signal("continue");art();
   walkSegment(path.slice(at),here,done);
  }
  let loggedPeak=false;
  pause(250,()=>prayGesture("body",()=>{
   // In Less motion, let the player read the cue alongside a still pose.
   if(still){pause(1150,resume);return;}
   pause(180,resume);
  },{onPose:amount=>{if(!loggedPeak&&amount>.95){loggedPeak=true;signal("bow");}}}));
 });
}
function walkMotionOff(){return (typeof chapterMotionOff==="function"&&chapterMotionOff())||((reduced.matches||testMode)&&!fastMotion);}
function walkSegment(path,here,done){
 const k=path.at(-1),first=WAY[path[0]];
 const from={...pos};
 const way=[{...from,key:null}];
 if(Math.hypot(from.x-first.x,from.y-first.y)>.001)way.push({...first,key:node});
 way.push(...path.slice(1).map(key=>({...WAY[key],key})));
 function finish(){
  const last=WAY[k];node=k;Object.assign(pos,last);visual.stride=0;art();done();
 }
 if(way.length<2||walkMotionOff()){finish();return;}
 const stair=new Set(["lower","middle","upper","landing"]);
 const len=way.slice(1).map((a,i)=>Math.max(stair.has(a.key)&&stair.has(way[i].key)?33:0,Math.hypot(a.x-way[i].x,a.y-way[i].y)));
 const total=len.reduce((a,b)=>a+b,0), start=performance.now(),dur=fastMotion?Math.max(70,total*.39):Math.max(170,total*2.55);
 function frame(now){
  if(moveSeq!==here)return;
  const u=Math.max(0,Math.min(1,(now-start)/dur));let d=total*u,i=0;
  while(i<len.length-1&&d>=len[i]){d-=len[i];i++;if(way[i].key)node=way[i].key;}
  const a=way[i],b=way[i+1],v=len[i]?d/len[i]:1,dx=b.x-a.x,dy=b.y-a.y;
  pos.x=a.x+dx*v;pos.y=a.y+dy*v;visual.stride=1;visual.phase=total*u/7;
  visual.facing=walkingFacing(a,b);
  if(fastMotion)qaTrace.frames.push({x:pos.x,y:pos.y});
  art();
  if(u<1)raf=requestAnimationFrame(frame);else finish();
 }raf=requestAnimationFrame(frame);
}
function travel(places,done,onArrival=()=>{}){
 let i=0;
 function leg(){
  if(i===places.length){done();return;}
  const to=places[i++];
  walk(to,()=>{onArrival(to,i);leg();});
 }
 leg();
}
const poseKey={head:"head",body:"bow",knee:"knee"};
function prayGesture(kind,done,{hold=false,priest=false,onPose=()=>{}}={}){
 const prop=poseKey[kind];
 visual.head=visual.bow=visual.knee=visual.priestKnee=0;
 if(walkMotionOff()){
  visual[prop]=1;if(priest)visual.priestKnee=1;art();onPose(1);done();return;
 }
 const start=performance.now(),here=moveSeq;
 const duration=fastMotion?(priest?360:kind==="body"?440:240):(priest?1450:kind==="head"?760:kind==="body"?1150:1040);
 const ease=x=>{const f=Math.max(0,Math.min(1,x));return f*f*(3-2*f);};
 function frame(now){
  if(here!==moveSeq)return;
  const t=Math.max(0,Math.min(1,(now-start)/duration));
  const after=priest?Math.max(0,(t-.39)/.61):t;
  const dip=hold?ease(after/.67):ease(after/.38)*ease((1-after)/.39);
  visual[prop]=dip;
  if(priest)visual.priestKnee=Math.sin(Math.PI*Math.min(1,t/.83));
  if(fastMotion&&priest)qaTrace.bows.push({head:visual.head,bow:visual.bow,prop:visual.prop,facing:visual.facing,priest:visual.priestKnee});
  art();onPose(dip);if(t<1)raf=requestAnimationFrame(frame);else done();
 }
 raf=requestAnimationFrame(frame);
}
function animateBow(l,done){
 trace(l.id==="cexit"?"head bow with candle":"head bow with cross");
 prayGesture("head",done,{priest:true});
}
function focusVisible(el){
 if(!el)return;el.focus({preventScroll:true});
 const {top,bottom}=el.getBoundingClientRect();
 if(top<0||bottom>innerHeight)el.scrollIntoView({block:"nearest",behavior:"instant"});
}
function choosePlace(k,fromMap=false){
 if(!LOC[k]||crossingAltar)return;
 if(state.view==="home"||state.view==="end"){setWalkRoute(route(node,k));state.selected=k;renderPins();set($("#mapHelp"),LOC[k].name+" · choose another station to explore");say(LOC[k].name);walk(k,()=>{});return;}
 if(state.stage!=="travel")return;
 if(k!==lesson().spot){
  state.errors++;state.note="That isn’t the station for this cue. Read the cue and try another place.";
  say(state.note);render(false);
  if(fromMap)stationLayer.querySelector('[data-place="'+k+'"]')?.focus({preventScroll:true});
  else panel.querySelector('[data-walk="'+k+'"]')?.focus();
  return;
 }
 const l=lesson();state.stage="moving";state.moveText=recession(l)?"Retrieving the "+roleProp()+" and walking to the center aisle…":"Walking to "+LOC[k].name+"…";
 const stops=approach(l.id,k);setWalkRoute(routeThrough(node,stops));
 state.selected=k;state.visited.add(k);say(state.moveText);
 if(entrance(l))visual.prop=roleProp();
 if(["xpray","xlast"].includes(l.id))visual.prop="book";
 render(false);
 travel(stops,()=>{
  if(recession(l)){visual.facing="up";visual.procession=true;trace("facing altar");}
  if(l.id==="tab-before")visual.facing="up";
  state.stage="answer";state.note="";say("At "+LOC[k].name+". Choose what to do.");render(true);
  if(fromMap&&!dialog.open)focusVisible(panel.querySelector("h2"));
 },(to,i)=>{
  if(recession(l)&&i===1){visual.prop=roleProp();if(l.id==="cexit")visual.parkedCandle=false;trace("picked up "+visual.prop);art();}
  if(l.id==="xprep"&&to==="cred"){visual.prop="book";art();}
  if(l.id==="xclear"&&to==="altar"){visual.prop="book";art();}
 });
}
function answer(a){
 if(state.stage!=="answer"||state.wrong.has(a))return;
 const l=lesson();
 if(a!==l.right){state.wrong.add(a);state.errors++;state.note="Try again. "+(state.mode==="guided"?"Look back at the cue before choosing.":"You can retry without losing progress.");say(state.note);render(false);panel.querySelector(".answer:not(:disabled)")?.focus();return;}
 state.note=l.why;state.attempts.push({id:l.id,ask:l.ask,right:l.right,why:l.why,page:l.page,retries:state.errors,hint:state.hinted});
 if(l.id==="light"||l.id==="snuff"){visual.lit=l.id==="light";trace(visual.lit?"altar candles lit":"altar candles snuffed");}
 if(l.id==="cent"){visual.parkedCandle=true;trace("parked candle behind the ambo");}
 if(entrance(l)||l.id==="xprep"||l.id==="xclear")visual.prop="";
 const showCorrect=()=>{state.stage="correct";say("Correct. "+l.why);render(false);panel.querySelector(".primary")?.focus();};
 if(recession(l)){state.stage="bowing";render(false);animateBow(l,showCorrect);}
 else if(l.id==="tab-before"){state.stage="bowing";render(false);trace("right-knee genuflection before Mass");prayGesture("knee",showCorrect,{hold:true});}
 else showCorrect();
}
function next(){
 if(state.stage!=="correct")return;
 const l=lesson();
 function advance(){
  if(state.idx+1===state.steps.length){record();state.view="end";renderEnd();return;}
  state.idx++;nextLesson(true);
 }
 const seats=state.role==="candles"?"leftChair":"chair";
 if(recession(l)){
  setWalkRoute(route(node,"back"));
  state.stage="moving";state.moveText="Wait for the priest to turn, then lead the way to the rear…";say(state.moveText);render(false);
  function turn(){
   visual.head=visual.bow=visual.priestBow=0;visual.priestFacing="down";trace("priest turned");art();
   const depart=()=>{visual.facing="down";trace("recessing");walk("back",()=>{visual.prop="";trace("arrived at rear");advance();});};
   if(testMode||reduced.matches)depart();else state.tid=setTimeout(depart,350);
  }
  turn();return;
 }
 if(entrance(l)||l.id==="peacec"||l.id==="stop"){
  const stops=l.id==="stop"?["cred",seats]:[seats];setWalkRoute(routeThrough(node,stops));
  state.stage="moving";state.moveText=l.id==="stop"?"Returning the items, then walking back to the chair…":"Returning to the server chair…";render(false);
  travel(stops,advance);return;
 }
 advance();
}
function render(focus){
 const l=lesson();panel.replaceChildren();renderPins();set($("#sceneStatus"),String(state.idx+1).padStart(2,"0")+" / "+state.steps.length);set($("#sceneMode"),l.spot==="sac"?"SACRISTY APPROACH":"SANCTUARY");
 set($("#mapHelp"),state.stage==="travel"?"Tap a station · arrows + Enter also work":state.stage==="moving"?"Walking prayerfully…":"At "+LOC[l.spot].name);
 add(panel,"div","eyebrow",roleTitle().toUpperCase()+" · "+(state.mode==="guided"?"GUIDED":"CHALLENGE"));
 const progress=add(panel,"div","progress");progress.setAttribute("role","progressbar");progress.setAttribute("aria-label","Rehearsal progress");progress.setAttribute("aria-valuemin","0");progress.setAttribute("aria-valuemax",String(state.steps.length));progress.setAttribute("aria-valuenow",String(state.attempts.length));add(progress,"i","").style.width=(state.attempts.length/state.steps.length*100)+"%";
 const h=add(panel,"h2","",l.stage);h.tabIndex=-1;add(panel,"p","",l.cue);
 if(state.stage==="travel"){
  add(panel,"div","task",(state.mode==="guided"||state.hinted)?"Walk to: "+LOC[l.spot].name:"Where should you go?");
  const moves=add(panel,"div","answers");
  (state.mode==="guided"?[l.spot]:state.keys).forEach(k=>{const b=btn(moves,"Walk to "+LOC[k].name,state.mode==="guided"?"primary":"answer",()=>choosePlace(k));b.dataset.walk=k;});
  if(state.note)add(panel,"div","feedback try",state.note);
 }else if(state.stage==="moving"){add(panel,"div","task",state.moveText||"Walking…");}
 else{
  add(panel,"div","task",LOC[l.spot].name);
  add(panel,"div","q",l.ask);
  if(l.id==="stop")showStopCloseup(panel);
  if(l.id==="cruet"&&(state.mode==="guided"||state.stage==="correct"))showCruetCloseup(panel,"wine");
  const choices=add(panel,"div","answers");
  state.answers.forEach(a=>{const b=btn(choices,a,"answer",()=>answer(a));if(state.wrong.has(a)){b.disabled=true;b.classList.add("retry");}if(state.stage==="correct"||state.stage==="bowing"){b.disabled=true;if(a===l.right)b.classList.add("good");}});
  if(state.stage==="correct"&&(l.id==="tab-before"||recession(l)))showGestureCloseup(panel,l.id==="tab-before"?"knee":"head",visual.prop);
  if(state.note){const f=add(panel,"div",state.stage==="correct"||state.stage==="bowing"?"feedback":"feedback try",state.note);if(state.stage==="correct")add(f,"small","",l.id==="tab-before"?"General Instruction of the Roman Missal · 274":"Holy Family manual • p. "+l.page);}
  if(state.stage==="correct")btn(panel,state.idx===state.steps.length-1?"Finish rehearsal →":recession(l)?"Follow the priest to the rear →":"Next cue →","primary",next);
 }
 const tools=add(panel,"div","toolrow");
 if(state.mode==="independent"&&state.stage==="travel"&&!state.hinted)btn(tools,"Show location hint","minor",()=>{state.hinted=true;setWalkRoute(routeThrough(node,approach(l.id,l.spot)));say("Hint: "+LOC[l.spot].name);render(true);});
 if(state.stage==="correct"&&l.id==="tab-before")btn(tools,"Why genuflect here?","minor",()=>openDialog("discover","presence"));
 btn(tools,"Choose assignment","minor",()=>openDialog("leave"));
 if(focus&&!dialog.open){panel.scrollTop=0;h.focus({preventScroll:true});}
}
function renderEnd(){
 setWalkRoute([]);
 panel.replaceChildren();state.keys=["cred","altar","sac","aisle","back","gift","candle"];renderPins();set($("#sceneStatus"),"REHEARSAL COMPLETE");set($("#mapHelp"),"Revisit a station or practice the other assignment");
 add(panel,"div","eyebrow",roleTitle().toUpperCase());const h=add(panel,"h2","","Rehearsal complete");h.tabIndex=-1;h.focus({preventScroll:true});
 const learned=state.attempts.filter(x=>x.retries||x.hint);const clean=state.attempts.length-learned.length;
 add(panel,"p","",clean+" of "+state.attempts.length+" cues completed on the first try without a location hint.");
 if(learned.length){const list=add(panel,"details","review");add(list,"summary","","Review "+learned.length+" practiced cue"+(learned.length===1?"":"s"));const ul=add(list,"ul","review");learned.forEach(x=>{const li=add(ul,"li","");add(li,"strong","",x.ask+" ");li.append(x.right+".");});}
 add(panel,"p","","Try the other assignment, then practice in the church with your trainer.");
 btn(panel,"Choose another assignment →","primary",home);
 btn(add(panel,"div","toolrow"),"Replay this assignment","minor",()=>start(state.role,state.mode));art();
}
function openDialog(which,question){
 set($("#dialogTitle"),which==="leave"?"Leave this rehearsal?":which==="map"?"Church map key":which==="girm"?"GIRM field reference":"Field guide");
 const b=$("#dialogBody");b.replaceChildren();
 if(which==="leave"){add(b,"p","","Unfinished progress in this rehearsal will be cleared. Completed assignments stay on this device.");
  btn(b,"Leave rehearsal","primary",()=>{dialog.close();home();$("#startBtn").focus();});}
 else if(which==="map"){add(b,"p","","The map is a simplified view from the pews. Station locations are approximate. As a server, always use the route your trainer shows you.");
  if(state.view==="chapter"&&chapter?.screen==="play"&&!currentCh().gesture&&!chapter.locked)showChapterKey(b);
  add(b,"h3","","Numbered stations");
  const dl=add(b,"dl","station-key");KEYS.forEach(k=>{add(dl,"dt","",String(uids.get(k)));add(dl,"dd","",LOC[k].name);});
  add(b,"p","fine","Show route traces the planned or most recent walk along the aisles. The line stays visible when walking animation is off.");}
 else{const tabs=add(b,"div","tabs");const body=add(b,"div","");const options=[];
  const swap=(idx)=>{options.forEach((a,j)=>{a.classList.toggle("selected",j===idx);a.setAttribute("aria-pressed",String(j===idx));});body.replaceChildren();
   if(idx===0){const dl=add(body,"dl","");G.forEach(([a,z])=>{add(dl,"dt","",a);add(dl,"dd","",z);});}
   if(idx===1){const dl=add(body,"dl","");MASS.forEach(([a,z])=>{add(dl,"dt","",a);add(dl,"dd","",z);});}
   body.className="";
   if(idx===4)renderGirmGuide(body);
   if(idx===5)renderDiscovery(body,question);
   if(idx===3){
    add(body,"p","","Match the vessels to their use in the rehearsal. These drawings are simplified; your trainer can show you the actual items.");
    const grid=add(body,"div","vessel-grid");
    const cards=[
     ["chalice","Chalice","The cup used for Communion."],
     ["ciborium","Ciborium","The lidded vessel for the hosts."],
     ["wine","Wine cruet","A small handled container for wine."],
     ["water","Water cruet","A small handled container for water."],
     ["pitcher","Pitcher and bowl","Used together when washing the priest’s hands."],
     ["towel","Towel","Unfold and offer it after the washing."],
     ["corporal","Corporal","Square cloth unfolded at the center of the altar."],
     ["book","Roman Missal","The book of Mass prayers used by the priest."]
    ];
    for(const [key,title,desc] of cards){
     const card=add(grid,"div","vessel-card"),canvas=add(card,"canvas","vessel-icon");canvas.width=112;canvas.height=92;canvas.setAttribute("aria-hidden","true");drawVesselIcon(canvas,key);
     add(card,"strong","",title);add(card,"p","",desc);
    }
   }
   if(idx===2){add(body,"p","","Tap a numbered station, use the Walk button, or focus the map and use the arrow keys to select a station. Press Enter to walk there. During practice, choose Close view or Wide view to change the camera without changing the routes.");
    add(body,"p","","Guided rehearsal highlights where to go. Challenge rehearsal lets you choose from several places. No countdown or in-game account. The game stores results on this device.");
    add(body,"p","","Reference: Holy Family’s October 2026 altar server manual, pp. 2–8. This game covers weekend Mass in the main church, not weddings or other special liturgies.");
    const link=add(body,"a","","Parish retraining video (older procedures) ↗");link.href="https://www.youtube.com/watch?v=lkQFiIojybY";link.target="_blank";link.rel="noopener noreferrer";}
  };
  ["Glossary","Order of Mass","Controls & sources","Vessels","GIRM","Why we do this"].forEach((n,i)=>options.push(btn(tabs,n,"minor",()=>swap(i))));swap(which==="girm"?4:which==="discover"?5:0);
 }
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 if(which==="discover"){
  const entry=question?document.getElementById("discover-"+question)?.querySelector("summary"):null;
  if(entry){entry.scrollIntoView({block:"nearest",behavior:"instant"});entry.focus({preventScroll:true});}
 }
}
world.addEventListener("keydown",e=>{if(dialog.open||!state.keys.length)return;const i=state.keys.indexOf(document.activeElement?.dataset?.place);if(["ArrowRight","ArrowDown","ArrowLeft","ArrowUp"].includes(e.key)){e.preventDefault();const d=["ArrowRight","ArrowDown"].includes(e.key)?1:-1;state.candidate=(i<0?(d===1?0:state.keys.length-1):(i+d+state.keys.length)%state.keys.length);stationLayer.children[state.candidate]?.focus();}
 if(e.key==="Enter"&&e.target===world){e.preventDefault();choosePlace(state.keys[state.candidate]||state.keys[0],true);}});
$("#viewCamera").onclick=()=>{sceneCamera.preference=!sceneCamera.wantsFocus;refreshCamera();placePins();};
$("#routeToggle").onclick=()=>{showRoute=!showRoute;setWalkRoute(visual.routePath);refreshCamera();placePins();};
$("#guide").onclick=()=>openDialog("guide");$("#mapKey").onclick=()=>openDialog("map");$("#closeDialog").onclick=()=>dialog.close();
$("#home").onclick=e=>{e.preventDefault();if(state.view==="run")openDialog("leave");else if(state.view==="chapter")leaveChapter();else home();};
function sizeScene(){
 sceneWidth=world.clientWidth;placePins();art();
}
if(typeof ResizeObserver!=="undefined")new ResizeObserver(sizeScene).observe(world);
else window.addEventListener("resize",sizeScene);
home();
