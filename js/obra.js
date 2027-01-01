/* obra: un edificio al frente, con su nombre detrás */
(function(){
'use strict';
var J=window.JG,$=J.$,$$=J.$$,mov=J.mov,G=window.gsap,D=mov?1:0,s=$('.o1');if(!s)return;
var K=['signature','casa-paulsen','torre-brio'],N=['Signature','Casa Paulsen','Brio'],n=0;
var ps=$$('.pieza',s),ns=$$('.marca',s),bs=$$('[data-i]',s),enl=$('.enlace',s);
function to(e,v){v.duration*=D;v.delay=(v.delay||0)*D;v.overwrite='auto';G.to(e,v)}
ps.forEach(function(p){var c=$('canvas',p);if(c)J.giro(c,p)});
function pon(a){var q=n===a?0:((n-a+3)%3===1?1:-1);
  bs.forEach(function(b,i){b.setAttribute('aria-pressed',i===n)});enl.href='proyectos/'+K[n]+'.html';enl.textContent='Ver '+N[n];
  ps.forEach(function(p,i){var c=$('canvas',p);p.classList.toggle('va',i===n);if(c){if(q&&i===n)c.inicio();c.pon(i===n)}
    if(i===n){if(q)G.set(p,{xPercent:q*24,scale:.86});to(p,{xPercent:0,scale:1,opacity:1,duration:1.1,ease:'power3.out'})}
    else to(p,{xPercent:i===a?-q*24:0,scale:.86,opacity:0,duration:.7,ease:'power2.inOut'})});
  ns.forEach(function(e,i){if(i===n){if(q)G.set(e,{xPercent:-q*10});to(e,{xPercent:0,opacity:1,duration:1.1,ease:'power3.out',delay:q?.12:0})}else to(e,{opacity:0,duration:.35})})}
function ir(k){k=(k+3)%3;if(k===n)return;var a=n;n=k;pon(a)}
bs.forEach(function(b,i){b.addEventListener('click',function(){ir(i)});
  /* se adelanta la descarga en cuanto el cursor se acerca al nombre */
  ['pointerenter','focus'].forEach(function(t){b.addEventListener(t,function(){var c=$('canvas',ps[i]);if(c&&c.pide)c.pide()})})});
s.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();ir(n+d)}});
var d=D;D=0;pon(n);D=d;
if(!mov)return;
/* profundidad: el nombre y el edificio pasan a distinta velocidad */
$$('[data-p]',s).forEach(function(e){var v=+e.dataset.p;G.fromTo(e,{yPercent:v},{yPercent:-v,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'bottom top',scrub:true}})});
})();
