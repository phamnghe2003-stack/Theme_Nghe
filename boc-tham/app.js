{
const $=i=>document.getElementById(i),KEY='boctham-v1',TAU=Math.PI*2;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>crypto.getRandomValues(new Uint32Array(2)).join('-');

/* ---------- Trạng thái ---------- */
const HO='Nguyễn,Trần,Lê,Phạm,Hoàng,Vũ,Đặng,Bùi'.split(','),DEM='Minh,Thu,Quốc,Ngọc,Hải'.split(','),TEN='An,Bình,Chi,Dũng,Giang,Hà,Khánh,Lan,Nam,Oanh,Phúc,Quân'.split(','),PB='Kế toán,Kinh doanh,Kỹ thuật,Nhân sự'.split(',');
const sample=Array.from({length:40},(_,i)=>`NV${String(i+1).padStart(3,'0')} | ${HO[i%8]} ${DEM[i%5]} ${TEN[(i*5+(i/12|0))%12]} | ${PB[i%4]}`).join('\n');
const fresh=()=>({title:'Bốc thăm may mắn',list:sample,sample:true,skin:'tet',mode:'ball',fx:'all',snd:true,batch:1,once:true,cd:true,cur:'kk',results:[],
 prizes:[['kk','Khuyến khích','Bình giữ nhiệt',10],['g3','Giải ba','Nồi chiên không dầu',5],['g2','Giải nhì','Máy lọc không khí',2],['g1','Giải nhất','Điện thoại',1],['db','Đặc biệt','Xe máy',1]].map(([id,name,gift,qty])=>({id,name,gift,qty}))});
let S=fresh();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

const parse=line=>{
  const f=line.split(/\s*[|\t;]\s*/).map(x=>x.trim());
  if(f.length>2)return{line,code:f[0],name:f[1]||f[0],dept:f.slice(2).filter(Boolean).join(', ')};
  if(f.length===2)return/\d/.test(f[0])?{line,code:f[0],name:f[1]||f[0],dept:''}:{line,code:'',name:f[0],dept:f[1]};
  return{line,code:'',name:f[0],dept:''};
};
let people=[],dup=0;
const readList=()=>{
  const all=S.list.split('\n').map(x=>x.trim()).filter(x=>/[^\s|;]/.test(x)),u=[...new Set(all)];
  dup=all.length-u.length;people=u.map((l,i)=>({...parse(l),no:i+1}));
};
const prize=id=>S.prizes.find(p=>p.id===id);
const left=p=>Math.max(0,p.qty-S.results.filter(r=>r.pid===p.id&&r.st==='win').length);
const eligible=()=>{
  const out=new Set(S.results.filter(r=>r.st==='absent'||S.once||r.pid===S.cur).map(r=>r.line));
  return people.filter(p=>!out.has(p.line));
};
// Số nguyên ngẫu nhiên đều trong [0,n): loại phần dư để không lệch xác suất.
const rnd=n=>{const a=new Uint32Array(1),lim=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n};
const pick=(arr,n)=>{const a=[...arr];for(let i=0;i<n;i++){const j=i+rnd(a.length-i);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};

/* ---------- Âm thanh ---------- */
let ac;
const audio=()=>{if(!S.snd)return null;try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}return ac};
const tone=(f,d=.1,v=.12,type='triangle',at=0)=>{
  const a=S.snd&&ac;if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d);
};
const boom=()=>{
  const a=S.snd&&ac;if(!a)return;const b=a.createBuffer(1,a.sampleRate*.5,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**4;
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=700;g.gain.value=.35;s.connect(f).connect(g).connect(a.destination);s.start();
};
const fanfare=()=>[[523,0],[659,.13],[784,.26],[1047,.4],[784,.58],[1047,.7],[1319,.84]].forEach(([f,t])=>{tone(f,.4,.13,'triangle',t);tone(f/2,.4,.07,'square',t)});

/* ---------- Hiệu ứng ---------- */
const fx=$('fx'),fc=fx.getContext('2d'),stage=$('stage');
let FW=0,FH=0,parts=[],drift=[];
const R=(a,b)=>a+Math.random()*(b-a);
const sc=()=>SCENES[S.skin],col=()=>sc().cols[Math.random()*6|0];
const sizeFx=()=>{const d=Math.min(devicePixelRatio||1,1.5);FW=stage.clientWidth;FH=stage.clientHeight;fx.width=FW*d;fx.height=FH*d;fc.setTransform(d,0,0,d,0,0)};
const mkDrift=()=>{drift=calm||sc().drift==='none'?[]:Array.from({length:sc().drift==='snow'?70:26},()=>({x:Math.random(),y:Math.random(),s:R(.5,1.4),p:R(0,9)}))};
const confetti=()=>{for(const side of[0,1])for(let i=0;i<110;i++)parts.push({k:'c',x:side*FW,y:FH*.75,vx:(side?-1:1)*R(2,FW/85+4),vy:R(-19,-7),g:.3,dr:.985,s:R(6,13),c:col(),r:R(0,6),vr:R(-.2,.2),life:R(150,240)})};
const burst=(x,y)=>{const c=col(),c2=col();boom();for(let i=0;i<80;i++){const a=i/80*TAU,v=i%2?R(6,8):R(2,5);parts.push({k:'s',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.06,dr:.965,s:R(2,3.6),c:i%2?c:c2,life:R(55,95)})}};
const gold=()=>{for(let i=0;i<120;i++)parts.push({k:'g',x:R(0,FW),y:R(-FH,-20),vx:0,vy:R(3,7),g:.05,dr:1,s:R(9,17),r:R(0,6),vr:R(.08,.2),life:400})};
let shots=[];
const celebrate=()=>{
  fanfare();if(calm)return;const f=S.fx;
  if(f!=='fire'&&f!=='gold')confetti();
  if(f==='gold'||f==='all')gold();
  if(f==='fire'||f==='all')shots=Array.from({length:f==='fire'?12:6},(_,i)=>performance.now()+i*420);
};
const drawFx=(t,k)=>{
  fc.clearRect(0,0,FW,FH);
  while(shots.length&&t>shots[0]){shots.shift();burst(R(.12,.88)*FW,R(.1,.45)*FH)}
  if($('win').hidden)for(const d of drift){
    d.y+=k*.0011*d.s;if(d.y>1.03){d.y=-.03;d.x=Math.random()}
    const x=d.x*FW+Math.sin(t/1400+d.p)*26,y=d.y*FH;
    if(sc().drift==='snow'){fc.fillStyle='#f4fbf7';fc.beginPath();fc.arc(x,y,2.6*d.s,0,TAU);fc.fill()}
    else{fc.save();fc.translate(x,y);fc.rotate(t/1500+d.p);fc.fillStyle=d.p>5?'#ffd447':'#ffb3bf';fc.beginPath();fc.ellipse(0,0,8*d.s,4.5*d.s,0,0,TAU);fc.fill();fc.restore()}
  }
  parts=parts.filter(p=>p.life>0&&p.y<FH+30);
  for(const p of parts){
    p.life-=k;p.vx*=p.dr**k;p.vy=p.vy*p.dr**k+p.g*k;p.x+=p.vx*k;p.y+=p.vy*k;p.r+=(p.vr||0)*k;
    fc.globalAlpha=Math.min(1,Math.max(0,p.life/25));
    if(p.k==='s'){fc.strokeStyle=p.c;fc.lineWidth=p.s;fc.lineCap='round';fc.beginPath();fc.moveTo(p.x,p.y);fc.lineTo(p.x-p.vx*2.4,p.y-p.vy*2.4);fc.stroke();continue}
    fc.save();fc.translate(p.x,p.y);
    if(p.k==='c'){fc.rotate(p.r);fc.scale(1,Math.cos(p.r*2.3));fc.fillStyle=p.c;fc.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66)}
    else{fc.scale(Math.max(.12,Math.abs(Math.cos(p.r))),1);fc.fillStyle='#d6931a';fc.beginPath();fc.arc(0,1.5,p.s,0,TAU);fc.fill();fc.fillStyle='#ffd447';fc.beginPath();fc.arc(0,0,p.s,0,TAU);fc.fill();fc.fillStyle='#d6931a';fc.fillRect(-p.s*.28,-p.s*.28,p.s*.56,p.s*.56)}
    fc.restore();
  }
  fc.globalAlpha=1;
};

/* ---------- Máy quay ---------- */
const cv=$('cv'),c=cv.getContext('2d');
const DF='"Baloo 2","Segoe UI",sans-serif';
const sizeCv=()=>{const w=cv.clientWidth,d=Math.min(devicePixelRatio||1,2);cv.width=w*d;cv.height=w*d*600/640;c.setTransform(w*d/640,0,0,w*d/640,0,0)};
const clip=(s,w)=>{if(c.measureText(s).width<=w)return s;while(s.length>1&&c.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trimEnd()+'…'};
const dark=h=>{const n=parseInt(h.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<140};
const circ=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const lin=(x0,y0,x1,y1,a)=>{const g=c.createLinearGradient(x0,y0,x1,y1);a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));return g};
const metal=()=>lin(100,0,540,0,[sc().metal[0],sc().metal[1],sc().metal[0],sc().metal[1]]);

let anim=null,tray=null,balls=[],segs=[],rot=0,reel=[],off=0,lastTick=0;
const CX=320,CY=256,GR=212;
const ball=(b,x,y,r)=>{
  const f=sc().cols[b.no%6];circ(x,y,r,f);
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.fillStyle='#00000026';c.beginPath();c.arc(x,y,r*1.5,0,TAU);c.arc(x-r*.35,y-r*.4,r*1.2,0,TAU,true);c.fill();c.restore();
  circ(x,y,r*.6,'#fffaf0');circ(x-r*.42,y-r*.58,r*.15,'#ffffffcc');
  c.fillStyle='#2b1210';c.font=`800 ${r*(b.no>999?.46:b.no>99?.58:.72)}px ${DF}`;c.textAlign='center';c.textBaseline='middle';c.fillText(b.no,x,y+r*.06);
};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const load=(pool,w)=>{ // nạp người đủ điều kiện vào máy; luôn chứa người trúng w
  const cut=n=>{let a=shuffle(pool).slice(0,n);if(w&&!a.includes(w))a[Math.random()*a.length|0]=w;return a};
  if(S.mode==='ball'){
    const want=cut(46),old=new Map(balls.map(b=>[b.p.line,b]));
    balls=want.map(p=>{const o=old.get(p.line);if(o){o.p=p;o.no=p.no;return o}const a=R(0,TAU),d=R(0,GR-40);return{p,no:p.no,x:Math.cos(a)*d,y:Math.sin(a)*d,vx:0,vy:0}});
  }else if(S.mode==='wheel')segs=cut(24);
  else{reel=cut(40);off=0}
};
const BR=25;
const stepBalls=(k,power,t)=>{
  for(const b of balls){
    b.vy+=.32*k;
    if(power){const s=Math.sin(t/260);b.vx+=(-b.y/GR*1.5*(s>0?1:-1)+R(-1.3,1.3))*power*k;b.vy+=(b.x/GR*1.2*(s>0?1:-1)-R(0,1.9)*(b.y>40?1.5:.3))*power*k}
    const v=Math.hypot(b.vx,b.vy),m=17;if(v>m){b.vx*=m/v;b.vy*=m/v}
    b.vx*=.99;b.vy*=.99;b.x+=b.vx*k;b.y+=b.vy*k;
  }
  for(let n=0;n<3;n++){
    for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
      const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01;
      if(d<BR*2){const nx=dx/d,ny=dy/d,o=(BR*2-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const r=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(r<0){const q=r*.85;a.vx+=nx*q;a.vy+=ny*q;b.vx-=nx*q;b.vy-=ny*q}}
    }
    for(const b of balls){const d=Math.hypot(b.x,b.y),m=GR-BR-6;if(d>m){const nx=b.x/d,ny=b.y/d;b.x=nx*m;b.y=ny*m;const r=b.vx*nx+b.vy*ny;if(r>0){b.vx-=1.6*r*nx;b.vy-=1.6*r*ny}}}
  }
};
const drawBall=(t,k,p)=>{
  const s=sc(),shake=anim&&p<.72;
  if(!calm||anim)stepBalls(k,shake?1:0,t);
  c.fillStyle='#0000002e';c.beginPath();c.ellipse(CX,582,235,14,0,0,TAU);c.fill();
  c.fillStyle=lin(0,440,0,580,s.base);c.beginPath();c.moveTo(190,430);c.quadraticCurveTo(180,500,110,560);c.lineTo(110,582);c.lineTo(530,582);c.lineTo(530,560);c.quadraticCurveTo(460,500,450,430);c.fill();
  c.fillStyle=metal();c.fillRect(100,556,440,12);
  circ(CX,CY,GR+13,metal());
  const g=c.createRadialGradient(CX-60,CY-80,30,CX,CY,GR);g.addColorStop(0,s.glass);g.addColorStop(1,s.base[0]);circ(CX,CY,GR,g);
  c.save();c.beginPath();c.arc(CX,CY,GR,0,TAU);c.clip();
  for(const b of balls)if(!(anim&&p>=.72&&b.p===anim.w))ball(b,CX+b.x,CY+b.y,BR);
  c.lineCap='round';c.strokeStyle='#ffffff8c';c.lineWidth=15;c.beginPath();c.arc(CX,CY,GR-24,Math.PI*1.08,Math.PI*1.36);c.stroke();c.lineWidth=9;c.beginPath();c.arc(CX,CY,GR-24,Math.PI*1.41,Math.PI*1.45);c.stroke();
  c.restore();
  // cửa ra bóng
  c.fillStyle='#2b0c0c';c.beginPath();c.arc(CX,516,48,0,TAU);c.fill();c.strokeStyle=metal();c.lineWidth=9;c.stroke();
  const w=anim&&p>=.72?anim.w:tray;
  if(w){const q=anim?Math.min(1,(p-.72)/.2):1,e=1-(1-q)**3;ball({no:w.no},CX,450+66*e,18+24*e)}
  if(shake&&t-lastTick>95){lastTick=t;tone(R(140,420),.05,.09,'square')}
};
const drawWheel=(t,k,p)=>{
  const s=sc(),n=segs.length,CW=290,RW=258,A=TAU/(n||1);
  if(anim){const e=1-(1-p)**3.4,old=rot;rot=anim.r0+(anim.r1-anim.r0)*e;if(Math.floor(rot/A)!==Math.floor(old/A)&&t-lastTick>40){lastTick=t;tone(900,.04,.1,'square')}}
  c.fillStyle='#0000002e';c.beginPath();c.ellipse(CX,586,190,11,0,0,TAU);c.fill();
  c.fillStyle=lin(0,480,0,590,s.base);c.beginPath();c.moveTo(270,430);c.lineTo(170,586);c.lineTo(470,586);c.lineTo(370,430);c.fill();
  circ(CX,CW,RW+22,metal());circ(CX,CW,RW+13,s.base[0]);
  for(let i=0;i<24;i++){const a=i/24*TAU,on=(i+(t/(anim?90:500)|0))%2;circ(CX+Math.cos(a)*(RW+13),CW+Math.sin(a)*(RW+13),5,on?'#fffbe0':s.metal[1])}
  c.save();c.translate(CX,CW);c.rotate(rot);
  segs.forEach((q,i)=>{
    const f=n%6===1&&i===n-1?s.cols[3]:s.cols[i%6];c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.arc(0,0,RW,i*A,(i+1)*A);c.fill();
    c.save();c.rotate((i+.5)*A);c.fillStyle=dark(f)?'#fffaf0':'#2b1210';c.font=`600 ${Math.min(22,RW*A*.42)}px ${DF}`;c.textAlign='right';c.textBaseline='middle';c.fillText(clip(q.name,RW-78),RW-14,1);c.restore();
  });
  c.restore();
  circ(CX,CW,46,metal());circ(CX,CW,37,s.base[0]);
  c.fillStyle=s.metal[0];c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,r=i%2?10:24;c.lineTo(CX+Math.cos(a)*r,CW+Math.sin(a)*r)}c.fill();
  c.fillStyle='#fffaf0';c.strokeStyle=s.base[1];c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(CX-22,6);c.lineTo(CX+22,6);c.lineTo(CX,58);c.closePath();c.stroke();c.fill();
};
const drawReel=(t,k,p)=>{
  const s=sc(),n=reel.length,H=88,cy=290;
  if(anim){const e=1-(1-p)**4,old=off;off=anim.o1*e;if(Math.round(off)!==Math.round(old)&&t-lastTick>45){lastTick=t;tone(620,.04,.1,'square')}}
  c.fillStyle='#0000002e';c.beginPath();c.ellipse(CX,584,270,12,0,0,TAU);c.fill();
  c.fillStyle=metal();c.beginPath();c.roundRect(30,50,580,500,48);c.fill();
  c.fillStyle=lin(0,60,0,540,s.base);c.beginPath();c.roundRect(42,62,556,476,38);c.fill();
  c.fillStyle=lin(0,540,0,584,[s.base[1],s.base[1]]);c.fillRect(100,549,440,33);
  for(let i=0;i<14;i++){const on=(i+(t/(anim?90:500)|0))%2,x=74+i*37.8;circ(x,84,6,on?'#fffbe0':s.metal[1]);circ(x,516,6,on?'#fffbe0':s.metal[1])}
  c.save();c.beginPath();c.roundRect(74,108,492,384,18);c.clip();c.fillStyle='#fffaf0';c.fillRect(74,108,492,384);
  c.textAlign='center';c.textBaseline='middle';
  if(n)for(let i=-3;i<=3;i++){
    const b=Math.round(off),d=b+i-off,q=reel[((b+i)%n+n)%n],y=cy+d*H,near=Math.max(0,1-Math.abs(d));
    c.save();c.translate(CX,y);c.scale(1,Math.max(.45,1-Math.abs(d)*.14));c.globalAlpha=Math.max(.25,1-Math.abs(d)*.27);c.fillStyle='#2b1210';c.font=`800 ${30+near*12}px ${DF}`;c.fillText(clip(q.name,440),0,0);c.restore();
  }
  c.fillStyle=lin(0,108,0,492,['#0000004d','#0000','#0000','#0000','#0000004d']);c.fillRect(74,108,492,384);c.restore();
  c.strokeStyle=s.cols[1]==='#ffd23f'?'#e63946':s.cols[1]==='#ffd56b'?'#e23a44':s.cols[1];c.lineWidth=7;c.beginPath();c.roundRect(62,cy-H/2,516,H,14);c.stroke();
};
const play=(w,dur)=>new Promise(res=>{
  tray=null;const pool=playPool;load(pool,w);
  anim={w,t0:performance.now(),dur:calm?250:dur,res};
  if(S.mode==='wheel'){const A=TAU/segs.length,i=segs.indexOf(w),base=-Math.PI/2-(i+R(.2,.8))*A;anim.r0=rot%TAU;let r1=base;while(r1<anim.r0+TAU*(dur>3000?6:3))r1+=TAU;anim.r1=r1}
  if(S.mode==='reel')anim.o1=reel.indexOf(w)+reel.length*Math.max(1,Math.ceil((dur>3000?90:45)/reel.length));
});
let playPool=[],prev=0,seen=true;
const frame=t=>{
  requestAnimationFrame(frame);
  const k=Math.min(2.2,(t-prev)/16.7||1);prev=t;
  if(!seen&&!anim)return;
  let p=0;if(anim)p=Math.min(1,Math.max(0,(t-anim.t0)/anim.dur));
  c.clearRect(0,0,640,600);
  ({ball:drawBall,wheel:drawWheel,reel:drawReel})[S.mode](t,k,p);
  if(anim&&p>=1){const a=anim;anim=null;tray=a.w;if(S.mode==='ball')balls=balls.filter(b=>b.p!==a.w);a.res()}
  drawFx(t,k);
};

/* ---------- Lượt quay ---------- */
let busy=false,skip=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const setBusy=b=>{busy=b;skip=false;$('spin').textContent=b?'Hiện kết quả':'Quay số';for(const e of document.querySelectorAll('#modes button,#chips button,#setup button,#setup input,#setup textarea,#batch,#skin,.w button'))e.disabled=b};
const draw=async()=>{
  if(busy){skip=true;if(anim)anim.dur=0;return}
  if(!$('win').hidden)return;
  const p=prize(S.cur);if(!p)return toast('Hãy thêm ít nhất một giải thưởng.');
  const pool=eligible(),n=Math.min(S.batch,left(p),pool.length);
  if(!left(p))return toast(`${p.name} đã trao đủ. Hãy chọn giải khác.`);
  if(!pool.length)return toast(people.length?'Không còn ai đủ điều kiện quay giải này.':'Danh sách người tham gia đang trống.');
  audio();playPool=pool;
  const ws=pick(pool,n),now=new Date().toLocaleString('vi-VN');
  const rs=ws.map(w=>({id:uid(),t:now,pid:p.id,prize:p.name,gift:p.gift,line:w.line,code:w.code,name:w.name,dept:w.dept,st:'win'}));
  S.results.push(...rs);save(); // chốt trước khi chạy hiệu ứng
  setBusy(true);$('strip').textContent='';
  try{
    if(S.cd&&!calm)for(const i of[3,2,1]){if(skip)break;$('count').innerHTML=`<b>${i}</b>`;tone(i===1?880:520,.25,.16);await wait(760)}
    $('count').textContent='';
    for(let i=0;i<n;i++){
      if(!skip)await play(ws[i],i?2300:5200);
      playPool=playPool.filter(x=>x!==ws[i]);
      const s=document.createElement('span');s.textContent=ws[i].name;$('strip').append(s);tone(1040,.3,.14);
      if(!skip)await wait(i<n-1?450:650);
    }
  }finally{setBusy(false);render();reveal(p,rs)}
};
const card=r=>`<div class="tk ${r.st==='absent'?'off':''}"><b>${esc(r.name)}</b><span>${esc([r.code,r.dept].filter(Boolean).join(', '))}</span><br><button data-abs="${r.id}">${r.st==='absent'?'Khôi phục':'Vắng mặt'}</button></div>`;
let shown=[];
const reveal=(p,rs)=>{
  shown=rs;$('wt').textContent=`Chúc mừng ${p.name}${p.gift?': '+p.gift:''}`;
  $('wl').className=rs.length===1?'solo':'';$('wl').innerHTML=rs.map(card).join('');
  $('win').hidden=false;stage.scrollIntoView({block:'start'});$('win').focus({preventScroll:true});celebrate();
};
const advance=()=>{const p=prize(S.cur);if(!p||!left(p)){const nx=S.prizes.find(q=>left(q));if(nx)S.cur=nx.id}};
const closeWin=()=>{
  $('win').hidden=true;parts=[];shots=[];$('strip').textContent='';tray=null;
  advance();
  save();render();$('spin').focus({preventScroll:true});
};
const toggle=id=>{
  if(busy)return;const r=S.results.find(x=>x.id===id);if(!r)return;
  if(r.st==='win')r.st='absent';
  else{
    const p=prize(r.pid);if(!p||!left(p))return toast('Giải này đã đủ người, không thể khôi phục.');
    if(S.once&&S.results.some(x=>x.line===r.line&&x.st==='win'))return toast('Người này đã trúng giải khác.');
    r.st='win';
  }
  save();render();if(!$('win').hidden)$('wl').innerHTML=shown.map(card).join('');
  if(r.st==='absent')toast('Đã đánh dấu vắng mặt. Suất này sẽ được quay lại.');
};

/* ---------- Giao diện ---------- */
let tm;const toast=m=>{const e=$('toast');e.textContent=m;(document.fullscreenElement||document.body).append(e);e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),3800)};
const ask=(q,yes)=>new Promise(r=>{$('dt').textContent=q;$('dy').textContent=yes;const d=$('dlg');d.returnValue='';d.onclose=()=>r(d.returnValue==='y');$('dy').onclick=()=>d.close('y');$('dn').onclick=()=>d.close('');d.showModal()});
const render=()=>{
  readList();const el=eligible(),p=prize(S.cur);
  $('chips').innerHTML=S.prizes.map(q=>`<button data-p="${esc(q.id)}" aria-pressed="${q.id===S.cur}">${esc(q.name)} ${q.qty-left(q)}/${q.qty}</button>`).join('');
  const by=S.prizes.map(q=>({q,r:S.results.filter(r=>r.pid===q.id)})).filter(x=>x.r.length).reverse();
  $('board').innerHTML=by.map(({q,r})=>`<h3>${esc(q.name)}</h3>`+r.map(x=>`<div class="w ${x.st==='absent'?'off':''}"><div><b>${esc(x.name)}</b><small>${esc([x.code,x.dept,x.st==='absent'?'vắng mặt':''].filter(Boolean).join(', '))}</small></div><button data-abs="${x.id}">${x.st==='absent'?'Khôi phục':'Vắng'}</button></div>`).join('')).join('')
    ||`<p>${p?`Đang quay ${esc(p.name)}${p.gift?': '+esc(p.gift):''}. Người trúng sẽ hiện ở đây.`:'Thêm giải thưởng ở phần bên dưới để bắt đầu.'}</p>`;
  $('pool').textContent=`${el.length} người đủ điều kiện`;
  $('info').textContent=`${people.length} người${S.sample?' (danh sách mẫu, hãy thay bằng danh sách của bạn)':''}${dup?`. Đã bỏ qua ${dup} dòng trùng; nếu là người khác nhau, hãy thêm mã`:''}`;
  if(!anim)load(el);
};
const rowsP=()=>{$('prizes').innerHTML='<div class="p h"><span>Tên giải</span><span>Phần thưởng</span><span>Số suất</span></div>'+S.prizes.map((p,i)=>`<div class="p"><input id="pn${i}" data-i="${i}" data-f="name" aria-label="Tên giải" value="${esc(p.name)}"><input id="pg${i}" data-i="${i}" data-f="gift" aria-label="Phần thưởng" placeholder="Phần thưởng" value="${esc(p.gift)}"><input id="pq${i}" data-i="${i}" data-f="qty" aria-label="Số suất" type="number" min="1" max="999" value="${p.qty}"><button data-del="${i}">Xóa</button></div>`).join('')};
const skin=()=>{document.documentElement.dataset.skin=S.skin;$('scene').innerHTML=sc().art();mkDrift()};
const mode=()=>{for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.m===S.mode)};
const sndT=()=>{$('snd').textContent='Âm thanh: '+(S.snd?'bật':'tắt');$('snd').setAttribute('aria-pressed',S.snd)};
const fill=()=>{for(const i of['title','list','batch'])$(i).value=S[i];$('skin').value=S.skin;$('fxsel').value=S.fx;$('once').checked=S.once;$('cd').checked=S.cd;skin();mode();sndT();rowsP();render()};

$('spin').onclick=draw;$('wok').onclick=closeWin;
$('title').oninput=e=>{S.title=e.target.value;save()};
$('skin').onchange=e=>{S.skin=e.target.value;save();skin()};
$('fxsel').onchange=e=>{S.fx=e.target.value;save();if(!busy){audio();celebrate()}};
$('snd').onclick=()=>{S.snd=!S.snd;save();sndT();if(S.snd){audio();tone(880,.2)}};
$('full').onclick=()=>{const q=document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen?.();if(q)q.catch(()=>toast('Trình duyệt không cho phép toàn màn hình ở đây.'));else toast('Trình duyệt này không hỗ trợ toàn màn hình.')};
$('modes').onclick=e=>{const m=e.target.dataset.m;if(m&&!busy){S.mode=m;tray=null;save();mode();render()}};
$('chips').onclick=e=>{const b=e.target.closest('[data-p]');if(b&&!busy){S.cur=b.dataset.p;save();render()}};
$('batch').onchange=e=>{S.batch=Math.min(20,Math.max(1,parseInt(e.target.value)||1));e.target.value=S.batch;save()};
stage.addEventListener('click',e=>{const id=e.target.dataset?.abs;if(id)toggle(id)});
for(const i of['once','cd'])$(i).onchange=e=>{S[i]=e.target.checked;save();render()};
let undo=null;
const setList=v=>{undo={list:S.list,sample:S.sample};S.list=v;S.sample=false;$('list').value=v;$('undo').hidden=false;save();render()};
$('list').oninput=e=>{S.list=e.target.value;S.sample=false;save();render()};
$('clr').onclick=()=>setList('');
$('undo').onclick=()=>{if(undo){Object.assign(S,undo);undo=null;$('undo').hidden=true;$('list').value=S.list;save();render()}};
$('prizes').onchange=$('prizes').oninput=e=>{const{i,f}=e.target.dataset;if(!f)return;const p=S.prizes[i];p[f]=f==='qty'?Math.min(999,Math.max(1,parseInt(e.target.value)||1)):e.target.value;if(e.type==='change'&&f==='qty')e.target.value=p.qty;save();render()};
$('prizes').onclick=async e=>{const i=e.target.dataset.del;if(i==null)return;const p=S.prizes[i],has=S.results.some(r=>r.pid===p.id);
  if(has&&!await ask(`${p.name} đã có người trúng. Xóa giải sẽ xóa luôn kết quả của giải này.`,'Xóa giải'))return;
  S.prizes.splice(i,1);S.results=S.results.filter(r=>r.pid!==p.id);if(S.cur===p.id)S.cur=S.prizes[0]?.id;save();rowsP();render()};
$('addp').onclick=()=>{const p={id:uid(),name:'Giải mới',gift:'',qty:1};S.prizes.push(p);if(!prize(S.cur))S.cur=p.id;save();rowsP();render();$('pn'+(S.prizes.length-1)).select()};
$('reset').onclick=async()=>{if(!S.results.length)return toast('Chưa có kết quả nào.');if(await ask(`Xóa toàn bộ ${S.results.length} kết quả đã quay? Không thể hoàn tác.`,'Xóa kết quả')){S.results=[];S.cur=S.prizes[0]?.id;save();render()}};
addEventListener('keydown',e=>{
  if($('dlg').open)return;
  if(!$('win').hidden){
    if(e.key==='Escape')closeWin();
    if(e.key==='Tab'){const f=[...$('win').querySelectorAll('button')],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
    return;
  }
  if(e.code==='Space'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();draw()}
});

/* ---------- Excel ---------- */
let xl;const excel=()=>xl??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/xlsx.full.min.js';s.onload=()=>ok(window.XLSX);s.onerror=()=>{xl=null;no(Error('Không tải được thư viện Excel.'))};document.head.append(s)});
const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim();
const toLines=rows=>{
  rows=rows.map(r=>Array.from(r,x=>String(x??'').replace(/[|\t\n;]+/g,' ').trim())).filter(r=>r.some(Boolean));
  const isN=x=>/^(ho (va |, ?)?ten|ho ten|ten|name|full ?name|ten nhan vien|ten khach hang|nguoi tham gia)/.test(x);
  const h=rows.slice(0,15).findIndex(r=>r.some(x=>isN(fold(x))));
  if(h<0)return rows.map(r=>r.filter(Boolean).slice(0,3).join(' | '));
  const H=rows[h].map(fold),n=H.findIndex(isN),m=H.findIndex(x=>/^(ma|code|id|msnv|so phieu|sdt|so dien thoai)/.test(x)),d=H.findIndex(x=>/^(phong|bo phan|don vi|chi nhanh|dept|department|lop)/.test(x));
  const first=n; // "Họ" và "Tên" tách hai cột thì ghép lại
  const ho=H.findIndex(x=>/^ho( dem| lot| va (ten )?dem)?$/.test(x));
  return rows.slice(h+1).filter(r=>r[first]).map(r=>{const nm=[ho>=0&&ho!==n?r[ho]:'',r[n]].filter(Boolean).join(' '),cd=m>=0?r[m]:'',dp=d>=0?r[d]:'';return!cd&&!/\d/.test(nm)?[nm,dp].filter(Boolean).join(' | '):[cd,nm,dp].join(' | ')});
};
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const X=await excel(),txt=/\.(csv|txt)$/i.test(f.name);
    const wb=txt?X.read(await f.text(),{type:'string',raw:true}):X.read(await f.arrayBuffer());
    const lines=toLines(X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''}));
    if(!lines.length)return toast('File không có dòng dữ liệu nào.');
    setList(lines.join('\n'));toast(`Đã nhập ${people.length} người từ ${f.name}.`);
  }catch(err){console.error(err);toast('Không đọc được file này. Hãy thử lưu lại dạng .xlsx.')}
};
const table=()=>[['STT','Thời gian','Giải','Phần thưởng','Mã','Họ tên','Phòng ban','Trạng thái'],...S.results.map((r,i)=>[i+1,r.t,r.prize,r.gift,r.code,r.name,r.dept,r.st==='win'?'Trúng thưởng':'Vắng mặt'])];
const dl=window.claude?.use?window.claude.use('downloads').catch(()=>null):null;
$('xls').onclick=async()=>{
  if(!S.results.length)return toast('Chưa có kết quả để tải.');
  try{
    const X=await excel(),ws=X.utils.aoa_to_sheet(table()),wb=X.utils.book_new();
    ws['!cols']=[5,20,16,24,12,26,18,14].map(wch=>({wch}));X.utils.book_append_sheet(wb,ws,'Kết quả');
    const data=new Blob([X.write(wb,{type:'array',bookType:'xlsx'})]),filename='ket-qua-boc-tham.xlsx';
    if(dl){const d=await Promise.race([dl,wait(4000)]);if(!d)return toast('Chỗ xem này không cho tải file. Hãy dùng nút Sao chép rồi dán vào Excel.');await d.save({filename,data})}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
  }catch(err){if(err?.code!=='declined')toast('Chưa tải được file. Hãy dùng nút Sao chép rồi dán vào Excel.')}
};
$('copy').onclick=()=>{if(!S.results.length)return toast('Chưa có kết quả để sao chép.');Promise.resolve(navigator.clipboard?.writeText(table().map(r=>r.join('\t')).join('\n'))??Promise.reject()).then(()=>toast('Đã sao chép. Dán thẳng vào Excel được.'),()=>toast('Trình duyệt không cho sao chép.'))};

/* ---------- Khởi động ---------- */
const boot=d=>{
  let s=d?.S;if(!s)try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(s&&Array.isArray(s.prizes)&&Array.isArray(s.results))S={...S,...s};
  if(!SCENES[S.skin])S.skin='tet';if(!['ball','wheel','reel'].includes(S.mode))S.mode='ball';
  advance();fill();
};
const ro=new ResizeObserver(()=>{stage.style.setProperty('--hh',document.querySelector('header').offsetHeight+'px');sizeCv();sizeFx()});ro.observe(cv);ro.observe(stage);
const io=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting});io.observe(stage);
sizeCv();sizeFx();boot();
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));hot?.ready?.(d=>{if(d?.S)boot(d)});
requestAnimationFrame(frame);
}
