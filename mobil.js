"use strict";
/* Mobilen: går med i rummet, läser hur telefonen lutar och skickar ratt och knappar 40 gånger i sekunden. */
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),spar=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
const M={id:spar('kartid')||nyttId(),kod:'',namn:'',nat:null,pc:null,dc:null,lage:null,n:0,skott:0,special:0,styr:0,gyro:false,noll:0,knapp:{gas:false,sladd:false},sistLage:0,ms:null,skickat:new Map(),prov:false,small:0};spar('kartid',M.id);
const fel=t=>{$('#fel').hidden=!t;$('#fel').textContent=t||''},iMinnet=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||'';localStorage.setItem(k,v)}catch(e){return''}};
$('#kod').value=rensaKod(location.hash.slice(1).split('.')[0]);try{$('#namn').value=localStorage.getItem('kartnamn')||'';$('#auto').checked=localStorage.getItem('kartauto')==='1'}catch(e){}

/* ---------- Lutning ----------
   Vi räknar ut åt vilket håll "uppåt" pekar i telefonens egen yta. Det fungerar likadant på iPhone och Android, och oavsett om skärmen är låst. */
let rav=0,sida=1;
function luta(e){if(e.beta===null||e.gamma===null||e.beta===undefined)return;const b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,x=-Math.cos(b)*Math.sin(g),y=Math.sin(b);if(!M.gyro){M.gyro=true;$('#visare').classList.remove('dra')}
  if(Math.hypot(x,y)<.22)return; // ligger platt: behåll senaste värdet
  const v=Math.atan2(x,y)*180/Math.PI,s=v>=0?1:-1;if(Math.abs(Math.abs(v)-90)<60)sida=s;let d=sida*90-v;while(d>180)d-=360;while(d<-180)d+=360;rav=d;
  const a=d-M.noll,m=Math.max(0,Math.abs(a)-2)/36;M.styr=Math.sign(a)*Math.min(1,Math.pow(m,1.15));vridYta()}
function vridYta(){const st=innerHeight>innerWidth;$('#ratt').classList.toggle('vrid',st);$('#ratt').classList.toggle('mot',st&&sida<0)}
addEventListener('resize',vridYta);
async function fragaGyro(){const D=window.DeviceOrientationEvent;if(!D||!isSecureContext)return;try{if(typeof D.requestPermission==='function'&&await D.requestPermission()!=='granted')return}catch(e){return}addEventListener('deviceorientation',luta)}
// Utan lutning: dra med tummen i stället
{const v=$('#visare');let id=null;const f=e=>{if(M.gyro)return;const r=v.getBoundingClientRect(),st=$('#ratt').classList.contains('vrid'),mot=$('#ratt').classList.contains('mot'),u=st?(mot?1-(e.clientY-r.top)/r.height:(e.clientY-r.top)/r.height):(e.clientX-r.left)/r.width;M.styr=Math.max(-1,Math.min(1,(u-.5)*2.5))};
  v.onpointerdown=e=>{id=e.pointerId;v.setPointerCapture(id);f(e)};v.onpointermove=e=>{if(e.pointerId===id)f(e)};v.onpointerup=v.onpointercancel=e=>{if(e.pointerId===id){id=null;if(!M.gyro)M.styr=0}}}

/* ---------- Knappar ---------- */
const surr=m=>{try{navigator.vibrate&&navigator.vibrate(m)}catch(e){}};
for(const n of['gas','sladd','vapen','special']){const k=$('#'+n),ner=e=>{e.preventDefault();try{k.setPointerCapture(e.pointerId)}catch(_){}k.classList.add('ner');if(n==='vapen'){M.skott++;surr(18)}else if(n==='special'){M.special++;surr(25)}else M.knapp[n]=true;skickaStyr()},upp=()=>{k.classList.remove('ner');if(n in M.knapp)M.knapp[n]=false;skickaStyr()};k.addEventListener('pointerdown',ner);for(const h of['pointerup','pointercancel','lostpointercapture'])k.addEventListener(h,upp)}
$('#ratt').addEventListener('contextmenu',e=>e.preventDefault());$('#noll').onclick=()=>{M.noll=Math.max(-40,Math.min(40,rav));surr(15)};

/* ---------- Anslutning ---------- */
const till=m=>M.nat&&M.nat.skicka(amneVard(M.kod),{id:M.id,...m});
/* Så här går man med: QR-koden har redan rummets kod, så då räcker namnet. Den som laddar om sidan kommer tillbaka av sig själv. */
const skaka=el=>{const o=$(el);o.classList.remove('skaka');void o.offsetWidth;o.classList.add('skaka')},letar=pa=>{$('#ga').disabled=pa;$('#ga').classList.toggle('letar',pa);$('#ga').textContent=pa?'Ansluter':'Gå med'},anslut=()=>{if(!M.nat)M.nat=new Nat(()=>{})};
function visaKod(pa){$('#kodfalt').hidden=!pa;$('#rumrad').hidden=pa;$('#rumkod').textContent=$('#kod').value;$('#ing').textContent=pa?'Mobilen blir din ratt. Koden står på storskärmen.':'Mobilen blir din ratt. Skriv ditt namn, så är du med.'}
function misslyckas(t,kod){clearInterval(M.med);letar(false);M.lage=null;spar('kartmed','');$('#in').hidden=false;$('#lobby').hidden=$('#ratt').hidden=true;fel(t);if(kod){visaKod(true);skaka('#kodfalt')}}
$('#kod').oninput=e=>{const v=rensaKod(e.target.value);if(v!==e.target.value)e.target.value=v;fel('');if(v.length===4){anslut();$('#namn').focus()}};$('#namn').oninput=()=>fel('');$('#bytkod').onclick=()=>{$('#kod').value='';visaKod(true);$('#kod').focus()};
$('#in').onsubmit=e=>{e.preventDefault();const kod=rensaKod($('#kod').value),namn=$('#namn').value.trim();if(kod.length!==4){visaKod(true);fel('Koden är fyra bokstäver.');skaka('#kodfalt');return $('#kod').focus()}if(!namn){fel('Skriv ditt namn först.');return $('#namn').focus()}
  iMinnet('kartnamn',namn);M.kod=kod;M.namn=namn;fragaGyro();letar(true);fel('');if(document.activeElement)document.activeElement.blur();
  anslut();M.nat.lyssna(amneTill(kod,M.id),tog);const t0=Date.now();let svarT=0;clearInterval(M.med);const f=()=>{if(M.lage)return clearInterval(M.med);till({t:'med',namn});if(M.nat.uppe&&!svarT)svarT=Date.now();if(svarT&&Date.now()-svarT>6000)misslyckas('Hittar inget spel med koden '+kod+'. Titta på storskärmen och skriv koden igen.',true);else if(Date.now()-t0>14000)misslyckas('Får ingen kontakt med nätet. Kontrollera anslutningen och försök igen.')};f();M.med=setInterval(f,400)};
// Meddelanden kan komma via en öppen server. Släpp bara igenom kända värden, så att ingen kan smyga in något på sidan.
const heltal=(v,max)=>Math.max(0,Math.min(max,Math.floor(Number(v))||0)),finns=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const tvatta=m=>({t:'lage',nr:heltal(m.nr,3),forare:FORARE.some(f=>f.id===m.forare)?m.forare:'',upptagna:Array.isArray(m.upptagna)?m.upptagna.filter(u=>FORARE.some(f=>f.id===u)):[],
  fas:['lobby','vanta','nedrakning','lopp','klar','resultat'].includes(m.fas)?m.fas:'lobby',plats:heltal(m.plats,99),varv:heltal(m.varv,99),varvTot:heltal(m.varvTot,99),vapen:finns(VAPEN,m.vapen)?m.vapen:null,rullar:!!m.rullar,small:heltal(m.small,1e6),turbo:heltal(m.turbo,2),spec:heltal(m.spec,100),specPa:!!m.specPa,tid:/^\d{1,3}:\d\d\.\d$/.test(m.tid)?m.tid:''});
function tog(m){if(M.ute)return;
  if(m.t==='fullt')return M.lage?undefined:misslyckas('Det är redan fyra med i rummet. Försök igen när någon har lämnat.');
  if(m.t==='okand'){if(M.lage){M.lage=null;$('#in').requestSubmit()}return}
  if(m.t==='svar'&&M.pc&&m.o===M.o&&M.pc.signalingState==='have-local-offer'){M.pc.setRemoteDescription({type:'answer',sdp:m.sdp}).catch(()=>{});return}
  if(m.t!=='lage'&&m.t!=='eko')return;if(m.e!==undefined&&M.skickat.has(m.e)){M.eko=performance.now();const d=performance.now()-M.skickat.get(m.e);M.ms=M.ms===null?d:M.ms*.9+d*.1;for(const n of M.skickat.keys())if(n<=m.e)M.skickat.delete(n)}if(m.t==='eko')return;
  const forsta=!M.lage;M.lage=tvatta(m);M.sistLage=performance.now();if(forsta){clearInterval(M.med);letar(false);fel('');spar('kartmed',M.kod);koppla();const f=iMinnet('kartforare'),L=M.lage;if(L.fas==='lobby'&&f!==L.forare&&FORARE.some(o=>o.id===f)&&!L.upptagna.includes(f))till({t:'valj',forare:f})}visa()}
async function koppla(){if(!window.RTCPeerConnection)return;try{if(M.pc)M.pc.close();const pc=M.pc=new RTCPeerConnection(ISAR),o=M.o=nyttId(),c=pc.createDataChannel('styr',{ordered:false,maxRetransmits:0});
    c.onopen=()=>{M.dc=c;M.ms=null;M.skickat.clear();M.eko=performance.now();visaLank()};c.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m&&m.t==='lage')tog(m)};c.onclose=()=>{if(M.dc===c){M.dc=null;M.ms=null;visaLank()}};
    pc.onconnectionstatechange=()=>{if(M.pc===pc&&['failed','disconnected'].includes(pc.connectionState)){if(M.dc===c)M.dc=null;clearTimeout(M.om);M.om=setTimeout(()=>{if(M.pc===pc&&pc.connectionState!=='connected')koppla()},1500)}};
    await pc.setLocalDescription(await pc.createOffer());await samlat(pc);till({t:'erbjud',o,sdp:pc.localDescription.sdp})}catch(e){}}
let mqT=0;
function skickaStyr(){if(!M.lage||M.ute)return;const gas=M.knapp.gas||($('#auto').checked&&!(M.knapp.sladd&&Math.abs(M.styr)<.22)),d=`${++M.n},${Math.round(M.styr*100)},${(gas?1:0)|(M.knapp.sladd?2:0)|(M.special%64)<<2},${M.skott}`,nu=performance.now();
  M.skickat.set(M.n,nu);if(M.skickat.size>200)M.skickat.delete(M.skickat.keys().next().value);const direkt=M.dc&&M.dc.readyState==='open';
  if(direkt){try{M.dc.send(d)}catch(e){}if(nu-mqT>3000){mqT=nu;till({t:'styr',d})}}
  // Via server när det inte finns någon direktkoppling, eller när den har slutat svara
  if(!direkt||nu-M.eko>500)M.nat.styr(amneVard(M.kod),{id:M.id,t:'styr',d},d.slice(d.indexOf(',')))}
setInterval(()=>{skickaStyr();$('#visare i').style.left=50+M.styr*40+'%'},25);
setInterval(()=>{visaLank();if(M.lage&&!M.ute&&performance.now()-M.sistLage>5000)till({t:'med',namn:M.namn})},1000);
function visaLank(){const dod=M.dc&&performance.now()-M.eko>500;$('#lank').textContent=(M.dc&&!dod?'Direkt':'Via server')+(M.ms!==null&&!dod?` · ${Math.round(M.ms)} ms`:'')}

/* ---------- Det som visas ---------- */
let minne={};const satt=(n,el,h)=>{if(minne[n]!==h){minne[n]=h;$(el).innerHTML=h}};
function visa(){const L=M.lage,kor=L.fas!=='lobby'&&L.fas!=='vanta'||M.prov;$('#in').hidden=true;$('#lobby').hidden=kor;$('#ratt').hidden=!kor;document.documentElement.style.setProperty('--f',['#d8452f','#2f7fe0','#e0a521','#2aa866'][L.nr]);
  if(kor&&!M.varKor){M.varKor=true;vridYta();skarm()}if(!kor)M.varKor=false;if(L.fas!=='lobby')M.prov=false;
  satt('hej','#hejnamn',esc(M.namn));if(!kor){satt('forare','#forare',FORARE.map(f=>`<button style="--c:${f.farg}" data-f="${f.id}" aria-pressed="${f.id===L.forare}" ${L.upptagna.includes(f.id)?'disabled':''}><i>${SPECIAL[f.id].ikon}</i><span>${esc(f.namn)}<small>${L.upptagna.includes(f.id)?'Upptagen':SPECIAL[f.id].namn+', '+([f.fart>1.01?'snabb':'',f.drag>1.05?'rivig start':'',f.sving>1.02?'svänger lätt':'',f.vikt>1.12?'tung':''].filter(Boolean).slice(0,2).join(', ')||'jämn')}</small></span></button>`).join(''));$('#borja').disabled=L.fas==='vanta';$('#borja').textContent=L.fas==='vanta'?'Lopp pågår':'Starta loppet';return}
  satt('ms','#minskylt',esc(M.namn));satt('plats','#plats',L.plats?`${L.plats}<small>${L.plats<3?':a':':e'}</small>`:'');satt('varv','#varv',L.varvTot?`Varv ${L.varv} av ${L.varvTot}`:'Prova att vrida');const v=L.vapen&&VAPEN[L.vapen];satt('vi','#vIkon',v?v.ikon:L.rullar?'?':'–');satt('vn','#vNamn',v?`${v.namn}: ${v.tips.toLowerCase()}`:L.rullar?'Lottar …':'Inget vapen');$('#vapen').classList.toggle('har',!!v);$('#sladd').dataset.turbo=L.turbo||0;
  const S=SPECIAL[L.forare],sk=$('#special'),klar=L.spec>=100&&!L.specPa;if(S){satt('si','#sIkon',S.ikon);satt('sn','#sNamn',`<b>${S.namn}</b>${klar?S.tips:L.specPa?'Nu kör vi!':'Laddar'}`)}sk.classList.toggle('klar',klar);sk.classList.toggle('pa',L.specPa);sk.style.setProperty('--l',(L.specPa?0:L.spec)+'%');if(klar&&!M.specKlar)surr(40);M.specKlar=klar;
  if(L.small>M.small)surr([60,30,90]);M.small=L.small||0;const s=L.fas==='klar'?`${L.plats}${L.plats<3?':a':':e'} plats<small>${L.tid}. Väntar på de andra.</small>`:L.fas==='resultat'?`${L.plats}${L.plats<3?':a':':e'} plats<small>${L.tid}</small><button class="go" id="igen">Kör igen</button>`:M.prov?`<small style="align-self:end">Vrid telefonen och se att pricken följer med.</small><button class="go" id="provklar">Klar</button>`:'';
  if(minne.sk!==s){minne.sk=s;$('#skylt').innerHTML=s;$('#skylt').hidden=!s;$('#skylt').style.cssText=M.prov?'background:none;pointer-events:none;align-content:start;padding-top:8px':'';const i=$('#igen'),p=$('#provklar');if(i)i.onclick=()=>till({t:'borja'});if(p)p.onclick=()=>{M.prov=false;visa()}}}
function skarm(){try{const d=document.documentElement;if(d.requestFullscreen&&/Android/.test(navigator.userAgent))d.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}}
$('#forare').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){iMinnet('kartforare',b.dataset.f);till({t:'valj',forare:b.dataset.f})}};$('#prova').onclick=()=>{fragaGyro();M.prov=true;visa()};$('#borja').onclick=()=>till({t:'borja'});$('#auto').onchange=e=>{try{localStorage.setItem('kartauto',e.target.checked?'1':'0')}catch(_){}};
$('#ut').onclick=()=>{till({t:'ut'});M.ute=true;clearInterval(M.med);spar('kartmed','');setTimeout(()=>location.reload(),150)};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&M.lage){if(!M.dc)koppla();skarm()}else{M.knapp.gas=M.knapp.sladd=false;skickaStyr()}});
$('#visare').classList.add('dra');if(!isSecureContext)fel('Sidan är inte krypterad (https), så mobilen får inte läsa lutningen. Du kan styra med tummen i stället.');
{const har=$('#kod').value.length===4;visaKod(!har);if(har){anslut();if($('#namn').value&&spar('kartmed')===$('#kod').value){$('#in').requestSubmit();addEventListener('click',fragaGyro,{once:true})}}}
