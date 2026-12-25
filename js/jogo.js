const $=s=>document.querySelector(s), tela=$('#tela'), G=tela.getContext('2d'), palco=$('#palco');
const NOMES=['abraco','capacete','ela_andando_1','ela_andando_2','ela_chao','ela_feliz','ela_foto','ela_tropecando','ele_ajudando','ele_andando_1','ele_andando_2','ele_binoculo','ele_bolso','ele_carta','ele_entrega','ele_escrevendo','ele_moto','ele_sentado','moto'];
const I={}; const carrega=Promise.all(NOMES.map(n=>new Promise((ok,er)=>{ const i=I[n]=new Image(); i.onload=ok; i.onerror=()=>er(new Error('imagem '+n)); i.src='sprites/'+n+'.png'; })));
// personagem: (x,y) é o chão entre os pés
function P(g,n,x,y,flip,e=1){ g.save(); g.translate(Math.round(x),Math.round(y)); g.scale(flip?-e:e,e); g.drawImage(I[n],-64,-122); g.restore(); }
function anda(g,q,x,y,t,flip){ const f=Math.floor(t*6.5)%2; sombra(g,x,y,20); P(g,q+'_andando_'+(f+1),x,y-(Math.sin(t*20.4)>0?1:0),flip); }
function motoca(g,n,x,y,a=0,treme=0){ // (x,y): contato do pneu traseiro
  g.save(); g.translate(Math.round(x),Math.round(y-23+treme)); g.rotate(-a); g.drawImage(I[n],-26,-130); g.restore(); }
function cor2(g,x,y,r){ spr(g,x,y,40,40,20,20,b=>coracao(b,0,0,r)); }
function coracoes(g,t,x,y,n,larg,desde=0){ for(let i=0;i<n;i++){ const v=t-desde-i*.16; if(v<0) continue; const u=(v*.34)%1; g.globalAlpha=u>.75?(1-u)*4:1; cor2(g,x+Math.sin(i*2.4)*larg+Math.sin(v*3+i)*4, y-u*150, (4+i%4*1.8)*Math.min(1,u*8+.2)); } g.globalAlpha=1; }
function escurece(g,a,c='#140a28'){ g.globalAlpha=a; g.fillStyle=c; g.fillRect(0,0,W,H); g.globalAlpha=1; }
const placas=['SP','MG','BA','SE','AL','PE'];
function estrada(g,t,vel,emp){
  g.drawImage(fundo('ceu',b=>{ b.grad(0,290,['#3b2a78','#8a4a98','#e0708a','#ffa866','#ffe08a']); estrelas(b,40,110,9); nuvem(b,60,130,1.4,'#c0669a'); nuvem(b,190,165,1.1,'#ee8f86'); }),0,0);
  brilho(g,170,222,52,'#ffe9a0',.5); g.fillStyle='#fff3c0'; g.beginPath(); g.arc(170,222,21,0,7); g.fill();
  const d=t*vel; camada(g,'serra',120,176,d*.06); camada(g,'morro',120,204,d*.16); camada(g,'mato',70,236,d*.5);
  const px=260-((d*.8)%700), k=placas[Math.floor(d*.8/700)%6]; g.fillStyle='#6d727e'; g.fillRect(px+12,250,3,46); g.fillStyle='#f4f4f4'; g.fillRect(px,234,28,18); g.fillStyle='#1f7a4a'; g.fillRect(px+1,235,26,16); g.drawImage(fundo('pl_'+k,b=>letra(b,k,0,0,'#ffffff',2),16,10),px+7,238);
  camada(g,'pista',172,292,d);
  const a=emp?.42+Math.sin(t*2.6)*.09:0, sub=emp?suave(seg(t,.1,.9)):0, x=emp?62:44+Math.sin(t*1.1)*5;
  g.fillStyle='rgba(20,10,40,.35)'; g.fillRect(x-22,337,emp?70:150,4);
  motoca(g,'ele_moto',x,340,a*sub,Math.floor(t*18)%2);
  for(let i=0;i<4;i++){ const u=(t*2.2+i*.25)%1; g.globalAlpha=(1-u)*.5; g.fillStyle='#d8cfe0'; g.beginPath(); g.arc(x-24-u*34,330-u*9,2+u*6,0,7); g.fill(); } g.globalAlpha=1;
  g.fillStyle='rgba(255,255,255,.5)'; for(let i=0;i<7;i++){ const u=(t*(1.7+i*.13)+i*.37)%1; g.fillRect(250-u*330,(150+i*27),26+i%3*14,1); }
}
function binoculo(g,cena){ g.save(); g.translate(0,-62); cena(g); g.restore();
  const m=_fundos.masc||(()=>{ const c=document.createElement('canvas'); c.width=W;c.height=H; const x=c.getContext('2d'), im=x.createImageData(W,H); for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){ const r=Math.min(Math.hypot(X-76,Y-210),Math.hypot(X-164,Y-210)); if(r>75){ const o=(Y*W+X)*4; im.data[o+3]=255; im.data[o]=r<78?60:10; im.data[o+1]=r<78?60:8; im.data[o+2]=r<78?76:16; } } x.putImageData(im,0,0); return _fundos.masc=c; })(); g.drawImage(m,0,0);
  g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(116,210,9,1); g.fillRect(120,206,1,9); }
const praia=g=>g.drawImage(fundo('praia',FUNDO.praia),0,0);
function dedo(g,x,y){ spr(g,x,y,90,120,10,10,b=>{ b.lin(3,5,46,86,17,'#e8935c',26); b.lin(0,3,38,80,4,'#f4ad78'); b.ell(2,2,4.6,5.4,'#f8cbb0',-.45); }); }

const CENAS=[
 {id:'titulo',mus:'noite',capa:1,des(g,t){ g.drawImage(fundo('titulo',FUNDO.titulo),0,0); brilho(g,203,177,26,'#fff0a0',.35+Math.sin(t*2)*.15); sombra(g,110,366,48); P(g,'abraco',116,366); coracoes(g,t,116,250,5,26); }},
 {txt:'Era véspera de Natal em São Paulo, e eu só conseguia pensar numa coisa...',mus:'noite',des(g,t){ g.drawImage(fundo('quarto',FUNDO.quarto),0,0); luzinhas(g,0,240,82,10,14,t); g.drawImage(fundo('pinho',b=>pinheiro(b,40,100,92),84,104),160,226); P(g,'ele_sentado',86,307-(Math.sin(t*1.8)>.6?1:0));
    const u=suave(seg(t,1.2,1.8)); if(u>0){ g.fillStyle='#fff'; for(const [x,y,r] of [[112,196,2],[118,186,3.5],[132,168,16*u],[150,164,18*u],[166,169,14*u]]){ g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } if(u>.9) cor2(g,149,166,7+Math.sin(t*5)); } }},
 {txt:'...em você. Toda vez que olho sua foto, a saudade aperta mais um pouquinho.',mus:'noite',des(g,t){ g.drawImage(fundo('quarto',FUNDO.quarto),0,0); escurece(g,.62); const e=pulo(seg(t,0,.5)); g.save(); g.translate(120,214+Math.sin(t*1.5)*2); g.scale(Math.max(.05,e),Math.max(.05,e)); g.rotate(-.04);
    g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(-70,-84,146,178); g.fillStyle='#fdf8ec'; g.fillRect(-74,-88,146,178); g.fillStyle='#d8cdb4'; g.fillRect(-74,87,146,3); g.drawImage(fundo('ft',b=>{ b.grad(0,130,['#7cc8f0','#ffd9a8','#ff9f8a']); b.circ(96,34,12,'#fff3c0'); },130,130),-66,-80); g.drawImage(I.ela_foto,-65,-78); g.restore(); if(e>.95) cor2(g,121,286,7+Math.sin(t*4)); coracoes(g,t,120,170,6,92,.6); }},
 {txt:'Então peguei papel e caneta e escrevi uma cartinha pra você.',mus:'noite',ev:[[.3,'lapis']],des(g,t){ g.drawImage(fundo('escrita',FUNDO.escrita),0,0); luzinhas(g,0,240,84,9,12,t); brilho(g,210,196,90,'#ffcf7a',.35); P(g,'ele_escrevendo',120+(t<3&&Math.floor(t*9)%2?1:0),318,0,2); g.save(); g.beginPath(); g.rect(0,262,W,H); g.clip(); g.drawImage(fundo('mesa',FUNDO.mesa),0,48); g.restore(); g.save(); g.beginPath(); g.rect(190,220,50,92); g.clip(); g.drawImage(fundo('mesa',FUNDO.mesa),0,48); g.restore();
    for(let i=0;i<6;i++){ const u=(t*.4+i/6)%1; g.globalAlpha=1-u; cor2(g,152+Math.sin(i*2+t*2)*16,232-u*100,2.5+i%3); } g.globalAlpha=1; }},
 {txt:'Guardei a cartinha no bolso, com todo cuidado.',mus:'noite',ev:[[.3,'bolso']],des(g,t){ g.drawImage(fundo('escrita',FUNDO.escrita),0,0); luzinhas(g,0,240,84,9,12,t); P(g,'ele_bolso',120,388,0,2); brilho(g,102,354,20,'#ffd0dc',.4+Math.sin(t*4)*.2); coracoes(g,t,104,350,4,14,.4); }},
 {txt:'Capacete na cabeça...',corte:1,mus:'noite',ev:[[.75,'clac']],pronto:1,des(g,t){ g.drawImage(fundo('escrita',FUNDO.escrita),0,0); luzinhas(g,0,240,84,9,12,t); const u=seg(t,.1,.8), y=lerp(-230,0,u*u)+(u===1?Math.max(0,Math.sin(seg(t,.8,1)*3.14))*4:0); if(u<1) P(g,'ele_bolso',120,388,0,2); else { P(g,'ele_bolso',120,388,0,2); } P(g,'capacete',120,388+y,0,2); if(t>.8&&t<1.3){ g.fillStyle='#fff'; for(let i=0;i<8;i++){ const a=i*.785,r=62+(t-.8)*60; g.fillRect(120+Math.cos(a)*r,237+Math.sin(a)*r,3,3); } } }},
 {txt:'...peguei minha moto e fui. Próxima parada: você.',mus:'noite',ev:[[2.1,'motor']],pronto:2.2,des(g,t){ g.drawImage(fundo('garagem',FUNDO.garagem),0,0); luzinhas(g,0,112,154,7,8,t); brilho(g,205,172,42,'#ffe9a0',.35); g.fillStyle='rgba(10,5,30,.4)'; g.fillRect(56,337,152,4);
    const x=lerp(-30,84,seg(t,0,1.5)); if(t<1.5){ motoca(g,'moto',72,340); anda(g,'ele',x,340,t); } else { const l=t>2.1?Math.floor(t*20)%2:0; motoca(g,'ele_moto',72,340-Math.sin(seg(t,1.5,1.8)*3.14)*10,0,l); if(t>2.1){ g.globalAlpha=.28; g.fillStyle='#fff3b0'; g.beginPath(); g.moveTo(196,284); g.lineTo(240,262); g.lineTo(240,345); g.closePath(); g.fill(); g.globalAlpha=1; for(let i=0;i<4;i++){ const u=(t*1.4+i*.25)%1; g.globalAlpha=(1-u)*.6; g.fillStyle='#d8cfe0'; g.beginPath(); g.arc(50-u*30,326-u*12,2+u*7,0,7); g.fill(); } g.globalAlpha=1; } } }},
 {txt:'Peguei a estrada e fui voando!',mus:'sinos',ev:[[0,'passa']],des(g,t){ estrada(g,t,330,0); }},
 {txt:'Mas toda viagem boa precisa da música certa...',cel:1,mus:'sinos',pronto:2.6,ev:[[1.5,'clique'],[1.55,()=>Yt.toca()]],des(g,t){
    g.drawImage(fundo('ceu',b=>0),0,0); g.fillStyle='#5a4a7a'; g.beginPath(); g.moveTo(0,205); g.lineTo(50,180); g.lineTo(105,204); g.lineTo(170,172); g.lineTo(240,206); g.lineTo(240,230); g.lineTo(0,230); g.fill(); g.fillStyle='#3d6a45'; g.fillRect(0,206,W,260); g.fillStyle='#3b3850'; g.beginPath(); g.moveTo(112,206); g.lineTo(128,206); g.lineTo(300,460); g.lineTo(-60,460); g.fill();
    for(let i=0;i<9;i++){ const u=((i/9+t*1.1)%1), z=u*u*u; g.fillStyle='#ffd84a'; g.fillRect(120-z*8,206+z*254,1+z*16,1+z*36); for(const s of [-1,1]){ g.fillStyle='#e8e2d0'; g.fillRect(120+s*(14+z*210),206+z*254-z*46,1+z*5,1+z*46); } }
    const v=Math.round(Math.sin(t*23)*.8); g.save(); g.translate(0,v); g.drawImage(fundo('guidao',b=>{ b.cam([[-6,322],[40,306],[84,330],[156,330],[200,306],[246,322]],9,'#2b2d37'); b.lin(-8,324,34,309,15,'#14151a').lin(248,324,206,309,15,'#14151a'); b.lin(34,300,30,250,3,'#2b2d37').lin(206,300,210,250,3,'#2b2d37'); b.ell(26,242,21,13,'#23242c').ell(214,242,21,13,'#23242c'); b.ell(26,242,17,10,'#e58a7a').ell(214,242,17,10,'#e58a7a'); b.ret(108,318,24,40,'#3a3d48'); b.borda('#0c0c12');
      b.poly([[50,100],[190,100],[196,106],[196,336],[190,342],[50,342],[44,336],[44,106]],'#15161c'); b.lin(46,108,46,334,1.4,'#565b6a'); b.ret(50,108,140,226,'#241a3a'); b.grad(108,334,['#5a2f7a','#2a1a48'],50,190); b.ret(110,103,20,2,'#3a3d48'); }),0,0);
      const tc=Yt.tocando||(t>1.6&&Math.floor(t*2)%2); g.drawImage(fundo('cel_txt',b=>{ letra(b,'HEAVEN CAN WAIT',61,250,'#ffffff',2); letra(b,'MICHAEL JACKSON',90,265,'#c9a8e8'); b.ret(62,279,116,3,'#7a5a9a'); }),0,0); g.fillStyle='#ff6f9a'; g.fillRect(62,279,Math.round(14+Math.min(80,Math.max(0,t-1.6)*1.5)),3);
      g.fillStyle='#fff'; g.beginPath(); g.arc(120,305,14,0,7); g.fill(); g.fillStyle='#5a2f7a'; if(tc){ g.fillRect(114,299,4,12); g.fillRect(122,299,4,12); } else { g.beginPath(); g.moveTo(115,297); g.lineTo(128,305); g.lineTo(115,313); g.fill(); } g.restore();
    if(t<2.3){ const u=t<1.5?suave(seg(t,.5,1.5)):1-seg(t,1.7,2.2); dedo(g,lerp(210,122,u),lerp(400,306,u)); }
    if(Yt.local) cor2(g,120,178,15+Math.sin(t*5)*1.5);
    if(Yt.tocando) for(let i=0;i<4;i++){ const u=(t*.5+i/4)%1; g.globalAlpha=1-u; cor2(g,i%2?214:26,210-u*90,4+i); } g.globalAlpha=1; }},
 {txt:'E claro que teve grau no caminho!',ev:[[.1,'motor']],des(g,t){ estrada(g,t,430,1); }},
 {txt:'De São Paulo até Porto de Galinhas. Longe? Por você, é logo ali.',ev:[[0,'papel'],[4.6,'coracao']],pronto:4.6,des(g,t){ g.drawImage(fundo('madeira',FUNDO.madeira),0,0); const a=suave(seg(t,0,.7)), w=Math.max(8,Math.round(228*a)), m=fundo('mapa',FUNDO.mapa); g.fillStyle='rgba(20,8,10,.4)'; g.fillRect(124-w/2,88,w,238); g.drawImage(m,6,80,228,240,120-w/2,80,w,240); if(a<1) return;
    const u=suave(seg(t,.9,4.5)); for(let k=0;k<=u;k+=.018){ const p=naRota(k); g.fillStyle='#fff'; g.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,3,3); g.fillStyle='#d0323f'; g.fillRect(Math.round(p[0]),Math.round(p[1]),2,2); }
    const f=ROTA[ROTA.length-1], o=ROTA[0]; g.fillStyle='#5a2a1c'; g.fillRect(o[0]-2,o[1]-2,5,5); g.fillStyle='#ffd84a'; g.fillRect(o[0]-1,o[1]-1,3,3); cor2(g,f[0],f[1]-8+Math.sin(t*5)*2,u===1?9+Math.sin(t*6):6);
    if(u<1){ const p=naRota(u); g.save(); g.translate(Math.round(p[0]),Math.round(p[1])-8+(Math.floor(t*12)%2)); g.drawImage(I.ele_moto,-17,-24,35,32); g.restore(); } else coracoes(g,t,f[0],f[1]-10,5,12,4.5); }},
 {txt:'Cheguei! Subi num lugar bem alto e peguei o binóculo pra te procurar...',pronto:1.2,des(g,t){ g.drawImage(fundo('mirante',FUNDO.mirante),0,0); g.save(); g.translate(8,0); g.drawImage(I.moto,-46,188,127,117); g.restore(); P(g,'ele_binoculo',112,306-(Math.sin(t*2)>.7?1:0)); if(t>.8&&Math.sin(t*3)>-.2){ g.fillStyle='#fff'; g.fillRect(151,214,1,9); g.fillRect(147,218,9,1); } }},
 {txt:'Olha ela ali, passeando na praia! Que linda...',pronto:2.4,des(g,t){ binoculo(g,g=>{ praia(g); const x=Math.min(116,24+t*30); if(x<116) anda(g,'ela',x,322,t); else { sombra(g,x,322,20); P(g,'ela_feliz',x,322); } }); if(t>2) coracoes(g,t,120,150,4,40,2); }},
 {txt:'Eita! Tropeçou na calçada!',corte:1,ev:[[.6,'tombo']],pronto:1.6,des(g,t){ binoculo(g,g=>{ if(t>1.05&&t<1.35) g.translate(0,Math.floor(t*30)%2*2); praia(g); g.fillStyle='#a89878'; g.fillRect(134,318,9,4); g.fillStyle='#fff4d8'; g.fillRect(134,317,9,1); if(t<.6) anda(g,'ela',116+t*22,322,t);
      else if(t<1.1){ const u=seg(t,.6,1.1); g.save(); g.translate(lerp(129,146,u),322-60-Math.sin(u*3.14)*13); g.rotate(u*.5); P(g,'ela_tropecando',0,60); g.restore(); }
      else { sombra(g,142,322,36); P(g,'ela_chao',142,327); for(let i=0;i<6;i++){ const u=seg(t,1.1,1.8); if(u<1){ g.globalAlpha=1-u; g.fillStyle='#fff0cf'; g.beginPath(); g.arc(142+(i-2.5)*(12+u*12),320-u*8,5-u*3,0,7); g.fill(); } } g.globalAlpha=1; for(let i=0;i<3;i++){ const a=t*4+i*2.1; g.fillStyle='#ffe04a'; const x=Math.round(136+Math.cos(a)*30), y=Math.round(226+Math.sin(a)*7); g.fillRect(x-2,y,5,1); g.fillRect(x,y-2,1,5); } } }); }},
 {txt:'Calma, amor! Vem cá que eu te ajudo.',ev:[[2.1,'brilho']],pronto:2.4,des(g,t){ praia(g); const x=lerp(280,182,suave(seg(t,0,1.3))); if(t<2){ sombra(g,86,322,36); P(g,'ela_chao',86,327); } else { sombra(g,96,322,20); P(g,'ela_feliz',96,322-Math.sin(seg(t,2,2.35)*3.14)*9); }
    if(t<1.3) anda(g,'ele',x,322,t*1.4,1); else { sombra(g,x,322,20); P(g,'ele_ajudando',x,322,1); } if(t>2.2) coracoes(g,t,138,230,3,12,2.2); }},
 {txt:'Que saudade eu estava desse abraço...',corte:1,ev:[[.1,'coracao'],[1.2,'coracao']],pronto:1.2,des(g,t){ praia(g); brilho(g,122,262,96,'#ffd0dc',.4); sombra(g,122,322,40); const s=1+Math.sin(seg(t,0,.3)*3.14)*.05; P(g,'abraco',122,322,1,s); coracoes(g,t,122,250,18,74); }},
 {txt:'Ah! Trouxe uma coisinha pra você...',corte:1,ev:[[.9,'brilho']],pronto:1.4,des(g,t){ praia(g); sombra(g,72,322,20); P(g,'ela_feliz',72,322); sombra(g,172,322,20); if(t<.8) P(g,'ele_andando_2',172,322,1); else { P(g,'ele_entrega',172,322,1); const k=128; brilho(g,k,267,24,'#fff3b0',.5+Math.sin(t*5)*.2); P(g,'ele_entrega',172,322,1); g.fillStyle='#fff'; for(let i=0;i<5;i++){ const a=t*1.5+i*1.256, X=Math.round(k+Math.cos(a)*20), Y=Math.round(267+Math.sin(a)*16); if(Math.sin(t*7+i*2)>0){ g.fillRect(X-1,Y,3,1); g.fillRect(X,Y-1,1,3); } } } }},
 {txt:'É pra você, meu amor.',foco:[128,267],botao:'Abrir carta',ev:[[.3,'coracao']],pronto:1,des(g,t){ g.drawImage(fundo('pov',FUNDO.pov),0,0); coracoes(g,t,120,210,8,96); const y=386+Math.round(Math.sin(t*1.8)); P(g,'ele_carta',120,y,0,2); const X=91,Y=y-244+186; if(Math.sin(t*3)>.2){ g.fillStyle='#fff'; g.fillRect(X+22,Y-10,1,9); g.fillRect(X+18,Y-6,9,1); } }},
 {carta:1,mus:'noite',ev:[[0,'papel'],[1,'brilho']],des(g,t){ g.drawImage(fundo('pov',FUNDO.pov),0,0); escurece(g,.45); const e=pulo(seg(t,0,.5)), ab=seg(t,.6,1.1), s=suave(seg(t,1,1.6)); spr(g,120,260,240,300,120,170,b=>{ if(ab>.5&&s>0) b.ret(-58,-36-s*80,116,80,'#fffaf0'); envelope(b,0,0,140*Math.max(.1,e),88*Math.max(.1,e),0,ab); if(ab>.5&&s>0){ b.poly([[-70,-44],[0,2],[70,-44],[70,44],[-70,44]],'#fbefd6'); b.lin(-69,-43,0,2,1,'#c9ad80').lin(69,-43,0,2,1,'#c9ad80'); } }); coracoes(g,t,120,240,8,90,.8); }},
 {final:1,des(g,t){ const m=Fim.seg; g.drawImage(fundo('noite',FUNDO.noite),0,0); for(let i=0;i<26;i++){ const x=(i*53+17)%236, y=(i*37+11)%250, k=Math.sin(t*2+i*1.7); if(k>.5){ g.fillStyle='#fff'; g.fillRect(x-1,y,3,1); g.fillRect(x,y-1,1,3); } }
    const e=(t%7)/.9; if(e<1){ g.fillStyle='#fff'; for(let i=0;i<16;i++){ g.globalAlpha=(1-i/16)*(1-e); g.fillRect(Math.round(30+e*150-i*3),Math.round(40+e*60-i*1.2),2,1); } g.globalAlpha=1; }
    luzinhas(g,30,240,284,16,11,t); brilho(g,128,370,80,'#ffb0c8',.3); sombra(g,128,436,40); P(g,'abraco',128,436-(Math.sin(t*1.6)>.5?1:0)); coracoes(g,t,128,350,6,46); if(m>=MUSICA2.isYou) coracoes(g,m-MUSICA2.isYou,120,420,20,112); }},
];

// ---------- cena final: frases no céu e polaroides, no tempo da música ----------
const Fim={ seg:0,
  prepara(){ const c=$('#pol'); if(this.ok) return; this.ok=true; const f=(FOTOS.length?FOTOS:['']).map(x=>x?'polaroides/'+x:''); let r=f.slice(1); while(r.length&&r.length<9) r=r.concat(f.slice(1)); this.pas=r.map(s=>this.faz(s,c)); this.um=this.faz(f[0],c); this.um.classList.add('um'); const l=document.createElement('b'); l.textContent=FINAL.foto; this.um.append(l); $('#amor').textContent=FINAL.amor; },
  faz(s,c){ const d=document.createElement('div'); d.className='pola'; if(s){ const i=new Image(); i.src=s; i.alt=''; d.append(i); } else { const k=document.createElement('canvas'); k.width=k.height=110; const x=k.getContext('2d'); x.drawImage(fundo('praia',FUNDO.praia),-65,-215); P(x,'abraco',55,108,1); d.append(k); } c.append(d); return d; },
  comeca(){ this.prepara(); this.seg=0; this.ta=0; this.base=null; this.lin=-1; this.vol=100; this.acabou=false; this.livre=false; $('#final').hidden=false; $('#final').className=''; for(const q of ['#amor','#denovo','#segue','#pix']) $(q).hidden=true; $('#pol').hidden=false; this.pix=0; $('#ceu').className=''; for(const d of [...this.pas,this.um]) d.style.opacity=0; Yt.toca(MUSICA2); },
  relogio(t){ const a=agora(); if(this.livre) return MUSICA2.inicio+a-this.livre; if(this.base&&MUSICA2.audio&&MUSICA2.audio.el.ended) return this.seg+(a-this.ua); // áudio acabou: a cena continua
    // sem vídeo: segue sozinho
    if(Yt.tocando&&Yt.m===MUSICA2){ const s=Yt.p.getCurrentTime(); if(!this.base||Math.abs(this.base[0]+a-this.base[1]-s)>.12) this.base=[s,a]; return this.base[0]+a-this.base[1]; }
    if(this.acabou) return this.seg+(a-this.ua); if(Yt.anuncio) this.ta=t; if(!this.base&&(Yt.erro||t-(this.ta||0)>25)){ this.livre=a; Som.toca('noite'); $('#dica').hidden=true; } if(this.base) this.base=[this.seg,a]; return this.seg||MUSICA2.inicio; },
  passo(t){ if(this.pix) return; if(!this.acabou) $('#radio').className=this.base||this.livre?'mini baixo':'cel'; const s=this.seg=this.relogio(t); this.ua=agora();
    let k=-1; LEGENDA.forEach((l,i)=>{ if(s+.3>=l.t) k=i; }); /* começa um pouco antes, para estar inteira na hora */ const u=s-MUSICA2.isYou, n=this.pas.length, viaja=3.6, D=n?clamp(n*.42,4,12):.8;
    if(k!==this.lin){ this.lin=k; const c=$('#ceu'); c.className=''; setTimeout(()=>{ if(this.lin!==k||k<0) return; $('#en').textContent=LEGENDA[k].en; $('#pt').textContent=LEGENDA[k].pt; c.className=(LEGENDA[k].en?'duas ':'')+'on'+(k===LEGENDA.length-1?' voce':''); },k?130:0); }
    if(u>D+.6) $('#ceu').className=''; if(u<0) return; const H=palco.clientHeight, L=palco.clientWidth;
    this.pas.forEach((d,i)=>{ const v=(u-i*D/n)/viaja; if(v<=0||v>=1){ d.style.opacity=0; return; } const col=[.5,.2,.8,.36,.66][i%5]; d.style.opacity=1; d.style.transform=`translate(${L*col+Math.sin(v*4+i)*L*.04}px,${lerp(H*1.32,-H*.32,v)}px) translate(-50%,-50%) rotate(${Math.sin(v*3+i*2)*9}deg)`; });
    const w=seg(u,D+(n?1.2:0),D+(n?3.4:2)); if(w>0){ const q=1-Math.pow(1-w,3); this.um.style.opacity=1; this.um.style.transform=`translate(${L/2}px,${lerp(H*1.5,H*.43,q)}px) translate(-50%,-50%) rotate(${lerp(14,-2.5,q)}deg)`; $('#final').classList.add('escuro'); }
    if(w>=1){ $('#amor').hidden=false; if(!this.acabou){ this.vol-=1; if(Yt.pronto&&!this.livre) Yt.p.setVolume(Math.max(0,this.vol)); if(this.vol<=0||this.livre){ this.acabou=true; if(!this.livre) Yt.para(); $('#segue').hidden=false; $('#radio').className=''; } } } }
};

// ---------- música do celular (player oficial do YouTube) ----------
const Yt={ yp:null,yok:false,tocando:false,quer:false,erro:false,m:MUSICA,v:MUSICA.video,
  get p(){ return this.m.audio||this.yp; }, get pronto(){ return !!this.m.audio||this.yok; }, get local(){ return !!this.m.audio; },
  // Procura as gravações: voz/voz01 e voz/voz02 (site e computador); no computador, também a pasta musicas/
  async procura(m,nome){ const casa=/^(localhost|127\.0\.0\.1|)$/.test(location.hostname), L=['mp3','m4a','mp4','ogg','wav'].map(e=>`voz/${nome}.${e}`); if(casa) L.push(m.arquivo);
    const T=await Promise.all(L.map(u=>fetch(u,{method:'HEAD',cache:'no-cache'}).then(r=>r.ok,()=>false))), u=L[T.indexOf(true)]; if(!u) return;
    const b=await (await fetch(u)).blob(), a=new Audio(); a.preload='auto'; a.src=URL.createObjectURL(b); // carregado inteiro, para poder começar no meio
    if(!await new Promise(k=>{ a.onloadedmetadata=()=>k(true); a.onerror=()=>k(false); setTimeout(()=>k(a.readyState>0),8000); })) return;
    a.onplaying=()=>{ if(this.m===m){ this.tocando=true; Som.toca(null); $('#dica').hidden=true; } }; a.onpause=()=>{ if(this.m===m) this.tocando=false; }; a.onended=()=>{ if(this.m===m&&this.quer&&m===MUSICA) this.toca(m); };
    m.audio={ el:a, playVideo:()=>a.play().catch(()=>{}), pauseVideo:()=>a.pause(), seekTo:s=>{ a.currentTime=s; }, getCurrentTime:()=>a.currentTime, getPlayerState:()=>a.paused?2:1, setVolume:v=>{ a.volume=v/100; }, mute:()=>{ a.muted=true; }, unMute:()=>{ a.muted=false; } };
    if(m===MUSICA) m.inicio=LOCAL.inicio1; else { m.inicio=LOCAL.inicio2; LEGENDA.forEach((l,i)=>{ l.t=LOCAL.t[i]??l.t; }); m.isYou=LOCAL.isYou||LEGENDA[LEGENDA.length-1].t; await legendaLocal(casa); } },
  busca(){ return this.b||(this.b=Promise.all([this.procura(MUSICA,'voz01'),this.procura(MUSICA2,'voz02')]).catch(()=>{})); },
  // o iPhone só deixa tocar depois um áudio que já foi acionado num toque
  libera(){ for(const m of [MUSICA,MUSICA2]) if(m.audio){ const a=m.audio.el; if(a.paused&&!a.solto){ a.solto=1; a.muted=true; const q=a.play(); a.pause(); a.muted=Som.mudo; q&&q.catch(()=>{}); } } },
  async cria(){ this.libera(); await this.busca(); if(this.s||(MUSICA.audio&&MUSICA2.audio)) return; const m0=MUSICA.audio?MUSICA2:MUSICA; this.v=m0.video;
    window.onYouTubeIframeAPIReady=()=>{ this.yp=new YT.Player('yt',{videoId:m0.video,playerVars:{start:m0.inicio,playsinline:1,rel:0,controls:1,fs:0},events:{onReady:()=>{ this.yok=true; if(this.quer&&!this.m.audio) this.toca(this.m); },onStateChange:e=>{ if(this.m.audio) return; const era=this.tocando; this.tocando=e.data===1||(e.data===3&&era); if(e.data===1){ Som.toca(null); $('#dica').hidden=true; } if(e.data===0&&this.quer) this.toca(this.m); },onError:()=>{ const m=this.m.audio?m0:this.m, r=m.reserva&&m.reserva.shift(); if(r){ m.video=r; if(this.quer&&!this.m.audio) this.toca(this.m); else { this.v=r; this.yp.cueVideoById({videoId:r,startSeconds:m.inicio}); } return; } if(!this.m.audio){ this.erro=true; $('#dica').hidden=true; } }}}); };
    this.s=document.createElement('script'); this.s.src='https://www.youtube.com/iframe_api'; document.head.append(this.s); },
  toca(m=MUSICA){ this.quer=true; if(this.m!==m){ if(this.pronto) this.p.pauseVideo(); this.tocando=false; this.erro=false; } this.m=m; palco.classList.toggle('local',!!m.audio);
    if(this.pronto){ if(!m.audio&&this.v!==m.video){ this.v=m.video; this.p.loadVideoById({videoId:m.video,startSeconds:m.inicio}); } else { this.p.seekTo(m.inicio,true); this.p.playVideo(); } this.p.setVolume(100); if(Som.mudo) this.p.mute(); }
    setTimeout(()=>{ if(this.quer&&!this.tocando&&!this.erro&&this.m===m&&(CENAS[n].cel||CENAS[n].final)) $('#dica').hidden=false; },3500); },
  // durante um anúncio o tempo anda, mas o vídeo ainda não está "tocando"
  olha(){ if(!this.pronto||!this.quer) return; const s=this.p.getCurrentTime(), a=agora(); if(s!==this.us&&this.p.getPlayerState()!==1){ if(this.us!==undefined&&s>0) this.anda=a; } this.us=s; this.anuncio=!this.tocando&&a-(this.anda||-9)<3; $('#dica').textContent=this.anuncio?'A música já vai começar... ♥':this.m.audio?'Toque na tela pra ouvir ♪':'Toque no ▶ do vídeo pra tocar'; },
  para(){ this.quer=false; if(this.pronto) this.p.pauseVideo(); } };

// Lê voz/legenda.txt (ou musicas/legenda.txt no computador), usada junto com a voz02 (tempo hh:mm:ss:quadro, depois linhas em português e inglês)
function leLegenda(x){ const B=[]; for(const l of x.replace(/^\uFEFF/,'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean)){ const m=l.match(/^(\d+):(\d+):(\d+)[:;.,](\d+)$/); if(m) B.push({t:+m[1]*3600+ +m[2]*60+ +m[3]+ +m[4]/30,l:[]}); else if(B.length) B[B.length-1].l.push(l); }
  const R=[]; B.forEach((b,i)=>{ const n=Math.ceil(b.l.length/2), fim=B[i+1]?B[i+1].t:b.t+4; for(let k=0;k<n;k++) R.push({t:b.t+(fim-b.t)*k/n,pt:b.l[k*2],en:b.l[k*2+1]||''}); }); return R; }
async function legendaLocal(casa){ for(const u of casa?['musicas/legenda.txt','voz/legenda.txt']:['voz/legenda.txt']) try{ const r=await fetch(u,{cache:'no-cache'}); if(!r.ok) continue; const L=leLegenda(await r.text());
  if(L.length){ LEGENDA.splice(0,LEGENDA.length,...L); MUSICA2.isYou=L[L.length-1].t; return; } }catch(e){} }

// ---------- motor das cenas ----------
let n=0,t0=0,evs=0,letras=0,trans=null,congela=null,ult=0; const agora=()=>performance.now()/1000;
const cx=$('#caixa'),tx=$('#texto'),seta=$('#seta'),bt=$('#botao');
function entra(k){ n=k; t0=agora(); evs=0; letras=0; const c=CENAS[n];
  $('#capa').hidden=!c.capa; cx.hidden=!c.txt; tx.textContent=''; seta.hidden=true; bt.hidden=true; $('#papel').hidden=true; $('#dica').hidden=true;
  $('#radio').className=c.cel?'cel':(c.final?'mini baixo':Yt.quer&&n>8&&!c.carta?'mini':''); $('#final').hidden=true;
  if(c.carta) Yt.para(); if(c.final){ Som.toca(null); Fim.comeca(); } else Som.toca(Yt.tocando&&!c.carta?null:(c.mus||(Yt.erro?'sinos':null))); }
function vai(k){ if(trans) return; if(CENAS[k].corte){ entra(k); return; } trans={t:agora(),k,f:CENAS[k].foco||[120,230],m:false}; }
function pronto(){ const c=CENAS[n]; return agora()-t0>=(c.pronto||.4); }
function avanca(){ const c=CENAS[n]; if(trans||c.capa||c.carta||c.final) return; if(letras<c.txt.length){ letras=c.txt.length; return; } if(!pronto()||c.botao) return; Som.fx('clique'); vai(n+1); }
function quadro(){ requestAnimationFrame(quadro); const a=agora(); if(a-ult<1/40) return; const dt=a-ult; ult=a; const c=CENAS[n], t=congela??(a-t0);
  G.imageSmoothingEnabled=false; c.des(G,t);
  while(c.ev&&evs<c.ev.length&&t>=c.ev[evs][0]&&congela===null){ const f=c.ev[evs++][1]; typeof f==='function'?f():Som.fx(f); }
  if(c.txt&&!trans){ const L=c.txt.length; if(letras<L){ const v=letras; letras=Math.min(L,letras+Math.min(dt,1.5)*36); if((v|0)%3===0&&(v|0)!==(letras|0)) Som.fx('letra'); } const s=c.txt.slice(0,Math.floor(letras)); if(tx.textContent!==s) tx.textContent=s; const ok=letras>=L&&pronto(); if(c.botao) bt.hidden=!ok; else seta.hidden=!ok; }
  if(c.final&&!trans) Fim.passo(t);
  if(c.carta&&t>1.7&&$('#papel').hidden&&!trans) $('#papel').hidden=false;
  if(trans){ const u=(a-trans.t)/.45, r=u<1?(1-suave(clamp(u)))*280:suave(clamp(u-1.1))*280; if(u>=1&&!trans.m){ trans.m=true; entra(trans.k); CENAS[n].des(G,0); } if(trans.m) t0=Math.max(t0,a-.25*clamp(u-1)); G.fillStyle='#0d0818'; G.beginPath(); G.rect(0,0,W,H); G.arc(...trans.f,Math.max(0,r),0,7,true); G.fill(); if(u>2.1) trans=null; }
}
function ajusta(){ if(document.activeElement===$('#pinput')) return; const w=innerWidth,h=innerHeight,s=Math.min(w/W,h/400), vis=Math.min(H,h/s); palco.style.width=W*s+'px'; palco.style.height=vis*s+'px'; palco.style.setProperty('--s',s+'px'); }
setInterval(()=>Yt.olha(),700); addEventListener('resize',ajusta); $('#pinput').addEventListener('blur',()=>setTimeout(ajusta,300)); ajusta();
palco.addEventListener('click',e=>{ if(n) Yt.libera(); if(Yt.m.audio&&Yt.quer&&!Yt.tocando&&!Yt.m.audio.el.ended&&Yt.p.getPlayerState()!==1) Yt.p.playVideo(); if(!e.target.closest('button,#papel,#radio')) avanca(); });
addEventListener('keydown',e=>{ if((e.key===' '||e.key==='Enter')&&!/BUTTON|INPUT/.test(e.target.tagName)){ e.preventDefault(); avanca(); } });
$('#comecar').onclick=()=>{ Som.liga(); Yt.cria(); Som.fx('clique'); vai(1); };
bt.onclick=()=>{ Som.fx('clique'); vai(n+1); };
$('#denovo').onclick=()=>vai(0);
// ---------- bênção da chave Pix: o que ela digita só aparece na tela, não é salvo nem enviado ----------
(()=>{ const b=new Buf(60,84); b.move(30,40); const p='#f0a06a',s='#cf7a4c',l='#ffc08e';
  b.ret(-13,28,26,18,'#75836b'); b.ret(5,28,8,18,'#5b6853'); b.ret(-9,18,18,12,p);
  b.poly([[-14,-4],[14,-4],[15,12],[9,21],[-9,21],[-15,10]],p); for(const [x,h] of [[-10.5,-22],[-3.5,-28],[3.5,-27],[10.5,-20]]) b.lin(x,0,x*1.12,h,6.4,p,5.6); b.lin(-13,10,-24,-4,7,p,5.4);
  b.so(p); b.poly([[9,-4],[16,-4],[16,14],[8,22],[5,18],[10,10]],s); b.lin(-8,6,7,3,1,s); b.lin(-7,11,6,10,1,s); for(const x of [-7,0,7]) b.lin(x,-20,x,-5,1,s); b.ell(-7,14,4,3,l); b.so(); b.borda();
  const c=$('#mao'); c.width=60; c.height=84; c.getContext('2d').drawImage(b.fim(),0,0); })();
const espera=ms=>new Promise(r=>setTimeout(r,ms));
$('#segue').onclick=()=>{ Som.fx('clique'); Fim.pix=1; $('#pol').hidden=$('#amor').hidden=$('#segue').hidden=true; $('#ceu').className=''; $('#pix').hidden=$('#pform').hidden=false; $('#pbencao').hidden=$('#pfrase').hidden=true; $('#pinput').value=''; $('#pchave').textContent=''; Som.toca('noite'); };
$('#pform').onsubmit=async e=>{ e.preventDefault(); const v=$('#pinput').value.trim(); if(!v){ $('#pinput').focus(); return; } $('#pinput').blur(); $('#pinput').value='';
  $('#pchave').textContent=v; $('#pform').hidden=true; $('#pbencao').hidden=$('#pfrase').hidden=false; const m=$('#mao'), f=$('#pfrase'), q=$('#pcartao'); q.classList.remove('ok'); m.className='centro';
  const B=FINAL.bencao; f.textContent=B[0]; await espera(2300);
  for(const [i,k] of [[1,'dir'],[2,'esq'],[3,'cima']]){ m.className=k; f.textContent=B[i]; Som.fx('brilho'); await espera(i===3?2600:1700); }
  m.className='centro fim'; q.classList.add('ok'); f.textContent=FINAL.pronto; Som.fx('coracao'); await espera(1500); if(CENAS[n].final&&Fim.pix) $('#denovo').hidden=false; };
$('#ppedido').textContent=FINAL.pedido;
$('#continua').onclick=()=>{ Som.fx('brilho'); vai(n+1); };
$('#som').onclick=e=>{ const v=!Som.mudo; Som.silencia(v); if(Yt.pronto) v?Yt.p.mute():Yt.p.unMute(); $('#som').classList.toggle('mudo',v); $('#som').setAttribute('aria-pressed',v); };
document.addEventListener('visibilitychange',()=>{ if(!Som.ctx) return; document.hidden?Som.ctx.suspend():Som.ctx.resume(); });
for(const [k,x] of CARTA){ const e=document.createElement({h:'h2',s:'h3'}[k]||'p'); e.className='c-'+k; e.textContent=x; $('#cx').append(e); }
Yt.busca();
carrega.then(()=>{ entra(0); $('#carregando').remove(); quadro(); }).catch(e=>{ $('#carregando').textContent='Não consegui carregar as imagens. Recarregue a página.'; console.error(e); });
