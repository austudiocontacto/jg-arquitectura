(function(){
'use strict';
var J=window.JG,$=J.$,$$=J.$$,mov=J.mov,lenis=J.lenis,sc=J.sc;

/* ---------- contacto ---------- */
var f=$('form'), men=$('#mensaje'), aviso=$('#aviso');
function texto(){var q=f.que.value,n=f.nombre.value.trim();
  return 'Hola, JG.'+(n?' Soy '+n+'.':'')+(q==='restaurar'?' Quiero restaurar un edificio. ':' Quiero construir '+q+'. ')+f.terreno.value+' ¿Cuándo podemos platicar?'}
function pinta(){men.textContent=texto();$('#whats').href='https://wa.me/?text='+encodeURIComponent(texto())}
f.addEventListener('input',pinta);f.addEventListener('submit',function(e){e.preventDefault()});pinta();
$('#copiar').addEventListener('click',function(){
  function ok(){aviso.textContent='Mensaje copiado.'}
  function no(){var r=document.createRange();r.selectNodeContents(men);var s=getSelection();s.removeAllRanges();s.addRange(r);aviso.textContent='El mensaje quedó seleccionado. Cópialo con Ctrl + C.'}
  if(navigator.clipboard)navigator.clipboard.writeText(texto()).then(ok,no);else no()});

if(!mov)return;

/* ---------- movimiento ---------- */

/* entrada: se dibuja JG, sube la torre y se encienden las ventanas */
var jg=$$('.p-jg path');
gsap.set(jg,{strokeDasharray:1,strokeDashoffset:1,fillOpacity:0});
gsap.timeline({defaults:{ease:'power3.out'}})
  .to(jg,{strokeDashoffset:0,duration:1.3,ease:'power2.inOut',stagger:.12})
  .to(jg,{fillOpacity:1,duration:.7},'-=.35')
  .from('.p-torre .gris',{yPercent:16,opacity:0,duration:1.2},'-=.75')
  .fromTo('.p-torre .color',{opacity:0},{opacity:1,duration:1.4,ease:'power1.inOut'},'-=.3')
  .from('.p-texto h1,.p-texto>div',{opacity:0,y:26,duration:.8,stagger:.1},.9);

/* manifiesto en palabras */
var pal=$('.palabras');pal.setAttribute('aria-label',pal.textContent);pal.setAttribute('role','text');
pal.innerHTML=pal.textContent.split(' ').map(function(p){return '<span aria-hidden="true">'+p+'</span>'}).join(' ');

gsap.matchMedia().add({esc:'(min-width:900px)',cel:'(max-width:899px)'},function(ctx){
  var esc=ctx.conditions.esc;

  /* centrados en porcentaje: no dependen de que la imagen ya haya cargado */
  gsap.set('.p-torre',{x:0,xPercent:esc?-39:-43});

  /* portada: cada capa a su velocidad */
  gsap.timeline({defaults:{ease:'none',duration:1},scrollTrigger:sc('.portada')})
    .to('.p-jg svg',{yPercent:esc?-34:-22,scale:.92},0)
    .fromTo('.p-torre',{scale:1,yPercent:0},{scale:esc?1.5:1.3,yPercent:esc?6:4,transformOrigin:'50% 30%'},0)
    .to('.p-luz-calida',{opacity:1,yPercent:-10,duration:.6},0)
    .to('.p-niebla',{yPercent:-22},0)
    .to('.p-texto',{yPercent:-60,opacity:0,duration:.45},0)
    .to('.telon',{opacity:1,duration:.35},.65);

  gsap.fromTo('.palabras span',{opacity:.16},{opacity:1,ease:'none',stagger:.1,scrollTrigger:{trigger:'.manifiesto',start:'top 62%',end:'bottom 72%',scrub:.4}});

  /* ciudad y despacho */
  gsap.fromTo('.ci-img',{yPercent:-9},{yPercent:9,ease:'none',scrollTrigger:{trigger:'.ciudad',start:'top bottom',end:'bottom top',scrub:true}});
  gsap.fromTo('.ci-frase',{yPercent:70},{yPercent:-70,ease:'none',scrollTrigger:{trigger:'.ciudad',start:'top bottom',end:'bottom top',scrub:.5}});
  gsap.fromTo('.d-mono img',{yPercent:-16},{yPercent:16,ease:'none',scrollTrigger:{trigger:'.despacho',start:'top bottom',end:'bottom top',scrub:true}});
  /* las tarjetas entran a distinta velocidad y terminan a la misma altura */
  $$('.d-tarjetas li').forEach(function(p,i){var c=$('.d-tarjeta',p),f=$('.d-foto img',p),z=$('.d-brillo',p);
    gsap.fromTo(p,{y:50+(esc?i:i%2)*45},{y:0,ease:'none',scrollTrigger:{trigger:'.d-tarjetas',start:'top bottom',end:'top 45%',scrub:.5}});
    if(!matchMedia('(hover:hover)').matches)return;
    /* se inclina apenas hacia el cursor, con la luz siguiéndolo */
    p.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=p.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      gsap.to(c,{rotationY:x*7,rotationX:-y*5,y:-8,transformPerspective:1100,duration:.6,ease:'power2.out',overwrite:true});gsap.to(f,{x:x*-16,y:y*-12,scale:1.05,duration:.8,ease:'power2.out',overwrite:true});gsap.to(z,{x:e.clientX-r.left,y:e.clientY-r.top,opacity:1,duration:.4,ease:'power2.out',overwrite:true})});
    p.addEventListener('pointerleave',function(){gsap.to(c,{rotationY:0,rotationX:0,y:0,duration:.8,ease:'power2.out',overwrite:true});gsap.to(f,{x:0,y:0,scale:1,duration:.8,overwrite:true});gsap.to(z,{opacity:0,duration:.4,overwrite:true})})});
  $$('.servicios li').forEach(function(l){gsap.from(l.children,{opacity:0,y:36,duration:.7,ease:'power3.out',stagger:.07,scrollTrigger:{trigger:l,start:'top 88%'}})});
});

})();
