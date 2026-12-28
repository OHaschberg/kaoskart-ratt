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
  boost:1.36,boostKraft:42,                // turbons toppfart och kraft
  tyngd:24,snurr:1.15,skydd:1.8,           // tyngdkraft, hur länge man snurrar, och hur länge man är skyddad efteråt
};
/* fart, drag (acceleration), sving: 1 = normalt. vikt avgör vem som knuffar vem. */
const FORARE=[
  {id:'kevin',namn:'Kevin',farg:'#d8452f',fart:1,drag:1,sving:1,vikt:1},
  {id:'cassie',namn:'Cassie & Diddy',farg:'#2257c4',fart:.985,drag:1.12,sving:1.04,vikt:.82},
  {id:'bulten',namn:'BULTEN',farg:'#27a05a',fart:1.02,drag:.9,sving:.96,vikt:1.25},
  {id:'jimmy',namn:'Jimmy',farg:'#ef7b23',fart:1.01,drag:.96,sving:.99,vikt:1.1},
  {id:'ollken',namn:'Ollken',farg:'#16938f',fart:1.015,drag:.94,sving:.98,vikt:1.08},
  {id:'ballzac',namn:'Ballzac',farg:'#c23a84',fart:1,drag:1.02,sving:1,vikt:1},
  {id:'snobben',namn:'Snobben',farg:'#c9a91f',fart:.985,drag:1.1,sving:1.05,vikt:.85},
  {id:'andersson',namn:'Andersson',farg:'#5b6470',fart:1.02,drag:.92,sving:.97,vikt:1.15},
  {id:'ol',namn:'OL',farg:'#e58fb4',fart:.99,drag:1.06,sving:1.04,vikt:.9},
  {id:'tim',namn:'Tim',farg:'#7a4a24',fart:1.005,drag:1,sving:1,vikt:1.02},
];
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
if(typeof module!=='undefined')module.exports={REGLER,KOR,FORARE,VAPEN,SPECIAL,VAPENTAL};
