(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var mov=document.documentElement.classList.contains('mov')&&window.gsap&&window.ScrollTrigger;
if(!mov)document.documentElement.classList.remove('mov');
var lenis=null;

/* ---------- menú ---------- */
var cab=$('.cab'), bm=$('.cab-menu');
function menu(on){cab.classList.toggle('abierta',on);bm.setAttribute('aria-expanded',on);bm.textContent=on?'Cerrar':'Menú';
  if(lenis)on?lenis.stop():lenis.start();else document.body.style.overflow=on?'hidden':''}
bm.addEventListener('click',function(){menu(!cab.classList.contains('abierta'))});
addEventListener('keydown',function(e){if(e.key==='Escape'&&cab.classList.contains('abierta')){menu(false);bm.focus()}});
var antes=0;
addEventListener('scroll',function(){var y=scrollY;cab.classList.toggle('solida',y>innerHeight*.9);
  if(Math.abs(y-antes)>6){cab.classList.toggle('fuera',y>antes&&y>innerHeight*.5&&!cab.classList.contains('abierta'));antes=y}},{passive:true});
$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
  var d=$(a.getAttribute('href'));if(!d)return;if(cab.classList.contains('abierta'))menu(false);
  if(lenis){e.preventDefault();history.replaceState(null,'',a.getAttribute('href'));lenis.scrollTo(d,{duration:1.6});
    d.setAttribute('tabindex','-1');d.focus({preventScroll:true})}})});

/* ---------- scroll suave ---------- */
if(mov){gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  if(window.Lenis){lenis=new Lenis({lerp:.1});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0)}
  addEventListener('load',function(){ScrollTrigger.refresh()});
  if(document.fonts)document.fonts.ready.then(function(){ScrollTrigger.refresh()})}
window.JG={mov:!!mov,lenis:lenis,$:$,$$:$$,
  ve:function(y,d){if(lenis)lenis.scrollTo(y,{duration:d||1.4});else scrollTo(0,typeof y==='number'?y:y.getBoundingClientRect().top+scrollY)},
  sc:function(t,extra){return Object.assign({trigger:t,start:'top top',end:'bottom bottom',scrub:.6},extra||{})}};
})();
