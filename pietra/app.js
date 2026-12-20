/* PIETRA — interactions. Vanilla JS, no dependencies. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ez=v=>v*v*(3-2*v),lerp=(a,b,t)=>a+(b-a)*t;
const H=document.documentElement,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const raf=requestAnimationFrame;

/* ---------- preloader / ready ---------- */
const ready=()=>{if(H.classList.contains('ready'))return;H.classList.add('ready');setTimeout(()=>window.heroAuto&&window.heroAuto(),1700)};
if(H.classList.contains('pre-on')&&!RM){
  const n=$('.pre .n'),ln=$('.pre .ln2 i'),s=performance.now(),D=1800;
  (function f(t){const p=cl((t-s)/D),v=Math.round(100*ez(p));n.textContent=v;ln.style.width=v+'%';
    if(p<1)raf(f);else setTimeout(()=>{H.classList.add('pre-done');ready();try{sessionStorage.setItem('pietra',1)}catch(e){}},300)})(s);
}else{H.classList.remove('pre-on');raf(()=>raf(ready))}
setTimeout(()=>{H.classList.add('pre-done');ready()},6000);

/* ---------- page transitions ---------- */
const pt=$('.pt');
$$('a[href]').forEach(a=>a.addEventListener('click',e=>{
  const h=a.getAttribute('href');
  if(!h||h[0]=='#'||a.target||e.metaKey||e.ctrlKey||e.shiftKey||/^(mailto:|tel:|https?:)/.test(h)||!/\.html?($|[?#])/.test(h))return;
  if(a.pathname===location.pathname)return;
  e.preventDefault();$('nav.main')?.classList.remove('open');
  pt.style.transition='none';pt.style.transform='translateY(100%)';void pt.offsetWidth;
  pt.style.transition='transform .7s cubic-bezier(.76,0,.24,1)';pt.style.transform='none';
  setTimeout(()=>location.href=a.href,720);
}));
addEventListener('pageshow',e=>{if(e.persisted){pt.style.transition='none';pt.style.transform='';}});

/* ---------- header + menu ---------- */
const hd=$('header'),TK=$('.track'),menu=$('.menu'),nav=$('nav.main');
let lastY=scrollY;
const hs=()=>{
  const y=scrollY,inTrack=TK&&TK.getBoundingClientRect().bottom>200;
  hd.classList.toggle('scrolled',y>70);
  if(!inTrack&&y>500&&y-lastY>8&&!nav.classList.contains('open'))hd.classList.add('hide');
  else if(y-lastY<-8||y<500||inTrack)hd.classList.remove('hide');
  lastY=y;
};
menu.onclick=()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
nav.addEventListener('click',e=>{if(e.target.closest('a')&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded',false);document.body.style.overflow=''}});
$$('nav.main a').forEach((a,i)=>a.style.setProperty('--i',i));

/* ---------- split text ---------- */
function split(root,mode){
  let i=0;
  (function walk(n){
    [...n.childNodes].forEach(c=>{
      if(c.nodeType===3){
        const f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t=>{
          if(!t)return;
          if(/^\s+$/.test(t)){f.append(' ');return}
          const w=document.createElement('span');
          if(mode==='words'){w.className='t';w.textContent=t}
          else{w.className='wd';const s=document.createElement('span');s.textContent=t;s.style.setProperty('--i',i++);w.append(s)}
          f.append(w);
        });
        c.replaceWith(f);
      }else if(c.nodeType===1&&c.tagName!=='BR')walk(c);
    });
  })(root);
}
$$('[data-split]').forEach(n=>split(n));
$$('[data-words]').forEach(n=>split(n,'words'));
const WD=$$('[data-words]').map(n=>({n,t:$$('.t',n)}));

/* ---------- reveal on view ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});
$$('.rv,[data-split],.sh').forEach(n=>{if(!n.closest('.intro'))io.observe(n)});
const co=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;co.unobserve(e.target);
  const el=e.target,t=+el.dataset.n,u=el.dataset.u||'',s=performance.now();
  (function f(now){const p=cl((now-s)/1800),v=Math.round(t*(1-Math.pow(1-p,4)));el.innerHTML=v+(u?`<sup>${u}</sup>`:'');if(p<1)raf(f)})(s);
}),{threshold:.6});
$$('[data-n]').forEach(n=>co.observe(n));

/* ---------- custom cursor ---------- */
if(FINE&&!RM){
  const c=document.createElement('div');c.className='cur';c.innerHTML='<b></b><i></i>';document.body.append(c);
  const ring=$('b',c),dot=$('i',c);let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;c.classList.add('on');H.classList.add('cur-on');dot.style.translate=mx+'px '+my+'px'});
  document.addEventListener('mouseleave',()=>c.classList.remove('on'));
  addEventListener('mousedown',()=>c.classList.add('dn'));addEventListener('mouseup',()=>c.classList.remove('dn'));
  (function loop(){rx=lerp(rx,mx,.18);ry=lerp(ry,my,.18);ring.style.translate=rx+'px '+ry+'px';raf(loop)})();
  document.addEventListener('mouseover',e=>{
    const v=e.target.closest('[data-cursor]'),a=e.target.closest('a,button,input,select,textarea,label');
    c.classList.toggle('vw',!!v);c.classList.toggle('hv',!v&&!!a);ring.textContent=v?v.dataset.cursor:'';
  });
  /* magnetic buttons */
  $$('.btn,.q-ctl button,.soc a').forEach(b=>{
    b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.22}px ${(e.clientY-r.top-r.height/2)*.3}px`});
    b.addEventListener('mouseleave',()=>b.style.translate='');
  });
}

/* ---------- services hover preview ---------- */
const pv=$('.pv');
if(pv&&FINE){
  let px=0,py=0,tx=0,ty=0;
  $$('.svc li').forEach(li=>{
    li.addEventListener('mouseenter',()=>{const s=li.style;pv.style.setProperty('--bg',s.getPropertyValue('--bg'));pv.style.setProperty('--p',s.getPropertyValue('--p')||'center');pv.style.setProperty('--s',s.getPropertyValue('--s')||'cover');pv.classList.add('on')});
    li.addEventListener('mouseleave',()=>pv.classList.remove('on'));
  });
  addEventListener('mousemove',e=>{tx=e.clientX+50;ty=e.clientY-pv.offsetHeight/2});
  (function loop(){px=lerp(px,tx,.12);py=lerp(py,ty,.12);pv.style.translate=px+'px '+py+'px';raf(loop)})();
}

/* ---------- reviews slider ---------- */
const qs=$$('.q');
if(qs.length){
  const ctl=$('.q-ctl'),cn=$('.c b',ctl),pr=$('.pr i',ctl);let qi=0,tm;
  const go=i=>{qi=(i+qs.length)%qs.length;qs.forEach((q,k)=>{q.classList.toggle('on',k===qi);q.setAttribute('aria-hidden',k!==qi)});cn.textContent='0'+(qi+1);
    pr.style.transition='none';pr.style.width='0';void pr.offsetWidth;pr.style.transition='width 8s linear';pr.style.width='100%';clearTimeout(tm);tm=setTimeout(()=>go(qi+1),8000)};
  $$('button',ctl).forEach(b=>b.onclick=()=>go(qi+ +b.dataset.d));go(0);
}

/* ---------- forms ---------- */
$$('form[data-demo]').forEach(f=>f.addEventListener('submit',e=>{
  e.preventDefault();const ok=$('.ok',f)||$('.ok',f.parentNode),b=$('button',f);
  ok&&(ok.hidden=false);
  if(f.classList.contains('f')){const t=$('.tx',b);t&&(t.textContent='Message sent');b.classList.add('sent');setTimeout(()=>{t&&(t.textContent='Send message');b.classList.remove('sent')},5000)}
  f.reset();
}));

/* ---------- projects filter ---------- */
const fb=$$('.filt button');
if(fb.length){
  const cards=$$('.pgrid .pi'),cnt=$('.cnt');
  fb.forEach(b=>b.onclick=()=>{
    fb.forEach(x=>x.classList.toggle('on',x===b));let n=0;
    cards.forEach(c=>{const show=b.dataset.k==='all'||c.dataset.k===b.dataset.k;c.classList.toggle('off',!show);
      if(show){c.style.setProperty('--i',n++);c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')}});
    cnt.textContent=String(n).padStart(2,'0')+' projects';
  });
}

/* ---------- parallax, word reveal, process, progress (one scroll loop) ---------- */
const PAR=$$('[data-par]'),bar=$('#bar'),pr=$('.proc');
let PD=0,PON=false;
const psetup=()=>{
  if(!pr)return;PON=innerWidth>900;const tk=$('.pt-track',pr);
  if(PON){const last=tk.lastElementChild;PD=Math.max(0,last.offsetLeft+last.offsetWidth-innerWidth+tk.firstElementChild.offsetLeft);pr.style.height=(PD+innerHeight)+'px'}
  else{pr.style.height='';tk.style.transform=''}
};
function frame(){
  const vh=innerHeight;
  if(bar)bar.style.width=100*scrollY/(H.scrollHeight-vh)+'%';
  PAR.forEach(el=>{const r=el.parentNode.getBoundingClientRect();if(r.bottom<-100||r.top>vh+100)return;
    const c=r.top+r.height/2-vh/2,k=+el.dataset.par||.12,m=r.height*.11;el.style.translate='0 '+cl(-c*k,-m,m)+'px'});
  WD.forEach(({n,t})=>{const r=n.getBoundingClientRect();if(r.bottom<-50||r.top>vh)return;
    const p=cl((vh*.82-r.top)/(r.height+vh*.28)),k=Math.round(p*t.length);t.forEach((w,i)=>w.classList.toggle('on',i<k))});
  if(pr&&PON){const r=pr.getBoundingClientRect(),p=cl(-r.top/(r.height-vh));
    if(r.top<vh&&r.bottom>0){$('.pt-track',pr).style.transform=`translate3d(${-PD*p}px,0,0)`;$('.pbar i',pr).style.width=p*100+'%';$('.pcount b',pr).textContent='0'+Math.min(5,Math.floor(p*5)+1)}}
}
let tk2=false;const onS=()=>{hs();if(!tk2){tk2=true;raf(()=>{frame();tk2=false})}};
addEventListener('scroll',onS,{passive:true});addEventListener('resize',()=>{psetup();frame()});
psetup();hs();frame();addEventListener('load',()=>{psetup();frame()});

/* ---------- scroll spy + side dots ---------- */
if($('.dots')){
  const secs=$$('[id="home"],section[id]');
  const sp=new IntersectionObserver(es=>es.forEach(n=>{if(!n.isIntersecting)return;const id=n.target.id;
    $$('.dots a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+id));
    $$('nav.main a').forEach(a=>a.getAttribute('href')=='#'+id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}),{rootMargin:'-50% 0px -49% 0px'});
  secs.forEach(s=>sp.observe(s));
}

/* ---------- HOME: scroll-driven villa film ---------- */
const cv=$('#cv');
if(cv){
  const x=cv.getContext('2d'),IM=[1,2,3,4,5].map(i=>{const m=new Image();m.onload=()=>draw(last);m.src=`assets/img/s${i}.jpg`;return m});
  const CH=[["Stage 1","The plot","Every villa starts with a clear boundary and a clear brief."],["Stage 2","The blueprint","4,200 sq ft, G+1, 4 BHK with pool and deck. Planned to the last tile."],["Stage 3","The foundation","Footings, columns and steel laid by our own crew."],["Stage 4","The structure","Slabs, shuttering and scaffolding rise floor by floor."],["Stage 5","The handover","Lit, landscaped and ready to live in."]];
  let W,Ht,last=0,cur=-1,SH=0;
  const fr=$('.frame'),ch=$('.chap'),bars=$$('.rail2 b'),rdiv=$$('.rail2 div'),plan=$('.plan'),pp=$$('[pathLength]',plan),it=$('.intro'),en=$('.endtxt'),tr=$('.track'),r2=$('.rail2'),hint=$('.hint'),coord=$('.coord');
  const bg=$('#bg'),bx=bg.getContext('2d'),stg=$('.stage');let DD=1,WIDE=true,VW=innerWidth,VH=innerHeight;
  const size=()=>{
    const w=stg.clientWidth,h=stg.clientHeight,wide=w>=760&&w/h>1.15;
    if(w===VW&&h===VH&&wide===WIDE&&W)return;           /* ignore mobile toolbar show/hide jitter */
    VW=w;VH=h;WIDE=wide;DD=Math.min(devicePixelRatio||1,WIDE?2:1.5);
    W=cv.width=Math.round(w*DD);Ht=cv.height=Math.round(h*DD);bg.width=Math.round(w/8);bg.height=Math.round(h/8);
    fr.classList.toggle('wide',WIDE);H.classList.toggle('narrow',!WIDE);draw(last)};
  /* WIDE: whole picture always visible (between header and progress rail) over a blurred copy.
     NARROW (phones / portrait): picture sits in its own window above the text, so text never covers it. */
  let T0=0;
  function put(m,a,z){
    if(!m.complete||!m.width)return;
    if(WIDE){
      const r=Math.max(W/m.width,Ht/m.height)*z,cx=W/2,cy=Ht/2+(m.height*r-Ht)*.12;
      x.globalAlpha=a;x.drawImage(m,cx-m.width*r/2,cy-m.height*r/2,m.width*r,m.height*r);
      const w=bg.width,h=bg.height,rb=Math.max(w/m.width,h/m.height)*1.1;bx.globalAlpha=a;bx.drawImage(m,w/2-m.width*rb/2,h/2-m.height*rb/2,m.width*rb,m.height*rb);
      return;
    }
    const hd=66*DD,top=lerp(0,hd,T0),y0=lerp(top,Ht*.7,SH),h=lerp(lerp(Ht,Ht*.5-hd*.2,T0),Ht*.24,SH),x0=lerp(0,W*.06,SH),w=W-2*x0;
    const r=Math.max(w/m.width,h/m.height)*z;
    x.save();x.beginPath();x.rect(x0,y0,w,h);x.clip();x.globalAlpha=a;x.drawImage(m,x0+w/2-m.width*r/2,y0+h/2-m.height*r/2,m.width*r,m.height*r);x.restore();
  }
  function draw(f){
    last=f;T0=ez(cl(f*14));const pos=f*4,i=Math.min(3,Math.floor(pos)),fq=pos-i,a=ez(cl((fq-.45)/.55));
    x.globalAlpha=1;if(WIDE)x.clearRect(0,0,W,Ht);else{x.fillStyle='#0f100d';x.fillRect(0,0,W,Ht)}bx.globalAlpha=1;bx.fillStyle='#000';bx.fillRect(0,0,bg.width,bg.height);
    put(IM[i],1,1+.035*fq);put(IM[i+1],a,1.035-.035*a);x.globalAlpha=1;
    if(!WIDE){const hd=66*DD,top=lerp(0,hd,T0),y0=lerp(top,Ht*.7,SH),h=lerp(lerp(Ht,Ht*.5-hd*.2,T0),Ht*.24,SH);
      const g=x.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,'rgba(15,16,13,'+(.55*(1-T0)+.25)+')');g.addColorStop(.4,'rgba(15,16,13,'+.5*(1-T0)+')');g.addColorStop(1,'rgba(15,16,13,'+(.85*(1-T0)+.1)+')');
      x.fillStyle=g;x.fillRect(lerp(0,W*.06,SH),y0,W-2*lerp(0,W*.06,SH),h)}
    return i+(a>.5?1:0);
  }
  function tick(){
    const r=tr.getBoundingClientRect(),p=cl(-r.top/(r.height-stg.clientHeight)),f=cl(p/.86),sh=ez(cl((p-.86)/.14)),idx=(SH=sh,draw(f)),pos=f*4;
    if(idx!==cur){cur=idx;const c=CH[idx];ch.innerHTML=`<em>${c[0]} of 5</em><span class="num">0${idx+1}</span><h2>${c[1]}</h2><p>${c[2]}</p>`;ch.classList.remove('on');void ch.offsetWidth;ch.classList.add('on')}
    const ho=1-cl(f*14);it.style.opacity=ho;it.style.pointerEvents=ho<.3?'none':'';hint.style.opacity=1-cl(sh*3);hint.style.pointerEvents=sh>.2?'none':'';coord.style.opacity=ho;
    if(AU.on&&Math.abs(scrollY-AU.last)>6)stopA(false);
    ch.style.visibility=f>.04&&sh<.2?'visible':'hidden';
    bars.forEach((b,k)=>b.style.width=100*cl(pos-k+.5,0,1)+'%');rdiv.forEach((d,k)=>d.classList.toggle('on',k===idx&&f>.02));
    const q=cl((pos-.9)/.8);pp.forEach(a=>a.style.strokeDashoffset=1-q);plan.style.opacity=(pos>.8&&pos<1.85?1:0)*(1-sh);plan.style.transition='opacity .5s';
    r2.style.opacity=1-sh;en.style.opacity=sh;en.style.transform=`translateY(calc(-50% + ${30*(1-sh)}px))`;en.style.pointerEvents=sh>.6?'auto':'none';
    fr.classList.toggle('sh',sh>.3);
    if(!WIDE){fr.style.transform='none';fr.style.clipPath='none';fr.style.borderRadius='0'}
    else{const g=Math.max(innerWidth*.05,(innerWidth-1280)/2+innerWidth*.05),s=1-.58*sh;fr.style.clipPath='none';fr.style.transform=`translateX(${-g*sh}px) scale(${s})`;fr.style.borderRadius=(8*sh/s)+'px'}
  }

  /* ----- autoplay: the film plays itself; any user input takes over ----- */
  const AU={on:false,u0:0,t0:0,last:-1,id:0},TT=16000,btn=$('.auto'),bl=$('span',btn);
  const SS=pos=>{if(pos>=4)return 4;const i=Math.floor(pos),q=pos-i;return i+ez(cl((q-.2)/.6))};
  const PP=u=>u<.88?SS(4*u/.88)/4*.86:.86+.14*ez((u-.88)/.12);
  const LUT=Array.from({length:801},(_,k)=>PP(k/800));
  const tmax=()=>tr.offsetHeight-stg.clientHeight,ttop=()=>tr.getBoundingClientRect().top+scrollY;
  function setBtn(){btn.dataset.state=AU.on?'playing':'paused';bl.textContent=AU.on?'Pause':'Play';btn.setAttribute('aria-label',AU.on?'Pause build animation':'Play build animation')}
  function stopA(){AU.on=false;cancelAnimationFrame(AU.id);setBtn()}
  function stepA(now){if(!AU.on)return;const u=cl(AU.u0+(now-AU.t0)/TT),y=Math.round(ttop()+PP(u)*tmax());AU.last=y;scrollTo({top:y,behavior:'instant'});if(u>=1){stopA();return}AU.id=raf(stepA)}
  function playA(){let p=cl(-tr.getBoundingClientRect().top/tmax());if(p>.985||p<0||tr.getBoundingClientRect().bottom<stg.clientHeight){scrollTo({top:ttop(),behavior:'instant'});p=0}
    let k=LUT.findIndex(v=>v>=p-1e-4);if(k<0)k=0;AU.u0=k/800;AU.t0=performance.now();AU.on=true;AU.last=scrollY;setBtn();AU.id=raf(stepA)}
  btn.onclick=()=>AU.on?stopA():playA();
  window.heroAuto=()=>{if(RM||scrollY>40||location.hash){setBtn();return}playA()};
  ['wheel','touchstart','mousedown'].forEach(ev=>addEventListener(ev,e=>{if(AU.on&&!(btn.contains(e.target)))stopA()},{passive:true}));
  addEventListener('keydown',e=>{if(AU.on&&['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))stopA()});
  btn.dataset.state='idle';
  addEventListener('scroll',tick,{passive:true});addEventListener('resize',()=>{size();tick()});size();tick();
}
