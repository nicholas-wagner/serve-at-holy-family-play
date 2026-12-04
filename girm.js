"use strict";
const GIRM_BASE="https://www.usccb.org/prayer-and-worship/the-mass/general-instruction-of-the-roman-missal";
const GIRM_SERVERS="https://www.usccb.org/prayer-and-worship/the-mass/frequently-asked-questions/guidelines-for-altar-servers";
const reverenceNames={head:"Head bow",body:"Bow from the waist",knee:"Genuflect on the right knee"};
function reverenceSteps(){
 const gesture=(id,title,cue,right,learn,where,prop,target,wrong)=>{
  const orders={head:["knee","head","body"],body:["body","knee","head"],knee:["head","body","knee"]};
  const choices=orders[right].map(k=>co(k,reverenceNames[k],480,385,wrong[k]||""));
  return {...step(id,"Reverence",title,cue,choices,right,learn,{},{}),gesture:true,where,prop,target};
 };
 return [
  gesture("rev-tab","Before Mass: the tabernacle","Your hands are empty. You pass in front of the tabernacle where the Blessed Sacrament is reserved. You are not in procession.","knee",
   "Face the tabernacle. Lower your right knee to the floor, then stand again. A genuflection here is an act of adoration. (GIRM 274)", "tabernacle","", "tabernacle",
   {head:"For this empty-handed pass before the Blessed Sacrament, use your right knee, not just your head.",body:"A waist bow reverences the altar. Here the Blessed Sacrament is reserved in the tabernacle."}),
  gesture("rev-altar","During Mass: crossing the altar","Mass is underway. You’re the book bearer, crossing in front of the altar where your trainer has shown you to bow.","body",
   "Bend from the waist toward the altar, then stand upright. Do not genuflect on each sanctuary crossing during Mass. (GIRM 274–275; Holy Family manual, p. 4)", "altar","", "altar",
   {head:"This is reverence to the altar. Bow from the waist.",knee:"This is an altar crossing during Mass, not the empty-handed pass before Mass."}),
  gesture("rev-candle","At the procession’s reverence: a candle","You’re holding a lit processional candle. The priest gives the cue and genuflects.","head",
   "Keep the candle upright. Lower only your head, then look up again. (GIRM 274; Holy Family manual, p. 4)", "aisle","candle", "altar",
   {body:"Keep your shoulders upright and lower only your head with the lit candle.",knee:"The priest genuflects. You’re carrying a processional candle, so you bow your head instead."}),
  gesture("rev-cross","At the procession’s reverence: the cross","You’re holding the processional cross. The priest gives the cue and genuflects.","head",
   "The cross stays upright. Bow your head instead of genuflecting, then wait for the cue to move. (GIRM 274)", "aisle","cross", "altar",
   {body:"With the processional cross, lower your head rather than bending from the waist in this situation.",knee:"When you would otherwise genuflect, the cross bearer bows the head instead."})
 ];
}
const girmGroups=[
 ["Gestures & posture",[
  ["Before Mass at the tabernacle","274",4,"When you pass in front of the reserved Eucharist outside a procession before Mass, face the tabernacle and genuflect on the right knee."],
  ["Arriving and leaving","122, 169, 274",4,"When the Blessed Sacrament is reserved in a tabernacle in the sanctuary, ministers genuflect as they approach and leave the altar. Cross and candle bearers use a head bow instead. During Mass, do not genuflect at each crossing."],
  ["A bow from the waist","275",4,"This is the profound bow used to reverence the altar. The Holy Family manual also directs the book bearer to bow when crossing in front of the altar."],
  ["Other head bows","275",4,"Bow the head when the three Divine Persons are named together and at the names of Jesus, Mary, and the saint being celebrated at that Mass."],
  ["The Creed’s incarnation line","137",4,"Bow from the waist at the words about the Son of God becoming man. On Christmas and the Annunciation, genuflect at that line instead."],
  ["When to stand, sit, or kneel","42–43",2,"Stand for the opening rites through the Collect, the Gospel, Creed, and petitions. Sit for the readings before the Gospel, homily, and preparation of the gifts unless you have a duty. In the U.S., kneel after the Holy, Holy, Holy through the Great Amen when able. If unable to kneel, make a deep bow when the priest genuflects after the Consecration. Kneel after the Lamb of God unless the bishop directs otherwise."],
  ["Quiet and prayer","45",2,"Be quiet before Mass, including in the sacristy. During prayerful silences, stop talking and moving when you have no task. Sit or kneel in prayer after Communion as directed."],
  ["Special liturgies","274",4,"There is a special genuflection to the Holy Cross from its solemn veneration on Good Friday until the Easter Vigil begins. Practice those services separately with a trainer."]
 ]],
 ["Serving the Mass",[
  ["What an altar server does","100",3,"Help the priest and deacon. Servers may carry the cross, candles, or incense and bring the gifts. A young server is not automatically an instituted acolyte; some duties require separate authorization."],
  ["What to wear","339",6,"The alb is appropriate for altar servers. Follow Holy Family’s manual for fit, shoes, sign-in, and how to return the alb."],
  ["Entrance procession","120–123, 188",4,"Ordinarily, the cross is between the two lighted candles. Incense, when used, goes ahead. In the game, follow Holy Family’s directions for the route and where to put the cross and candles."],
  ["Hold the Missal","189",4,"Bring the book when the priest needs it at his chair. At Holy Family, hold it with the ribbons toward him and return it when the prayer ends. The Missal is not the Book of the Gospels."],
  ["The Gospel","133–134",4,"Turn toward the ambo. When the Gospel is announced, make the small crosses on your forehead, lips, and chest. Carry candles or incense for the Gospel only when assigned."],
  ["After the petitions","139, 178, 190",4,"Prepare the altar after the Universal Prayer. The Missal, corporal, purificator, chalice, and pall have their places. With a deacon present, assist him as directed. The parish assigns the exact tasks to each side."],
  ["The gifts and washing of hands","140–145",4,"Assist with the bread and wine. Present the cruets when needed, and be ready when the priest washes his hands at the altar’s side. Use the local hand signal and partner assignments from your training."],
  ["Sign of Peace","82",2,"Offer peace simply to those nearest you. Then follow the parish’s instructions for where to be for Communion."],
  ["Communion and the sacred vessels","160–163, 192, 279",4,"Receive from the minister; don’t take Communion yourself. Bow your head as the sign of reverence before receiving. Carry vessels only as directed. Purifying them belongs to the priest, deacon, or instituted acolyte, not the young server."],
  ["Leaving after Mass","169, 193",4,"Follow the ministers out in procession. At Holy Family, wait for the priest’s cue and keep the cross or candles upright."],
  ["Incense is a separate assignment","276–277",4,"Incense can be used at several points, including at the Gospel or preparation of the gifts. A trainer should show you what to do if you’re assigned to carry it."]
 ]],
 ["Places & objects",[
  ["Altar, ambo, and chair","296, 309–310",5,"The altar is where the Eucharist is celebrated. Scripture is proclaimed from the ambo. The priest leads prayer from the chair or altar as the rite directs."],
  ["Tabernacle and sanctuary lamp","314–316",5,"The tabernacle is where the Eucharist is reserved. A lamp near it honors and indicates that presence. Reverence is directed to the Blessed Sacrament, not to the lamp itself."],
  ["Sacred vessels and linens","327–334",6,"The chalice holds the Precious Blood and the paten or ciborium holds the hosts. Treat them with care. Use the illustrated Vessels tab to learn their names."]
 ]]
];
function guideHref(ch){
 return GIRM_BASE+"/girm-chapter-"+ch;
}
function renderGirmGuide(host){
 add(host,"p","","GIRM means General Instruction of the Roman Missal. Here are the parts an altar server is most likely to use. These are summaries; the numbered links open the official text.");
 const compare=add(host,"div","girm-gesture-grid");
 for(const k of ["head","body","knee"]){
  const b=btn(compare,"","girm-gesture",()=>{
   const respect=matchMedia("(prefers-reduced-motion: reduce)").matches||(typeof chapterMotionOff==="function"&&chapterMotionOff())||(typeof lessMotion!=="undefined"&&lessMotion);
   if(respect){drawReverenceIcon(pic,k);say(reverenceNames[k]);return;}
   if(b.dataset.running)return;
   b.dataset.running="yes";const since=performance.now();
   function frame(now){
    if(!b.isConnected){delete b.dataset.running;return;}
    const f=Math.max(0,Math.min(1,(now-since)/1150));
    drawReverenceIcon(pic,k,Math.min(1,Math.max(0,Math.min(f*3,(1-f)*3))));
    if(f<1)requestAnimationFrame(frame);else{drawReverenceIcon(pic,k);delete b.dataset.running;}
   }
   requestAnimationFrame(frame);
  });
  b.setAttribute("aria-label","Show motion: "+reverenceNames[k]);
  const pic=add(b,"canvas");pic.width=92;pic.height=80;pic.setAttribute("aria-hidden","true");drawReverenceIcon(pic,k);
  add(b,"strong","",reverenceNames[k]);add(b,"small","","Show motion");
 }
 for(const [title,cards] of girmGroups){
  const group=add(host,"details","girm-group");
  add(group,"summary","",title);
  for(const [label,nums,ch,txt] of cards){
   const entry=add(group,"article","girm-entry");
   add(entry,"strong","",label);add(entry,"p","",txt);
   const a=add(entry,"a","","GIRM "+nums+" ↗");a.href=guideHref(ch);a.target="_blank";a.rel="noopener noreferrer";
  }
 }
 const p=add(host,"p","fine","Holy Family’s manual sets the local routes and assignments. Follow your parish trainer for exact places and cues. ");
 for(const [label,url] of [["Complete GIRM",GIRM_BASE],["USCCB Altar Server Guidelines",GIRM_SERVERS]]){
  const a=add(p,"a","girm-source",label+" ↗");a.href=url;a.target="_blank";a.rel="noopener noreferrer";
 }
}
