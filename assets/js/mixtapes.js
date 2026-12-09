
/* ═══ utils ═══ */
const root=document.getElementById('mixtape-app');
const $=s=>root.querySelector(s);
function escapeHtml(value){return String(value).replace(/[&<>\"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shade(hex,f){ // f>0 lighten toward white, f<0 darken toward black
  const n=parseInt(hex.slice(1),16), r=n>>16&255, g=n>>8&255, b=n&255;
  const t=f<0?0:255, p=Math.abs(f);
  const m=c=>Math.round((t-c)*p+c);
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}
let fitScale=1;

/* ══════════════════════════════════════════════════════════════
   YOUR TAPES — one per line:
     tape("TITLE", "https://your-server.com/file.mp3");
   • URL optional; tapes without one play the demo synth.
   • Colours are mixed from the house palette below; scribble,
     ink and sound style are auto-assigned.
   • Real MP3s adopt their true length once loaded.
═══════════════════════════════════════════════════════════════ */
const C={pink:'#EA1889', cyan:'#33DDFF', orange:'#FE5C00', green:'#43E608', yellow:'#FED600'};
const PALETTES=[ // [shell, band1, band2] — mixed combos of the five house colours
  [C.pink,  C.cyan,  C.yellow],
  [C.cyan,  C.orange,C.pink],
  [C.orange,C.green, C.cyan],
  [C.green, C.yellow,C.pink],
  [C.yellow,C.pink,  C.cyan],
  [C.pink,  C.green, C.orange],
  [C.cyan,  C.yellow,C.orange],
  [C.orange,C.pink,  C.green],
  [C.green, C.cyan,  C.yellow],
  [C.yellow,C.cyan,  C.pink],
];
const STYLES_CYCLE=["chill","rock","slow","punk","lofi","funk","ambient","boom","night","skate"];
const SCRIBBLES=["vol.1 ☼","no skips","4 u ♥","LOUD!!","4-track","side 2 hot","breathe…","max vol",
  "hwy 01","gnarly","copy №2","xoxo","rewind 1st","94–95",""];

const TAPES=[];
const PUBLIi_TAPES = Array.isArray(window.BW_MIXTAPES) ? window.BW_MIXTAPES : [];
function tape(title,url){
  const i=TAPES.length, seed=i*131+7, [shell,b1,b2]=PALETTES[i%PALETTES.length];
  const t={title:String(title||'UNTITLED MIX'),url:url?String(url).trim():null,shell,b1,b2,
    style:STYLES_CYCLE[i%STYLES_CYCLE.length],
    dur:210+Math.round(mulberry32(seed)()*130),
    seed, side:'A', pos:0,
    labelBg:i%3?'#f2e9d2':'#efe4c6',
    ink:shade(shell,-.55),
    scribble:SCRIBBLES[Math.floor(mulberry32(seed+9)()*SCRIBBLES.length)]};
  TAPES.push(t); return t;
}
PUBLIi_TAPES.forEach(item=>{
  if(item && String(item.title||'').trim()) tape(item.title,item.mp3Url||'');
});

/* ═══ synth "genres" for tapes without an MP3 ═══ */
const STYLES={
 chill:{bpm:78, wave:'triangle',swing:.16,kick:[1,0,0,0,1,0,0,0],sn:0,hat:.45,lead:.5, pad:1,
   prog:[[0,3,7],[-4,0,5],[-2,3,7],[0,3,7]]},
 rock:{bpm:132,wave:'square',  swing:.04,kick:[1,0,0,0,0,0,1,0],sn:1,hat:.7, lead:.55,pad:0,
   prog:[[0,7],[-2,5],[3,10],[0,7]]},
 punk:{bpm:176,wave:'square',  swing:0,  kick:[1,0,1,0,1,0,1,0],sn:1,hat:.85,lead:.6, pad:0,
   prog:[[0,7],[5,12],[-2,5],[0,7]]},
 funk:{bpm:104,wave:'sawtooth',swing:.28,kick:[1,0,0,1,0,0,1,0],sn:1,hat:.6, lead:.7, pad:0,funk:1,
   prog:[[0,3,7,10],[0,3,7,10],[-2,1,5,8],[-2,1,5,8]]},
 boom:{bpm:90, wave:'triangle',swing:.18,kick:[1,0,0,1,0,0,1,0],sn:1,hat:.5, lead:.4, pad:0,
   prog:[[0,3,7],[-4,0,3],[-2,2,5],[0,3,7]]},
 lofi:{bpm:84, wave:'sine',    swing:.22,kick:[1,0,0,0,0,0,1,0],sn:1,hat:.35,lead:.4, pad:1,
   prog:[[0,4,7,11],[-5,-1,2,6],[-3,1,4,8],[0,4,7,11]]},
 slow:{bpm:66, wave:'sine',    swing:.1, kick:[1,0,0,0,0,0,0,0],sn:0,hat:.2, lead:.45,pad:1,
   prog:[[0,7,12],[-5,2,7],[-3,4,11],[0,7,12]]},
 ambient:{bpm:60,wave:'sine',  swing:0,  kick:[0,0,0,0,0,0,0,0],sn:0,hat:0,  lead:.22,pad:1,
   prog:[[0,7,12],[-5,2,7],[0,7,12],[-3,4,9]]},
 night:{bpm:98,wave:'sawtooth',swing:.06,kick:[1,0,0,0,1,0,0,0],sn:1,hat:.5, lead:.5, pad:1,
   prog:[[0,3,7,10],[-4,0,3,7],[-7,-4,0,3],[-2,2,5,9]]},
 skate:{bpm:158,wave:'square', swing:.02,kick:[1,0,1,0,1,0,1,0],sn:1,hat:.8, lead:.65,pad:0,
   prog:[[0,7],[3,10],[-2,5],[0,7]]},
};

/* ═══ build a cassette element ═══ */
function buildTape(t,w){
  const el=document.createElement('div');
  el.className='tape'; el.style.setProperty('--tw',w+'px');
  el.style.setProperty('--s1',shade(t.shell,.28));
  el.style.setProperty('--s2',t.shell);
  el.style.setProperty('--s3',shade(t.shell,-.35));
  el.style.setProperty('--ink',t.ink);
  el.style.setProperty('--print','rgba(15,15,15,.34)');
  const fs=clamp(150/t.title.length*1.6, 6.5, 10)*(w/140);
  el.innerHTML=`
    <div class="shell"></div>
    <i class="screw sc1"></i><i class="screw sc2"></i><i class="screw sc3"></i><i class="screw sc4"></i>
    <div class="toplabel">
      <b class="sidebox" style="color:${t.b1}">A</b>
      <div class="write"><span class="ttl" style="font-size:${fs.toFixed(1)}px">${escapeHtml(t.title)}</span></div>
      <i class="code">S ${30000+t.seed%6999}</i>
    </div>
    <div class="panel">
      <div class="hubhole l"><div class="hub"></div></div>
      <div class="hubhole r"><div class="hub"></div></div>
      <div class="glass"><i class="packL"></i><i class="packR"></i><i class="teeth"></i></div>
    </div>
    <div class="brandband">
      <span class="bname" style="color:${t.b1}">${t.scribble||'mix'}</span>
      <b class="bnum" style="color:${t.b2}">C-${Math.round(t.dur/3.4)}</b>
      <i class="blogo" style="--lg:${t.b1}"></i>
    </div>
    <div class="jaw"><i class="arrow"></i></div>
    <b class="sidedigit l">A</b><b class="sidedigit r">A</b>
    <div class="sheen"></div>`;
  return el;
}

/* ═══ shelf of case spines ═══ */
const caseEls={};
const casesRow=$('#casesRow');
TAPES.forEach((t,idx)=>{
  const el=document.createElement('div');el.className='case';
  el.style.setProperty('--cs1',shade(t.shell,.12));
  el.style.setProperty('--cs2',shade(t.shell,-.38));
  el.style.setProperty('--lb',t.labelBg);
  el.style.setProperty('--tilt',(mulberry32(t.seed)()*2.6-1.3).toFixed(1)+'deg');
  const fs=clamp(122*1.9/t.title.length, 8, 12.5);
  el.innerHTML=`<i class="cap top"></i><i class="cap bot"></i>
    <div class="paper"><b class="pb" style="background:${t.b1}"><u style="background:${t.b2}"></u></b>
    <span class="st" style="font-size:${fs.toFixed(1)}px;color:${t.ink}">${escapeHtml(t.title)}</span></div>`;
  el.addEventListener('click',()=>requestLoad(t));
  caseEls[idx]=el;
  casesRow.appendChild(el);
});
requestAnimationFrame(()=>{
  root.querySelectorAll('.case').forEach(c=>{
    const st=c.querySelector('.st'), maxW=c.querySelector('.paper').clientWidth-3;
    let fs=parseFloat(st.style.fontSize);
    while(st.offsetWidth>maxW&&fs>7){fs-=.5;st.style.fontSize=fs+'px';}
  });
});

function popRect(caseEl){
  const r=caseEl.getBoundingClientRect();
  const w=150*fitScale, h=96*fitScale;
  return {left:r.left+r.width/2-w/2, top:r.top-h*.28, width:w, height:h};
}

/* ═══ deck refs + VU meter ═══ */
const deckEl=$('#deck'), glassSlot=$('#glassSlot');
const NS='http://www.w3.org/2000/svg';
const meterData=[];
(function buildMeter(){
  const wrap=document.createElement('div');wrap.className='vu';
  wrap.innerHTML=`<svg viewBox="0 0 160 104"></svg><div class="vglass"></div><div class="peak"></div><span class="eng tag">VU</span>`;
  $('#meters').appendChild(wrap);
  const svg=wrap.querySelector('svg');
  const cx=80,cy=92,r=62;
  for(let a=-50;a<=50;a+=10){
    const rad=a*Math.PI/180, len=(a%20===0)?12:7;
    const ln=document.createElementNS(NS,'line');
    ln.setAttribute('x1',cx+Math.sin(rad)*r);ln.setAttribute('y1',cy-Math.cos(rad)*r);
    ln.setAttribute('x2',cx+Math.sin(rad)*(r-len));ln.setAttribute('y2',cy-Math.cos(rad)*(r-len));
    ln.setAttribute('stroke','#3a3226');ln.setAttribute('width',a%20===0?2:1);svg.appendChild(ln);
  }
  const rz=a=>{const rad=a*Math.PI/180;return[cx+Math.sin(rad)*(r+1),cy-Math.cos(rad)*(r+1)];};
  const [sx,sy]=rz(28),[ex,ey]=rz(50);
  const p=document.createElementNS(NS,'path');
  p.setAttribute('d',`M ${sx} ${sy} A ${r+1} ${r+1} 0 0 1 ${ex} ${ey}`);
  p.setAttribute('stroke','#c0392b');p.setAttribute('stroke-width','5');p.setAttribute('fill','none');svg.appendChild(p);
  const txt=document.createElementNS(NS,'text');txt.setAttribute('x',80);txt.setAttribute('y',82);
  txt.setAttribute('text-anchor','middle');txt.setAttribute('style','font:600 11px "Radio Canada",sans-serif;fill:#6b5c3d;letter-spacing:2px');
  txt.textContent='VU';svg.appendChild(txt);
  const g=document.createElementNS(NS,'g');g.setAttribute('class','needle');
  g.innerHTML=`<line x1="80" y1="92" x2="80" y2="28" stroke="#1c1712" stroke-width="2.5"/>`;
  svg.appendChild(g);
  const pv=document.createElementNS(NS,'circle');pv.setAttribute('cx',80);pv.setAttribute('cy',92);pv.setAttribute('r',5);
  pv.setAttribute('fill','#26201a');svg.appendChild(pv);
  meterData.push({needle:g,peak:wrap.querySelector('.peak'),v:0});
})();

/* ══════════════ AUDIO SYSTEM ══════════════ */
const A={ctx:null,
 ensure(){
  if(this.ctx){this.ctx.resume&&this.ctx.resume();return this.ctx;}
  const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.comp=c.createDynamicsCompressor();this.comp.threshold.value=-18;this.comp.ratio.value=4;this.comp.connect(c.destination);
  this.master=c.createGain();this.master.gain.value=.55;this.master.connect(this.comp);
  this.nrFilter=c.createBiquadFilter();this.nrFilter.type='lowpass';this.nrFilter.frequency.value=3400;this.nrFilter.Q.value=.4;
  this.tapeBus=c.createGain();this.nrFilter.connect(this.tapeBus);
  this.anL=c.createAnalyser();this.anL.fftSize=256;
  this.tapeBus.connect(this.anL);this.tapeBus.connect(this.master);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=nb.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  this.noiseBuf=nb;
  const hs=c.createBufferSource();hs.buffer=nb;hs.loop=true;
  const hf=c.createBiquadFilter();hf.type='highpass';hf.frequency.value=1400;
  this.hissGain=c.createGain();this.hissGain.gain.value=0;
  hs.connect(hf);hf.connect(this.hissGain);this.hissGain.connect(this.tapeBus);hs.start();
  this.motorOsc=c.createOscillator();this.motorOsc.type='sawtooth';this.motorOsc.frequency.value=46;
  const mlp=c.createBiquadFilter();mlp.type='lowpass';mlp.frequency.value=260;
  this.motorGain=c.createGain();this.motorGain.gain.value=0;
  this.motorOsc.connect(mlp);mlp.connect(this.motorGain);this.motorGain.connect(this.master);
  this.windLfo=c.createOscillator();this.windLfo.frequency.value=6;
  this.windLfoG=c.createGain();this.windLfoG.gain.value=0;
  this.windLfo.connect(this.windLfoG);this.windLfoG.connect(this.motorGain.gain);
  this.motorOsc.start();this.windLfo.start();
  this.buf={td:new Float32Array(256)};
  return c;
 },
 vol(v){if(this.ctx)this.master.gain.setTargetAtTime(v*v*.95,this.ctx.currentTime,.03);},
 hiss(on){if(!this.ctx)return;this.hissGain.gain.setTargetAtTime(on?.006:0,this.ctx.currentTime,.12);},
 motor(mode){if(!this.ctx)return;const t=this.ctx.currentTime;
  const f=mode==='wind'?92:46, g=mode==='off'?0:(mode==='wind'?.07:.04);
  this.motorOsc.frequency.setTargetAtTime(f,t,.15);
  this.motorGain.gain.setTargetAtTime(g,t,.06);
  this.windLfoG.gain.setTargetAtTime(mode==='wind'?.035:0,t,.1);},
 click(strength=1,low=0){if(!this.ctx)return;const c=this.ctx,t=c.currentTime;
  const s=c.createBufferSource();s.buffer=this.noiseBuf;
  const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=low?700:2400;bp.Q.value=1;
  const g=c.createGain();g.gain.setValueAtTime(.22*strength,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);
  s.connect(bp);bp.connect(g);g.connect(this.master);s.start(t);s.stop(t+.06);
  const o=c.createOscillator();o.frequency.setValueAtTime(low?90:140,t);o.frequency.exponentialRampToValueAtTime(48,t+.07);
  const og=c.createGain();og.gain.setValueAtTime(.22*strength,t);og.gain.exponentialRampToValueAtTime(.0001,t+.09);
  o.connect(og);og.connect(this.master);o.start(t);o.stop(t+.1);},
 level(){if(!this.anL)return 0;this.anL.getFloatTimeDomainData(this.buf.td);let s=0;
  for(let i=0;i<this.buf.td.length;i++)s+=this.buf.td[i]*this.buf.td[i];
  return Math.min(1,Math.sqrt(s/this.buf.td.length)*3.4);}
};

/* ═══ generative lo-fi "mixtape" synth ═══ */
const M={timer:null,bus:null,wow:null,step:0,nextT:0,rng:null,st:null,base:110};
function startMusic(tape){
  stopMusic(true);
  const c=A.ensure(),st=STYLES[tape.style];
  M.rng=mulberry32(tape.seed*9973+3); M.st=st; M.step=0;
  M.base=105*Math.pow(2,Math.floor(M.rng()*10)/12);
  M.bus=c.createGain();M.bus.gain.value=0;M.bus.connect(A.nrFilter);
  M.bus.gain.setTargetAtTime(1,c.currentTime,.15);
  M.wow=c.createOscillator();M.wow.frequency.value=.55;
  const wg=c.createGain();wg.gain.value=5;M.wow.connect(wg);M.wowG=wg;M.wow.start();
  M.nextT=c.currentTime+.08;
  M.timer=setInterval(()=>{const eigh=60/st.bpm/2;
    while(M.nextT<c.currentTime+.16){playStep(M.step,M.nextT,eigh);M.step++;M.nextT+=eigh;}},30);
}
function stopMusic(instant){
  if(M.timer){clearInterval(M.timer);M.timer=null;}
  if(M.bus){const b=M.bus,w=M.wow;
    if(instant)b.gain.value=0;else b.gain.setTargetAtTime(0,A.ctx.currentTime,.04);
    setTimeout(()=>{try{w.stop();b.disconnect();}catch(e){}},400);
    M.bus=null;}
}
function mk(t,wave,pan){const c=A.ctx,o=c.createOscillator();o.type=wave;
  if(M.wowG)M.wowG.connect(o.detune);
  if(c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=pan||0;o.connect(pn);return[o,pn];}
  return[o,o];}
function playStep(s,t,eigh){
  const c=A.ctx,st=M.st,bar=Math.floor(s/8)%st.prog.length,ch=st.prog[bar];
  t+=(s%2?st.swing*eigh:0);
  const f=semi=>M.base*Math.pow(2,semi/12);
  const env=(g,tt,a,pk,d)=>{g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(pk,tt+a);g.gain.exponentialRampToValueAtTime(.0001,tt+d);};
  if(st.kick[s%8]){const o=c.createOscillator(),g=c.createGain();
    o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(44,t+.1);
    env(g,t,.002,.5,.14);o.connect(g);g.connect(M.bus);o.start(t);o.stop(t+.16);}
  if(st.sn&&s%8===4){const n=c.createBufferSource();n.buffer=A.noiseBuf;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1900;bp.Q.value=.9;
    const g=c.createGain();env(g,t,.002,.24,.1);n.connect(bp);bp.connect(g);g.connect(M.bus);n.start(t);n.stop(t+.12);}
  if(st.hat&&s%2===1&&M.rng()<st.hat){const n=c.createBufferSource();n.buffer=A.noiseBuf;
    const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=6500;
    const g=c.createGain();env(g,t,.001,.06,.04);n.connect(hp);hp.connect(g);g.connect(M.bus);n.start(t);n.stop(t+.05);}
  if(s%2===0)bass(t,f(ch[0]-12),st.funk?eigh*.5:eigh*1.05,st.wave);
  else if(st.funk&&M.rng()<.5)bass(t,f(ch[0]),eigh*.4,st.wave);
  if(st.pad&&s%8===0)ch.forEach((semi,i)=>{const [o,out]=mk(t,'triangle',(i%2?1:-1)*.25);
    o.frequency.value=f(semi);o.detune.value=(M.rng()*8-4);
    const g=c.createGain(),len=eigh*8;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+Math.min(1,len*.3));
    g.gain.setValueAtTime(.045,t+len*.8);g.gain.linearRampToValueAtTime(0,t+len+.3);
    out.connect(g);g.connect(M.bus);o.start(t);o.stop(t+len+.4);});
  if(M.rng()<st.lead){const pent=[0,3,5,7,10,12,15];
    const semi=ch[Math.floor(M.rng()*ch.length)]+pent[Math.floor(M.rng()*pent.length)]+12;
    const [o,out]=mk(t,st.wave==='sine'?'triangle':st.wave,M.rng()*.7-.35);
    o.frequency.value=f(semi);
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2300;
    const g=c.createGain();env(g,t,.005,.13,.24);
    out.connect(lp);lp.connect(g);g.connect(M.bus);o.start(t);o.stop(t+.3);}
}
function bass(t,freq,len,wave){const c=A.ctx,[o,out]=mk(t,wave==='sine'?'sine':wave,0);
  o.frequency.value=freq;
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;
  const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.19,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  out.connect(lp);lp.connect(g);g.connect(M.bus);o.start(t);o.stop(t+len+.05);}

/* ═══ real MP3 branch ═══ */
function startMedia(tape){
  const c=A.ensure();
  if(!tape._el){
    tape._el=new Audio(tape.url);
    tape._src=c.createMediaElementSource(tape._el);tape._src.connect(A.nrFilter);
    tape._el.addEventListener('loadedmetadata',()=>{
      if(isFinite(tape._el.duration)&&tape._el.duration>0)tape.dur=tape._el.duration;});
    tape._el.addEventListener('ended',()=>{if(Deck.state==='play'&&Deck.tape===tape){Deck.pos=tape.dur;stopTransport(true);}});
    tape._el.addEventListener('error',()=>{if(Deck.tape===tape){Deck.error=true;stopTransport();updateVFD();}});
  }
  Deck.error=false;
  tape._el.currentTime=clamp(Deck.pos,0,Math.max(0,tape.dur-1));
  tape._el.play().catch(()=>{Deck.error=true;stopTransport();updateVFD();});
}

/* ══════════════ TRANSPORT STATE ══════════════ */
const WIND=14, PLAY_DPS=130, WIND_DPS=800;
const Deck={tape:null,el:null,pos:0,state:'empty',rot:0,reels:null,endFlag:false,error:false,busy:false};
const keys={};root.querySelectorAll('.key').forEach(k=>keys[k.dataset.k]=k);

function setLatches(){Object.values(keys).forEach(k=>k.classList.remove('latched'));
  if(Deck.state==='play')keys.play.classList.add('latched');
  if(Deck.state==='ff')keys.ff.classList.add('latched');
  if(Deck.state==='rew')keys.rew.classList.add('latched');}

function updateVFD(){
  const t=Deck.tape;
  const titleEl=$('#vfdTitle');
  const name=t? t.title.toUpperCase() : '· INSERT TAPE ·';
  titleEl.classList.toggle('scroll',name.length>26);
  titleEl.style.setProperty('--mdur',Math.max(6,name.length*.45)+'s');
  titleEl.innerHTML=`<span>${name}${name.length>26?' &nbsp;&nbsp;✦&nbsp;&nbsp; '+name:''}</span>`;
  const st={play:'▶ PLAY',ff:'▶▶ F.FWD',rew:'◀◀ REW',stopped:Deck.error?'■ ERR':(Deck.endFlag?'■ END':'■ STOP'),empty:'  NO TAPE'}[Deck.state]||'■ STOP';
  $('#vfdState').textContent=t?st:'  NO TAPE';
}

function startSource(tape){ if(tape.url)startMedia(tape); else startMusic(tape); }
function stopSource(){ if(Deck.tape&&Deck.tape._el)Deck.tape._el.pause(); stopMusic(); }

function playTape(){
  if(!Deck.tape||deckEl.classList.contains('off')||Deck.busy)return;
  A.ensure();Deck.endFlag=false;Deck.error=false;
  if(Deck.pos>=Deck.tape.dur-1)Deck.pos=0;
  stopSource(); startSource(Deck.tape);
  A.hiss(true);A.motor('play');A.click(1,1);
  Deck.state='play';setLatches();updateVFD();
}
function stopTransport(ended){
  if(['play','ff','rew'].includes(Deck.state)){stopSource();A.hiss(false);A.motor('off');A.click(.9,1);}
  Deck.state='stopped';if(ended)Deck.endFlag=true;
  setLatches();updateVFD();
}
function wind(dir){
  if(!Deck.tape||deckEl.classList.contains('off')||Deck.busy)return;
  A.ensure();Deck.endFlag=false;Deck.error=false;
  if(dir>0&&Deck.pos>=Deck.tape.dur-.5){A.click(.5);return;}
  if(dir<0&&Deck.pos<=.5){A.click(.5);return;}
  stopSource();A.hiss(false);A.motor('wind');A.click(1,1);
  Deck.state=dir>0?'ff':'rew';setLatches();updateVFD();
}
function transport(k){
  if(k==='play'){Deck.state==='play'?stopTransport():playTape();}
  else if(k==='stop')stopTransport();
  else if(k==='ff')Deck.state==='ff'?stopTransport():wind(1);
  else if(k==='rew')Deck.state==='rew'?stopTransport():wind(-1);
  else if(k==='eject')ejectTape();
}
Object.values(keys).forEach(k=>k.addEventListener('click',()=>transport(k.dataset.k)));

/* ═══ per-frame simulation ═══ */
let lastTs=performance.now(),lastSec=-1;
function loop(ts){
  const dt=Math.min(.05,(ts-lastTs)/1000);lastTs=ts;
  const t=Deck.tape;
  if(t&&!Deck.busy){
    if(Deck.state==='play'){Deck.pos+=dt;if(t._el)Deck.pos=t._el.currentTime;}
    else if(Deck.state==='ff')Deck.pos+=dt*WIND;
    else if(Deck.state==='rew')Deck.pos-=dt*WIND;
    if(Deck.state==='play'&&Deck.pos>=t.dur){Deck.pos=t.dur;stopTransport(true);}
    if(Deck.state==='rew'&&Deck.pos<=0){Deck.pos=0;stopTransport();}
    Deck.pos=clamp(Deck.pos,0,t.dur);
    const dir=Deck.state==='rew'?-1:(Deck.state==='ff'||Deck.state==='play')?1:0;
    if(dir){Deck.rot+=dir*(Deck.state==='play'?PLAY_DPS:WIND_DPS)*dt;
      Deck.reels.hl.style.transform=`rotate(${Deck.rot}deg)`;
      Deck.reels.hr.style.transform=`rotate(${Deck.rot}deg)`;}
    const frac=Deck.pos/t.dur, R=Deck.reels;
    R.pl.style.width=(12+48*(1-frac)).toFixed(1)+'%';
    R.pr.style.width=(12+48*frac).toFixed(1)+'%';
    const sec=Math.floor(Deck.pos);
    if(sec!==lastSec){lastSec=sec;
      $('#vfdTime').textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;}
  }
  const on=A.ctx&&!deckEl.classList.contains('off')&&Deck.state==='play';
  const lv=on?A.level():0, md=meterData[0];
  md.v=lv>md.v? md.v+(lv-md.v)*Math.min(1,dt*16) : md.v+(lv-md.v)*Math.min(1,dt*5);
  const jit=on?.4*Math.sin(ts/90):0;
  md.needle.style.transform=`rotate(${-48+96*clamp(md.v,0,1)+jit}deg)`;
  md.peak.classList.toggle('hot',md.v>.86);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ═══ load / eject choreography ═══ */
function fly(srcEl,from,to){return new Promise(res=>{
  const cl=srcEl.cloneNode(true);
  cl.classList.add('fly-clone');
  cl.style.left=from.left+'px';cl.style.top=from.top+'px';cl.style.width=from.width+'px';
  cl.style.setProperty('--tw',from.width+'px');
  root.appendChild(cl);
  const dx=to.left-from.left, dy=to.top-from.top, s=to.width/from.width;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    cl.style.transform=`translate(${dx}px,${dy}px) scale(${s}) rotate(3deg)`;}));
  setTimeout(()=>{cl.remove();res();},740);});}

async function requestLoad(tape){
  if(Deck.busy||deckEl.classList.contains('off'))return;
  if(Deck.tape===tape)return;
  A.ensure();A.click(.6);
  Deck.busy=true;
  if(Deck.tape){
    stopTransport();
    await openDoor();await returnToShelf();await closeDoor();
  }
  await openDoor();
  const idx=TAPES.indexOf(tape), caseEl=caseEls[idx];
  caseEl.classList.add('empty');
  const from=popRect(caseEl), to=glassSlot.getBoundingClientRect();
  const temp=buildTape(tape,150);
  await fly(temp,from,{left:to.left,top:to.top,width:to.width});
  mountDeckTape(tape);
  await closeDoor();
  Deck.busy=false;updateVFD();
}
async function ejectTape(){
  if(!Deck.tape||Deck.busy||deckEl.classList.contains('off'))return;
  A.ensure();A.click(.7);
  Deck.busy=true;stopTransport();
  await openDoor();await returnToShelf();await closeDoor();
  Deck.busy=false;updateVFD();
}
async function returnToShelf(){
  const t=Deck.tape;if(!t)return;
  t.pos=Deck.pos;
  const idx=TAPES.indexOf(t), caseEl=caseEls[idx];
  caseEl.scrollIntoView({inline:'nearest',block:'nearest'});
  const to=popRect(caseEl);
  const cur=Deck.el.getBoundingClientRect();
  Deck.el.style.visibility='hidden';
  await fly(Deck.el,cur,{left:to.left,top:to.top,width:to.width});
  Deck.el.remove();Deck.el=null;Deck.reels=null;Deck.tape=null;Deck.pos=0;Deck.state='empty';
  $('#vfdTime').textContent='--:--';
  caseEl.classList.remove('empty');
  setLatches();
}
function mountDeckTape(tape){
  Deck.tape=tape;Deck.pos=tape.pos||0;Deck.state='stopped';Deck.endFlag=false;Deck.error=false;Deck.rot=0;
  const el=buildTape(tape,300);glassSlot.appendChild(el);Deck.el=el;
  Deck.reels={hl:el.querySelectorAll('.hub')[0],hr:el.querySelectorAll('.hub')[1],
              pl:el.querySelector('.packL'),pr:el.querySelector('.packR')};
  Deck.reels.pl.style.width='60%';Deck.reels.pr.style.width='12%';
  updateVFD();
}
async function openDoor(){deckEl.classList.add('door-open');A.click(.5);await sleep(400);}
async function closeDoor(){deckEl.classList.remove('door-open');await sleep(330);A.click(.8,1);}

/* ═══ controls ═══ */
$('#powerBtn').addEventListener('click',()=>{
  A.ensure();A.click(.7,1);
  const off=deckEl.classList.toggle('off');
  if(off)stopTransport();
  updateVFD();
});
$('#vol').addEventListener('input',e=>{A.ensure();A.vol(e.target.value/100);});
root.addEventListener('keydown',e=>{
  if(e.code==='Space'){e.preventDefault();transport('play');}
  if(e.code==='KeyE')transport('eject');
});

/* ═══ responsive stage scaling ═══ */
const stage=$('#stage'),fitWrap=$('#fitWrap');
function fit(){const s=Math.min(1,(window.innerWidth-12)/980);fitScale=s;
  stage.style.transform=`scale(${s})`;fitWrap.style.height=stage.offsetHeight*s+'px';}
window.addEventListener('resize',fit);fit();
updateVFD();
