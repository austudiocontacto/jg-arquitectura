/* así trabajamos: con flechas; la línea avanza y cada etapa se levanta sobre ella */
(function(){
'use strict';
var J=window.JG,$=J.$,$$=J.$$;
/* deslizar con el dedo o arrastrar: d = 1 siguiente, -1 anterior */
J.desliza=function(z,f){var a=null;z.addEventListener('pointerdown',function(e){if(!e.button&&!e.target.closest('a,button'))a=[e.clientX,e.clientY]});
  addEventListener('pointerup',function(e){if(!a)return;var x=e.clientX-a[0],y=e.clientY-a[1];a=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4)f(x<0?1:-1)});addEventListener('pointercancel',function(){a=null})};
var s=$('.trabajo');if(!s||!J.mov)return;
var G=window.gsap,ps=$$('.tr-paso',s),bs=$$('.tr-linea button',s),T=ps.length,n=0,fl=$$('[data-p]',s),li=$('.tr-linea i',s);
/* dónde descansa cada etapa dentro de la secuencia */
var P=[.7,1.7,2.83,3.82,4.7];
var t=G.timeline({paused:true,defaults:{ease:'none'}});
ps.forEach(function(p,i){var x=$('.tr-texto',p),v=$('.tr-vista',p);
  if(i){t.fromTo(x,{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.2},i+.06);t.fromTo(v,{opacity:0},{opacity:1,duration:.06},i-.02)}
  if(i<T-1){t.to(x,{autoAlpha:0,y:-40,duration:.12},i+.84);t.to(v,{opacity:0,duration:.14},i+.86)}});
/* 1: el terreno se acerca */
t.fromTo('.tr-lugar img',{scale:1.22},{scale:1,duration:.84},0);
/* 2: el dibujo sale del suelo */
t.fromTo('.tr-dibujo',{yPercent:100},{yPercent:0,duration:.6},1);
/* 3: de la planta al volumen */
t.fromTo('.tr-planta',{scale:.8,rotation:0},{scale:.76,rotation:25,duration:.42},2)
 .to('.tr-planta',{opacity:0,duration:.12},2.36)
 .fromTo('.tr-iso',{opacity:0,rotation:-3,scale:.98},{opacity:1,rotation:-1,duration:.12},2.34)
 .to('.tr-iso',{rotation:0,scale:1,duration:.36},2.48);
/* 4: se entra al espacio */
t.fromTo('.tr-interior img',{scale:1.36},{scale:1.02,duration:.98},3);
/* 5: el edificio, de pie sobre la misma línea */
t.fromTo('.tr-edificio',{yPercent:100},{yPercent:0,duration:.6},4);
function raya(){return n===T-1?1:(bs[n].getBoundingClientRect().left+12)/innerWidth}
function pon(d){bs.forEach(function(b,k){b.classList.toggle('hecho',k<=n);if(k===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  fl.forEach(function(b){b.setAttribute('aria-disabled',+b.dataset.p<0?n===0:n===T-1)});G.to(li,{scaleX:raya(),duration:d,ease:'power2.inOut',overwrite:true})}
/* la secuencia avanza como con el scroll: sale la etapa, entra la siguiente completa y sigue viva muy despacio */
var mv=null,libre=true,F=[.84,1.8,2.84,3.84,4.99];
/* corre sola: una etapa cada 3 segundos; si alguien la mueve, espera un poco más */
var parado=false,dentro=false,reloj=null,ba=$('[data-alto]',s);
function cuenta(seg){if(reloj)reloj.kill();reloj=null;if(!parado&&dentro)reloj=G.delayedCall(seg||3,function(){n<T-1?ir(n+1):vuelve();cuenta()})}
function vuelve(){libre=false;if(mv)mv.kill();n=0;mv=G.timeline({onComplete:vive}).to(ps,{opacity:0,duration:.35}).call(function(){t.time(0)}).to(ps,{opacity:1,duration:.4}).to(t,{time:P[0],duration:1.3,ease:'power1.out'},'<');pon(1)}
function vive(){mv=G.to(t,{time:F[n],duration:7,ease:'power1.out'})}
function ir(i){i=Math.max(0,Math.min(T-1,i));if(i===n)return;libre=false;if(mv)mv.kill();G.set(ps,{opacity:1});var y=t.time(),a=Math.abs(i-n);n=i;
  mv=G.timeline({onComplete:vive});
  if(P[i]>y){var c=Math.max(0,i-.02-y);if(c)mv.to(t,{time:i-.02,duration:Math.min(1.6,.2+c*.6),ease:a>1?'power1.in':'none'});mv.to(t,{time:P[i],duration:1.7,ease:'power1.out'})}
  else mv.to(t,{time:P[i],duration:Math.min(3,1.5+a*.5),ease:'power1.inOut'});
  pon(Math.min(3,1.4+a*.3))}
G.set(li,{scaleX:0});
fl.forEach(function(b){b.addEventListener('click',function(){ir(n+ +b.dataset.p);cuenta(6)})});
bs.forEach(function(b,i){b.addEventListener('click',function(){ir(i);cuenta(6)})});
s.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();ir(n+d);cuenta(6)}});
J.desliza($('.fija',s),function(d){ir(n+d);cuenta(6)});
addEventListener('resize',function(){if(!libre)pon(0)});
/* la primera etapa se mueve con el scroll al llegar */
window.ScrollTrigger.create({trigger:s,start:'top 90%',end:'top top',onUpdate:function(q){if(!libre)return;if(mv)mv.kill();t.time(P[0]*q.progress);G.set(li,{scaleX:raya()*q.progress});if(q.progress===1)vive()}});
bs[0].classList.add('hecho');bs[0].setAttribute('aria-current','step');fl[0].setAttribute('aria-disabled',true);
ba.addEventListener('click',function(){parado=!parado;ba.classList.toggle('parado',parado);ba.setAttribute('aria-label',parado?'Continuar el recorrido':'Pausar el recorrido');if(!parado)n<T-1?ir(n+1):vuelve();cuenta()});
new IntersectionObserver(function(e){dentro=e[0].isIntersecting;cuenta()},{threshold:.7}).observe(s);
/* las imágenes se preparan antes de llegar, para que no haya tirones */
new IntersectionObserver(function(e,o){if(!e[0].isIntersecting)return;o.disconnect();$$('img',s).reduce(function(a,m){return a.then(function(){m.loading='eager';return m.decode().catch(function(){})})},Promise.resolve())},{rootMargin:'200% 0px'}).observe(s);
/* profundidad */
G.fromTo('.tr-cab',{yPercent:90},{yPercent:-90,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'bottom top',scrub:true}});
})();
