/* galería: carrete que corre solo; la foto del centro queda nítida y se abre en grande */
(function(){
'use strict';
var J=window.JG,$=J.$,$$=J.$$,s=$('.galeria');if(!s||!window.gsap)return;
var G=window.gsap,mov=J.mov,ca=$('.ga-carrete',s),ts=$$('.ga-tarjeta',s),N=ts.length,vi=$('.ga-vidrio',s),vt=$('p',vi),li=$$('.ga-ligas a',s),bp=$('[data-pausa]',s);
var o={p:0},n=0,W=1,parado=!mov,dentro=false,abierta=false,reloj=null;
var im=ts.map(function(t){return {t:t,n:$('.nitida',t),b:$('.borrosa',t),m:$('.ga-marco',t)}});
function mod(x){return ((x%N)+N)%N}
function pinta(){im.forEach(function(c,i){
  var d=mod(i-o.p+N/2)-N/2,a=Math.abs(d),g=d<0?-1:1,u=Math.min(a,1),v=Math.max(a-1,0),ve=a<2.8;
  c.t.style.visibility=ve?'visible':'hidden';if(!ve)return;
  G.set(c.t,{x:g*(u*.76+v*.5)*W,scale:1-.36*u-.08*Math.min(v,1),rotationY:-g*u*26,transformPerspective:1500,opacity:a>2.1?Math.max(0,(2.8-a)/.7):1,zIndex:100-Math.round(a*20)});
  c.t.style.setProperty('--cerca',(1-u*.6).toFixed(2));
  c.b.style.opacity=Math.min(1,u*1.5);
  /* la foto se mueve más lento que su marco */
  G.set([c.n,c.b],{xPercent:-Math.max(-1,Math.min(1,d))*5})})}
function texto(){var t=ts[n];vt.innerHTML='<b></b>';vt.firstChild.textContent=t.dataset.obra;vt.append(t.dataset.t);
  li.forEach(function(a){a.classList.toggle('va',a.dataset.obra===t.dataset.obra)});
  ts.forEach(function(x,i){x.tabIndex=i===n?0:-1;x.setAttribute('aria-hidden',i!==n)})}
function prepara(i){var m=im[mod(i)].n;m.loading='eager';return m.decode?m.decode().catch(function(){}):Promise.resolve()}
function va(p,dur){var k=mod(Math.round(p)),c=k!==n;n=k;prepara(n+1);
  G.killTweensOf(o);if(!mov){o.p=p;pinta();texto();return}
  G.to(o,{p:p,duration:dur||1.25,ease:'power3.inOut',onUpdate:pinta});
  if(c){G.killTweensOf(vt);G.to(vt,{opacity:0,y:-8,duration:.25,onComplete:function(){texto();G.fromTo(vt,{y:12},{opacity:1,y:0,duration:.5,delay:(dur||1.25)*.35,ease:'power2.out'})}})}
  cuenta()}
function cuenta(){if(reloj)reloj.kill();reloj=null;if(!parado&&dentro&&!abierta)reloj=G.delayedCall(4,function(){va(Math.round(o.p)+1,1.5)})}
function paso(d){va(Math.round(o.p)+d)}
function pon(){W=ts[0].offsetWidth;pinta()}
function estado(){bp.classList.toggle('parado',parado);bp.setAttribute('aria-label',parado?'Correr el carrete':'Pausar el carrete');vt.setAttribute('aria-live',parado?'polite':'off')}
$$('[data-g]',s).forEach(function(b){b.addEventListener('click',function(){paso(+b.dataset.g)})});
bp.addEventListener('click',function(){parado=!parado;estado();if(!parado)paso(1);else cuenta()});
s.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&!abierta){e.preventDefault();var f=document.activeElement.classList.contains('ga-tarjeta');paso(d);if(f){ts[n].tabIndex=0;ts[n].focus({preventScroll:true})}}});
/* arrastrar */
var a=null,arrastro=false;
ca.addEventListener('pointerdown',function(e){arrastro=false;if(e.button)return;a={x:e.clientX,p:o.p,u:e.clientX,v:0,id:e.pointerId}});
ca.addEventListener('pointermove',function(e){if(!a)return;var dx=e.clientX-a.x;if(!arrastro&&Math.abs(dx)>8){arrastro=true;ca.setPointerCapture(a.id);G.killTweensOf(o);if(reloj)reloj.kill();a.p=o.p;a.x=e.clientX;dx=0}
  if(arrastro){a.v=a.v*.6+(e.clientX-a.u)*.4;a.u=e.clientX;o.p=a.p-dx/(W*.76);pinta()}});
function suelta(){if(!a)return;var v=a.v;a=null;if(arrastro)va(Math.round(o.p-Math.max(-.6,Math.min(.6,v/40))),.7)}
ca.addEventListener('pointerup',suelta);ca.addEventListener('pointercancel',suelta);
ts.forEach(function(t,i){t.addEventListener('click',function(e){if(arrastro&&e.detail)return;if(i===n)abre();else{var d=mod(i-o.p+N/2)-N/2;va(Math.round(o.p+d))}})});
ca.addEventListener('click',function(){arrastro=false});

/* la tarjeta se inclina con el cursor */
if(mov&&matchMedia('(hover:hover)').matches){
  ca.addEventListener('pointermove',function(e){if(a||e.pointerType!=='mouse')return;var r=ca.getBoundingClientRect();G.to(im[n].m,{x:((e.clientX-r.left)/r.width-.5)*10,y:((e.clientY-r.top)/r.height-.5)*8,duration:.6,overwrite:true});G.to(vi,{x:((e.clientX-r.left)/r.width-.5)*-22,y:((e.clientY-r.top)/r.height-.5)*-12,duration:.8,overwrite:'auto'})});
  ca.addEventListener('pointerleave',function(){G.to(im.map(function(c){return c.m}).concat(vi),{x:0,y:0,duration:.8,overwrite:'auto'})})}

/* ventana con la foto completa */
var w=$('.ga-ventana'),wf=$('figure div',w),wi=$('figure img',w),wt=$('.ga-nota p',w),wl=$('.ga-nota a',w),ve=$('.ga-velo',w);
function foto(d){var t=ts[n],m=im[n].n,k=n;var u=t.dataset.src;
  var l=new Image();l.src=u;return l.decode().catch(function(){}).then(function(){if(k!==n)return false;wi.width=l.naturalWidth||1600;wi.height=l.naturalHeight||1000;wi.src=u;wi.alt=m.alt;wt.innerHTML='<b></b> ';wt.firstChild.textContent=t.dataset.obra+'.';wt.append(t.dataset.t);
    var q=li.filter(function(x){return x.dataset.obra===t.dataset.obra})[0];wl.href=q.getAttribute('href');wl.textContent=q.dataset.larga;
    if(d&&mov)G.fromTo(wf,{x:90*d,opacity:0,scale:.97},{x:0,opacity:1,scale:1,duration:.55,ease:'power3.out',overwrite:true});return true})}
function abre(){abierta=true;cuenta();var r=im[n].t.getBoundingClientRect();foto().then(function(ok){if(!ok){abierta=false;cuenta();return}
  w.showModal();if(J.lenis)J.lenis.stop();if(!mov)return;
  G.set(wf,{x:0,y:0,scale:1,opacity:1});var f=wf.getBoundingClientRect();
  G.fromTo(ve,{opacity:0},{opacity:1,duration:.4});G.fromTo($$('.flecha,.ga-nota',w),{opacity:0},{opacity:1,duration:.4,delay:.25});
  G.fromTo(wf,{x:r.left+r.width/2-f.left-f.width/2,y:r.top+r.height/2-f.top-f.height/2,scale:r.width/f.width},{x:0,y:0,scale:1,duration:.65,ease:'power3.out',overwrite:true})})}
function cierra(){if(!w.open||w.dataset.va)return;function fin(){delete w.dataset.va;w.close()}
  if(!mov)return fin();w.dataset.va=1;var r=ts[n].getBoundingClientRect(),f=wf.getBoundingClientRect();
  G.to($$('.flecha,.ga-nota',w).concat(ve),{opacity:0,duration:.3});G.to(wf,{x:r.left+r.width/2-f.left-f.width/2,y:r.top+r.height/2-f.top-f.height/2,scale:r.width/f.width,duration:.4,ease:'power2.inOut',overwrite:true,onComplete:fin})}
function pasa(d){o.p=Math.round(o.p)+d;G.killTweensOf([o,vt]);n=mod(o.p);pinta();texto();G.set(vt,{opacity:1,y:0});foto(d);prepara(n+d)}
w.addEventListener('close',function(){abierta=false;if(J.lenis)J.lenis.start();ts[n].focus({preventScroll:true});cuenta()});
w.addEventListener('cancel',function(e){e.preventDefault();cierra()});
$('.cierra',w).addEventListener('click',cierra);
$$('[data-v]',w).forEach(function(b){b.addEventListener('click',function(){pasa(+b.dataset.v)})});
w.addEventListener('click',function(e){if(!e.target.closest('figure div,button,a,p'))cierra()});
w.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();pasa(d)}});
J.desliza(wf,pasa);

pon();texto();estado();addEventListener('resize',pon);
new IntersectionObserver(function(e){dentro=e[0].isIntersecting;cuenta()},{threshold:.35}).observe(s);
new IntersectionObserver(function(e,ob){if(!e[0].isIntersecting)return;ob.disconnect();im.reduce(function(x,c,i){return x.then(function(){c.b.loading='eager';return prepara(i)})},Promise.resolve())},{rootMargin:'120% 0px'}).observe(s);
if(!mov)return;
var st=function(){return {trigger:s,start:'top bottom',end:'bottom top',scrub:true}};
G.fromTo('.ga-mono svg',{yPercent:-16},{yPercent:16,ease:'none',scrollTrigger:st()});
G.fromTo(ca,{yPercent:7},{yPercent:-7,ease:'none',scrollTrigger:st()});
})();
