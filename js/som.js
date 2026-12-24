// Musiquinhas de caixinha de música (domínio público) e efeitos, tudo gerado na hora
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const freq=n=>440*Math.pow(2,(12*(+n.slice(-1)+1)+N[n[0]]-69)/12);
const nota=s=>s.trim().split(/\s+/).map(x=>{const [n,d]=x.split(':');return [n,+d];});
const MUS={
  noite:{bpm:92,mel:nota('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:6'),comp:3,ac:'CCCCGGCCFFCCFFCCGGCCCGCC'},
  sinos:{bpm:176,mel:nota('E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:1 G4:1 G4:1 F4:1 D4:1 C4:4'),comp:4,ac:'CCCCFCGGCCCCFCGC'}
};
const AC={C:['C3','G3','E4'],G:['G3','B3','D4'],F:['F3','A3','C4']};
const Som={ ctx:null, mudo:false, atual:null,
  liga(){ if(this.ctx){ this.ctx.resume(); return; } const C=window.AudioContext||window.webkitAudioContext; if(!C) return; this.ctx=new C(); this.m=this.ctx.createGain(); this.m.connect(this.ctx.destination); this.g=this.ctx.createGain(); this.g.connect(this.m); setInterval(()=>this.agenda(),120); },
  silencia(v){ this.mudo=v; if(this.ctx) this.m.gain.value=v?0:1; },
  bip(f,t,d,v,tipo='triangle',alvo,f2){ const c=this.ctx; if(!c) return; const o=c.createOscillator(), g=c.createGain(); o.type=tipo; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g); g.connect(alvo||this.m); o.start(t); o.stop(t+d+.05); },
  toca(k){ if(!this.ctx||this.atual===k) return; this.atual=k; this.g.disconnect(); this.g=this.ctx.createGain(); this.g.connect(this.m); if(!k) return; this.t=this.ctx.currentTime+.15; this.i=0; this.tb=this.t; this.ib=0; },
  agenda(){ const M=MUS[this.atual]; if(!M) return; const c=this.ctx,b=60/M.bpm,lim=c.currentTime+.5;
    if(this.t<c.currentTime-1){ this.t=this.tb=c.currentTime+.1; this.i=this.ib=0; }
    while(this.t<lim){ const [n,d]=M.mel[this.i%M.mel.length]; const f=freq(n); this.bip(f*2,this.t,Math.max(.7,d*b*1.5),.1,'sine',this.g); this.bip(f*4,this.t,.35,.03,'triangle',this.g); this.t+=d*b; this.i++; }
    while(this.tb<lim){ const L=M.ac.length*M.comp, k=this.ib%L, a=AC[M.ac[Math.floor(k/M.comp)]]; this.bip(freq(a[k%M.comp%3]),this.tb,b*1.6,.06,'triangle',this.g); this.tb+=b; this.ib++; } },
  ruido(d,v,f,atraso=0){ const c=this.ctx; if(!c) return; const n=c.sampleRate*d|0, B=c.createBuffer(1,n,c.sampleRate), x=B.getChannelData(0); for(let i=0;i<n;i++) x[i]=(Math.random()*2-1)*(1-i/n); const s=c.createBufferSource(), q=c.createBiquadFilter(), g=c.createGain(); s.buffer=B; q.type='bandpass'; q.frequency.value=f; g.gain.value=v; s.connect(q); q.connect(g); g.connect(this.m); s.start(c.currentTime+atraso); },
  fx(k){ if(!this.ctx) return; const t=this.ctx.currentTime;
    if(k==='clique') this.bip(660,t,.08,.06,'square');
    if(k==='letra') this.bip(420+Math.random()*60,t,.03,.018,'square');
    if(k==='lapis') for(let i=0;i<9;i++) this.ruido(.11,.12,3200+Math.random()*1500,i*.24);
    if(k==='bolso') this.ruido(.25,.2,900);
    if(k==='clac'){ this.ruido(.08,.6,1400); this.bip(180,t,.1,.2,'square'); }
    if(k==='motor') for(let i=0;i<3;i++) this.bip(55+i*8,t+i*.32,.5,.14,'sawtooth',null,150+i*50);
    if(k==='passa') this.bip(90,t,1.3,.08,'sawtooth',null,210);
    if(k==='papel') this.ruido(.4,.25,2600);
    if(k==='tombo'){ this.bip(900,t,.5,.12,'triangle',null,160); this.ruido(.25,.5,260,.5); this.bip(110,t+.5,.25,.25,'square',null,50); }
    if(k==='coracao') [523,659,784,1047].forEach((f,i)=>this.bip(f,t+i*.11,.5,.1,'sine'));
    if(k==='brilho') [784,988,1175,1568,1976].forEach((f,i)=>this.bip(f,t+i*.08,.6,.08,'sine')); }
};
