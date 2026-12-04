"use strict";
const CH_ITEMS={
 cross:"Processional cross", candle:"Lit processional candle",
 chalice:"Priest’s chalice", other:"Other chalices", corporal:"Corporal", book:"Large Roman Missal",
 ciborium:"Large ciborium", tray:"Tray", wine:"Wine cruet", water:"Water cruet", towel:"Towel",
 pitcher:"Pitcher and bowl"
};
// Labels describe the decisions, while targets are artwork coordinates and go is a walkable station.
const co=(k,label,x,y,why="",go=null)=>({k,label,x,y,why,go});
const step=(id,section,title,cue,choices,right,learn,patch={},before={})=>({id,section,title,cue,choices,right,learn,patch,before});
// Each object has one painted position and one matching interaction anchor.
const CREDENCE_ITEMS={
 chalice:{x:145,y:322,scale:.8}, other:{x:164,y:321,scale:.62}, book:{x:186,y:323,scale:.78},
 pitcher:{x:140,y:345,scale:.72}, tray:{x:166,y:345,scale:.68}, towel:{x:190,y:345,scale:.74}
};
const OFFERED_GIFTS={
 wine:{x:450,y:483,scale:.92}, ciborium:{x:480,y:484,scale:1}, water:{x:512,y:483,scale:.92}
};
function itemChoice(key,label,why="",go=null){
 const spot=(go==="cred"?CREDENCE_ITEMS:OFFERED_GIFTS)[key];
 return {...co(key,label,spot.x,spot.y-7*spot.scale,why,go),item:key};
}
const isItemChoice=choice=>Boolean(choice.item);
const credPick=opts=>opts.map(([key,why])=>itemChoice(key,"Pick up the "+(key==="book"?"large Roman Missal":CH_ITEMS[key].toLowerCase()),why,"cred"));
const altarL=co("left","Place on center left",420,313,"The manual calls for center right for the priest’s chalice.","missalPost");
const altarR=co("right","Place on center right",531,313,"Center right is for the priest’s chalice, not the large Missal.","chalicePost");
const middle=co("middle","Place or unfold at the center",477,306,"Keep the center clear for the corporal.","corporalPost");
const hand=co("deacon","Hand the items to the deacon",567,336,"In this scenario there is no deacon. Set the items in their places.","deaconPost");
const toAisle=co("front","Join the priest at the main aisle",482,445,"","aisle");
const stay=co("stay","Stay by the altar",497,327,"The priest has moved to the front of the sanctuary. Go with him.","altar");
const seat=co("sit","Go to a chair",724,343,"Wait to sit until your current duties are complete.","chair");
const toFamily=co("family","Go to the Holy Family side",322,373,"","family");
const toTab=co("tab","Go to the Tabernacle side",658,370,"For this task, the manual sends the candle bearers to the Holy Family side.","tab");
const toCred=co("cred","Return to the credence table",163,350,"","cred");
const shelf=itemChoice("towel","Pick up the towel","The wine server takes the towel. You’re practicing the water-server assignment.","cred");
const pitcher=itemChoice("pitcher","Pick up the pitcher and bowl","The water server takes the pitcher and bowl. You’re practicing the wine-server assignment.","cred");
function makeChapter({role,deacon,partner}){
 const candle=role==="candles",water=partner==="water", item=water?"water":"wine", wash=water?"pitcher":"towel";
 const prep="Prepare the altar", gifts="Presentation of the gifts", clean="Washing of hands";
 const s=[];
 if(candle){
  s.push(step("chalice",prep,"The assembly sits","The petitions have ended. Choose the first item from the credence table.",
   credPick([["chalice"],["book","The book bearer brings the large Missal. Start with the priest’s chalice."],["pitcher","Save the pitcher and bowl for the washing of hands."]]),"chalice",
   "Bring the priest’s chalice with the purificator and corporal.",{held:"chalice",credChalice:false}));
  s.push(deacon?
   step("handoff",prep,"The deacon is at the altar","Carry the priest’s chalice and linens to the person responsible for placing them.",
    [altarL,hand,{...altarR,why:"With a deacon present, hand the items to the deacon rather than placing them yourself."}],"deacon",
    "The deacon receives the items for placement.",{held:"",altarChalice:true,altarCorporal:true}, {deaconAction:"ready"}):
   step("chalice-place",prep,"Set the chalice in its place","No deacon is present. Choose where to place the priest’s chalice.",
    [altarL,altarR,middle],"right","At Holy Family, the priest’s chalice goes center right.",{held:"",altarChalice:true}));
  if(!deacon)s.push(step("corporal",prep,"Unfold the corporal","The chalice is placed. Choose where to unfold the square cloth.",
    [{...altarR,why:"That spot is for the priest’s chalice. Unfold the corporal in the center."},{...altarL,why:"That spot is for the large Missal. Unfold the corporal in the center."},middle],"middle",
    "The corporal goes in the center.",{altarCorporal:true}));
  s.push(step("other-chalices",prep,"Finish preparing the altar","Choose the other items assigned to the candle side.",
    [itemChoice("other","Bring the other chalices","","cred"),itemChoice("book","Bring the large Roman Missal","The large Missal belongs to the book bearer.","cred"),seat],"other",
    deacon?"Bring the other chalices to the deacon for placement.":"The candle side is also responsible for the other chalices.",
    {altarOther:true},{assist:"candle-setup"}));
 }else{
  s.push(step("missal",prep,"The assembly sits","The petitions have ended. Choose the item the book bearer brings first.",
    credPick([["chalice","The candle side brings the priest’s chalice."],["book"],["tray","The tray comes after the large Missal."]]),"book",
    "Bring the large Roman Missal from the credence table.",{held:"book",credBook:false}));
  s.push(step("book-place",prep,"Place the large Missal","Choose the book’s place on the altar.",
    [altarR,altarL,{...middle,why:"The square corporal belongs in the center. Put the large Missal at center left."}],"left",
    "The large Missal goes center left. Bow whenever you cross the altar.",{held:"",altarBook:true}));
  s.push(step("tray",prep,"Finish your side’s setup","Which items are your responsibility after the book?",
    [itemChoice("tray","Bring the tray and ciborium","","cred"),itemChoice("other","Bring the other chalices","The candle side is responsible for the other chalices.","cred"),seat],"tray",
    "The book bearer is responsible for the tray and ciborium.",{altarTray:true},{assist:"cross-setup"}));
 }
 s.push(step("join-aisle",gifts,"The priest moves to receive the gifts","Watch where the priest goes, then join him.",
  [stay,toAisle,seat],"front","Join the priest at the front of the main aisle.",{},{priest:"aisle"}));
 if(candle){
  s.push(step("cruet",gifts,"Receive your cruet","The gift bearers are here. Take the cruet for the assignment you selected.",
   [itemChoice("wine","Receive the wine cruet",water?"Your partner is practicing wine. Take the water cruet.":""),itemChoice("water","Receive the water cruet",water?"":"Your partner is practicing water. Take the wine cruet."),itemChoice("ciborium","Receive the large ciborium","The book bearer receives the large ciborium.")],item,
   "The two candle bearers receive the water and wine cruets.",{held:item,giftOffered:false}, {giftOffered:true}));
  s.push(step("side",gifts,"Bring the cruets to the altar","The priest returns to the sanctuary.",
   [toTab,toFamily,stay],"family","Stand still on the Holy Family side while the priest pours.", {},{priest:"family"}));
  s.push(step("cap",gifts,"Prepare your cruet","Get the cruet ready before presenting it to the priest.",
   [co("cap-on","Present it with the top on",348,340,"Remove the top before offering it."),co("uncap","Remove the top",325,375,"")],"uncap",
   "The tops are removed before presenting the cruets.",{uncapped:true}));
  s.push(step("handles",gifts,"Present the cruet","The priest is ready to pour. Turn the handle toward the person receiving the cruet.",
   [co("me","Turn the handle toward yourself",314,370,"The priest should be able to take the cruet by its handle."),co("priest","Turn the handle toward the priest",352,343,""),co("pews","Turn the handle toward the assembly",341,408,"Offer it to the priest, not toward the assembly.")],"priest",
   "Hold it still with the handle toward the priest. Let him pour.",{presented:true}));
  s.push(step("return-cruet",clean,"The priest finishes pouring","Swap the cruet for the handwashing item at the credence table.",
   [toCred,{...stay,why:"Return the empty cruet to the credence table before the handwashing."}],"cred",
   "Return the empty cruet first.",{held:"",presented:false,returnedCruet:true}));
  s.push(step("wash-item",clean,"Pick up your handwashing item","Each candle bearer has a different assignment.",
   [pitcher,shelf],wash,water?"The water server brings the pitcher and bowl.":"The wine server brings the towel.",{held:wash,washPicked:true}));
  s.push(step("wash-side",clean,"Return with your partner","Walk back together to the side of the altar.",
   [toFamily,toTab,seat],"family","Both candle bearers return to the Holy Family side of the altar.",{}, {partner:"joining"}));
  if(water){
   s.push(step("wash-start",clean,"The priest holds out his hands","The bowl goes below his hands. Choose how to begin.",
    [co("pour","Pour water over his hands into the bowl",354,353,""),co("towel-first","Offer the towel before pouring",357,391,"Wash first. Your partner offers the towel afterward.")],"pour",
    "Pour over the priest’s hands and watch for his signal.",{pouring:true},{gesture:"wash"}));
   s.push(step("wash-stop",clean,"Watch the priest’s hands","You’re pouring water into the bowl. Watch for his signal.",
    [co("continue","Keep pouring",326,375,"Stop when the priest motions. Don’t count seconds or wait for the pitcher to empty."),co("stop","Stop pouring",354,348,"")],"stop",
    "Stop pouring on his signal. The towel server offers the towel.",{pouring:false,towelOffered:true},{gesture:"stop"}));
  }else{
   s.push(step("wash-wait",clean,"Your partner is pouring","Watch the handwashing before offering the towel.",
    [co("wait","Wait for your partner to finish pouring",326,377,""),co("early","Hand over the towel now",351,341,"Wait until pouring stops, then unfold and offer the towel.")],"wait",
    "The priest signals your partner to stop. Now unfold the towel.",{pouring:false},{gesture:"wash",pouring:true}));
   s.push(step("unfold-towel",clean,"The priest’s hands are washed","Prepare the towel for the priest.",
    [co("unfold","Unfold the towel",324,370,""),co("folded","Offer the towel folded",352,344,"Unfold the towel before handing it to the priest.")],"unfold",
    "Unfold the towel before handing it over.",{towelOpen:true},{gesture:"stop"}));
   s.push(step("offer-towel",clean,"Offer the unfolded towel","Pass the towel to the priest so he can dry his hands.",
    [co("hand","Hand the unfolded towel to the priest",352,345,""),co("bowl","Set it in the bowl",327,375,"Hand it to the priest. Don’t place the towel in the bowl.")],"hand",
    "Hand it to him, then take it back for cleanup.",{towelOffered:true}));
  }
  s.push(step("wash-return",clean,"Return the handwashing items","Your task is finished when the items are put back properly.",
   [co("return","Return items separately to the credence table",168,351,"","cred"),co("bowl","Leave the towel in the bowl",135,367,"Keep the towel out of the bowl when putting things away.","cred"),seat],"return",
   "Leave the towel separate from the bowl, then go back to your seat.",{held:"",towelOffered:false,washed:true,gesture:""}));
 }else{
  s.push(step("gift-position",gifts,"Find the priest’s left","The priest is facing the people. Choose a place beside him from his point of view.",
   [co("right-screen","Stand here (screen right)",528,447,"","giftLeft"),co("left-screen","Stand here (screen left)",435,447,"From his point of view, his left is on your screen right.","giftRight")],"right-screen",
   "You’re standing to the priest’s left, not screen left.",{}, {giftOffered:true}));
  s.push(step("receive-ciborium",gifts,"Receive the gifts","Choose what the cross/book bearer receives.",
   [itemChoice("water","Receive the water cruet","The candle bearers receive the cruets."),itemChoice("ciborium","Receive the large ciborium",""),itemChoice("wine","Receive the wine cruet","The candle bearers receive the cruets.")],"ciborium",
   "Receive the large ciborium while the candle bearers handle the cruets.",{held:"ciborium",giftOffered:false}));
  s.push(step("return-gift",gifts,"Accompany the priest back","Return to the sanctuary with the ciborium. Follow the priest’s direction for the handoff.",
   [co("return","Bring the ciborium back to the sanctuary",497,337,"","altar"),co("gift-table","Carry it back to the gift table",686,607,"The priest is returning to the sanctuary. Accompany him.","gift")],"return",
   "The manual specifies what you receive and where you stand. Confirm the exact handoff with your trainer.",{held:"",altarCiborium:true},{priest:"altar"}));
  s.push(step("observe",clean,"The candle bearers wash the priest’s hands","They have the pitcher, bowl, and towel. Observe from your side instead of taking over their job.",
   [co("observe","Return to your side and observe",728,346,"","chair"),co("takeover","Take the pitcher from your partner",324,356,"The candle bearers handle this step. Stay attentive on your side.")],"observe",
   "Watch for the priest’s hand signal. Then the towel is offered and returned separately.",{observeWash:true},{priest:"family",gesture:"wash",partner:"joining"}));
 }
 s.push(step("settle",clean,candle?"Return to your chair":"Watch for the stop signal",candle?"You’ve returned the items. Go back to your chair and stay attentive.":"The priest raises his hand. What do the candle bearers do next?",
  candle?[co("home","Return to the Holy Family-side chair",305,326,"","leftChair"),{...toTab,why:"Return to your assigned chair on the Holy Family side."}]:
    [co("finish","Stop pouring and offer the towel",354,346,""),co("keep","Keep pouring until the bowl is full",326,375,"The priest’s hand signal, not the amount of water, tells the server to stop.")],
  candle?"home":"finish",candle?"Your offertory duties are complete for this chapter.":"Both candle bearers return the items to the credence table and go back to their seats.",
  {pouring:false,gesture:"",washed:true},{gesture:candle?"":"stop"}));
 return s;
}
