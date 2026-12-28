"use strict";
/* Förbindelsen mellan storskärm och mobiler.
   1. MQTT används för att hitta varandra. Med "npm start" går det genom den egna datorn, annars genom två öppna servrar.
   2. Styrningen går helst direkt mellan mobil och storskärm (WebRTC). Går inte det används MQTT i stället. */
const SERVRAR=window.KART_SERVRAR||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const KODTECKEN='ABCDEFGHJKLMNPRSTUVXYZ',ISAR={iceServers:window.KART_SERVRAR?[]:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]};
const nyttId=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
const nyKod=()=>Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>KODTECKEN[b%KODTECKEN.length]).join('');
const rensaKod=s=>String(s||'').toUpperCase().split('').filter(c=>KODTECKEN.includes(c)).join('').slice(0,4);
class Nat{
  constructor(onStatus){this.onStatus=onStatus||(()=>{});this.lyssnar=new Map();
    this.klienter=SERVRAR.map(url=>{const k=mqtt.connect(url,{clientId:'kart_'+nyttId(),reconnectPeriod:1500,connectTimeout:8000,keepalive:20,clean:true});
      k.on('connect',()=>{for(const a of this.lyssnar.keys())k.subscribe(a);this.onStatus(this.uppe)});k.on('close',()=>this.onStatus(this.uppe));k.on('error',()=>{});
      k.on('message',(amne,data)=>{const f=this.lyssnar.get(amne);if(!f||data.length>20000)return;let m;try{m=JSON.parse(data.toString())}catch(e){return}if(m&&typeof m==='object')f(m)});return k});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.klienter.forEach(k=>{if(!k.connected)k.reconnect()})})}
  get uppe(){return this.klienter.some(k=>k.connected)}
  lyssna(amne,f){this.lyssnar.set(amne,f);this.klienter.forEach(k=>{if(k.connected)k.subscribe(amne)})}
  skicka(amne,m){const s=JSON.stringify(m);this.klienter.forEach(k=>{if(k.connected)k.publish(amne,s)})}
}
const amneVard=kod=>`kaoskart/1/${kod}/vard`,amneTill=(kod,id)=>`kaoskart/1/${kod}/till/${id}`;
// Vänta tills webbläsaren samlat ihop sina adresser, men högst en stund
const samlat=(pc,ms=1200)=>new Promise(f=>{if(pc.iceGatheringState==='complete')return f();const t=setTimeout(f,ms);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);f()}})});
