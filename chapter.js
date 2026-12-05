"use strict";
let chapter=null;
const chapterStorage=testMode?"holy-family-chapter-test":"holy-family-offertory-v1";
const chPriestTargets={altar:"priest",aisle:"priestAisle",family:"priestFamily"};
const PRACTICE_PARTS=[
 {id:"full",title:"Whole chapter",section:null,icon:"book",detail:"From altar preparation to handwashing"},
 {id:"altar",title:"Set the altar",section:"Prepare the altar",icon:"chalice",detail:"Pick up and place the vessels"},
 {id:"gifts",title:"Receive the gifts",section:"Presentation of the gifts",icon:"ciborium",detail:"Find your place and receive the gifts"},
 {id:"wash",title:"Handwashing",section:"Washing of hands",icon:"pitcher",detail:"Watch for the priest’s hand signal"}
];
let lessMotion=false;
try{lessMotion=localStorage.getItem(testMode?"chapter-reduced-test":"chapter-reduced")==="yes";}catch{}
const chapterMotionOff=()=>state.view==="chapter"&&!!chapter?.calm;
function openReverence(mode="guided"){
 startChapter({part:"reverence",role:state.role,partner:"water",deacon:false,mode,calm:lessMotion});
}
function practicePlan(prefs){
 if(prefs.part==="reverence")return {part:{id:"reverence",title:"Bow or genuflect?"},steps:reverenceSteps()};
 const part=PRACTICE_PARTS.find(d=>d.id===prefs.part)||PRACTICE_PARTS[0], all=makeChapter(prefs);
 const steps=part.section?all.filter(l=>l.section===part.section&&(part.id!=="wash"||l.id!=="return-cruet")):all;
 if(part.id==="wash"&&steps[0]?.id==="wash-item")steps[0]={...steps[0],cue:"The cruets are back on the credence table. Pick up the item for your assignment."};
 return {part,steps};
}
function chapterCue(prefs){
 const cross=prefs.role==="cross";
 let from=cross?"chair":"leftChair";
 const scene={priestNode:"priest",priestFacing:"down",priestXY:{...WAY.priest},deacon:prefs.deacon,role:prefs.role,partnerTask:prefs.partner,
  seated:!cross,assemblySeated:true,held:"",credBook:true,credChalice:true,candlePlayers:false,highlightPlayer:true};
 if(prefs.part==="gifts"||prefs.part==="wash"){
  from=cross?"missalPost":"chalicePost";
  Object.assign(scene,{seated:false,assemblySeated:false,altarBook:true,altarChalice:true,altarCorporal:true,altarOther:true,altarTray:true,credBook:false,credChalice:false});
 }
 if(prefs.part==="wash"){
  const priest="priestFamily";from=cross?"altar":"cred";
  Object.assign(scene,{candlePlayers:true,altarCiborium:true,priestNode:priest,priestFacing:"left",priestXY:{...WAY[priest]},
   held:"",returnedCruet:!cross,presented:false,uncapped:!cross});
 }
 return {from,scene};
}
function chapterSetup(role,mode,prefs={}){
 stop();resetScene();state.view="chapter";state.keys=[];state.role=role;state.mode=mode;
 chapter={screen:"setup",role,mode,partner:prefs.partner||"water",deacon:!!prefs.deacon,part:prefs.part||"altar",calm:prefs.calm??lessMotion};
 stationLayer.replaceChildren();document.body.dataset.view="chapter";refreshCamera();
 set($("#sceneStatus"),"PRACTICE CHAPTER");set($("#sceneMode"),"SANCTUARY");
 set($("#mapHelp"),"From the petitions through handwashing");
 panel.replaceChildren();
 add(panel,"div","eyebrow","PLAYABLE CHAPTER · HOLY FAMILY");
 const hero=add(panel,"div","chapter-hero");
 const glyph=add(hero,"canvas","vessel-icon");glyph.width=108;glyph.height=88;glyph.setAttribute("aria-hidden","true");drawVesselIcon(glyph,"chalice");
 const title=add(hero,"h2","","Gifts & handwashing");
 add(panel,"p","","Practice one part, or put the steps together. You can watch a demonstration any time. There’s no timer.");
 const drill=add(panel,"fieldset","practice-select");add(drill,"legend","","What do you want to practice?");
 const grid=add(drill,"div","practice-grid"),counts=new Map();
 for(const part of [...PRACTICE_PARTS.slice(1),PRACTICE_PARTS[0]]){
  const card=add(grid,"label","practice-card");
  const input=add(card,"input");input.type="radio";input.name="practicePart";input.value=part.id;input.checked=chapter.part===part.id;
  const icon=add(card,"canvas","practice-icon");icon.width=88;icon.height=70;icon.setAttribute("aria-hidden","true");drawVesselIcon(icon,part.icon);
  const info=add(card,"span","");add(info,"strong","",part.title);counts.set(part.id,add(info,"small","",""));
  input.setAttribute("aria-label",part.title);
 }

 const settings=add(panel,"details","practice-settings");
 const ss=add(settings,"summary","","Practice options");
 const body=add(settings,"div","practice-settings-body");
 const roleRow=add(body,"label","chapter-field","Play as");
 const roleSelect=add(roleRow,"select");roleSelect.id="chapterRole";
 [["candles","Candle bearer"],["cross","Cross / book bearer"]].forEach(([v,n])=>{const opt=add(roleSelect,"option","",n);opt.value=v;});roleSelect.value=role;
 const partnerRow=add(body,"label","chapter-field","Candle assignment");
 const partnerSelect=add(partnerRow,"select");partnerSelect.id="chapterPartner";
 [["water","Water cruet · pitcher and bowl"],["wine","Wine cruet · towel"]].forEach(([v,n])=>{const opt=add(partnerSelect,"option","",n);opt.value=v;});partnerSelect.value=chapter.partner;
 const deaconRow=add(body,"label","chapter-field check-row","");
 const tick=add(deaconRow,"input");tick.type="checkbox";tick.id="chapterDeacon";tick.checked=chapter.deacon;
 add(deaconRow,"span","","A deacon is serving");
 const modeRow=add(body,"label","chapter-field","How much help?");
 const modeSelect=add(modeRow,"select");modeSelect.id="chapterMode";
 [["guided","Show the next step"],["independent","Let me decide"]].forEach(([v,n])=>{const opt=add(modeSelect,"option","",n);opt.value=v;});modeSelect.value=mode;
 const calmRow=add(body,"label","chapter-field check-row motion-row","");
 const calm=add(calmRow,"input");calm.type="checkbox";calm.id="chapterCalm";calm.checked=chapter.calm;
 const calmDesc=add(calmRow,"span","");add(calmDesc,"strong","","Less motion");add(calmDesc,"small","","Skip walking animations; keep the visual cues.");
 const update=()=>{
  partnerRow.hidden=roleSelect.value==="cross";
  set(ss,"Options · "+(roleSelect.value==="cross"?"Cross / book":partnerSelect.value==="wine"?"Candle / wine":"Candle / water")+(tick.checked?" · with deacon":" · no deacon"));
  for(const [id,el] of counts){
   const n=practicePlan({part:id,role:roleSelect.value,partner:partnerSelect.value,deacon:tick.checked}).steps.length;
   set(el,n+(n===1?" action":" actions"));
  }
 };
 roleSelect.onchange=partnerSelect.onchange=tick.onchange=update;update();
 const startBtn=btn(panel,"Start chapter →","primary",()=>{
  lessMotion=calm.checked;
  try{localStorage.setItem(testMode?"chapter-reduced-test":"chapter-reduced",lessMotion?"yes":"no");}catch{}
  startChapter({role:roleSelect.value,partner:partnerSelect.value,deacon:tick.checked,mode:modeSelect.value,
   part:panel.querySelector('[name="practicePart"]:checked')?.value||"full",calm:lessMotion});
 });
 startBtn.id="chapterStart";
 btn(add(panel,"div","toolrow"),"Back to full rehearsal menu","minor",home);
 add(panel,"p","fine","Weekend Mass · October 2026 manual, pp. 3–4. Spot markers are approximate; follow your parish trainer.");
 title.tabIndex=-1;focusVisible(title);
}
function startChapter(prefs){
 stop();resetScene();state.view="chapter";state.keys=[];state.role=prefs.role;state.mode=prefs.mode;
 const {from,scene}=chapterCue(prefs),{part,steps}=practicePlan(prefs);
 node=from;Object.assign(pos,WAY[from]);visual.facing="up";visual.lit=true;
 chapter={screen:"play",index:0,wrong:new Set(),hinted:false,practice:new Set(),doneIds:[],log:[],
  locked:false,summary:"",feedback:"",demo:null,...prefs,part:part.id,steps,scene};
 visual.chapter=chapter.scene;
 const first=steps[0].choices.find(choice=>choice.k===steps[0].right);
 if(prefs.mode==="guided"&&first.go)setWalkRoute(route(node,first.go));
 enterChapterStep();
 if(matchMedia("(orientation:portrait) and (max-width:900px)").matches&&world.getBoundingClientRect().top<0){
  world.closest(".board").scrollIntoView({block:"start",behavior:"instant"});
 }
}
const currentCh=()=>chapter.steps[chapter.index];
// The visible scene, not the marker location, supplies the cue. NPCs use the same walkable route graph.
function slidePriest(to,done){
 const scene=chapter.scene, startNode=scene.priestNode, next=chPriestTargets[to];
 if(!next||next===startNode){done();return;}
 const path=route(startNode,next).map(k=>WAY[k]),len=path.slice(1).map((q,i)=>Math.hypot(q.x-path[i].x,q.y-path[i].y));
 const sum=len.reduce((a,b)=>a+b,0),t0=performance.now(),token=moveSeq;
 const finish=()=>{scene.priestNode=next;scene.priestXY={...WAY[next]};scene.priestFacing=next==="priestFamily"?"left":"down";scene.priestStride=0;art();done();};
 if(chapterMotionOff()||(reduced.matches&&!fastMotion)||(testMode&&!fastMotion)){finish();return;}
 const dur=fastMotion?Math.max(100,sum*.55):Math.min(1150,Math.max(450,sum*3.1));
 function frame(t){
  if(token!==moveSeq||state.view!=="chapter")return;
  const f=Math.max(0,Math.min(1,(t-t0)/dur));let d=f*sum,i=0;
  while(i<len.length-1&&d>=len[i])d-=len[i++];
  const u=len[i]?d/len[i]:1,a=path[i],b=path[i+1];
  scene.priestXY={x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};scene.priestStride=1;scene.phase=f*sum/8;
  art();
  if(f<1)raf=requestAnimationFrame(frame);else finish();
 }
 raf=requestAnimationFrame(frame);
}
function enterChapterStep(){
 if(chapter.index>=chapter.steps.length){finishChapter();return;}
 const l=currentCh(),{priest,...before}=l.before;
 if(l.gesture){
  stop();node=l.where;Object.assign(pos,WAY[node]);visual.head=visual.bow=visual.knee=0;visual.facing="up";
  visual.lit=l.id!=="rev-tab";
  const p={...WAY.priestAisle,y:414};
  Object.assign(chapter.scene,{reverence:true,reverenceTarget:l.target,priestXY:p,priestFacing:"up",assemblySeated:false,seated:false,held:l.prop});
  chapter.nextReverence=false;chapter.reverenceMotion=null;
 }
 Object.assign(chapter.scene,before);
 chapter.log.push({event:"cue",id:l.id,held:chapter.scene.held});
 chapter.wrong=new Set();chapter.feedback="";chapter.hinted=false;chapter.keyChoice=-1;
 chapter.locked=true;
 if(priest&&chPriestTargets[priest]!==chapter.scene.priestNode)renderChapter(false);
 slidePriest(priest,()=>{
  chapter.locked=false;renderChapter(true);
  say(l.title+". "+l.cue);
 });
}
function chapterMove(to,done){
 const path=route(node,to);
 // For altar-spine crossings the book bearer demonstrates the parish bow before continuing.
 const stridesAcross=chapter.role==="cross"&&path.includes("center")&&WAY[node].y<=384&&WAY[to].y<=384&&
  ((WAY[node].x>482&&WAY[to].x<482)||(WAY[node].x<482&&WAY[to].x>482));
 if(!stridesAcross){walk(to,done);return;}
 walk("center",()=>{
  chapter.log.push({event:"bow",at:"center"});visual.facing="up";
  say("Bow when crossing the altar.");
  prayGesture("body",()=>{visual.bow=0;walk(to,done);});
 });
}
function seeChapterStep(){
 if(chapter.locked||chapter.demo)return;
 chapter.demo={snapshot:structuredClone(chapter.scene),node,pos:{...pos},route:visual.routePath,mood:{facing:visual.facing,bow:visual.bow,head:visual.head,knee:visual.knee},ready:false};
 takeChapterAction(currentCh().right,"demo");
}
function restoreChapterStep(){
 if(!chapter.demo?.ready)return;
 const d=chapter.demo;
 chapter.scene=d.snapshot;visual.chapter=chapter.scene;Object.assign(visual,d.mood);
 node=d.node;Object.assign(pos,d.pos);
 setWalkRoute(d.route);
 chapter.demo=null;chapter.locked=false;chapter.feedback="";chapter.reverenceMotion=null;
 chapter.summary="";chapter.hinted=false;
 renderChapter(true);say("Your turn. "+currentCh().cue);
}
function takeChapterAction(k,source="panel"){
 if(state.view!=="chapter"||chapter.screen!=="play"||chapter.locked)return;
 const l=currentCh(), c=l.choices.find(x=>x.k===k);if(!c||(source!=="demo"&&chapter.wrong.has(k)))return;
 if(k!==l.right){
  chapter.wrong.add(k);chapter.practice.add(l.section);chapter.feedback=c.why||"Look at the current cue and try again.";
  say(chapter.feedback);renderChapter(false);
  const open=source==="map"?stationLayer.querySelector("[data-ch-target]:not(:disabled)"):panel.querySelector("[data-ch-action]:not(:disabled)");
  open?.focus({preventScroll:true});
  return;
 }
 chapter.locked=true;chapter.feedback="";chapter.summary="";chapter.scene.seated=false;
 if(l.gesture&&c.k!=="knee")chapter.reverenceMotion={kind:c.k,amount:0};
 const placement=l.id==="tray"?"missalPost":l.id==="other-chalices"?(chapter.deacon?"deaconPost":"chalicePost"):null;
 if(c.go){
  const path=routeThrough(node,placement?[c.go,placement]:[c.go]);
  if(path.length>1)setWalkRoute(path);
 }
 set($("#mapHelp"),"Watch the action in the scene");
 renderChapter(false);
 function commit(){
  Object.assign(chapter.scene,l.patch);
  if(l.id==="other-chalices"){chapter.scene.assist="";chapter.scene.altarBook=true;chapter.scene.credBook=false;}
  if(l.id==="tray"){chapter.scene.assist="";chapter.scene.altarChalice=true;chapter.scene.altarCorporal=true;chapter.scene.credChalice=false;}
  if(l.id==="join-aisle"){chapter.scene.candlePlayers=true;chapter.scene.assemblySeated=false;}
  if(source==="demo"){
   chapter.demo.ready=true;chapter.summary=l.learn;
   chapter.log.push({event:"demo",id:l.id});
   renderChapter(true);say("Demonstration complete. "+l.learn+" Choose Try it yourself to reset this step.");return;
  }
  chapter.log.push({event:"action",id:l.id,key:k,node,held:chapter.scene.held});
  chapter.doneIds.push(l.id);chapter.summary=l.learn;
  if(l.gesture){chapter.nextReverence=true;renderChapter(true);say(l.learn);return;}
  chapter.index++;enterChapterStep();
  if(source==="map"&&!dialog.open)focusVisible(panel.querySelector("h2"));
 }
 function afterGo(){
  if(l.gesture){
   const standAfter=c.k==="body";
   prayGesture(c.k,()=>{
    // Finish the whole motion on the map. The teaching card retains the
    // bent pose so the learner can still compare it at their own pace.
    if(standAfter){visual.bow=0;art();}
    chapter.reverenceMotion=null;
    commit();
   },{hold:!standAfter,onPose:amount=>{
    const motion=chapter.reverenceMotion;
    if(!motion)return;
    motion.amount=standAfter?Math.max(motion.amount,amount):amount;
    const canvas=panel.querySelector(".gesture-closeup canvas");
    if(canvas)drawReverenceIcon(canvas,motion.kind,motion.amount,chapter.scene.held);
   }});
   return;
  }
  if(placement){
   chapter.scene.held=l.id==="tray"?"tray":"other";art();
   chapterMove(placement,()=>{chapter.scene.held="";commit();});return;
  }
  if(l.id==="handoff"){
   chapter.scene.held="";chapter.scene.deaconAction="carrying";art();
   const place=()=>{chapter.scene.deaconAction="placed";commit();};
   if((testMode&&!fastMotion)||reduced.matches||chapterMotionOff()){place();return;}
   const start=performance.now(),token=moveSeq;
   function placeFrame(t){
    if(token!==moveSeq)return;
    const f=Math.max(0,Math.min(1,(t-start)/(fastMotion?175:700)));
    chapter.scene.deaconShift=f;art();if(f<1)raf=requestAnimationFrame(placeFrame);else place();
   }
   raf=requestAnimationFrame(placeFrame);return;
  }
  commit();
 }
 if(c.go)chapterMove(c.go,afterGo);else afterGo();
}
function layoutChapterPins(){
 if(!chapter||chapter.screen!=="play"||chapter.locked||currentCh().gesture)return;
 const all=currentCh().choices,choices=all.filter(c=>!c.item);
 const shelf=stationLayer.querySelector(".map-items");
 if(shelf){
  const points=all.filter(isItemChoice).map(scenePoint);
  const anchor=points.reduce((sum,p)=>sum+p.x,0)/points.length*world.clientWidth/960;
  const baseline=Math.min(...points.map(p=>p.y))*world.clientHeight/640;
  const left=Math.max(4,Math.min(anchor-shelf.offsetWidth/2,world.clientWidth-shelf.offsetWidth-4));
  const top=Math.max(3,baseline-shelf.offsetHeight-18);
  shelf.style.left=left+"px";shelf.style.top=top+"px";
  shelf.style.setProperty("--anchor",anchor-left+"px");
 }
 const locations=Object.fromEntries(choices.map(x=>[x.k,scenePoint(x)]));
 const positions=layoutPins(choices.map(c=>c.k),world.clientWidth,world.clientHeight,locations);
 for(const p of positions){
  const b=stationLayer.querySelector('[data-ch-target="'+p.key+'"]');if(!b)continue;
  const dx=p.anchorX-p.x,dy=p.anchorY-p.y;
  b.style.left=p.x+"px";b.style.top=p.y+"px";
  b.style.setProperty("--leader",Math.hypot(dx,dy)>8?Math.hypot(dx,dy)+"px":"0px");
  b.style.setProperty("--leader-angle",Math.atan2(dy,dx)+"rad");
  b.dataset.tipY=p.y>world.clientHeight-55?"up":"down";
  b.dataset.tipX=p.x<120?"left":p.x>world.clientWidth-120?"right":"center";
 }
}
const itemImages=new Map();
function itemIcon(parent,key,className,uncapped=false){
 const variant=uncapped&&(key==="wine"||key==="water")?key+"-open":key;
 if(!itemImages.has(variant)){
  const canvas=document.createElement("canvas");canvas.width=160;canvas.height=122;
  drawVesselIcon(canvas,key,{uncapped});itemImages.set(variant,canvas.toDataURL());
 }
 const icon=add(parent,"img",className);icon.alt="";icon.src=itemImages.get(variant);
}
function actionMark(parent,choice,index){
 if(choice.item)itemIcon(parent,choice.item,"choice-icon");
 else add(parent,"span","action-letter",String.fromCharCode(65+index));
}
function showChapterKey(parent){
 add(parent,"h3","","Actions in this step");
 const list=add(parent,"ul","action-key");
 currentCh().choices.forEach((choice,i)=>{
  const row=add(list,"li");actionMark(row,choice,i);add(row,"span","",choice.label);
 });
}
const gestureDetail={head:"Lower only your head",body:"Bend from your waist",knee:"Right knee to the floor"};
function showGestureCloseup(parent,kind,prop,amount=1){
 const box=add(parent,"div","chapter-closeup gesture-closeup");
 const icon=add(box,"canvas");icon.width=188;icon.height=168;icon.setAttribute("aria-hidden","true");
 drawReverenceIcon(icon,kind,amount,prop);
 const desc=add(box,"div");add(desc,"strong","",reverenceNames[kind]);
 add(desc,"small","",kind==="head"&&prop?"Lower your head and keep the "+(prop==="cross"?"cross":"candle")+" upright.":gestureDetail[kind]+".");
}
function showCruetCloseup(parent,kind){
 const box=add(parent,"div","chapter-closeup cruet-closeup");
 const pic=add(box,"canvas");pic.width=236;pic.height=106;pic.setAttribute("aria-hidden","true");
 drawCruetHandoff(pic,kind);
 const desc=add(box,"div");add(desc,"strong","","Presenting the "+CH_ITEMS[kind].toLowerCase());
 add(desc,"small","","Offer the open handle to the priest.");
}
function showStopCloseup(host){
 const cue=add(host,"div","chapter-closeup");
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.setAttribute("viewBox","0 0 100 68");svg.setAttribute("aria-hidden","true");cue.append(svg);
 const path=(d,fill,stroke)=>{
  const el=document.createElementNS(svg.namespaceURI,"path");el.setAttribute("d",d);
  el.setAttribute("fill",fill);el.setAttribute("stroke",stroke);el.setAttribute("stroke-width","2.2");el.setAttribute("stroke-linecap","round");el.setAttribute("stroke-linejoin","round");svg.append(el);
 };
 path("M42 67 L44 49 L34 37 Q31 32 35 29 Q38 27 41 32 L45 35 L45 15 Q45 11 48 11 Q51 11 51 15 L52 29 L53 9 Q53 5 56 5 Q59 5 59 9 L59 29 L61 12 Q62 8 65 9 Q68 10 67 14 L66 31 L69 21 Q70 17 73 18 Q76 19 74 24 L71 42 Q70 49 66 53 L64 67Z","#d9a781","#6e503d");
 path("M34 67 L38 54 L67 56 L71 67 Z","#f0e2bb","#bfaa81");
 path("M25 15 L18 10 M29 7 L26 2 M79 7 L84 2 M84 16 L93 11","none","#f8d990");
 path("M11 57 Q20 66 29 57 M13 61 Q20 65 27 61","none","#abcdd0");
 const desc=add(cue,"div","");add(desc,"strong","","The priest’s signal");add(desc,"small","","Here he raises a palm. In church, watch for his signal.");
}
function chapterChoices(host,l){
 const items=l.choices.filter(isItemChoice);
 const allItems=items.length===l.choices.length;
 const actions=add(host,"div","answers chapter-actions"+(l.gesture?" gesture-actions":allItems?" item-actions":""));
 let itemPins;
 if(items.length){
  const shelf=add(stationLayer,"div","map-items");
  const place=LOC[items[0].go||"aisle"].name;
  shelf.setAttribute("role","group");shelf.setAttribute("aria-label",place);
  add(shelf,"span","map-item-place",place);
  itemPins=add(shelf,"div","map-item-row");
 }
 l.choices.forEach((choice,i)=>{
  const guided=choice.k===l.right&&(chapter.mode==="guided"||chapter.hinted);
  const b=btn(actions,"","answer"+(guided?" ch-guided":""),()=>takeChapterAction(choice.k));
  b.dataset.chAction=choice.k;b.disabled=chapter.wrong.has(choice.k);
  if(l.gesture){
   const icon=add(b,"canvas","gesture-icon");icon.width=188;icon.height=168;icon.setAttribute("aria-hidden","true");
   drawReverenceIcon(icon,choice.k);
  }else{actionMark(b,choice,i);b.setAttribute("aria-label",choice.label);}
  const wording=add(b,"span");
  add(wording,"strong","",allItems?CH_ITEMS[choice.item]:choice.label);
  if(l.gesture){add(wording,"small","gesture-caption",gestureDetail[choice.k]);return;}
  const m=btn(choice.item?itemPins:stationLayer,"",choice.item?"item-pin":"pin action-pin",()=>takeChapterAction(choice.k,"map"));
  m.dataset.chTarget=choice.k;m.disabled=b.disabled;m.classList.toggle("current",guided);
  m.setAttribute("aria-label",choice.label);m.title=choice.label;
  actionMark(m,choice,i);
 });
 layoutChapterPins();
}
function renderChapter(focus){
 const l=currentCh(),s=chapter.scene;
 refreshCamera();
 panel.replaceChildren();stationLayer.replaceChildren();
 set($("#sceneMode"),l.section.toUpperCase());
 set($("#sceneStatus"),"");
 let help=l.gesture?"Choose a gesture":"Choose a map spot or action";
 if(l.choices.some(isItemChoice))help="Tap an item or its card";
 if(chapter.locked)help=chapter.nextReverence?"Gesture complete":chapter.demo?"Watch the example":"Watch the scene";
 set($("#mapHelp"),help);
 world.setAttribute("aria-label",l.gesture?"Church scene. Choose a gesture in the practice panel.":"Practice map. Use the arrow keys to explore the choices and Enter to act.");
 const header=add(panel,"div","lesson-meta");
 const assignment=chapter.role==="cross"?"Cross / book":"Candle · "+chapter.partner;
 add(header,"span","eyebrow",l.gesture?"Bow or genuflect?":assignment+" · "+(chapter.deacon?"With deacon":"No deacon"));
 add(header,"span","cue-overline","STEP "+(chapter.index+1)+" OF "+chapter.steps.length);
 if(chapter.part==="full"){
  const nav=add(panel,"div","chapter-sections");
  for(const section of ["Prepare the altar","Presentation of the gifts","Washing of hands"]){
   const el=add(nav,"span",section===l.section?"here":"",section);
   if(section===l.section)el.setAttribute("aria-current","step");
  }
 }
 const bar=add(panel,"div","progress");bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","Chapter progress");bar.setAttribute("aria-valuemin",0);bar.setAttribute("aria-valuemax",chapter.steps.length);bar.setAttribute("aria-valuenow",chapter.doneIds.length);
 add(bar,"i","").style.width=(chapter.doneIds.length/chapter.steps.length*100)+"%";
 const cue=add(panel,"div","practice-cue");
 const title=add(cue,"h2","",l.title);title.tabIndex=-1;
 add(cue,"p","cue-text",chapter.demo?.ready?"The example is complete. Try this step yourself.":l.cue);
 if(l.before.gesture==="stop")showStopCloseup(panel);
 if(l.id==="handles")showCruetCloseup(panel,s.held);
 if(l.gesture&&(chapter.nextReverence||chapter.demo?.ready))showGestureCloseup(panel,l.right,s.held);
 else if(chapter.reverenceMotion)showGestureCloseup(panel,chapter.reverenceMotion.kind,s.held,chapter.reverenceMotion.amount);
 if(chapter.feedback)add(panel,"p","feedback try",chapter.feedback);
 if(!chapter.locked)chapterChoices(panel,l);
 if(chapter.summary)add(panel,"p","chapter-note",chapter.summary);
 const carried=add(panel,"div","chapter-held"+(s.held?" has-prop":""));
 if(s.held){
  itemIcon(carried,s.held,"held-icon",s.uncapped);
  const desc=add(carried,"div");add(desc,"small","","IN YOUR HANDS");add(desc,"strong","",CH_ITEMS[s.held]);
 }else{add(carried,"span","held-dot","✧").setAttribute("aria-hidden","true");add(carried,"span","","Hands free");}
 if(chapter.nextReverence){
  const next=btn(panel,chapter.index+1===chapter.steps.length?"Finish practice":"Next scene →","primary",()=>{chapter.index++;enterChapterStep();});next.id="nextGesture";
 }else if(chapter.demo?.ready){
  const again=btn(panel,"Try it yourself →","primary",restoreChapterStep);again.id="practiceTurn";
 }else if(chapter.locked)add(panel,"p","task",chapter.demo?"Watch the demonstration…":"Watch what happens next…");
 const tools=add(panel,"div","toolrow");
 if(!chapter.locked){
  btn(tools,"Show me this step","minor practice-demo",seeChapterStep).id="practiceDemo";
  if(chapter.mode==="independent"&&!chapter.hinted)btn(tools,"Point to the next step","minor",()=>{chapter.hinted=true;say("Hint: "+l.choices.find(x=>x.k===l.right).label);renderChapter(true);});
 }
 if(l.gesture)btn(tools,"Read the GIRM","minor",()=>openDialog("girm"));
 if(chapter.nextReverence&&l.right==="knee")btn(tools,"Why genuflect here?","minor",()=>openDialog("discover","presence"));
 btn(tools,"Show the map","minor map-return",()=>{world.scrollIntoView({block:"center",behavior:"instant"});world.focus({preventScroll:true});});
 btn(tools,"Leave chapter","minor",leaveChapter);
 if(focus&&!dialog.open){panel.scrollTop=0;title.focus({preventScroll:true});}
}
function leaveChapter(){
 if(chapter.screen!=="play"){home();return;}
 stopChapterDialog();
}
function stopChapterDialog(){
 set($("#dialogTitle"),"Leave this chapter?");
 const body=$("#dialogBody");body.replaceChildren();
 add(body,"p","","Your current chapter will restart. The full rehearsal and any completed chapter records stay on this device.");
 btn(body,"Leave chapter","primary",()=>{dialog.close();home();$("#chapterBtn").focus();});
 if(!dialog.open)dialog.showModal();
}
function finishChapter(){
 setWalkRoute([]);chapter.screen="done";chapter.locked=false;chapter.scene.seated=node==="leftChair"||node==="chair";visual.facing="up";refreshCamera();
 stationLayer.replaceChildren();panel.replaceChildren();
 set($("#sceneStatus"),"CHAPTER COMPLETE");set($("#mapHelp"),"Rehearsal complete · take these cues into in-person practice");
 add(panel,"div","eyebrow","PRACTICE CHAPTER · COMPLETE");
 const h=add(panel,"h2","","Chapter complete");h.tabIndex=-1;focusVisible(h);
 const part=practicePlan(chapter).part;
 add(panel,"p","",part.id==="reverence"?"You practiced the head bow, waist bow, and right-knee genuflection.":part.id==="full"?"You practiced altar preparation, the gifts, and handwashing in your role.":part.title+" is complete. You can repeat it or try another part.");
 if(chapter.practice.size)add(panel,"p","feedback","Want another pass? Try "+[...chapter.practice].join(", ").toLowerCase()+".");
 else add(panel,"p","feedback","You finished all "+chapter.steps.length+" actions. Take a break or keep going.");
 const current={role:chapter.role,deacon:chapter.deacon,partner:chapter.partner,mode:chapter.mode,part:chapter.part,calm:chapter.calm};
 btn(panel,"Replay "+(part.id==="full"?"whole chapter":"this part")+" ↻","primary",()=>startChapter(current));
 const tools=add(panel,"div","toolrow");
 if(part.id==="altar"||part.id==="gifts"){
  const next=PRACTICE_PARTS[PRACTICE_PARTS.indexOf(part)+1];
  btn(tools,"Next: "+next.title,"minor",()=>startChapter({...current,part:next.id}));
 }
 if(part.id==="reverence")btn(tools,"Read the GIRM","minor",()=>openDialog("girm"));
 else btn(tools,"Choose another part or role","minor",()=>chapterSetup(chapter.role,chapter.mode,chapter));
 if(part.id==="gifts"||part.id==="full")btn(tools,"Why bring the gifts?","minor",()=>openDialog("discover","gifts"));
 btn(tools,"Full rehearsal menu","minor",home);
 add(panel,"p","fine","Ask your trainer to show you the actual stations and handoffs in the church.");
 try{
  const data=JSON.parse(localStorage.getItem(chapterStorage)||"{}");
  data[[chapter.role,chapter.role==="candles"?chapter.partner:"book",chapter.deacon?"deacon":"no-deacon",chapter.part].join(":")]={at:new Date().toISOString()};
  localStorage.setItem(chapterStorage,JSON.stringify(data));
 }catch{}
 say("Practice chapter complete.");
}
// The large map callout and the objects painted below it invoke the same action.
world.addEventListener("click",event=>{
 if(event.target!==ctx.canvas||state.view!=="chapter"||chapter.screen!=="play"||chapter.locked)return;
 const rect=ctx.canvas.getBoundingClientRect();
 const x=(event.clientX-rect.left)/rect.width*960,y=(event.clientY-rect.top)/rect.height*640;
 let nearest=null,distance=15*sceneCamera.z;
 for(const choice of currentCh().choices.filter(isItemChoice)){
  const p=scenePoint(choice),d=Math.hypot(p.x-x,p.y-y);
  if(d<distance){distance=d;nearest=choice;}
 }
 if(nearest)takeChapterAction(nearest.k,"map");
});
world.addEventListener("keydown",e=>{
 if(state.view!=="chapter"||chapter.screen!=="play"||chapter.locked||dialog.open||currentCh().gesture)return;
 const opts=currentCh().choices.filter(c=>!chapter.wrong.has(c.k));
 if(e.key.startsWith("Arrow")&&opts.length){
  e.preventDefault();const old=opts.findIndex(a=>a.k===document.activeElement?.dataset.chTarget);
  const forward=e.key==="ArrowRight"||e.key==="ArrowDown";
  const i=old<0?(forward?0:opts.length-1):(old+(forward?1:-1)+opts.length)%opts.length;
  stationLayer.querySelector('[data-ch-target="'+opts[i].k+'"]')?.focus();
 }
 if(e.key==="Enter"&&e.target===world&&opts.length){e.preventDefault();takeChapterAction(opts[0].k,"map");}
});
if(testMode)window.chapterQA=()=>chapter;
