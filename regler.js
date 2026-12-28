"use strict";
/* Allt som är lätt att vilja ändra: fart, styrning, vapen och förare. */
const REGLER={varv:3,falt:8,maxSpelare:4,nedrakning:3.4};
/* Körkänslan. Meter, sekunder och radianer. */
const KOR={
  topp:25,acc:15,rull:5,broms:30,back:7,   // fart rakt fram, gasens kraft, motorbroms, broms, backfart
  sving:2.05,svingFart:.030,               // hur snabbt karten svänger, och hur mycket det minskar med farten
  styrSnabb:13,                            // hur fort hjulen följer ratten
  gras:.56,                                // toppfart på gräs, andel
  sladdMin:11,sladdSving:1.34,             // lägsta fart för sladd, och hur mycket tvärare man svänger i den
  laddning:[.85,1.9],laddBoost:[.7,1.45],  // sekunder sladd för liten och stor turbo, och hur länge turbon varar
  boost:1.36,boostKraft:60,                // turbons toppfart och kraft
  turboKnuff:5,                            // m/s som karten får direkt när turbon slår till
  // Greppet: hur fort farten i sidled dör ut, per sekund. Lägre glider mer.
  grepp:13,greppSladd:2.6,greppLuft:.4,greppSkarm:4,greppSnurr:3,greppKrock:4,
  sladdUt:.12,svangFart:.85,               // extra glid utåt i sladden, och hur mycket av farten man har kvar när greppet tar
  backe:.35,backeTopp:.55,                 // hur mycket backar drar och bromsar, och hur mycket de ändrar toppfarten
  // Krockar: studs mot karts och väggar, knuff i sidled, fartförlust längs väggen, och sekunder mellan två smällar som hörs
  studs:.55,knuffMax:6,vaggStuds:.35,vaggBroms:.12,krockPaus:.3,
  tyngd:24,snurr:1.15,skydd:1.8,           // tyngdkraft, hur länge man snurrar, och hur länge man är skyddad efteråt
};
/* fart, drag (acceleration), sving: 1 = normalt. vikt avgör vem som knuffar vem. kropp = krockradien i meter.
   Hoppet från bron: svav = hur mycket tyngdkraft som är kvar i glidet (lägre svävar längre), studs = sekunder turbo när man landar. Lätta svävar långt, tunga får fart. */
const FORARE=[
  {id:'kevin',namn:'Kevin',farg:'#d8452f',fart:1,drag:1,sving:1,vikt:1,kropp:0.98,svav:0.68,studs:0.35},
  {id:'cassie',namn:'Cassie & Diddy',farg:'#2257c4',fart:.985,drag:1.12,sving:1.04,vikt:.82,kropp:0.95,svav:0.5,studs:.35},
  {id:'bulten',namn:'BULTEN',farg:'#27a05a',fart:1.02,drag:.9,sving:.96,vikt:1.25,kropp:0.88,svav:0.9,studs:0.9},
  {id:'jimmy',namn:'Jimmy',farg:'#ef7b23',fart:1.01,drag:.96,sving:.99,vikt:1.1,kropp:0.92,svav:0.74,studs:0.5},
  {id:'ollken',namn:'Ollken',farg:'#16938f',fart:1.015,drag:.94,sving:.98,vikt:1.08,kropp:1.02,svav:0.78,studs:0.6},
  {id:'ballzac',namn:'Ballzac',farg:'#c23a84',fart:1,drag:1.02,sving:1,vikt:1,kropp:0.98,svav:0.66,studs:0.35},
  {id:'snobben',namn:'Snobben',farg:'#c9a91f',fart:.985,drag:1.1,sving:1.05,vikt:.85,kropp:0.92,svav:0.52,studs:.3},
  {id:'andersson',namn:'Andersson',farg:'#5b6470',fart:1.02,drag:.92,sving:.97,vikt:1.15,kropp:0.88,svav:0.84,studs:.4},
  {id:'ol',namn:'OL',farg:'#e58fb4',fart:.99,drag:1.06,sving:1.04,vikt:.9,kropp:0.92,svav:0.56,studs:.3},
  {id:'tim',namn:'Tim',farg:'#7a4a24',fart:1.005,drag:1,sving:1,vikt:1.02,kropp:1.02,svav:0.7,studs:0.4},
];
/* Turboplattorna: tid = sekunder turbo. Tar man alla fyra i en blå kedja blir den sista extra lång. */
const TURBO={gul:{tid:.95},rod:{tid:1.7},kedja:{tid:.6,alla:1.9},gras:{tid:1},ramp:{tid:.6}};
/* Hinder: w och l = halva bredden och längden, broms = hur mycket fart som är kvar, borta = sekunder tills det står där igen. Fordon och tåg får man snurr av. */
const HINDERTAL={kon:{w:.28,l:.28,broms:.86,borta:6},skylt:{w:.5,l:.3,broms:.8,borta:7},bom:{w:1.25,l:.35,broms:.45,borta:7},hobal:{w:.76,l:.76,broms:.55,borta:7},bil:{w:.95,l:2.15},traktor:{w:1.1,l:1.9},karra:{w:.95,l:2.1}};
const TAGTAL={fart:32,mellan:760,langd:61,bredd:1.6,varna:4.5};   // meter mellan tågen, tågets längd, och hur många sekunder före som signalen börjar
/* chans = hur troligt vapnet är för den som leder respektive ligger sist */
const VAPEN={
  sack:{namn:'Sopsäck',ikon:'🗑️',chans:[5,.6],tips:'Släpps bakom dig'},
  burk:{namn:'Ölburk',ikon:'🍺',chans:[3,2],tips:'Flyger rakt fram och studsar'},
  skold:{namn:'Sköld',ikon:'🛡️',chans:[3,1],tips:'Skyddar mot en träff'},
  elvanse:{namn:'Elvanse',ikon:'💊',chans:[1,3.5],tips:'Full fart en stund'},
  geting:{namn:'Geting',ikon:'🐝',chans:[0,3],tips:'Jagar den som ligger före dig'},
};
/* Varje förares egen specialare. ladda = sekunder tills den är klar (går fortare ju längre bak man ligger), tid = hur länge den varar,
   fart = toppfart under tiden, langst = hur många meter bort den når */
const SPECIAL={
  kevin:{namn:'Karaoke',ikon:'🎤',ladda:20,tid:3,fart:1.27,tips:'Sjung och få fart'},
  cassie:{namn:'Jättesprång',ikon:'🦘',ladda:17,tid:2,fart:1.46,hopp:11,tips:'Flyg över fältet'},
  bulten:{namn:'Ölklunk',ikon:'🍺',ladda:19,tid:3.2,fart:1.42,klunk:1.1,tips:'Saktar in, sedan full fart'},
  jimmy:{namn:'Bakspark',ikon:'🦵',ladda:23,tid:.9,langst:9,tips:'Sparkar till den som är närmast'},
  ollken:{namn:'Nitro',ikon:'💨',ladda:33,tid:1.9,fart:1.32,rok:1,rokTid:2.8,rokBroms:.62,tips:'Fart, och rök som bromsar dem bakom'},
  ballzac:{namn:'Full sol',ikon:'☀️',ladda:23,tid:2.6,fart:1.33,tips:'Solpanelerna glöder'},
  snobben:{namn:'Lila greppet',ikon:'🟣',ladda:18,tid:2.2,fart:1.27,langst:45,broms:.4,tips:'Låser fast den framför'},
  andersson:{namn:'Raketstart',ikon:'🚀',ladda:33,tid:1.45,tips:'Kör åt dig, och ingen kan stoppa dig'},
  ol:{namn:'Snålskjuts',ikon:'🎸',ladda:24,tid:3.4,langst:40,broms:.95,tips:'Åk med den framför'},
  tim:{namn:'Isväggen',ikon:'🧊',ladda:21,tid:1.7,fart:1.27,langst:60,tips:'En vägg framför någon'},
};
const VAPENTAL={elvanse:1.7,burkFart:41,burkTid:4.5,getingFart:36,getingTid:9,murTid:9,murBredd:3.2,skoldTid:12,rulla:1.1};
if(typeof module!=='undefined')module.exports={REGLER,KOR,FORARE,VAPEN,SPECIAL,VAPENTAL,TURBO,HINDERTAL,TAGTAL};
