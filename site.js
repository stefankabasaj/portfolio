const cur=document.getElementById('cur'),ring=document.getElementById('cur-ring');
let rx=0,ry=0,cx=0,cy=0;
document.addEventListener('mousemove',e=>{cx=e.clientX;cy=e.clientY;cur.style.left=cx+'px';cur.style.top=cy+'px'},{passive:true});
(function raf(){rx+=(cx-rx)*.12;ry+=(cy-ry)*.12;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(raf)})();
const prog=document.getElementById('prog');

(function(){
  const c=document.getElementById('cvs'),ctx=c?.getContext('2d');
  if(!ctx||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let W,H,pts=[];
  function resize(){W=c.width=innerWidth;H=c.height=innerHeight}
  addEventListener('resize',resize);resize();
  const cols=['96,165,250','59,130,246','37,99,235','147,197,253','6,182,212'];
  const PCOUNT=innerWidth<700?42:(innerWidth<1100?70:110);for(let i=0;i<PCOUNT;i++) pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.26,vy:(Math.random()-.5)*.26,r:Math.random()*1.6+.35,a:Math.random()*.4+.08,col:cols[Math.floor(Math.random()*cols.length)]});
  let mx=-999,my=-999;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
  let paused=false;document.addEventListener('visibilitychange',()=>{paused=document.hidden});
  (function draw(){
    if(paused){requestAnimationFrame(draw);return}
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
      const dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<(W<700?80:118)){ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.strokeStyle=`rgba(96,165,250,${.09*(1-d/118)})`;ctx.lineWidth=.5;ctx.stroke()}
    }
    for(const p of pts){
      const dx=p.x-mx,dy=p.y-my,d=Math.sqrt(dx*dx+dy*dy);
      if(d<95){const f=.0048*(95-d)/95;p.vx+=dx*f;p.vy+=dy*f}
      const sp=Math.sqrt(p.vx*p.vx+p.vy*p.vy);
      if(sp>.62){p.vx*=.62/sp;p.vy*=.62/sp}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(${p.col},${p.a})`;ctx.fill();
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
    }
    requestAnimationFrame(draw);
  })();
})();
(function(){
  const ph=['Backend engineer.','Java, Spring Boot and PostgreSQL.','APIs and business applications.','Open to remote opportunities.'];
  const el=document.getElementById('typed');if(!el)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=ph[0];return;}
  let pi=0,ci=0,del=false;
  function t(){const p=ph[pi];if(!del){el.textContent=p.slice(0,++ci);if(ci===p.length){del=true;setTimeout(t,2100);return;}}else{el.textContent=p.slice(0,--ci);if(ci===0){del=false;pi=(pi+1)%ph.length;setTimeout(t,480);return;}}setTimeout(t,del?38:65);}
  setTimeout(t,1400);
})();
const ro=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('up')}),{threshold:.09});
document.querySelectorAll('.rev,.rev-l,.rev-r').forEach(el=>ro.observe(el));
const tr=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)x.target.classList.add('up')}),{threshold:.2});
document.querySelectorAll('.sh-title').forEach(el=>tr.observe(el));
(function(){
  const o=new IntersectionObserver(e=>{
    e.forEach(x=>{
      if(!x.isIntersecting)return;
      x.target.querySelectorAll('.ti').forEach((el,i)=>{
        el.style.setProperty('--fd',(2.8+Math.random()*1.4).toFixed(2)+'s');
        el.style.setProperty('--fdl',(Math.random()*1.8).toFixed(2)+'s');
        setTimeout(()=>el.classList.add('vis'),i*42);
      });
      o.unobserve(x.target);
    });
  },{threshold:.05});
  o.observe(document.getElementById('tc'));
})();
(function(){
  const co=new IntersectionObserver(e=>{e.forEach(x=>{if(!x.isIntersecting)return;const el=x.target,t=+el.dataset.target;let v=0;const inc=t/(1600/16);const tm=setInterval(()=>{v+=inc;if(v>=t){el.textContent=t+'+';clearInterval(tm);return}el.textContent=Math.floor(v)},16);co.unobserve(el);});},{threshold:.6});
  document.querySelectorAll('.sc-n[data-target]').forEach(n=>co.observe(n));
})();
(function(){
  document.querySelectorAll('[data-tilt]').forEach(card=>{
    const shine=card.querySelector('.tilt-shine,.pc-shine');
    card.addEventListener('mouseenter',()=>card.style.transition='transform .1s ease');
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      card.style.transform=`perspective(1000px) rotateX(${(y-.5)*-14}deg) rotateY(${(x-.5)*14}deg) translateZ(10px)`;
      if(shine){shine.style.setProperty('--mx',x*100+'%');shine.style.setProperty('--my',y*100+'%')}
    });
    card.addEventListener('mouseleave',()=>{
      card.style.transition='transform .65s cubic-bezier(.22,1,.36,1)';
      card.style.transform='perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
      setTimeout(()=>card.style.transition='',700);
    });
  });
})();
(function(){
  document.querySelectorAll('.btn-p,.btn-g,.gh-btn').forEach(btn=>{
    btn.addEventListener('mousemove',e=>{
      const r=btn.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)*.22,y=(e.clientY-r.top-r.height/2)*.22;
      btn.style.transform=`translate(${x}px,${y}px)`;
    });
    btn.addEventListener('mouseleave',()=>{btn.style.transform=''});
  });
})();
(function(){
  document.addEventListener('click',e=>{
    if(e.target.closest('input,textarea,button,a,form'))return;
    for(let i=0;i<10;i++){
      const sp=document.createElement('div'),angle=Math.random()*Math.PI*2,dist=35+Math.random()*65,size=2+Math.random()*4;
      const cols=['96,165,250','147,197,253','6,182,212','59,130,246','255,255,255'];
      sp.style.cssText=`position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:${size}px;height:${size}px;border-radius:50%;pointer-events:none;z-index:9999;background:rgba(${cols[Math.floor(Math.random()*cols.length)]},0.9);box-shadow:0 0 6px rgba(59,130,246,.6);transform:translate(-50%,-50%);animation:sparkFly .65s ease-out forwards;--dx:${Math.cos(angle)*dist}px;--dy:${Math.sin(angle)*dist}px`;
      document.body.appendChild(sp);setTimeout(()=>sp.remove(),680);
    }
  });
})();
(function(){
  const deco=document.querySelector('.hdeco');
  if(!deco)return;
  document.addEventListener('mousemove',e=>{
    const x=(e.clientX/innerWidth-.5)*18,y=(e.clientY/innerHeight-.5)*12;
    deco.style.transform=`translate(${x}px,${y}px)`;
  },{passive:true});
})();
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const id = link.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
});


/* MOBILE SLIDE-OUT MENU */
(function(){
  const t=document.getElementById('navToggle'),m=document.getElementById('mobileMenu');
  if(!t||!m)return;
  let open=false;
  function set(o){
    open=o;
    m.classList.toggle('open',o);
    t.classList.toggle('open',o);
    document.body.classList.toggle('menu-open',o);
    t.setAttribute('aria-expanded',o?'true':'false');
    t.setAttribute('aria-label',o?'Close menu':'Open menu');
    m.setAttribute('aria-hidden',o?'false':'true');
  }
  t.addEventListener('click',e=>{e.stopPropagation();set(!open)});
  m.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
    if(a.getAttribute('href').startsWith('#')) set(false);
  }));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open)set(false)});
  addEventListener('resize',()=>{if(innerWidth>1050&&open)set(false)});
})();
/* HERO SPOTLIGHT (desktop) */
(function(){
  const h=document.querySelector('.hero');
  if(!h||!matchMedia('(pointer:fine)').matches)return;
  h.addEventListener('mousemove',e=>{
    const r=h.getBoundingClientRect();
    h.style.setProperty('--hx',((e.clientX-r.left)/r.width*100)+'%');
    h.style.setProperty('--hy',((e.clientY-r.top)/r.height*100)+'%');
  },{passive:true});
})();
/* BATCHED SCROLL (rAF — progress bar + active nav, single reflow) */
(function(){
  const prog=document.getElementById('prog');
  const links=[...document.querySelectorAll('.nlinks a:not(.nav-cta)')];
  const secs=links.map(link=>document.getElementById(link.getAttribute('href').slice(1))).filter(Boolean);
  let ticking=false;
  function onScroll(){
    if(ticking)return; ticking=true;
    requestAnimationFrame(()=>{
      const y=scrollY;
      if(prog){const h=document.documentElement.scrollHeight-innerHeight;prog.style.width=(h>0?Math.max(0,Math.min(100,y/h*100)):0)+'%';}
      let cur='';
      for(const s of secs){if(y>=s.offsetTop-150)cur=s.id;}
      for(const l of links){const active=l.getAttribute('href')==='#'+cur;l.classList.toggle('act',active);if(active)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');}
      ticking=false;
    });
  }
  addEventListener('scroll',onScroll,{passive:true});
  onScroll();
})();
/* TECH ICON — tap to reveal name */
(function(){
  const items=[...document.querySelectorAll('.tg-item')];
  if(!items.length)return;
  let timer=null;
  items.forEach(it=>{
    it.addEventListener('click',e=>{
      e.stopPropagation();
      const wasOpen=it.classList.contains('show-name');
      items.forEach(x=>x.classList.remove('show-name'));
      if(!wasOpen){
        it.classList.add('show-name');
        clearTimeout(timer);
        timer=setTimeout(()=>it.classList.remove('show-name'),2200);
      }
    });
  });
  /* tap elsewhere closes any open label */
  document.addEventListener('click',()=>{items.forEach(x=>x.classList.remove('show-name'))});
})();
/* logo -> smooth scroll to top */
(function(){var l=document.getElementById('logoLink');if(l)l.addEventListener('click',function(e){e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});})();
