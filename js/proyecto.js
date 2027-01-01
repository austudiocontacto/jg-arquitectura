(function(){
'use strict';
var J=window.JG,$=J.$,$$=J.$$,mov=J.mov,sc=J.sc;
var B='../';
function elige(bs,b){bs.forEach(function(x){x.setAttribute('aria-pressed',x===b)})}

/* ---------- visor 3D y 360: se carga al acercarse ---------- */
var guion=null;
function motor(){return guion||(guion=new Promise(function(ok,no){var s=document.createElement('script');s.src=B+'vendor/visor3d.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)}))}
$$('.pr-visor[data-visor]').forEach(function(caja,orden){
  var bs=$$('.pest button',caja),nota=$('.pr-nota',caja),esp=$('.pr-espera',caja),v=null;
  function falla(){caja.classList.remove('listo');esp.textContent='Este equipo no pudo abrir el modelo 3D. La galería tiene todas las vistas.'}
  /* obra: la escena completa de la página del desarrollo, con su luz por hora */
  var esc=null,obra=null,hora=$('.pr-hora input',caja),turno=0;
  function reloj(){var m=Math.round(hora.value*60);$('.pr-hora output',caja).textContent=(m/60|0)+':'+('0'+m%60).slice(-2)}
  if(hora){reloj();hora.addEventListener('input',function(){reloj();if(esc)esc.hora(+hora.value)})}
  function escena(id){return obra||(obra=new Promise(function(ok,no){var s=document.createElement('script');s.src=B+'vendor/'+id+'3d.min.js';s.onload=function(){({signature:window.Signature3D,paulsen:window.Paulsen3D,brio:window.Brio3D})[id].crear($('.pr-escena',caja)).then(function(m){esc=caja.escena=m;if(hora)m.hora(+hora.value);ok(m)}).catch(no)};s.onerror=no;document.head.appendChild(s)}))}
  function pon(b){var mio=++turno;elige(bs,b);if(nota)nota.textContent=b.dataset.nota||'';esp.textContent='Cargando…';
    var o=JSON.parse(b.dataset.op);caja.classList.toggle('en-obra',!!o.obra);caja.classList.toggle('sin-escena',!o.obra);
    if(o.obra){if(!esc)caja.classList.remove('listo');escena(o.obra).then(function(m){if(mio!==turno)return;caja.classList.toggle('por-dentro',/^(d\d|ph)$/.test(o.v||''));var q=o.v&&m.vista(o.v);if(q&&q.then){caja.classList.remove('listo');return q.then(function(){if(mio===turno)caja.classList.add('listo')})}caja.classList.add('listo')}).catch(falla);return}
    caja.classList.remove('listo');if(!v){v=Visor3D.crear(caja,B);caja.visor=v}
    (o.pano?v.vista(o):v.modelo(o)).then(function(q){if(q&&mio===turno)caja.classList.add('listo')}).catch(falla)}
  var ya=false;function arma(){if(ya)return;ya=true;
    /* el visor de piezas solo hace falta si algún botón no es la escena completa */
    (bs.every(function(b){return JSON.parse(b.dataset.op).obra})?Promise.resolve():motor()).then(function(){
      bs.forEach(function(b){b.addEventListener('click',function(){pon(b)})});
      $$('.pr-ctrl button',caja).forEach(function(b){b.addEventListener('click',function(){var q=caja.classList.contains('en-obra')?esc:v;if(q)q.acerca(+b.dataset.z)})});
      pon(bs.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0]||bs[0])}).catch(falla)}
  new IntersectionObserver(function(e,ob){if(e[0].isIntersecting){ob.disconnect();arma()}},{rootMargin:'100% 0px'}).observe(caja);
  /* en computadora se prepara en cuanto la persona empieza a bajar, para que no se note al llegar */
  if(innerWidth>899)addEventListener('scroll',function(){setTimeout(arma,250+900*orden)},{once:true,passive:true})});

/* ---------- recorrido 360 externo: solo se conecta al pedirlo ---------- */
$$('.pr-marco[data-src]').forEach(function(m){
  var bs=$$('button',m.nextElementSibling),url=m.dataset.src;
  function abre(){var f=$('iframe',m);if(!f){f=document.createElement('iframe');f.allow='fullscreen; gyroscope; accelerometer';f.title='Recorrido 360 de Casa Paulsen';m.appendChild(f);var b=$('.boton',m);if(b)b.remove()}f.src=url}
  $('.boton',m).addEventListener('click',abre);
  bs.forEach(function(b){b.addEventListener('click',function(){elige(bs,b);url=b.dataset.src;abre()})})});

/* ---------- departamentos ---------- */
$$('.pr-deptos').forEach(function(s){var bs=$$('.pest button',s),ts=$$('.pr-tipo',s);
  bs.forEach(function(b,i){b.addEventListener('click',function(){elige(bs,b);ts.forEach(function(t,k){t.hidden=k!==i});
    if(mov){gsap.fromTo(ts[i].children,{opacity:0,y:24},{opacity:1,y:0,duration:.5,stagger:.06,ease:'power3.out'});ScrollTrigger.refresh()}})})});

/* ---------- antes y ahora ---------- */
$$('.pr-antes').forEach(function(a){var r=$('input',a);function p(){a.style.setProperty('--p',r.value+'%')}r.addEventListener('input',p);p()});

/* ---------- videos ---------- */
$$('.pr-cine').forEach(function(c){
  var v=$('video',c),bs=$$('.pr-lista button',c),pa=$('.pr-pausa',c),quiere=mov,cerca=false;
  function rot(){pa.textContent=v.paused?'Reproducir':'Pausar'}
  function toca(){var q=v.play();if(q)q.catch(function(){})}
  /* en pantallas altas, la versión vertical de la toma */
  function cual(b){return B+'video/'+b.dataset.v+(b.dataset.alta&&innerWidth/innerHeight<.8?'-m':'')}
  if(bs[0].dataset.alta&&innerWidth/innerHeight<.8){v.dataset.poster=cual(bs[0])+'.webp';v.src=cual(bs[0])+'.mp4'}
  new IntersectionObserver(function(e,ob){if(e[0].isIntersecting){ob.disconnect();if(!v.poster)v.poster=v.dataset.poster}},{rootMargin:'150% 0px'}).observe(v);
  bs.forEach(function(b){b.addEventListener('click',function(){elige(bs,b);v.poster=cual(b)+'.webp';v.src=cual(b)+'.mp4';v.setAttribute('aria-label',b.textContent);quiere=true;toca()})});
  pa.addEventListener('click',function(){quiere=v.paused;if(v.paused)toca();else v.pause()});
  v.addEventListener('play',rot);v.addEventListener('pause',rot);rot();
  new IntersectionObserver(function(e){cerca=e[0].isIntersecting;if(cerca&&quiere)toca();else v.pause()},{threshold:.25}).observe(v)});

/* ---------- galería ---------- */
$$('.pr-galeria').forEach(function(g){
  var fs=$$('.pest button',g),ms=$$('.pr-muro button',g),luz=$('.pr-luz'),im=$('img',luz),tx=$('p',luz),i=0,foco=null;
  fs.forEach(function(f){f.addEventListener('click',function(){elige(fs,f);ms.forEach(function(m){m.hidden=f.dataset.g&&m.dataset.g!==f.dataset.g});if(mov)ScrollTrigger.refresh()})});
  function vis(){return ms.filter(function(m){return !m.hidden})}
  function pon(k){var l=vis();i=(k+l.length)%l.length;im.src=l[i].dataset.src;im.alt=$('img',l[i]).alt;tx.textContent=im.alt}
  ms.forEach(function(m){m.addEventListener('click',function(){foco=m;pon(vis().indexOf(m));luz.showModal();if(J.lenis)J.lenis.stop()})});
  luz.addEventListener('close',function(){if(J.lenis)J.lenis.start();if(foco)foco.focus({preventScroll:true})});
  luz.addEventListener('click',function(e){if(e.target===luz||e.target===im)luz.close()});
  $$('button',luz).forEach(function(b){b.addEventListener('click',function(){b.dataset.d?pon(i+ +b.dataset.d):luz.close()})});
  luz.addEventListener('keydown',function(e){if(e.key==='ArrowRight')pon(i+1);if(e.key==='ArrowLeft')pon(i-1)});
  var x0=null;luz.addEventListener('pointerdown',function(e){x0=e.clientX});luz.addEventListener('pointerup',function(e){if(x0!==null&&Math.abs(e.clientX-x0)>60){pon(i+(e.clientX<x0?1:-1))}x0=null});
});

if(!mov)return;
/* ---------- movimiento ---------- */
gsap.from('.pr-titulo>*',{opacity:0,y:40,duration:1,ease:'power3.out',stagger:.12,delay:.15});
gsap.timeline({defaults:{ease:'none',duration:1},scrollTrigger:sc('.pr-portada',{end:'bottom top'})})
  .fromTo('.pr-portada .pr-foto',{scale:1,yPercent:0},{scale:1.16,yPercent:7},0)
  .fromTo('.pr-portada .color',{opacity:0},{opacity:1,duration:.34},.02)
  .to('.pr-titulo h1',{yPercent:-55},0).to('.pr-titulo p',{yPercent:-150},0);
$$('.pr-idea,.pr-ficha dl').forEach(function(e,i){gsap.fromTo(e,{y:i?90:30},{y:i?-50:-10,ease:'none',scrollTrigger:{trigger:'.pr-ficha',start:'top bottom',end:'bottom top',scrub:.5}})});
$$('.pr-cab h2').forEach(function(h){gsap.from(h,{y:70,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:h,start:'top 92%'}})});
$$('.pr-sig').forEach(function(s){gsap.fromTo($('.pr-foto',s),{yPercent:-9},{yPercent:9,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'bottom top',scrub:true}});
  gsap.fromTo($('span',s),{y:110},{y:0,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'bottom bottom',scrub:.5}})});
$$('.pr-antes img').forEach(function(i){gsap.fromTo(i,{scale:1.12},{scale:1,ease:'none',scrollTrigger:{trigger:'.pr-antes',start:'top bottom',end:'bottom top',scrub:true}})});
if($('.pr-corte')){
  gsap.set('.pr-linea',{x:0,y:0,xPercent:-50,yPercent:-50});
  var t=$$('.pr-corte-t');
  gsap.timeline({defaults:{ease:'none'},scrollTrigger:sc('.pr-corte',{invalidateOnRefresh:true})})
    .fromTo('.pr-l1',{clipPath:'inset(88% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.26},0)
    .to(t[0],{autoAlpha:0,y:-40,duration:.05},.3)
    /* el dibujo se acerca y se disuelve en el lugar ya habitado */
    .to('.pr-l1',{opacity:0,scale:1.35,duration:.13},.31)
    .fromTo('.pr-vive',{opacity:0},{opacity:1,duration:.13},.32).fromTo('.pr-vive img',{scale:1.28},{scale:1.04,duration:.4},.32)
    .fromTo(t[1],{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.06},.36)
    .to(t[1],{autoAlpha:0,y:-40,duration:.05},.62)
    .fromTo('.pr-vera',{opacity:0},{opacity:1,duration:.14},.66).fromTo('.pr-vera img',{scale:1.3},{scale:1,duration:.34},.66)
    .fromTo(t[2],{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:.06},.76);
}
/* las fotos de la galería entran con profundidad */
ScrollTrigger.batch('.pr-muro button',{start:'top 94%',once:true,onEnter:function(l){gsap.from(l,{y:60,opacity:0,duration:.8,stagger:.07,ease:'power3.out'})}});
$$('.pr-muro').forEach(function(m){gsap.fromTo(m,{y:70},{y:0,ease:'none',scrollTrigger:{trigger:m,start:'top bottom',end:'top 30%',scrub:.5}})});
})();
