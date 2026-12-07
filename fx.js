/* ===================== MELORA · FX ===================== */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer:fine)').matches;
const fa=n=>Number(n).toLocaleString('fa-IR');

/* ---------- 1. progress bar ---------- */
const bar=document.createElement('div');bar.className='page-progress';document.body.appendChild(bar);

/* ---------- 2. reveal + word split ---------- */
const WORD_SEL='.center-heading h2,.section-head h2,.banner-content h2,.art-copy h2,.why-copy h2,.appointment-copy h2,.artisan-copy h2,.gem-copy h2,.testimonials>div h2';
function splitWords(el){
  if(el.dataset.split) return; el.dataset.split=1;
  let n=0; const walk=node=>{
    [...node.childNodes].forEach(c=>{
      if(c.nodeType===3){
        const frag=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t=>{
          if(!t) return;
          if(/^\s+$/.test(t)){frag.appendChild(document.createTextNode(' '));return;}
          const w=document.createElement('span');w.className='w';
          const i=document.createElement('i');i.textContent=t;i.style.setProperty('--wd',n++);w.appendChild(i);frag.appendChild(w);
        });
        c.replaceWith(frag);
      } else if(c.nodeType===1 && c.tagName!=='BR') walk(c);
    });
  }; walk(el);
}
const REVEAL_SEL='.center-heading,.section-head,.collection-grid>*,.product,.art-copy,.why-copy,.testimonials>*,.appointment-copy,.appointment-form,.journal-card,.stat,.benefits .benefit,.artisan-copy,.banner-content,.gem-copy';
const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('in','in-words');io.unobserve(e.target);}
}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
function scan(root=document){
  $$(REVEAL_SEL,root).forEach(el=>{
    if(el.dataset.revealed||el.closest('.sh-stage')) return;
    el.dataset.revealed=1;
    const sib=el.parentElement?[...el.parentElement.children].indexOf(el):0;
    el.style.setProperty('--d',Math.min(sib,6));
    if(!reduce){el.setAttribute('data-reveal','');}
    io.observe(el);
  });
  $$(WORD_SEL,root).forEach(h=>{ if(!reduce) splitWords(h); });
}
scan();
new MutationObserver(m=>{ if(m.some(x=>x.addedNodes.length)){ scan(); tagTilt(); } }).observe($('#productGrid'),{childList:true});

/* ---------- 3. tilt + magnetic + cursor ---------- */
const TILT_SEL='.product,.category,.testimonial,.journal-card,.appointment-form,.stat';
function tagTilt(){ $$(TILT_SEL).forEach(e=>e.classList.add('tilt')); }
tagTilt();
let curTilt=null;
function resetTilt(t){ if(!t)return; t.style.setProperty('--rx','0deg');t.style.setProperty('--ry','0deg');t.classList.remove('hot'); }
const ring=document.createElement('div'),dot=document.createElement('div');
ring.className='cur';dot.className='cur-dot';document.body.append(ring,dot);
let mx=-100,my=-100,rx=-100,ry=-100;
if(fine && !reduce){
  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    mx=e.clientX;my=e.clientY;ring.classList.add('show');dot.classList.add('show');
    const t=e.target.closest&&e.target.closest('.tilt');
    if(t!==curTilt){resetTilt(curTilt);curTilt=t;}
    if(t){
      const r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      t.style.setProperty('--ry',((px-.5)*12).toFixed(2)+'deg');
      t.style.setProperty('--rx',(-(py-.5)*12).toFixed(2)+'deg');
      t.style.setProperty('--mx',(px*100).toFixed(1)+'%');t.style.setProperty('--my',(py*100).toFixed(1)+'%');
      t.classList.add('hot');
    }
    const hov=e.target.closest&&e.target.closest('a,button,.tilt,input,select');
    ring.classList.toggle('big',!!hov);
    $$('.btn.mag').forEach(b=>{ if(b!==e.target.closest('.btn')){b.style.setProperty('--tx','0px');b.style.setProperty('--ty','0px');b.classList.remove('mag');} });
    const b=e.target.closest&&e.target.closest('.btn');
    if(b){const r=b.getBoundingClientRect();b.classList.add('mag');
      b.style.setProperty('--tx',((e.clientX-(r.left+r.width/2))*.22).toFixed(1)+'px');
      b.style.setProperty('--ty',((e.clientY-(r.top+r.height/2))*.35).toFixed(1)+'px');}
  },{passive:true});
  document.addEventListener('pointerleave',()=>{ring.classList.remove('show');dot.classList.remove('show');resetTilt(curTilt);curTilt=null;});
}

/* ---------- 4. marquee ---------- */
const mq=$('.marquee');
const rows=mq?$$('.mq-row',mq).map(r=>{
  const html=r.dataset.txt;
  r.innerHTML=Array(4).fill('<span>'+html+'</span>').join('');
  return {el:r,dir:+r.dataset.dir,x:0,w:0};
}):[];
function measure(){ rows.forEach(r=>{r.w=r.el.firstElementChild.offsetWidth; if(r.dir>0&&!r.x) r.x=-r.w;}); }
if(rows.length){ measure(); addEventListener('resize',measure); document.fonts&&document.fonts.ready.then(measure); }

/* ---------- 5. gem: real photos on a 3D carousel ---------- */
const rosette=$('#gemRosette');
if(rosette){ let h='<g fill="none" stroke="url(#gg)" stroke-width="1">';
  for(let i=0;i<60;i++) h+='<ellipse rx="470" ry="'+(60+i*3.2).toFixed(1)+'" transform="rotate('+(i*3)+')"/>';
  h+='</g>'; rosette.innerHTML='<defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8924f" stop-opacity=".42"/><stop offset="1" stop-color="#8a6a32" stop-opacity=".14"/></linearGradient></defs>'+h; }
const orbs=[$('#orb1'),$('#orb2'),$('#orb3')];
const ringEl=$('#gemRing'), gemSec=$('#gem'), planes=$$('.gp');
/* sparkles */
const sp=$('#sparkles');
if(sp){ for(let i=0;i<16;i++){const e=document.createElement('i');e.style.left=(8+Math.random()*84)+'%';e.style.top=(6+Math.random()*80)+'%';
  e.style.setProperty('--sd',(Math.random()*3.2).toFixed(2)+'s');e.style.scale=(.6+Math.random()*1.1).toFixed(2);sp.appendChild(e);} }
const panels=$$('.gem-panel'), dots=$$('.gem-dots i');

/* ---------- 6. parallax targets ---------- */
const PAR=[
  ['.artisan-banner>img',.12],['.why>img',.07],['.appointment>img',.06],
  ['.art-gallery img:nth-child(1)',-.06],['.art-gallery img:nth-child(2)',.09],['.art-gallery img:nth-child(3)',.04],
  ['.journal-card img',.0]
];
const parEls=[];
PAR.forEach(([sel,k])=>$$(sel).forEach(el=>{ if(k) parEls.push({el,k}); }));
const mega=$('.mega');
const heroWrap=$('#scrollHero');

/* ---------- 7. counters ---------- */
const counters=$$('[data-count]');
const cio=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return; cio.unobserve(e.target);
  const el=e.target,to=+el.dataset.count,suf=el.dataset.suf||'',t0=performance.now(),D=1800;
  const step=t=>{const p=clamp((t-t0)/D,0,1),v=Math.round(to*(1-Math.pow(1-p,4)));el.textContent=fa(v)+suf;if(p<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}),{threshold:.5});
counters.forEach(c=>{c.textContent=fa(0)+(c.dataset.suf||'');cio.observe(c);});

/* ---------- 8. main loop ---------- */
let lastY=scrollY,vel=0,gp=0,gt=0,last=performance.now();
function loop(now){
  const dt=Math.min(now-last,64);last=now;
  const y=scrollY,vh=innerHeight;
  const dy=y-lastY;lastY=y; vel+=(dy-vel)*Math.min(1,dt/90);
  /* progress bar */
  const maxS=document.documentElement.scrollHeight-vh;
  bar.style.transform='scaleX('+clamp(y/Math.max(maxS,1),0,1).toFixed(4)+')';
  /* cursor */
  rx+=(mx-rx)*Math.min(1,dt/70);ry+=(my-ry)*Math.min(1,dt/70);
  ring.style.transform='translate3d('+rx.toFixed(1)+'px,'+ry.toFixed(1)+'px,0)';
  dot.style.transform='translate3d('+mx+'px,'+my+'px,0)';
  if(!reduce){
    /* marquee */
    rows.forEach(r=>{
      if(!r.w)return;
      r.x+=r.dir*(46*dt/1000+Math.abs(vel)*.9);
      if(r.dir<0&&r.x<=-r.w) r.x+=r.w; if(r.dir>0&&r.x>=0) r.x-=r.w;
      r.el.style.transform='translate3d('+r.x.toFixed(1)+'px,0,0) skewX('+clamp(-vel*.35,-9,9).toFixed(2)+'deg)';
    });
    /* parallax */
    parEls.forEach(({el,k})=>{
      const b=el.parentElement.getBoundingClientRect();
      if(b.bottom<-200||b.top>vh+200)return;
      const c=(b.top+b.height/2-vh/2);
      el.style.translate='0 '+(-c*k).toFixed(1)+'px';
    });
    /* gem carousel */
    if(gemSec&&ringEl){
      const b=gemSec.getBoundingClientRect(), total=gemSec.offsetHeight-vh*.9;
      gt=clamp(-b.top/Math.max(total,1),0,1);
      gp+=(gt-gp)*(1-Math.pow(.003,dt/1000));
      const N=planes.length, pos=clamp(gp*(N-1)*1.0001,0,N-1), i0=Math.floor(pos), f=pos-i0;
      const k=clamp((f-.18)/.64,0,1), f2=k*k*(3-2*k);            /* dwell on each photo, glide between */
      const step=Math.min(i0,N-2)+(i0>=N-1?1:f2), rot=-step*90;
      const t=now/1000, tilt=-4+Math.sin(t*.9)*2.2, bob=Math.sin(t*1.1)*7, pulse=1-.07*Math.sin(Math.PI*(i0>=N-1?0:f2));
      const R=innerWidth<900?185:320;
      ringEl.style.setProperty('--rad',R+'px');
      ringEl.style.transform='translate3d(0,'+bob.toFixed(1)+'px,'+(-R*pulse).toFixed(1)+'px) rotateX('+tilt.toFixed(2)+'deg) rotateY('+rot.toFixed(2)+'deg)';
      planes.forEach((p,i)=>{
        const ang=(i*90+rot)*Math.PI/180;
        p.style.setProperty('--br',(.55+.45*Math.max(0,Math.cos(ang))).toFixed(3));
      });
      orbs.forEach((o,j)=>{ if(!o)return; const sp=[22,-15,9][j];
        o.style.transform='translate3d(0,'+(bob*.4).toFixed(1)+'px,'+(-R).toFixed(1)+'px) rotateX('+(76-j*3+Math.sin(t*.5+j)*2).toFixed(2)+'deg) rotateZ('+((t*sp+gp*[160,-120,90][j])%360).toFixed(2)+'deg)'; });
      if(rosette) rosette.style.transform='rotate('+(gp*70+t*2.5).toFixed(2)+'deg) scale('+(1+Math.sin(t*.4)*.02).toFixed(3)+')';
      const idx=clamp(Math.round(step),0,N-1);
      panels.forEach((p,j)=>p.classList.toggle('on',j===idx));
      dots.forEach((d,j)=>d.style.setProperty('--f',clamp(step-j+1,0,1).toFixed(3)));
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- 9. mega wordmark ---------- */
if(mega){
  const word=mega.dataset.word||'Melora';
  mega.innerHTML=[...word].map((ch,i)=>'<span style="--ld:'+i+'">'+ch+'</span>').join('');
  const mio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){mega.classList.add('in');mio.disconnect();}}),{threshold:.2});
  mio.observe(mega);
}
})();
