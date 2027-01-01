/* edificios en 3D girando: un video con transparencia por edificio, compartido por todos los lienzos */
(function(){
'use strict';
var mov=window.JG.mov,ob={},gl,pr,gc;
function motor(){if(gl!==undefined)return;gc=document.createElement('canvas');gl=gc.getContext('webgl',{premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:true})||null;if(!gl)return;
  function s(t,c){var o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);gl.attachShader(pr,o)}
  pr=gl.createProgram();s(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}');
  s(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){vec2 c=vec2(u.x,1.-u.y);float a=smoothstep(.06,.95,texture2D(t,vec2(c.x,.5+c.y*.5)).g);vec3 k=texture2D(t,vec2(c.x,c.y*.5)).rgb;gl_FragColor=vec4(min(k,vec3(a)),a);}');
  gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');var l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[[10241,9729],[10240,9729],[10242,33071],[10243,33071]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1])})}
window.JG_GIRO=function(n,b){var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);monta(n,URL.createObjectURL(new Blob([u],{type:'video/mp4'})))};
function monta(n,src){var o=ob[n];
  var v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.src=src;
  o.v=v;v.addEventListener('loadeddata',function(){v.currentTime=1.2;v.playbackRate=.85;o.listo=true;o.marcha()});
  v.addEventListener('seeked',function(){o.pinta();if(o.meta!==null){var m=o.meta;o.meta=null;v.currentTime=m}});
  if(v.requestVideoFrameCallback){var f=function(){o.pinta();v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)}
  else{var r=function(){if(!v.paused)o.pinta();requestAnimationFrame(r)};r()}}
function hazte(n){var o={ls:[],v:null,meta:null,mano:false,listo:false,pedido:false,
  pide:function(){if(o.pedido)return;o.pedido=true;
    /* en línea se transmite y arranca enseguida; con doble clic el navegador solo deja usar el .js */
    if(location.protocol!=='file:'){monta(n,'modelos/giro/'+n+'.mp4');return}
    var s=document.createElement('script');s.src='modelos/giro/'+n+'.js';document.head.appendChild(s)},
  pinta:function(){if(!o.listo||o.v.readyState<2)return;var l=o.ls.filter(function(c){return c.ve});if(!l.length)return;motor();if(!gl)return;
    var w=o.v.videoWidth,h=o.v.videoHeight/2;if(gc.width!==w||gc.height!==h){gc.width=w;gc.height=h}gl.viewport(0,0,w,h);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,o.v);gl.drawArrays(gl.TRIANGLES,0,3);
    l.forEach(function(c){var x=c.getContext('2d');x.globalCompositeOperation='copy';x.drawImage(gc,0,0,c.width,c.height)})},
  marcha:function(){if(!o.listo)return;var s=mov&&!o.mano&&!document.hidden&&o.ls.some(function(c){return c.ve});if(s&&o.v.paused)o.v.play().catch(function(){});if(!s&&!o.v.paused)o.v.pause();if(!s)o.pinta()},
  gira:function(t){var d=o.v.duration;t=((t%d)+d)%d;if(o.v.seeking)o.meta=t;else o.v.currentTime=t}};return o}
/* lienzo: muestra una imagen fija hasta que el giro está listo */
window.JG.giro=function(c,zona){var n=c.dataset.g,o=ob[n]||(ob[n]=hazte(n));o.ls.push(c);c.ve=false;c.cerca=false;c.activo=true;
  var im=new Image();im.onload=function(){if(!o.listo)c.getContext('2d').drawImage(im,0,0,c.width,c.height)};
  new IntersectionObserver(function(e){c.cerca=e[e.length-1].isIntersecting;c.pon(c.activo)}).observe(c);
  new IntersectionObserver(function(e,q){if(e[0].isIntersecting){q.disconnect();c.zona=true;im.src='modelos/giro/'+n+'.webp';if(c.activo)o.pide()}},{rootMargin:'100% 0px'}).observe(c);
  c.pide=o.pide;
  c.pon=function(a){c.activo=a;if(a&&c.zona)o.pide();c.ve=a&&c.cerca;o.marcha()};
  /* entra siempre por su mejor cara */
  c.inicio=function(){if(o.listo&&!o.mano)o.gira(1.2)};
  var x0=null,t0;zona.addEventListener('pointerdown',function(e){if(e.button||!o.listo||e.target.closest('a,button'))return;x0=e.clientX;t0=o.v.currentTime;o.mano=true;o.marcha();zona.setPointerCapture(e.pointerId)});
  zona.addEventListener('pointermove',function(e){if(x0!==null)o.gira(t0-(e.clientX-x0)/Math.min(900,innerWidth*1.3)*o.v.duration)});
  function fin(){if(x0===null)return;x0=null;o.mano=false;o.meta=null;o.marcha()}zona.addEventListener('pointerup',fin);zona.addEventListener('pointercancel',fin)};
document.addEventListener('visibilitychange',function(){for(var k in ob)ob[k].marcha()});
window.JG.obras=ob;
})();
