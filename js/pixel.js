// Mini "pincel" de pixel art: tudo é desenhado sem suavização, pixel por pixel.
const _cc = new Map();
function cor(h){ // '#rrggbb' -> ABGR
  if (typeof h === 'number') return h;
  let v = _cc.get(h);
  if (v === undefined){
    if (h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];
    const n = parseInt(h.slice(1), 16);
    v = ((255<<24) | ((n&255)<<16) | (n&0xff00) | (n>>16)) >>> 0;
    _cc.set(h, v);
  }
  return v;
}
function mistura(a, b, t){
  const p = parseInt(a.slice(1),16), q = parseInt(b.slice(1),16);
  const f = s => Math.round(((p>>s)&255) + (((q>>s)&255)-((p>>s)&255))*t);
  return '#' + ((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1);
}
const clamp = (v,a=0,b=1) => v<a?a:v>b?b:v;
const lerp = (a,b,t) => a+(b-a)*t;
const seg = (t,a,b) => clamp((t-a)/(b-a));
const suave = t => t*t*(3-2*t);
const pulo = t => { const s=1.9; t-=1; return t*t*((s+1)*t+s)+1; };
function sorteio(seed){ return () => { seed = (seed*16807)%2147483647; return (seed&0xfffff)/0x100000; }; }
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);

class Buf {
  constructor(w,h){
    this.w=w; this.h=h;
    this.cv=document.createElement('canvas'); this.cv.width=w; this.cv.height=h;
    this.cx=this.cv.getContext('2d');
    this.im=this.cx.createImageData(w,h);
    this.d=new Uint32Array(this.im.data.buffer);
    this.m=[1,0,0,1,0,0]; this.st=[]; this.only=null;
  }
  limpa(){ this.d.fill(0); this.m=[1,0,0,1,0,0]; this.st.length=0; this.only=null; return this; }
  push(){ this.st.push(this.m.slice()); return this; }
  pop(){ this.m=this.st.pop(); return this; }
  _mul(a,b,c,d,e,f){ const m=this.m;
    this.m=[m[0]*a+m[2]*b, m[1]*a+m[3]*b, m[0]*c+m[2]*d, m[1]*c+m[3]*d, m[0]*e+m[2]*f+m[4], m[1]*e+m[3]*f+m[5]]; return this; }
  move(x,y){ return this._mul(1,0,0,1,x,y); }
  gira(a){ const c=Math.cos(a), s=Math.sin(a); return this._mul(c,s,-s,c,0,0); }
  escala(x,y=x){ return this._mul(x,0,0,y,0,0); }
  P(x,y){ const m=this.m; return [m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5]]; }
  get k(){ return Math.sqrt(Math.abs(this.m[0]*this.m[3]-this.m[1]*this.m[2])); }
  _s(x,y,c){
    if (x<0||y<0||x>=this.w||y>=this.h) return;
    const i=y*this.w+x;
    if (this.only && !this.only.includes(this.d[i])) return;
    this.d[i]= typeof c==='function' ? cor(c(x,y)) : c;
  }
  so(...cs){ this.only = cs.length ? cs.map(cor) : null; return this; }
  _c(c){ return typeof c==='function' ? c : cor(c); }
  px(x,y,c,w=1,h=1){ // bloco alinhado, sem girar
    const p=this.P(x,y), esp=this.m[0]<0; let X=Math.round(p[0]), Y=Math.round(p[1]); c=this._c(c);
    if (esp) X-=w-1;
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) this._s(X+i,Y+j,c);
    return this;
  }
  poly(pts,c){
    c=this._c(c); const q=pts.map(p=>this.P(p[0],p[1])); let a=1e9,b=-1e9;
    for(const p of q){ if(p[1]<a)a=p[1]; if(p[1]>b)b=p[1]; }
    a=Math.max(0,Math.floor(a)); b=Math.min(this.h-1,Math.ceil(b));
    for(let y=a;y<=b;y++){ const s=y+.5, xs=[];
      for(let i=0,n=q.length;i<n;i++){ const p=q[i], r=q[(i+1)%n];
        if((p[1]<=s)!==(r[1]<=s)) xs.push(p[0]+(s-p[1])*(r[0]-p[0])/(r[1]-p[1])); }
      xs.sort((u,v)=>u-v);
      for(let i=0;i+1<xs.length;i+=2)
        for(let x=Math.max(0,Math.ceil(xs[i]-.5)), e=Math.min(this.w-1,Math.ceil(xs[i+1]-.5)-1); x<=e; x++) this._s(x,y,c);
    }
    return this;
  }
  ret(x,y,w,h,c){ return this.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c); }
  ell(x,y,rx,ry,c,rot=0){ const p=[], n=36, a=Math.cos(rot), s=Math.sin(rot);
    for(let i=0;i<n;i++){ const t=i/n*6.28319, u=Math.cos(t)*rx, v=Math.sin(t)*ry; p.push([x+u*a-v*s, y+u*s+v*a]); }
    return this.poly(p,c); }
  circ(x,y,r,c){ return this.anel(x,y,r,0,c); }
  anel(x,y,r,ri,c,a0,a1){ // ângulos em radianos, no espaço local
    const p=this.P(x,y), k=this.k; r*=k; ri*=k; c=this._c(c);
    const R=r*r, I=ri*ri, m=this.m, det=m[0]*m[3]-m[1]*m[2];
    for(let Y=Math.floor(p[1]-r);Y<=p[1]+r;Y++) for(let X=Math.floor(p[0]-r);X<=p[0]+r;X++){
      const u=X+.5-p[0], v=Y+.5-p[1], q=u*u+v*v; if(q>R||q<I) continue;
      if(a0!==undefined){ let t=Math.atan2((-m[1]*u+m[0]*v)/det,(m[3]*u-m[2]*v)/det);
        while(t<a0) t+=6.28319; if(t>a1) continue; }
      this._s(X,Y,c);
    }
    return this;
  }
  lin(x0,y0,x1,y1,w,c,w2=w){ // traço arredondado, pode afinar
    const p=this.P(x0,y0), q=this.P(x1,y1), k=this.k, r0=w*k/2, r1=w2*k/2, R=Math.max(r0,r1)+1; c=this._c(c);
    const dx=q[0]-p[0], dy=q[1]-p[1], L=dx*dx+dy*dy||1e-6;
    for(let Y=Math.floor(Math.min(p[1],q[1])-R);Y<=Math.max(p[1],q[1])+R;Y++)
      for(let X=Math.floor(Math.min(p[0],q[0])-R);X<=Math.max(p[0],q[0])+R;X++){
        const u=X+.5-p[0], v=Y+.5-p[1], t=clamp((u*dx+v*dy)/L), a=u-t*dx, b=v-t*dy, r=Math.max(.6,r0+(r1-r0)*t);
        if(a*a+b*b<=r*r) this._s(X,Y,c);
      }
    return this;
  }
  cam(pts,w,c){ for(let i=0;i+1<pts.length;i++) this.lin(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],w,c); return this; }
  grad(y0,y1,cs,x0=0,x1=this.w){ // degradê com pontilhado
    const C=cs.map(cor), n=cs.length-1;
    for(let y=y0;y<y1;y++){ const f=(y-y0)/(y1-y0)*n, i=Math.min(n-1,Math.floor(f)), r=f-i;
      for(let x=x0;x<x1;x++) this._s(x,y, r>BAYER[(y&3)*4+(x&3)] ? C[i+1] : C[i]); }
    return this;
  }
  borda(c, f=.3){ // contorno escuro automático em volta do desenho
    const {w,h,d}=this, o=d.slice(), fixo=c?cor(c):0;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(o[i]) continue;
      const v=(x&&o[i-1])||(x<w-1&&o[i+1])||(y&&o[i-w])||(y<h-1&&o[i+w]); if(!v) continue;
      d[i]= fixo || ((255<<24)|(((v>>16&255)*f|0)<<16)|(((v>>8&255)*f|0)<<8)|((v&255)*f+12|0))>>>0; }
    return this;
  }
  fim(){ this.cx.putImageData(this.im,0,0); return this.cv; }
}

// Letrinhas 3x5 para placas e onomatopeias
const LETRAS={A:'757 55',B:'65656',C:'74447',D:'65556',E:'74647',F:'74644',G:'74557',H:'55755',I:'72227',J:'11157',K:'55655',L:'44447',M:'57755',N:'65555',O:'75557',P:'75744',Q:'75573',R:'75655',S:'74717',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717','!':'22202','-':'00700','.':'00002',' ':'00000'};
LETRAS.A='75755';
function letra(b,txt,x,y,c,s=1){ for(const ch of txt){ const g=LETRAS[ch]||'00000';
  for(let j=0;j<5;j++) for(let i=0;i<3;i++) if((+g[j])&(4>>i)) b.px(x+i*s,y+j*s,c,s,s); x+=4*s; } return x; }

function coracao(b,x,y,r,c='#e8364f',l='#ff9aa8',e='#a81e3c'){
  b.circ(x-r*.5,y-r*.25,r*.58,c).circ(x+r*.5,y-r*.25,r*.58,c)
   .poly([[x-r*1.02,y-r*.02],[x+r*1.02,y-r*.02],[x,y+r*1.05]],c);
  b.so(c); b.poly([[x+r*1.1,y-r*.3],[x+r*1.1,y+r],[x-r*.2,y+r*1.1],[x+r*.55,y+r*.2]],e); b.so();
  if(r>3) b.circ(x-r*.52,y-r*.38,r*.22,l);
}
