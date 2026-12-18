/* AZRA site script. No third-party code; DOM text is set with textContent only. */
(function(){
  /* Buttons driven by site.config.js. Empty URL = safe default already in the HTML (no link to a store or file that does not exist). */
  var C=window.AZRA_SITE||{};
  var FR=(document.documentElement.lang||'').toLowerCase().indexOf('fr')===0;
  function T(en,fr){return FR?fr:en}
  function ok(u){if(typeof u!=='string'||!/^https:\/\/[^\s"'<>]+$/.test(u))return false;try{var x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password}catch(e){return false}}
  function ext(a,u){a.setAttribute('href',u);a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer');a.removeAttribute('aria-disabled');a.classList.remove('is-off')}
  Array.prototype.forEach.call(document.querySelectorAll('[data-buy]'),function(a){
    if(ok(C.STORE_URL)){ext(a,C.STORE_URL);a.textContent=T('Buy Early Access','Acheter l\u2019acc\u00e8s anticip\u00e9')}
    else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.classList.add('is-off');a.textContent=T('Opening soon','Bient\u00f4t disponible')}
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-download]'),function(a){
    if(ok(C.DOWNLOAD_URL)){ext(a,C.DOWNLOAD_URL);a.textContent=T('Download free (no key needed)','T\u00e9l\u00e9charger gratuitement (aucune cl\u00e9)')}
    else if(ok(C.DISCORD_URL)){ext(a,C.DISCORD_URL);a.textContent=T('Free download: available in a few minutes \u00b7 Join the Discord','T\u00e9l\u00e9chargement gratuit : disponible dans quelques minutes \u00b7 Rejoindre le Discord')}
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-discord]'),function(a){if(ok(C.DISCORD_URL))ext(a,C.DISCORD_URL)});
  if(typeof C.VERSION==='string')Array.prototype.forEach.call(document.querySelectorAll('[data-version]'),function(e){e.textContent=C.VERSION});
})();
(function(){
  /* Hero: one still frame of the refined shape, no motion. The video is created after the page scripts have run, so the play/pause observer leaves it alone. */
  var w=document.querySelector('.hv-w[data-v="d"]');if(!w)return;
  function lazy(root){
    Array.prototype.forEach.call(root.querySelectorAll('.hv-vslot'),function(s){
      var v=document.createElement('video');v.className='hv-vid';v.id=s.getAttribute('data-id');
      v.muted=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');
      if(s.getAttribute('data-loop')==='1')v.loop=true;
      v.preload='auto';v.src=s.getAttribute('data-src');
      s.parentNode.replaceChild(v,s);
    });
  }
  setTimeout(function(){
    lazy(w);
    var v=document.getElementById('dVid');if(!v)return;
    function still(){var d=v.duration;if(isFinite(d)&&d>0){v.currentTime=Math.max(0,d-.15);return}var f=function(){v.removeEventListener('timeupdate',f);v.currentTime=Math.max(0,v.duration-.15)};v.addEventListener('timeupdate',f);v.currentTime=1e7}
    v.addEventListener('play',function(){v.pause()});
    if(v.readyState>=1)still();else v.addEventListener('loadedmetadata',still);
    window.dispatchEvent(new Event('resize'));
  },0);
})();
(function(){
  /* Size each asymmetric row so the big clip and the stacked pair end on the same line, using each video's real aspect ratio. */
  var rows=document.querySelectorAll('.row-asym');
  function ar(fig){var p=getComputedStyle(fig.querySelector('video')).getPropertyValue('--ar').split('/');return parseFloat(p[0])/parseFloat(p[1])}
  function fitRow(row){
    var flip=row.classList.contains('flip');
    row.style.gridTemplateColumns='';
    if(getComputedStyle(row).gridTemplateColumns.trim().split(/\s+/).length<2)return;
    var big=row.querySelector('[data-big]'),smalls=row.querySelectorAll('.col .shot');
    var g=parseFloat(getComputedStyle(row).columnGap)||16,W=row.clientWidth-g,aB=ar(big),R=W/3.58;
    function set(r){row.style.gridTemplateColumns=flip?(r+'px '+(W-r)+'px'):((W-r)+'px '+r+'px')}
    for(var i=0;i<3;i++){
      set(R);
      var S=0,C=0;smalls.forEach(function(f){S+=1/ar(f);C+=f.querySelector('figcaption').offsetHeight+3});
      C+=g*(smalls.length-1);
      var cB=big.querySelector('figcaption').offsetHeight+3;
      R=(W/aB+cB-C)/(S+1/aB);
    }
    var a=(W-R).toFixed(2),b=R.toFixed(2);
    row.style.gridTemplateColumns=flip?('minmax(0,'+b+'fr) minmax(0,'+a+'fr)'):('minmax(0,'+a+'fr) minmax(0,'+b+'fr)');
  }
  function fit(){rows.forEach(fitRow)}
  fit();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  if('ResizeObserver' in window){rows.forEach(function(row){var lw=0;new ResizeObserver(function(){var w=row.clientWidth;if(w!==lw){lw=w;fitRow(row)}}).observe(row)})}
  else window.addEventListener('resize',fit);
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vids=document.querySelectorAll('video');
  if(reduce){vids.forEach(function(v){v.removeAttribute('autoplay');v.pause()});return}
  var hv=document.getElementById('hv'),hero=document.querySelector('.p-media');
  var ticking=false;
  window.addEventListener('scroll',function(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      var r=hero.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height)));
      hv.style.transform='scale('+(1.04+p*0.08)+') translateY('+(p*28)+'px)';ticking=false;
    });
  },{passive:true});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}else v.pause()})},{threshold:.05});
    vids.forEach(function(v){io.observe(v)});
  }
})();

(function(){
  /* Each panel's outline is a rounded polygon in its sheet (W x H units), scaled to the real size: [x,y,cornerRadius]. */
  function build(pts,w,h,W,H){
    /* 1. scale to px, 2. inset every edge by half the gap (the gap shows the page background), 3. sheet corners stay rounded, seam corners get a bevel. */
    var G=6,P=pts.map(function(q){return {x:q[0]*w/W,y:q[1]*h/H,r:q[2],corner:q[2]>=28}}),n=P.length,area=0,i;
    for(i=0;i<n;i++){var a=P[i],b=P[(i+1)%n];area+=a.x*b.y-b.x*a.y}
    var sgn=area>0?1:-1,Q=[];
    /* inward normal for orientation sgn: (-dy,dx)*sgn */
    function off(a,b){var dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;return {x:a.x+(-dy)*sgn*G,y:a.y+dx*sgn*G,dx:dx,dy:dy}}
    for(i=0;i<n;i++){
      var pv=P[(i+n-1)%n],c=P[i],nx=P[(i+1)%n],L1=off(pv,c),L2=off(c,nx),den=L1.dx*L2.dy-L1.dy*L2.dx,pt;
      if(Math.abs(den)<1e-4){pt={x:c.x+(-L2.dy)*sgn*G,y:c.y+L2.dx*sgn*G}}
      else{var t=((L2.x-L1.x)*L2.dy-(L2.y-L1.y)*L2.dx)/den;pt={x:L1.x+L1.dx*t,y:L1.y+L1.dy*t};var m=Math.hypot(pt.x-c.x,pt.y-c.y);if(m>G*4){var k=G*4/m;pt={x:c.x+(pt.x-c.x)*k,y:c.y+(pt.y-c.y)*k}}}
      Q.push({x:pt.x,y:pt.y,r:c.r,corner:c.corner});
    }
    function toward(a,b,t){var dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;t=Math.min(t,l/2);return {x:a.x+dx/l*t,y:a.y+dy/l*t}}
    var d='';
    for(i=0;i<n;i++){
      var c=Q[i],pr=Q[(i+n-1)%n],nx=Q[(i+1)%n];
      if(c.r>0){
        var cut=c.corner?c.r:c.r*.8,a1=toward(c,pr,cut),b1=toward(c,nx,cut);
        d+=(d?'L':'M')+a1.x.toFixed(1)+' '+a1.y.toFixed(1)+(c.corner?'Q'+c.x.toFixed(1)+' '+c.y.toFixed(1)+' ':'L')+b1.x.toFixed(1)+' '+b1.y.toFixed(1);
      }else d+=(d?'L':'M')+c.x.toFixed(1)+' '+c.y.toFixed(1);
    }
    return 'path("'+d+'Z")';
  }
  function init(id,W,H,S){
    var m=document.getElementById(id);if(!m)return;
    function apply(){
      var on=window.innerWidth>980,w=m.clientWidth,h=m.clientHeight;
      Object.keys(S).forEach(function(k){
        var el=m.querySelector('.p-'+k);if(!el)return;
        el.style.borderRadius=on?'0':'';
        el.style.clipPath=on?build(S[k],w,h,W,H):'';
      });
    }
    apply();
    if('ResizeObserver' in window)new ResizeObserver(apply).observe(m);
    window.addEventListener('resize',apply);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(apply);
  }
  init('mosaic',1200,700,{
    title:[[0,0,30],[500,0,22],[500,255,22],[415,350,22],[0,350,22]],
    media:[[500,0,22],[1200,0,30],[1200,460,22],[870,460,22],[800,415,22],[520,415,22],[415,350,22],[500,255,22]],
    wide:[[0,350,22],[415,350,22],[520,415,22],[800,415,22],[870,460,22],[800,700,22],[0,700,30]],
    prod:[[870,460,22],[1200,460,22],[1200,700,30],[800,700,22]]
  });
  init('wmosaic',1200,940,{
    a:[[0,0,30],[700,0,22],[700,160,22],[630,430,22],[277,430,14],[300,400,10],[270,360,10],[190,360,10],[150,320,14],[0,320,22]],
    b:[[700,0,22],[985,0,22],[925,300,22],[860,300,22],[800,250,22],[676.7,250,22],[700,160,22]],
    t:[[985,0,22],[1200,0,30],[1200,300,22],[925,300,22]],
    e:[[676.7,250,22],[800,250,22],[860,300,22],[1200,300,22],[1200,500,22],[900,500,22],[840,430,22],[630,430,22]],
    f:[[0,320,22],[150,320,12],[190,360,10],[270,360,10],[300,400,12],[240,480,10],[200,560,10],[0,560,22]],
    c:[[0,560,22],[200,560,10],[240,480,10],[277,430,14],[630,430,22],[840,430,22],[900,500,22],[860,860,16],[780,940,28],[480,940,28],[400,860,16],[0,860,30]],
    d:[[900,500,22],[1200,500,22],[1200,860,30],[860,860,22]]
  });
})();
(function(){
  /* Scroll effects. Everything is added by script so the page is fully visible without it. */
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var $=function(q,c){return Array.prototype.slice.call((c||document).querySelectorAll(q))};
  /* 1. Panels assemble: each of the four panels slides in from its own side, staggered. Hero on load, work sheet on scroll. */
  var dirs={title:['-34px','0px'],media:['34px','0px'],wide:['0px','34px'],prod:['30px','30px'],a:['-34px','0px'],b:['34px','0px'],c:['0px','34px'],d:['30px','30px']};
  $('.mosaic').forEach(function(m,mi){
    var ps=$('.p',m);
    if(mi===0)ps.forEach(function(p,i){
      var k=(p.className.match(/p-(\w+)/)||[])[1],d=dirs[k]||['0px','24px'];
      p.classList.add('rv');p.style.setProperty('--tx',d[0]);p.style.setProperty('--ty',d[1]);p.style.setProperty('--d',(i*.09).toFixed(2)+'s');
    });
    function go(){ps.forEach(function(p,i){setTimeout(function(){p.classList.add('in');},i*90)})}
    if(mi===0){setTimeout(go,80)}
    else if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){go();o.disconnect()}},{threshold:.12});o.observe(m)}
    else go();
  });
  /* 2. Headings, sub-lines and cards rise in. */
  /* Headings and cards stay visible: only the hero panels animate in. */
  /* Fail open: when the whole page is already in view (tall viewport, full-page capture, print), show everything at once, no transition. */
  function revealNow(){$('.rv').forEach(function(e){e.classList.add('now','in')})}
  function whole(){return innerHeight>=document.documentElement.scrollHeight-60}
  window.addEventListener('beforeprint',revealNow);
  window.addEventListener('resize',function(){if(whole())revealNow()});
  setTimeout(function(){if(whole())revealNow()},400);
  /* 3. Progress hairline, video drift, active nav link. */
  var prog=document.getElementById('prog'),vids=$('.wm .p video, .p-wide video'),tick=false;
  function upd(){
    tick=false;
    var h=document.documentElement.scrollHeight-innerHeight;
    if(prog)prog.style.setProperty('--p',h>0?Math.min(1,scrollY/h).toFixed(4):0);
    vids.forEach(function(v){
      var r=v.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
      var q=(r.top+r.height/2-innerHeight/2)/innerHeight;
      v.style.transform='translateY('+(q*-14).toFixed(1)+'px) scale(1.05)';
    });
  }
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
  upd();
  var links=$('.bar nav a[href^="#"]'),secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});
  if('IntersectionObserver' in window){
    var so=new IntersectionObserver(function(es){es.forEach(function(e){
      var i=secs.indexOf(e.target);if(i<0)return;if(e.isIntersecting)links.forEach(function(a,j){a.classList.toggle('on',j===i)})
    })},{rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(x){if(x)so.observe(x)});
  }
})();
(function(){
  /* The large panel plays a short playlist instead of one clip. */
  var v=document.getElementById('cvid'),chip=document.getElementById('cchip');if(!v)return;
  var L=[['live_res.webm','SDF · LIVE RESOLUTION 256 → 1024'],['detail.webm','SDF · CLOSE-UP'],['unbevel.webm','POLY · UNBEVEL'],['bevel.webm','POLY · BEVEL']],i=0;
  v.addEventListener('ended',function(){
    i=(i+1)%L.length;v.src=L[i][0];if(chip)chip.textContent=L[i][1];
    var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});
  });
})();
(function(){
  /* Playable selection pie (the app's four modes: Object 1, Vertex 2, Edge 3, Face 4). Click the hub; move toward a mode (the yellow dot follows) and click or press 1-4; its options fan out. */
  var pie=document.getElementById('pie'),hub=document.getElementById('pieHub'),sub=document.getElementById('pieSub'),dot=document.getElementById('pieDot');if(!pie)return;
  var items=Array.prototype.slice.call(pie.querySelectorAll('.pie-item'));
  var DATA={
    1:{name:'Object',dir:[0,-1],opts:['Move','Rotate','Scale','Mirror']},
    2:{name:'Vertex',dir:[-1,0],opts:['Merge','Connect','Slide','Bevel']},
    3:{name:'Edge',dir:[0,1],opts:['Loop cut','Bevel','Bridge','Dissolve']},
    4:{name:'Face',dir:[1,0],opts:['Extrude','Inset','Delete','Poly build']}
  };
  var note=document.createElement('div');note.className='pie-note';pie.appendChild(note);
  function setOpen(o){pie.setAttribute('data-open',o?'true':'false');hub.setAttribute('aria-expanded',o?'true':'false');if(o)dot.style.opacity=1;if(!o){dot.style.opacity='';sub.classList.remove('show');items.forEach(function(i){i.classList.remove('on')});note.classList.remove('show')}}
  function choose(k){
    var d=DATA[k],it=items.filter(function(i){return i.getAttribute('data-k')==k})[0];
    items.forEach(function(i){i.classList.toggle('on',i===it)});
    while(sub.firstChild)sub.removeChild(sub.firstChild);
    var base=Math.atan2(d.dir[1],d.dir[0]),R=d.dir[1]?210:240,spread=[-.55,-.18,.18,.55];
    d.opts.forEach(function(name,idx){
      var a=base+spread[idx]*(d.dir[1]?1:1.15),b=document.createElement('button');
      b.className='pie-chip';b.type='button';b.setAttribute('role','menuitem');b.appendChild(document.createElement('u'));b.appendChild(document.createTextNode(name));
      b.style.setProperty('--x',(Math.cos(a)*R).toFixed(0)+'px');b.style.setProperty('--y',(Math.sin(a)*R).toFixed(0)+'px');b.style.setProperty('--d',(idx*.04)+'s');
      b.addEventListener('click',function(e){e.stopPropagation();sub.querySelectorAll('.pie-chip').forEach(function(x){x.classList.remove('picked')});b.classList.add('picked');note.textContent=d.name.toUpperCase()+' \u2192 '+name.toUpperCase();note.classList.add('show')});
      sub.appendChild(b);
    });
    requestAnimationFrame(function(){requestAnimationFrame(function(){sub.classList.add('show')})});
    note.textContent=d.name.toUpperCase()+' MODE';note.classList.add('show');
  }
  /* the yellow pointer dot follows the mouse direction, clamped to the ring of items */
  document.addEventListener('pointermove',function(e){
    if(pie.getAttribute('data-open')!=='true')return;
    var r=hub.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy);
    /* the dot only shows the direction: it rides a small ring just outside the hub, never over the labels, and hides when the pointer is far away or on the hub */
    var near=l>34&&l<260;dot.style.opacity=near?1:0;
    if(near){dot.style.setProperty('--dx',(dx/l*54).toFixed(1)+'px');dot.style.setProperty('--dy',(dy/l*54).toFixed(1)+'px')}
  },{passive:true});
  hub.addEventListener('click',function(e){e.stopPropagation();setOpen(pie.getAttribute('data-open')!=='true')});
  items.forEach(function(i){i.addEventListener('click',function(e){e.stopPropagation();choose(i.getAttribute('data-k'))})});
  document.addEventListener('click',function(e){if(!pie.contains(e.target))setOpen(false)});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){setOpen(false);return}
    if(pie.getAttribute('data-open')==='true'&&DATA[e.key]){e.preventDefault();choose(e.key)}
  });
})();
(function(){
  /* On big monitors the pie scales with the hero so it keeps its proportions. */
  var m=document.getElementById('mosaic'),p=document.getElementById('pie');if(!m||!p)return;
  function f(){p.style.setProperty('--ps',Math.max(.85,m.clientWidth/1526).toFixed(3))}
  f();if('ResizeObserver' in window)new ResizeObserver(f).observe(m);window.addEventListener('resize',f);
})();
(function(){
  /* Page background: iso-contour lines of a smooth signed distance field (a few big shapes, partly off-screen), like the rings around a shape in the SDF viewport. Drawn once, drifts slightly with the scroll. */
  var cv=document.getElementById('bgField');if(!cv)return;
  var ctx=cv.getContext('2d'),timer=0,last=-1;
  function smin(a,b,k){var h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
  function draw(){
    var vw=innerWidth,vh=innerHeight*1.2,sc=.5,W=Math.max(200,Math.min(1100,Math.round(vw*sc))),H=Math.round(W*vh/vw);
    cv.width=W;cv.height=H;var img=ctx.createImageData(W,H),o=img.data,u=Math.max(W,H);
    /* shapes in canvas units (fractions of width) */
    var S=[{t:'box',x:.20,y:.30,hw:.16,hh:.06,rd:.02},{t:'circle',x:.80,y:.52,r:.12},{t:'cap',x:.42,y:.80,hl:.12,r:.045},{t:'box',x:.92,y:.10,hw:.05,hh:.14,rd:.03}];
    var sp=.045,fade=.9;
    for(var y=0;y<H;y++){
      for(var x=0;x<W;x++){
        var px=x/W,py=y/W,d=1e9;
        for(var i=0;i<S.length;i++){
          var s=S[i],dx=px-s.x,dy=py-s.y,di;
          if(s.t==='circle')di=Math.hypot(dx,dy)-s.r;
          else if(s.t==='cap'){var cx=Math.max(-s.hl,Math.min(s.hl,dx));di=Math.hypot(dx-cx,dy)-s.r}
          else{var qx=Math.abs(dx)-s.hw+s.rd,qy=Math.abs(dy)-s.hh+s.rd;di=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-s.rd}
          d=i?smin(d,di,.12):di;
        }
        var k=(i=(y*W+x)*4);
        if(d<=0){o[k+3]=0;continue}
        var t=d/sp,f=Math.abs(t-Math.round(t)),line=Math.max(0,1-f*W*sp*1.2/ (W*sp*.0+1)*1);
        /* thin line: distance to nearest ring in px */
        var px2=f*sp*W; /* ring distance in canvas px */
        var a=px2<1.1?(1.1-px2)/1.1:0;
        var env=Math.exp(-d*3.2*fade);
        var glow=Math.exp(-d*20);
        o[k]=190+glow*30;o[k+1]=200;o[k+2]=235+glow*20;
        o[k+3]=Math.round(255*(a*.075*env+glow*.045));
      }
    }
    ctx.putImageData(img,0,0);
  }
  function sched(){clearTimeout(timer);timer=setTimeout(draw,150)}
  draw();window.addEventListener('resize',sched);
  var tk=false;
  window.addEventListener('scroll',function(){if(tk)return;tk=true;requestAnimationFrame(function(){tk=false;cv.style.transform='translateY('+(-scrollY*.18).toFixed(1)+'px)'})},{passive:true});
})();
