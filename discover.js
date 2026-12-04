// Optional formation. These readings explain the liturgy; they do not add rehearsal cues.
const DISCOVER_V="https://www.vatican.va";
const DISCOVER_C="https://www.dioceseofcleveland.org/offices-departments/worship/";
const DISCOVER_US="https://www.usccb.org/prayer-and-worship/the-mass/";
const discoverySources={
 council:["Sacrosanctum Concilium","Second Vatican Council · 1963",DISCOVER_V+"/archive/hist_councils/ii_vatican_council/documents/vat-ii_const_19631204_sacrosanctum-concilium_en.html"],
 mediator:["Mediator Dei","Pius XII · 1947",DISCOVER_V+"/content/pius-xii/en/encyclicals/documents/hf_p-xii_enc_20111947_mediator-dei.html"],
 mystery:["Mysterium Fidei","Paul VI · 1965",DISCOVER_V+"/content/paul-vi/en/encyclicals/documents/hf_p-vi_enc_03091965_mysterium.html"],
 ecclesia:["Ecclesia de Eucharistia","John Paul II · 2003",DISCOVER_V+"/content/john-paul-ii/en/encyclicals/documents/hf_jp-ii_enc_20030417_eccl-de-euch.html"],
 caritas:["Sacramentum Caritatis","Benedict XVI · 2007",DISCOVER_V+"/content/benedict-xvi/en/apost_exhortations/documents/hf_ben-xvi_exh_20070222_sacramentum-caritatis.html"],
 ministries:["Ministeria Quaedam","Paul VI · 1972 · Vatican original in Latin",DISCOVER_V+"/content/paul-vi/la/motu_proprio/documents/hf_p-vi_motu-proprio_19720815_ministeria-quaedam.html"],
 letter:["Letter on the ministries of lector and acolyte","Francis · 2021 · English explanation",DISCOVER_V+"/roman_curia/congregations/cfaith/documents/rc_con_cfaith_doc_20210110_lettera-donne-lettorato-accolitato_en.html"],
 spirit:["Spiritus Domini","Francis · 2021","https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2021/01/11/210111a.html"],
 friend:["General audience for altar servers","John Paul II · August 1, 2001",DISCOVER_V+"/content/john-paul-ii/en/audiences/2001/documents/hf_jp-ii_aud_20010801.html"],
 leo:["Address to altar servers from France","Leo XIV · August 25, 2025",DISCOVER_V+"/content/leo-xiv/en/speeches/2025/august/documents/20250825-ministranti-francesi.html"],
 g2:["General Instruction of the Roman Missal","USCCB · U.S. edition · Chapter II",GIRM_BASE+"/girm-chapter-2"],
 g3:["General Instruction of the Roman Missal","USCCB · U.S. edition · Chapter III",GIRM_BASE+"/girm-chapter-3"],
 g4:["General Instruction of the Roman Missal","USCCB · U.S. edition · Chapter IV",GIRM_BASE+"/girm-chapter-4"],
 usservers:["Guidelines for Altar Servers","USCCB · Committee on Divine Worship",GIRM_SERVERS],
 communion:["Norms for Holy Communion Under Both Kinds","USCCB · U.S. norms",DISCOVER_US+"norms-for-holy-communion-under-both-kinds"],
 music:["Sing to the Lord: Music in Divine Worship","USCCB · 2007 · full text hosted by the Archdiocese of Denver (PDF)","https://archden.org/wp-content/uploads/2023/05/USCCB-Sing-To-The-Lord.pdf"],
 diocese:["Altar Server Ministry Formation","Catholic Diocese of Cleveland",DISCOVER_C+"ministry-formation/altar-servers"],
 office:["Office for Worship","Catholic Diocese of Cleveland",DISCOVER_C+"overview"],
 parish:["Holy Family’s Teaching Mass","Holy Family · Stow, Ohio","https://www.holyfamilystow.org/liturgical-formation"]
};
const discoveryGroups=[
 ["mass","01","The Mass and the Eucharist",[
  ["sacrifice","Does Jesus die again at every Mass?",
   "No. Jesus offered himself once on Calvary. At Mass, that same sacrifice is made present sacramentally; it is not repeated. The Church joins in his offering.",
   "Listen for the priest praying to the Father during the Eucharistic Prayer. As a server, you can join that prayer without saying the priest’s words.",
   [["ecclesia","11–13"],["mediator","68–70, 92–93, 104"],["council","47–48"]]],
  ["presence","Why genuflect toward the tabernacle?",
   "We adore Jesus, not the tabernacle. It holds the reserved Eucharist. After consecration, what still looks and tastes like bread or wine is truly Christ’s Body and Blood. The Church calls this change transubstantiation.",
   "Before Mass, when you pass in front of the reserved Eucharist outside a procession with empty hands, genuflect on your right knee. For the gestures while carrying the cross or candles, see the GIRM or try the reverence practice.",
   [["mystery","39, 46–47, 56"],["ecclesia","25"],["g4","274–275"]]],
  ["gifts","Why bring bread and wine to the altar?",
   "They are the gifts that will become Christ’s Body and Blood in the Eucharistic Prayer. Bringing them forward is not the moment of consecration.",
   "In the gifts practice, watch where the priest or deacon receives the gifts. Your job is to help with the handoff and then step aside.",
   [["g2","73–75, 78–79"],["caritas","47"]]],
  ["kinds","Do I receive less of Jesus if I receive only the host?",
   "No. You receive the whole Christ under either form. Receiving both shows the sign of the Eucharistic banquet more fully; it does not mean you receive more of Christ.",
   "If the chalice is not offered, you have not missed part of Jesus.",
   [["communion","17–21"]]]
 ]],
 ["service","02","Your part as a server",[
  ["participate","Am I really doing part of the liturgy?",
   "Yes. Vatican II identifies serving at the altar as a real liturgical role. Everyone at Mass participates, but not everyone does the same job. Listening, responding, singing, and keeping silence at the right times are ways to take part.",
   "When you hold the Missal, you help the priest lead the prayer. When you return to your place, you can listen and pray with everyone else.",
   [["council","14, 28–30"],["friend","1–3"]]],
  ["acolyte","Is a server the same as an instituted acolyte?",
   "Not quite. An acolyte is formally instituted for a stable ministry. Paul VI set out the lay ministries of lector and acolyte in 1972. In 2021 Francis changed Canon 230 §1 to open formal institution to qualified lay women as well as men. That is distinct from being asked to serve at a parish Mass.",
   "At Holy Family, learn the duty your trainer gives you. You do not need to be instituted as an acolyte to carry a cross or candles.",
   [["ministries","IV, VI, VIII–IX"],["letter","English text"],["spirit","Canon 230 §1"],["g3","98, 100, 107"]]],
  ["limits","What is not part of a server’s job?",
   "Servers may carry the cross and candles, hold the book, help with the gifts, and assist the priest and deacon. Serving alone does not authorize anyone to distribute Communion. Purifying the sacred vessels is for a priest, deacon, or instituted acolyte.",
   "Returning a vessel when directed is not the same as purifying it. If you’re not sure what to do, ask your trainer rather than guessing.",
   [["usservers","Server formation and duties"],["g3","100, 107"],["g4","162, 279"]]],
  ["local","Which instructions are for Holy Family?",
   "The GIRM gives the rules for Mass; U.S. and diocesan guidance applies here too. Cleveland points to GIRM no. 100 and offers parish workshops. Holy Family’s training shows you the exact routes, places, and handoffs in this church.",
   "At Holy Family the candle stands are behind the ambo near the back wall. That is a parish detail. The U.S. guidelines call for training before serving and say servers should already have received their First Holy Communion.",
   [["diocese","Formation and refresher workshops"],["office","Diocesan policies and resources"],["parish","Parish formation resources"],["usservers","Formation before serving"]]]
 ]],
 ["attention","03","Prayer, music, and silence",[
  ["silence","Is silence part of the Mass, or just a pause?",
   "It is part of the prayer. After an invitation to pray, silence gives you time to collect your thoughts. After a reading or homily, it gives you time to ponder what you heard. After Communion, it makes room for prayer and praise.",
   "If you have no task, you are not doing nothing. Try holding one line from the reading in mind while you wait.",
   [["g2","45, 56"],["council","30"],["caritas","55"],["leo","Address to servers"]]],
  ["beauty","Why pay attention to the way we move?",
   "Benedict XVI calls the art of celebrating well ars celebrandi. He connects it with active participation: the right gesture, pace, or silence can help people attend to what they are celebrating.",
   "When you carry a candle, keeping it upright and walking steadily helps the procession. There is no need to rush or draw attention to yourself.",
   [["caritas","38–42"],["council","29"]]],
  ["music","What is the music doing while we walk?",
   "The entrance chant gathers the people in prayer and accompanies the procession. Music is part of what the Church does together, not a soundtrack for your character.",
   "Listen to the singing and follow the procession and the cue your trainer gave you. The end of a verse is not your signal to start walking.",
   [["g2","39–41, 47–48"],["music","142–144"]]],
  ["mission","What can I take with me after Mass?",
   "Serving Jesus does not stop when you put away the cross or candles. John Paul II connects serving at Mass with serving others. Benedict XVI connects the dismissal with living what we have celebrated.",
   "Read one of the addresses to servers. Then pick one quiet way to help someone after Mass.",
   [["friend","2–3"],["leo","Address to servers"],["caritas","51"]]]
 ]]
];
function renderDiscovery(host,selected){
 host.className="discover";
 const intro=add(host,"section","discover-intro");
 add(intro,"span","eyebrow","OPTIONAL READING");
 add(intro,"h3","","Why we do this");
 add(intro,"p","","Pick a question. Read the quick answer, then follow the original text if you want more. Nothing here is required to finish practice.");
 for(const [group,num,name,questions] of discoveryGroups){
  const section=add(host,"section","discover-group");section.setAttribute("aria-labelledby","discover-group-"+group);
  const h=add(section,"h3","discover-category");h.id="discover-group-"+group;
  add(h,"span","discover-number",num).setAttribute("aria-hidden","true");add(h,"span","",name);
  for(const [id,title,abstract,notice,sources] of questions){
   const detail=add(section,"details","discover-card");detail.id="discover-"+id;
   detail.open=selected===id;
   add(detail,"summary","",title);
   const inner=add(detail,"div","discover-answer");
   add(inner,"p","",abstract);
   const field=add(inner,"p","discover-notice");add(field,"strong","","Notice at Mass");add(field,"span","",notice);
   const deeper=add(inner,"details","discover-depth");add(deeper,"summary","","Read the original sources");
   const list=add(deeper,"ul","");
   for(const [key,where] of sources){
    const [title,publisher,url]=discoverySources[key], li=add(list,"li","");
    const a=add(li,"a","",title+" ↗");a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label",title+" (opens in a new tab)");
    add(li,"small","",publisher+" · "+where);
   }
  }
 }
}
