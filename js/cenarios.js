const W=240, H=460;
const _bufs={}, _fundos={};
// desenha um boneco com contorno; (ox,oy) é o ponto de apoio dentro da caixinha
function spr(g,x,y,w,h,ox,oy,fn,flip,semBorda){
  const k=w+'x'+h, b=(_bufs[k]=_bufs[k]||new Buf(w,h)).limpa();
  b.move(flip?w-ox:ox,oy); if(flip) b.escala(-1,1);
  fn(b); if(!semBorda) b.borda();
  g.drawImage(b.fim(),Math.round(x)-(flip?w-ox:ox),Math.round(y)-oy);
}
function envelope(b,x,y,w,h,ang=0,aba=0){ // aba 0 fechada .. 1 aberta
  b.push().move(x,y).gira(ang);
  const A='#fbefd6',S='#e3cda6',D='#c9ad80';
  if(aba>.5) b.poly([[-w/2,-h/2],[w/2,-h/2],[0,-h/2-h*.6*(aba*2-1)]],S);
  b.ret(-w/2,-h/2,w,h,A); b.lin(-w/2+1,h/2-1,0,0,1,D); b.lin(w/2-1,h/2-1,0,0,1,D);
  b.so(A); b.poly([[-w/2,h/2],[w/2,h/2],[w/2,h/2-2],[-w/2,h/2-2]],S); b.so();
  if(aba<=.5){ const k=h*.62*(1-aba*2); b.poly([[-w/2,-h/2],[w/2,-h/2],[0,-h/2+k]],S); b.lin(-w/2,-h/2,0,-h/2+k,1.2,D); b.lin(w/2-1,-h/2,0,-h/2+k,1.2,D);
    if(aba<.1) coracao(b,0,-h/2+k,Math.max(2.5,h*.17)); }
  b.pop();
}
function fundo(k,fn,w=W,h=H){ if(!_fundos[k]){ const b=new Buf(w,h); fn(b); b.fim(); _fundos[k]=b.cv; } return _fundos[k]; }
function sombra(g,x,y,r){ g.fillStyle='rgba(20,10,40,.28)'; g.fillRect(Math.round(x-r),Math.round(y-2),r*2,4); g.fillRect(Math.round(x-r+4),Math.round(y-3),r*2-8,6); }
function brilho(g,x,y,r,c,a){ for(let i=4;i>0;i--){ g.globalAlpha=a/4; g.fillStyle=c; g.beginPath(); g.arc(x,y,r*i/4,0,7); g.fill(); } g.globalAlpha=1; }
function luzinhas(g,x0,x1,y,cai,n,t){
  const C=['#ff5a5a','#ffd84a','#5ae07a','#5ab4ff','#ff8ae0'];
  for(let i=0;i<=n*6;i++){ const u=i/(n*6); g.fillStyle='#23402c'; g.fillRect(Math.round(lerp(x0,x1,u)),Math.round(y+Math.sin(u*Math.PI)*cai),Math.ceil((x1-x0)/(n*6))+1,1); }
  for(let i=0;i<n;i++){ const u=(i+.5)/n, x=Math.round(lerp(x0,x1,u)), Y=Math.round(y+Math.sin(u*Math.PI)*cai)+1, on=Math.sin(t*3+i*2.1)>-.3, c=C[i%5];
    if(on) brilho(g,x+1,Y+2,8,c,.35); g.fillStyle=on?c:'#6b5560'; g.fillRect(x,Y,3,4); if(on){ g.fillStyle='#fff'; g.fillRect(x,Y+1,1,1);} }
}
function estrelas(b,n,y1,seed=5){ const r=sorteio(seed); for(let i=0;i<n;i++) b.px(r()*b.w|0,r()*y1|0,r()>.7?'#ffffff':'#8f9ad6'); }
function coqueiro(b,x,y,h,inc=10){
  for(let i=0;i<h;i+=1){ const u=i/h, X=x+Math.sin(u*1.4)*inc; b.lin(X-2.5+u,y-i,X+2.5-u,y-i,1.6,i%6<2?'#6d4a30':'#94683f'); b.px(X+1-u,y-i,'#573822',2,1); }
  const tx=x+Math.sin(1.4)*inc, ty=y-h;
  for(const [a,l,c] of [[-2.9,30,'#2f7a3c'],[-.2,30,'#2f7a3c'],[-2.3,28,'#3d9448'],[-.8,28,'#3d9448'],[-1.55,22,'#2f7a3c'],[2.9,26,'#57b255'],[.25,26,'#57b255']])
    for(let i=0;i<l;i++){ const u=i/l, X=tx+Math.cos(a)*i, Y=ty+Math.sin(a)*i+u*u*20; b.lin(X,Y-2,X-Math.sign(Math.cos(a))*2,Y+6*(1-u)+2,1.6,i%4<1?mistura(c,'#0d3a26',.4):c); }
  b.circ(tx-3,ty+4,3,'#6b4526').circ(tx+3,ty+5,3,'#80552f');
}
function farol(b,x,y,e=1){
  b.push().move(x,y).escala(e);
  b.poly([[-11,0],[11,0],[7,-70],[-7,-70]],'#f3ece2'); for(const i of [0,2,4]) { const u=i*14/70,v=(i+1)*14/70; b.poly([[-11+4*u,-i*14],[11-4*u,-i*14],[11-4*v,-i*14-14],[-11+4*v,-i*14-14]],'#d0323f'); }
  b.so('#f3ece2'); b.poly([[3,0],[12,0],[8,-70],[2,-70]],'#cdbfc4'); b.so('#d0323f'); b.poly([[3,0],[12,0],[8,-70],[2,-70]],'#96213a'); b.so();
  b.ret(-10,-74,20,4,'#3b2b3f'); b.ret(-6,-86,12,12,'#ffe27a'); b.ret(-1,-86,2,12,'#3b2b3f'); b.poly([[-9,-86],[9,-86],[0,-96]],'#96213a'); b.ret(-3,-12,6,12,'#4a2b33'); b.pop();
}
function pinheiro(b,x,y,h){ b.ret(x-3,y-8,6,8,'#6d4a30'); for(let i=0;i<4;i++){ const w=h*.38*(1-i*.2), Y=y-6-i*h*.2; b.poly([[x-w,Y],[x+w,Y],[x,Y-h*.34]],i%2?'#2f7a45':'#276a3c'); b.so('#2f7a45','#276a3c'); b.poly([[x+w*.2,Y],[x+w,Y],[x,Y-h*.34]],'#1c5232'); b.so(); }
  const r=sorteio(9); for(let i=0;i<13;i++){ const u=r(), Y=y-8-u*h*.75, X=x+(r()*2-1)*h*.3*(1-u); b.circ(X,Y,1.8,['#ff5a5a','#ffd84a','#5ab4ff','#f4f4ff'][i%4]); }
  const Y=y-6-h*.94; for(let i=0;i<5;i++){ const a=-1.57+i*1.2566; b.lin(x,Y,x+Math.cos(a)*5,Y+Math.sin(a)*5,2.4,'#ffd84a',1); } }
function nuvem(b,x,y,s,c){ b.ell(x,y,18*s,5*s,c).circ(x-6*s,y-4*s,7*s,c).circ(x+5*s,y-5*s,8*s,c); }

function galinha(b,x,y){ // as galinhas coloridas de Porto de Galinhas
  b.ret(x-9,y-8,18,8,'#94683f'); b.ret(x-9,y-8,18,2,'#b98a58');
  b.lin(x-3,y-8,x-3,y-14,2,'#f2a03a'); b.lin(x+4,y-8,x+4,y-14,2,'#f2a03a');
  b.poly([[x-22,y-40],[x-13,y-34],[x-4,y-28],[x-6,y-16],[x-14,y-18]],'#2f8fd0'); b.poly([[x-22,y-40],[x-15,y-36],[x-10,y-26],[x-14,y-20]],'#ffd84a');
  b.ell(x,y-22,13,9.5,'#f0567a'); b.ell(x-2,y-22,7,5,'#3dc0a8',.2); b.ell(x-2,y-22,4,2.6,'#ffe27a',.2);
  b.poly([[x+3,y-28],[x+12,y-20],[x+15,y-42],[x+7,y-43]],'#f0567a'); b.circ(x+11,y-43,5.4,'#f0567a'); b.circ(x+8,y-49,2.6,'#e02a3a').circ(x+12,y-50,2.8,'#e02a3a'); b.poly([[x+15,y-45],[x+22,y-42],[x+15,y-40]],'#ffc23a'); b.circ(x+15,y-37,2,'#e02a3a'); b.px(x+12,y-45,'#ffffff',3,3).px(x+13,y-44,'#1b1b24',2,2);
}
const FUNDO={
  titulo:b=>{ b.grad(0,292,['#2c2465','#6a3a8f','#c0528f','#f58a5e','#ffd27a']); estrelas(b,60,110);
    b.circ(66,268,30,'#fff0a8'); b.circ(66,268,26,'#fffbe0');
    nuvem(b,190,150,1.2,'#d8709a'); nuvem(b,50,185,.9,'#e88a8a');
    b.ret(0,276,240,70,'#3a3f8f'); const r=sorteio(3); for(let i=0;i<150;i++){ const y=277+r()*62, k=Math.abs(r()-.5); b.px(r()*240|0,y|0,r()>.5?'#565bb0':'#2c2f74',4+r()*9|0,1); b.px(66-k*50+r()*30-10|0,y|0,'#ffc97e',3+r()*8|0,1); }
    b.poly([[140,340],[152,300],[172,284],[205,276],[240,272],[240,350],[140,350]],'#3c6b45'); b.poly([[140,340],[152,300],[166,300],[158,345]],'#57465e'); b.lin(170,286,205,278,3,'#6fae5a'); b.lin(205,278,240,274,3,'#6fae5a'); farol(b,203,282,1.25); coqueiro(b,232,300,60,-14);
    b.grad(336,460,['#f0c98a','#c98f62','#8a5a50']); b.lin(0,337,240,337,3,'#ffe7b8'); for(let i=0;i<90;i++) b.px(r()*240|0,342+r()*110|0,r()>.5?'#fbe0a8':'#a87150',2,1); },
  quarto:b=>{ b.ret(0,0,240,300,'#6b5a86'); for(let x=0;x<240;x+=12) b.ret(x,0,1,300,'#5f4f78');
    // mural da cachoeira
    b.ret(88,98,152,124,'#4a3322'); b.ret(91,101,149,118,'#2f5a34'); const r=sorteio(21);
    for(let i=0;i<420;i++){ const y=101+r()*62; b.circ(91+r()*149,y,1.5+r()*3,['#28502f','#3b7238','#5a9343','#86b34d'][r()*4|0]); }
    b.ret(91,163,149,24,'#c9dde2'); for(let x=91;x<240;x+=2) b.ret(x,163,1,20+r()*5,r()>.5?'#eef8fa':'#8fb3c0'); b.ret(91,186,149,33,'#7fa6b0');
    for(let i=0;i<60;i++) b.px(91+r()*145|0,187+r()*31|0,'#d8ecef',4,1); for(let i=0;i<24;i++) b.ell(94+r()*142,192+r()*24,2+r()*5,1.5+r()*2,r()>.4?'#6a5548':'#8d6d55');
    b.ret(88,219,152,3,'#6d4c33'); b.ret(88,98,152,3,'#6d4c33'); b.ret(88,98,3,124,'#6d4c33');
    // janela
    b.ret(12,100,60,84,'#8a5f3c'); b.grad(105,179,['#141a46','#2a2f6e'],17,67); const q=sorteio(8); for(let i=0;i<16;i++) b.px(18+q()*48|0,106+q()*70|0,'#fff'); b.circ(53,122,8,'#f7efc4'); b.circ(56,119,7,'#1b2150');
    b.ret(40,104,3,76,'#8a5f3c'); b.ret(16,140,52,3,'#8a5f3c'); b.poly([[6,92],[24,92],[14,160],[6,190]],'#b8485a'); b.poly([[78,92],[60,92],[70,160],[78,190]],'#b8485a'); b.lin(3,92,81,92,3,'#4a3322');
    b.ret(0,290,240,8,'#4a3b62'); b.ret(0,298,240,162,'#9c6b45'); for(let y=298;y<460;y+=14){ b.ret(0,y,240,1,'#7a5033'); for(let x=(y*7)%50;x<240;x+=62) b.ret(x,y,1,14,'#7a5033'); }
    b.ell(120,330,92,15,'#a8404f'); b.ell(120,330,84,12,'#c9586a'); b.ell(120,330,66,8,'#e2a36a');
    // cama
    b.ret(0,250,8,70,'#5a3a26'); b.ret(0,300,104,16,'#6d4630'); b.ret(6,284,98,18,'#e9e3f2'); b.ret(26,282,78,26,'#4f6fae'); b.ret(26,282,78,3,'#7b98d0'); for(let x=32;x<104;x+=16) b.ret(x,285,3,23,'#3f5b96'); b.ell(16,279,13,7,'#ffffff'); b.ell(17,282,11,4,'#cfcbe0');
    // mesa e notebook
    b.ret(150,266,90,6,'#a8733f'); b.ret(150,272,90,4,'#7d5230'); b.ret(156,276,6,46,'#7d5230'); b.ret(228,276,6,46,'#7d5230');
    b.poly([[172,236],[212,236],[216,264],[176,264]],'#30323c'); b.poly([[175,239],[210,239],[213,261],[178,261]],'#22305e'); for(let i=0;i<7;i++) b.ret(180+i*.4,242+i*2.6,8+(i*7)%19,1,['#7fd0ff','#ffd27a','#9be07a'][i%3]); b.ret(174,263,48,3,'#50535f');
  },
  escrita:b=>{ b.grad(0,460,['#241d47','#3a2a5c','#6a4560','#7a4f62']); for(let x=0;x<240;x+=16) b.ret(x,0,1,460,'#33264f');
    b.ret(14,110,46,62,'#7d5230'); b.grad(114,168,['#141a46','#2a2f6e'],18,56); b.px(26,124,'#fff').px(44,132,'#fff').px(33,150,'#fff').px(50,158,'#fff'); b.ret(36,114,2,54,'#7d5230');
    b.ret(176,128,64,5,'#8a5f3c'); let x=180; for(const [w,h,c] of [[7,26,'#b8485a'],[6,22,'#4f7fae'],[8,28,'#d8a24a'],[6,24,'#5a8f5a'],[7,20,'#8a5aa8']]){ b.ret(x,128-h,w,h,c); b.ret(x+1,128-h+4,w-2,2,'#f1e4c4'); x+=w+1; } },
  mesa:b=>{ b.grad(262,460,['#b97f4a','#8a5834']); b.ret(0,262,240,4,'#dba466'); const r=sorteio(4); for(let i=0;i<60;i++) b.px(r()*220|0,270+r()*185|0,'#a06c3e',10+r()*24|0,1);
    b.ret(208,196,4,66,'#4a3b52'); b.ell(210,264,14,5,'#4a3b52'); b.poly([[194,204],[226,204],[218,180],[202,180]],'#e2b04a'); b.poly([[212,204],[226,204],[218,180],[212,180]],'#b8823a');
    b.ret(12,256,20,22,'#d0525f'); b.ret(28,256,4,22,'#a03a4a'); b.anel(34,266,7,4,'#d0525f'); b.ell(22,256,10,3,'#5a3524'); },
  garagem:b=>{ b.grad(0,300,['#11143a','#29235c','#5a3a72','#a85a72']); estrelas(b,70,140); b.circ(196,104,13,'#f7efc4'); b.circ(191,101,3,'#dccf9a'); b.circ(200,108,2,'#dccf9a');
    const r=sorteio(14); for(let x=0;x<240;){ const w=14+r()*16|0, h=50+r()*75|0; b.ret(x,262-h,w,h+40,'#231f4a'); for(let y=266-h;y<255;y+=6) for(let i=x+3;i<x+w-3;i+=5) if(r()>.55) b.px(i,y,r()>.4?'#ffd27a':'#7d6aa8',2,3); x+=w+1; }
    b.ret(0,150,112,160,'#c98a62'); for(let y=154;y<310;y+=8) for(let x=(y/8%2)*8;x<112;x+=16) b.ret(x,y,14,1,'#b07250'); b.poly([[-4,152],[120,152],[106,126],[-4,126]],'#7a3540'); for(let y=130;y<152;y+=6) b.ret(0,y,112+(y-130)/3,1,'#5a2532');
    b.ret(12,196,34,114,'#5a3a4a'); b.ret(15,199,28,111,'#8a4a3a'); b.circ(38,258,2,'#ffd84a'); b.anel(29,222,9,5,'#2f7a45'); b.circ(29,231,3,'#d0323f');
    b.ret(58,196,42,36,'#5a3a4a'); b.ret(61,199,36,30,'#ffd98a'); b.ret(78,199,2,30,'#5a3a4a'); b.ret(61,213,36,2,'#5a3a4a');
    b.ret(0,300,240,10,'#7a748c'); b.ret(0,300,240,2,'#a39db5'); b.ret(0,310,240,150,'#3c3a52'); for(let i=0;i<150;i++) b.px(r()*240|0,312+r()*146|0,r()>.5?'#4a4862':'#302e44',3,1);
    b.ret(222,170,4,130,'#2a2740'); b.lin(224,172,206,166,3,'#2a2740'); b.ret(198,166,14,4,'#ffe9a0'); },
  praia:b=>{ b.grad(0,206,['#2f8fe0','#6cc0f0','#bfe8f4','#fff0cf']); nuvem(b,52,96,1.3,'#ffffff'); nuvem(b,200,80,1,'#ffffff'); nuvem(b,128,150,.7,'#f4fbff');
    b.grad(196,276,['#1f7fc0','#1fa8c4','#4fd0cc','#a4ecdc']); const r=sorteio(6); for(let i=0;i<70;i++) b.px(r()*230|0,199+r()*70|0,'#c8f6f0',4+r()*9|0,1);
    for(const [x,y,w] of [[40,226,26],[92,232,18],[150,227,30],[205,233,20]]){ b.ell(x,y,w,4,'#8a7a5a'); b.ell(x,y,w-4,2.4,'#58dcd4'); } // piscinas naturais
    for(const [x,y,c] of [[58,252,'#ff6f61'],[176,246,'#ffd84a']]){ b.poly([[x-22,y],[x+22,y],[x+17,y+6],[x-17,y+6]],'#a8703f'); b.lin(x-20,y+1,x+20,y+1,1.4,'#d8a066'); b.lin(x,y,x,y-42,1.6,'#6d4a30'); b.poly([[x+1,y-42],[x+22,y-6],[x+1,y-4]],c); b.poly([[x+1,y-42],[x+9,y-29],[x+1,y-27]],'#ffffff'); }
    b.grad(272,306,['#fff0c4','#f4d99c']); for(let x=0;x<240;x+=2) b.ret(x,270+Math.sin(x*.09)*2.5,2,3,'#ffffff');
    const guarda=(x,y,c)=>{ b.lin(x,y,x,y-34,2,'#f7f1e6'); for(let i=0;i<6;i++) b.poly([[x,y-46],[x-20+i*6.7,y-29],[x-13.3+i*6.7,y-29]],i%2?'#ffffff':c); }; guarda(98,298,'#ef4f5f'); guarda(206,296,'#3a8fd8');
    coqueiro(b,16,304,128,18); coqueiro(b,232,304,112,-16); galinha(b,44,304);
    b.ret(0,302,240,24,'#d9cdb8'); for(let y=302;y<326;y+=8) for(let x=((y/8|0)%2)*8-8;x<240;x+=16) b.ret(x,y,15,7,((x+80)/16+y/8|0)%3?'#efe4cc':'#d8c8a8');
    b.ret(0,326,240,4,'#b09c84'); b.grad(330,460,['#f4d99c','#d8b074']); for(let i=0;i<90;i++) b.px(r()*240|0,334+r()*120|0,'#fbe9bc',2,1); },
  noite:b=>{ b.grad(0,330,['#0b0f33','#1a1c57','#3a2a78','#7a3f8f','#c9688f']); estrelas(b,170,270,19); b.circ(196,64,15,'#f7efc4'); b.circ(190,60,3,'#dccf9a'); b.circ(200,69,2.4,'#dccf9a');
    b.ret(0,318,240,62,'#28306e'); const r=sorteio(23); for(let i=0;i<150;i++){ const y=320+r()*56; b.px(r()*236|0,y|0,r()>.5?'#3d4892':'#1f2658',4+r()*10|0,1); b.px(188+(r()-.5)*(y-300)*.7|0,y|0,'#f2dfae',3+r()*5|0,1); }
    b.grad(376,460,['#8a6a86','#5e4668']); for(let x=0;x<240;x+=2) b.ret(x,374+Math.sin(x*.09)*2,2,2,'#cfd3f0'); for(let i=0;i<80;i++) b.px(r()*238|0,382+r()*76|0,'#a5839a',2,1); coqueiro(b,14,408,150,16); pinheiro(b,52,420,74); },
  mirante:b=>{ b.grad(0,235,['#3f8fd8','#7cc0ec','#c8e8f2','#ffe9c4']); nuvem(b,175,96,1.4,'#ffffff'); nuvem(b,52,128,1,'#ffffff'); b.circ(206,70,14,'#fff3b8');
    b.grad(214,300,['#2f7fb8','#35b0bc','#8fe0d0']); for(let y=217;y<290;y+=6) for(let x=(y*17)%31;x<240;x+=37) b.px(x,y,'#c4f2ec',10,1);
    b.poly([[240,232],[196,240],[170,256],[150,282],[140,330],[240,330]],'#f3deaa'); b.poly([[240,240],[206,246],[182,262],[166,290],[160,330],[240,330]],'#5aa85a');
    const C=['#f2b84a','#e8788a','#5abfa8','#f7f1e6','#a88ad8','#f29a5a']; let i=0; for(const [x,y] of [[212,254],[228,258],[196,266],[212,272],[228,276],[186,282],[202,288],[220,294]]){ b.ret(x-6,y,12,10,C[i%6]); b.poly([[x-8,y],[x+8,y],[x+4,y-6],[x-4,y-6]],'#c25a3a'); b.px(x-1,y+4,'#5a3a4a',3,6); i++; }
    b.poly([[0,300],[70,296],[140,300],[158,308],[166,330],[160,460],[0,460]],'#8a5a40'); const r=sorteio(17); for(let k=0;k<90;k++) b.px(r()*155|0,315+r()*140|0,r()>.5?'#a8714e':'#6d4432',4+r()*8|0,2); b.poly([[0,300],[70,296],[140,300],[160,308],[162,316],[140,311],[70,308],[0,313]],'#57b255'); for(let x=0;x<158;x+=4) b.lin(x,301,x+r()*4-2,295+r()*3,1.2,'#6fcf62'); 
    b.grad(330,460,['#3d8a4a','#28603a'],160,240); coqueiro(b,14,302,130,14); },
  pov:b=>{ b.grad(0,250,['#4f9fe0','#8fcdf0','#d4eef4','#ffe3b0']); nuvem(b,40,96,1.6,'#ffffff'); nuvem(b,214,130,1.3,'#ffffff'); b.ret(0,236,240,60,'#2f9ab0'); for(let y=240;y<294;y+=6) for(let x=(y*13)%31;x<240;x+=41) b.px(x,y,'#7fd6dc',14,1); for(const [x,y,c] of [[196,262,'#ff6f61']]){ b.poly([[x-30,y],[x+30,y],[x+24,y+8],[x-24,y+8]],'#a8703f'); b.lin(x,y,x,y-58,2,'#6d4a30'); b.poly([[x+1,y-58],[x+30,y-8],[x+1,y-5]],c); } b.grad(290,460,['#f7e2b0','#e2bb82']); coqueiro(b,20,320,190,14); },
};
// camadas que correm na estrada (emendam sozinhas)
const TW=480;
const CAMADA={
  serra:b=>{ for(let x=0;x<TW;x++){ const a=x/TW*6.28319, y=60-(Math.sin(a*2)*14+Math.sin(a*5+1)*8+Math.sin(a*11)*3); b.ret(x,y,1,120-y,'#7a4a86'); b.ret(x,y,1,2,'#b0688f'); } },
  morro:b=>{ for(let x=0;x<TW;x++){ const a=x/TW*6.28319, y=60-(Math.sin(a*3+2)*12+Math.sin(a*7)*5); b.ret(x,y,1,120-y,'#4a3a6e'); b.ret(x,y,1,2,'#7a558a'); } const r=sorteio(12); for(let i=0;i<26;i++){ const x=8+r()*464, a=x/TW*6.28319, y=62-(Math.sin(a*3+2)*12+Math.sin(a*7)*5); b.circ(x,y-4,4+r()*3,'#3a2f5e'); } },
  mato:b=>{ const r=sorteio(33); b.ret(0,30,TW,40,'#2f5a45'); for(let x=2;x<TW-2;x+=2){ const h=8+r()*14; b.lin(x,34,x+r()*4-2,34-h,1.6,['#3d7a4a','#2f6a45','#6a9a4a'][r()*3|0]); } },
  pista:b=>{ b.ret(0,0,TW,8,'#a8845a'); b.ret(0,8,TW,164,'#3b3850'); b.ret(0,8,TW,2,'#e8e2d0'); const r=sorteio(2); for(let i=0;i<340;i++) b.px(r()*470|0,12+r()*146|0,r()>.5?'#474460':'#312e44',5,1); for(let x=0;x<TW;x+=60) b.ret(x,62,34,4,'#ffd84a'); },
};
function camada(g,k,h,y,off){ const c=fundo('c_'+k,CAMADA[k],TW,h), x=-Math.round(((off%TW)+TW)%TW); g.drawImage(c,x,y); g.drawImage(c,x+TW,y); }

const BR=[-51.6,4.3,-50,1.8,-50.4,.2,-48.4,-.3,-47.8,-.7,-46,-1.1,-44.6,-1.8,-44.3,-2.8,-43,-2.4,-41.5,-2.9,-39.9,-2.9,-38.5,-3.7,-37.2,-4.7,-35.4,-5.1,-35,-6.5,-34.8,-7.5,-34.9,-8.6,-35.3,-9.3,-36,-10.1,-36.4,-10.5,-37.2,-11.4,-38.2,-12.8,-38.9,-13.8,-39,-15.5,-39.1,-17.2,-39.7,-18.5,-39.8,-19.7,-40.8,-21,-41,-22.1,-42,-22.95,-43.2,-23,-44.7,-23.3,-45.5,-23.8,-46.4,-24.1,-47.9,-25.1,-48.5,-25.9,-48.6,-27.2,-48.7,-28.5,-49.8,-29.4,-50.4,-30.8,-51.4,-31.8,-52.2,-32.4,-53.4,-33.7,-53.6,-32.5,-55.2,-31.3,-56,-30.9,-57.6,-30.2,-56.2,-28.7,-55,-27.7,-53.8,-27.1,-53.7,-26.2,-54.6,-25.6,-54.3,-24.1,-55.4,-23.9,-55.8,-22.4,-57.9,-22.1,-57.9,-20.3,-58.1,-19.7,-57.6,-18.1,-58.4,-17.2,-58.4,-16.3,-60.2,-16.2,-60.3,-14.5,-61.1,-13.5,-63,-12.6,-64.9,-12.2,-65.4,-10.5,-65.3,-9.8,-66.7,-9.9,-68.2,-11,-70.6,-11,-70.6,-9.5,-72.2,-10,-73.2,-9.4,-74,-7.5,-73.1,-6.4,-72.9,-5.2,-70.9,-4.4,-69.9,-4.3,-69.4,-1.4,-70,-.3,-69.2,.7,-69.8,1.1,-69.8,1.7,-67.9,1.8,-67.2,2.2,-66.9,1.2,-65.5,.8,-64,1.9,-63.4,2.3,-64.2,4.1,-62.8,3.7,-60.7,5.2,-59.9,4.5,-59.8,2.3,-58.9,1.3,-56.5,1.9,-54.5,2.3,-52.6,2.5];
const UF={
  MG:[-51,-20,-50.3,-18.6,-47.5,-18.2,-47.3,-16.2,-46,-15.2,-45.9,-14.9,-43.9,-14.4,-41.5,-15.5,-40,-16,-40.3,-17.5,-41,-18.6,-41.1,-20.2,-42.3,-21.8,-44.2,-22.4,-45.5,-22.6,-46.4,-22.8,-46.6,-21.8,-47.1,-21,-47.2,-20.1,-49.2,-20.2,-50,-19.9],
  BA:[-46.1,-12.9,-46.6,-11.6,-45.9,-10.3,-44.2,-10.6,-43,-9.5,-41.4,-8.7,-39.9,-8.7,-38.2,-9.3,-37.9,-10.6,-37.4,-11.5,-38.2,-12.8,-38.9,-13.8,-39,-15.5,-39.1,-17.2,-39.7,-18.3,-40.3,-17.5,-40,-16,-41.5,-15.5,-43.9,-14.4,-45.9,-14.9],
  SP:[-53.1,-22.5,-52,-21.3,-51,-20,-50,-19.9,-49.2,-20.2,-48,-20.1,-47.2,-20.1,-47.1,-21,-46.6,-21.8,-46.4,-22.8,-45.5,-22.6,-44.2,-22.7,-44.7,-23.3,-45.5,-23.8,-46.4,-24.1,-47.9,-25.1,-48.6,-24.7,-49.3,-24.6,-49.6,-23.8,-50,-22.9,-51.5,-22.7],
  PE:[-41.4,-8.7,-40.9,-8.2,-40.5,-7.5,-39.2,-7.7,-38,-7.8,-37.2,-7.4,-36.3,-7.8,-35.5,-7.4,-34.8,-7.55,-34.9,-8.6,-35.15,-8.9,-35.5,-8.85,-36.3,-8.9,-37,-9.2,-37.7,-8.9,-38.2,-9.3,-39.9,-8.7],
  AL:[-38.2,-9.3,-37.7,-8.9,-37,-9.2,-36.3,-8.9,-35.5,-8.85,-35.15,-8.9,-35.3,-9.3,-36,-10.1,-36.4,-10.5,-37.1,-9.9,-37.9,-9.6]};
const geo=(lo,la)=>[20+(lo+74.2)*5.05, 98+(5.3-la)*5.05];
const geoP=a=>{ const p=[]; for(let i=0;i<a.length;i+=2) p.push(geo(a[i],a[i+1])); return p; };
const ROTA=geoP([-46.6,-23.5,-45.6,-22.4,-43.9,-19.9,-41.9,-18.8,-41.5,-17.4,-40.8,-14.9,-39.1,-12.3,-37.3,-10.9,-35.75,-9.65,-35,-8.5]);
function naRota(u){ const L=[]; let T=0; for(let i=0;i+1<ROTA.length;i++){ const d=Math.hypot(ROTA[i+1][0]-ROTA[i][0],ROTA[i+1][1]-ROTA[i][1]); L.push(d); T+=d; } let s=u*T; for(let i=0;i<L.length;i++){ if(s<=L[i]||i===L.length-1){ const f=clamp(s/L[i]); return [lerp(ROTA[i][0],ROTA[i+1][0],f),lerp(ROTA[i][1],ROTA[i+1][1],f)]; } s-=L[i]; } }
FUNDO.madeira=b=>{ b.ret(0,0,240,460,'#6d4630'); const r=sorteio(5); for(let y=0;y<460;y+=26){ b.ret(0,y,240,2,'#4a2e20'); for(let i=0;i<14;i++) b.px(r()*220|0,y+4+r()*20|0,'#7f5439',12+r()*30|0,1); } };
FUNDO.mapa=b=>{ // folha do mapa
  b.ret(8,82,224,236,'#f0d9a4'); for(let i=0;i<4;i++) b.ret(8+i*56,82,28,236,i%2?'#ead09a':'#f3dfae'); b.ret(12,86,216,228,'#a9d6d8'); const r=sorteio(3); for(let i=0;i<70;i++) b.px(14+r()*205|0,90+r()*220|0,'#c4e6e4',6,1);
  b.so('#a9d6d8','#c4e6e4'); b.poly([[12,86],[60,86],[64,130],[26,160],[40,190],[104,240],[96,286],[120,314],[12,314]],'#dcc793'); b.poly([[60,86],[140,86],[150,116],[60,116]],'#dcc793'); b.so();
  const o=geoP(BR); b.poly(o.map(p=>[p[0]+2,p[1]+3]),'#6f9a8a'); b.poly(o,'#79b65c'); b.so('#79b65c'); for(let i=0;i<90;i++) b.px(r()*230|0,96+r()*200|0,r()>.5?'#8cc76a':'#68a650',3,1); b.so();
  b.poly(geoP(UF.MG),'#a5cf72').poly(geoP(UF.BA),'#b9d97c').poly(geoP(UF.SP),'#f2b84a').poly(geoP(UF.AL),'#e2c65a').poly(geoP(UF.PE),'#ff7f8a');
  for(let i=0;i<o.length;i++){ const p=o[i],q=o[(i+1)%o.length]; b.lin(...p,...q,1.2,'#33563a'); }
  for(const k in UF){ const q=geoP(UF[k]); for(let i=0;i<q.length;i++) b.lin(...q[i],...q[(i+1)%q.length],1,k==='SP'||k==='PE'?'#7a3524':'#5d8a4a'); }
  letra(b,'BRASIL',74,154,'#33563a',2); letra(b,'SP',142,240,'#5a2a1c'); b.push().move(204,286); for(let i=0;i<4;i++){ b.poly([[0,-15],[3,-3],[0,0]],'#8a3a2c'); b.poly([[0,-15],[-3,-3],[0,0]],'#d8604a'); b.gira(1.5708); } b.pop(); letra(b,'N',203,263,'#7a3524');
};
