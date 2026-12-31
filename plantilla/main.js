import * as T from './lib/three.module.js';

const {formato='vertical',nombre,direccion='',textos,colores:C,tiempos:D}=await (await fetch('./config.json')).json();
await Promise.all([500,700].map(p=>document.fonts.load(p+' 72px Poppins','áéíóúñ')));
// Dos formatos: vertical para reels e historias, horizontal para una web o una pantalla ancha.
const L={
  vertical:{w:1080,h:1920,lente:1.42,titulo:[540,392,556,150,900],vuelo:[540,470,132,900],cierre:[540,880,196,900],lugar:[540,1040,54,860],movil:[540,1190,560],luces:[[600,1130,900],[540,900,700],[400,860,480]]},
  horizontal:{w:1720,h:720,lente:1,titulo:[522,278,424,147,755],vuelo:[860,164,120,1360],cierre:[860,335,202,1340],lugar:[860,500,46,1200],movil:[1233,360,302],luces:[[1185,386,664],[860,361,652],[680,331,434]]}
}[formato];
if(!L) throw Error('Usa el formato vertical u horizontal.');
const cv=document.querySelector('#c'); cv.width=L.w; cv.height=L.h;
const g=cv.getContext('2d',{alpha:false}), W=cv.width, H=cv.height;
const sat=x=>Math.min(1,Math.max(0,x)), mix=(a,b,x)=>a+(b-a)*x;
const suave=x=>x*x*(3-2*x), paso=(t,a,b)=>suave(sat((t-a)/(b-a)));
const V=(x,y,z)=>new T.Vector3(x,y,z), pi=Math.PI;
function lienzo(w,h){
  const c=document.createElement('canvas'); c.width=w; c.height=h;
  return c.getContext('2d');
}
const gpu=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
gpu.setSize(W,H,false);
gpu.debug.onShaderError=(gl,p,v,f)=>{throw Error(gl.getProgramInfoLog(p)+gl.getShaderInfoLog(v)+gl.getShaderInfoLog(f));};
const ciudad=new T.Scene(), cam=new T.PerspectiveCamera(46,W/H,.075,440);
ciudad.background=new T.Color(C.fondo).lerp(new T.Color(C.ciudad),.13);

// Una sola geometría instanciada para el pavimento, las torres y sus terrazas.
const U={tiempo:{value:0},radio:{value:-5}};
for(const k of ['fondo','ruta','ciudad','ola','destello']) U[k]={value:new T.Color(C[k])};
const puente='varying vec3 p,dim,n; varying vec2 st; varying float semilla;';
const material=new T.ShaderMaterial({uniforms:U,vertexShader:puente+`
  void main(){
    vec4 mundo=instanceMatrix*vec4(position,1.);
    p=mundo.xyz; n=normal; st=uv;
    dim=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
    semilla=dot(instanceMatrix[3].xz,vec2(7.13,83.7));
    gl_Position=projectionMatrix*viewMatrix*mundo;
  }`,fragmentShader:puente+`
  uniform vec3 fondo,ruta,ciudad,ola,destello;
  uniform float tiempo,radio;
  float azar(vec2 q){return fract(sin(dot(q,vec2(31.7,73.5)))*4287.51);}
  float linea(float x,float w){return 1.-smoothstep(w,w+max(.009,fwidth(x)),abs(x));}
  void main(){
    vec2 d=abs(mod(p.xz+5.,10.)-5.);
    float calle=min(d.x,d.y), r=fract(sin(semilla)*937.31);
    vec3 c=fondo+ciudad*.021;
    if(dim.x>100.){
      float s=d.x<d.y?p.z:p.x;
      float z=d.x<d.y?p.x:p.z;
      float eje=mod(z+5.,10.)-5.;
      c+=ciudad*(.048+.095*linea(calle-1.35,.04));
      c+=ruta*(.26*linea(calle-1.29,.018)+.18*linea(calle,.017)*step(.54,fract(s)));
      float coche=mod(s+sign(eje)*tiempo*7.+floor(z*.1+.5)*3.71,11.)-5.5;
      c+=mix(ola,destello,step(0.,eje))*linea(calle-.78,.053)*exp(-coche*coche*3.)*1.6;
    }else{
      vec2 borde=min(st,1.-st);
      float filo=1.-smoothstep(.007,.024,min(borde.x,borde.y));
      vec3 led=mix(ruta,destello,step(.63,r));
      c+=ciudad*(.017+.036*r+.035*n.x+.065*st.y)+ruta*.009*st.y;
      if(n.y>.5){
        c+=ciudad*(.075+filo*.18)+led*filo*.105;
      }else{
        vec2 m=st*vec2(ceil((dim.x*abs(n.z)+dim.z*abs(n.x))*2.),ceil(dim.y*2.75));
        vec2 u=abs(fract(m)-.5);
        float encendida=step(.68,azar(floor(m)+semilla));
        float cristal=(1.-smoothstep(.26,.44,u.x))*(1.-smoothstep(.17,.34,u.y));
        float lejos=smoothstep(.28,1.4,length(fwidth(m)));
        c+=led*mix(cristal*encendida,.053,lejos)*(.17+.49*r);
        c+=led*(filo*.035+step(.79,r)*linea((1.-st.y)*dim.y-.18,.042)*.84);
      }
    }
    float dist=distance(p,cameraPosition);
    c=mix(max(c,vec3(.001)),fondo+ciudad*.148,smoothstep(14.,105.,dist)*.95);
    float frente=radio-length(p.xz-vec2(30.,-60.))-.31*p.y;
    vec3 tinte=mix(ola,destello,smoothstep(0.,14.,frente));
    c+=tinte*(1.25*exp(-.24*frente*frente)+.23*smoothstep(0.,5.,frente));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`});
const bloques=new T.InstancedMesh(new T.BoxGeometry(),material,6000);
let total=0, seed=3901;
const azar=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function bloque(x,y,z,w,h,d){
  bloques.setMatrixAt(total++,new T.Matrix4().makeScale(w,h,d).setPosition(x,y+h/2,z));
}
bloque(0,-.5,0,440,.5,440);
for(let i=-15;i<19;i++) for(let j=-21;j<17;j++){
  const x=i*10+5,z=j*10+5;
  const cerca=Math.min(Math.abs(x),Math.abs(x-30),Math.abs(z+30),Math.abs(z+60))<6;
  const w=5+azar()*2,h=1.4+azar()**1.8*(cerca?4.4:20),d=5+azar()*2;
  const antena=azar()>.36 ? .3+azar() : 0;
  // Dos plazas bajas dejan el trazo visible en el interior de los giros.
  if((x===5 && z===-25) || (x===25 && z===-35)){
    for(let k=0;k<3;k++) bloque(x,k*.09,z,6-k*1.6,.09,6-k*1.6);
    continue;
  }
  bloque(x,0,z,w,h,d);
  bloque(x,h,z,w*.72,.18+h*.13,d*.72);
  if(antena) bloque(x+.6,h*1.13+.18,z-1,w*.28,antena,d*.26);
}
bloques.count=total;
ciudad.add(bloques);

// El trazado y la cámara comparten longitud de arco, incluso al tomar las curvas.
const camino=new T.CurvePath(), via=(x,z)=>V(x,.26,z);
const nodos=[via(0,38),via(0,-25),via(5,-30),via(25,-30),via(30,-35),via(30,-60)];
for(let i=0;i<5;i++) camino.add(i%2
  ? new T.QuadraticBezierCurve3(nodos[i],via(i===1?0:30,-30),nodos[i+1])
  : new T.LineCurve3(nodos[i],nodos[i+1]));
const tubos=[];
for(const [grosor,color,opacidad] of [[.096,'#ffffff',1],[.22,C.ruta,.82],[.42,C.ruta,.24],[.79,C.ruta,.085]]){
  const tubo=new T.Mesh(new T.TubeGeometry(camino,540,grosor,8,false),
    new T.MeshBasicMaterial({color,transparent:true,opacity:opacidad,depthWrite:false,blending:T.AdditiveBlending}));
  tubos.push(tubo); ciudad.add(tubo);
}
const guia=new T.Mesh(new T.SphereGeometry(.39,32,16),new T.MeshBasicMaterial({color:C.texto}));
ciudad.add(guia);
const aros=[0,1,2].map(()=>{
  const m=new T.Mesh(new T.TorusGeometry(1,.026,8,100),new T.MeshBasicMaterial({color:C.ruta,transparent:true}));
  m.rotation.x=-pi/2; ciudad.add(m); return m;
});
const vista=lienzo(W,H), brillo=lienzo(W/4,H/4);
function vuelo(t,a,b,o,c){
  const avance=.15+.11*a+.74*(b+b*b*(1-b));
  const punto=s=>camino.getPointAt(sat(s));
  const cabeza=punto(avance), origen=punto(avance-.096);
  const cima=paso(b,.73,1), giro=1.45*o+.46*c;
  const curva=q=>Math.exp(-(((avance-q)/.074)**2));
  origen.y=6.8+10*(1-paso(a,.66,1))+5*(curva(.57)+curva(.79))+1.05*Math.cos(t*2.8);
  cam.position.copy(origen).lerp(V(30+21*Math.sin(giro),23+31*o+16*c,-60+21*Math.cos(giro)),cima);
  const mira=cabeza.clone().lerp(punto(avance+.05),.61);
  cam.lookAt(mira);
  cam.rotateZ(.14*(curva(.57)-curva(.79))+.034*Math.sin(t*2.1));
  cam.fov=L.lente*(46+8*Math.sin(pi*paso(a,.65,1))-9*cima); cam.updateProjectionMatrix();
  for(const tubo of tubos) tubo.geometry.setDrawRange(0,Math.ceil(avance*540)*8*6);
  guia.position.copy(cabeza);
  aros.forEach((m,i)=>{
    const pulso=(t*.98+i/3)%1;
    m.position.copy(cabeza); m.position.y+=.12;
    m.scale.setScalar(.47+pulso*(1.65+o*11)); m.material.opacity=(1-pulso)**2;
  });
  U.tiempo.value=t; U.radio.value=-5+o*84+c*38;
  gpu.render(ciudad,cam);
  vista.drawImage(gpu.domElement,0,0);
  // Difusión de las altas luces en dos escalas.
  brillo.drawImage(vista.canvas,0,0,W/4,H/4);
  vista.save(); vista.globalCompositeOperation='screen';
  for(const [radio,peso] of [[5,.36],[29,.32]]){
    vista.filter='brightness(1.45) contrast(165%) blur('+radio+'px)';
    vista.globalAlpha=peso; vista.drawImage(brillo.canvas,0,0,W,H);
  }
  vista.restore();
}

// El cristal muestra el mismo vuelo que ocupa el cuadro al atravesarlo.
const estudio=new T.Scene(), objetivo=new T.PerspectiveCamera(36,W/H,.025,50);
const movil=new T.Group(), pantalla=lienzo(1024,2048), textura=new T.CanvasTexture(pantalla.canvas);
textura.colorSpace=T.SRGBColorSpace; textura.anisotropy=4;
estudio.add(movil,new T.HemisphereLight(0xcbdcff,0x394478,1.6));
for(const [x,y,color] of [[-3,5,C.ruta],[5,-1,C.ola],[2,4,C.texto]]){
  const luz=new T.DirectionalLight(color,2.7); luz.position.set(x,y,2); estudio.add(luz);
}
function forma(w,h,r){
  const s=new T.Shape();
  s.moveTo(w-r,h); s.lineTo(-w+r,h); s.quadraticCurveTo(-w,h,-w,h-r);
  s.lineTo(-w,-h+r); s.quadraticCurveTo(-w,-h,-w+r,-h);
  s.lineTo(w-r,-h); s.quadraticCurveTo(w,-h,w,-h+r);
  s.lineTo(w,h-r); s.quadraticCurveTo(w,h,w-r,h);
  return s;
}
for(const [bisel,z,depth,color] of [[.052,-.255,.163,0x566387],[.034,-.082,.049,0x080916]]){
  const geo=new T.ExtrudeGeometry(forma(1+bisel,2+bisel,.27),{depth,bevelSegments:5,bevelSize:.029,bevelThickness:.026});
  const borde=new T.Mesh(geo,new T.MeshPhongMaterial({color,specular:0xf3f8ff,shininess:30}));
  borde.position.z=z; movil.add(borde);
}
const vidrio=new T.ShapeGeometry(forma(1,2,.21),18), uv=vidrio.attributes.uv;
for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/2+.5,uv.getY(i)/4+.5);
movil.add(new T.Mesh(vidrio,new T.MeshBasicMaterial({map:textura})));
for(const [x,y,h] of [[-1,.77,.27],[-1,.4,.27],[1,.51,.51]]){
  const boton=new T.Mesh(new T.BoxGeometry(.053,h,.098),new T.MeshPhongMaterial({color:0x9cabd1}));
  boton.position.set(x*1.079,y,-.15); movil.add(boton);
}
function halo(ctx,x,y,r,color,alfa){
  ctx.save(); ctx.globalAlpha=alfa;
  const luz=ctx.createRadialGradient(x,y,0,x,y,r);
  luz.addColorStop(0,color); luz.addColorStop(1,color+'00');
  ctx.fillStyle=luz; ctx.fillRect(x-r,y-r,2*r,2*r); ctx.restore();
}
function telefono(a){
  const entra=paso(a,0,.49), centro=paso(a,.57,.87), zoom=paso(a,.65,1);
  const ancho=L.movil[2]*(1-.076*entra)+1590*zoom**3, x=mix(L.movil[0],W/2,centro), y=mix(L.movil[1],H/2,centro);
  objetivo.position.z=H/Math.tan(pi/10)/ancho;
  movil.position.x=2*(x-W/2)/ancho;
  movil.position.y=.055*Math.sin(a*8)*(1-centro)-2*(y-H/2)/ancho;
  movil.rotation.set((.19-.25*entra)*(1-centro),(-.54+.65*entra)*(1-centro),(-.19+.28*entra)*(1-centro));
  const s=pantalla, w=1024*W/ancho*(1+.24*(1-centro)), h=w*H/W;
  s.fillStyle=C.fondo; s.fillRect(0,0,1024,2048);
  s.drawImage(vista.canvas,512-w/2,1024-h/2,w,h);
  s.save(); s.globalAlpha=1-paso(a,.63,.81);
  const sombra=s.createLinearGradient(0,0,0,2048);
  for(const [u,op] of [[0,'ff'],[.33,'12'],[.58,'00'],[1,'ff']]) sombra.addColorStop(u,C.fondo+op);
  s.fillStyle=sombra; s.fillRect(0,0,1024,2048);
  s.textAlign='center'; s.textBaseline='middle'; s.fillStyle=C.texto;
  s.font='700 118px Poppins'; s.fillText(nombre,512,245,872);
  s.beginPath(); s.roundRect(104,1660,816,222,111);
  s.fillStyle=C.ruta; s.fill(); s.fillStyle=C.fondo;
  s.font='700 91px Poppins'; s.fillText(textos.boton,512,1775,700);
  const pulso=paso(a,.51,.72);
  s.strokeStyle=C.texto; s.lineWidth=9; s.globalAlpha*=Math.sin(pi*pulso);
  s.beginPath(); s.arc(512,1770,24+830*pulso,0,2*pi); s.stroke();
  s.restore();
  halo(s,-260+1650*a,-30,850,C.texto,.24*(1-centro));
  textura.needsUpdate=true;
  gpu.render(estudio,objetivo);
  g.save(); g.globalAlpha=1-paso(a,.94,1); g.drawImage(gpu.domElement,0,0); g.restore();
}

function frase(txt,x,y,tamano,maximo,k,color,peso=700){
  if(k<=0) return;
  g.save(); g.font=peso+' '+tamano+'px Poppins'; g.textBaseline='middle';
  g.fillStyle=color; g.shadowColor=C.fondo; g.shadowBlur=26;
  const palabras=txt.trim().split(/\s+/), espacio=g.measureText(' ').width;
  const largos=palabras.map(p=>g.measureText(p).width);
  const ancho=largos.reduce((a,b)=>a+b)+espacio*(palabras.length-1);
  const escala=Math.min(1,maximo/ancho);
  g.translate(x,y); g.scale(escala,escala);
  const alfa=g.globalAlpha;
  let izq=-ancho/2;
  palabras.forEach((p,i)=>{
    const u=1-(1-sat(k*(palabras.length+.75)-i))**4;
    g.globalAlpha=alfa*u; g.fillText(p,izq,(1-u)*tamano*.51);
    izq+=largos[i]+espacio;
  });
  g.restore();
}
// El pin del negocio al final de la ruta, dibujado sobre el punto real de la escena.
function pin(b,o,cierre){
  const k=sat((b-.6)/.2); if(k<=0 || cierre>=1) return;
  const lugar=V(30,.3,-60), lejos=lugar.distanceTo(cam.position), q=lugar.project(cam);
  if(q.z>1) return;
  const x=(q.x+1)*W/2, y=(1-q.y)*H/2, rebote=1+2.4*(k-1)**3+1.4*(k-1)**2;
  const r=rebote*Math.min(74,Math.max(30,2.1*H/lejos))*(1+.12*Math.sin(pi*sat(o*2.2)));
  if(r<1) return;
  g.save(); g.globalAlpha=(1-cierre)*sat(k*3);
  g.fillStyle='#0006'; g.beginPath(); g.ellipse(x,y,r*.62,r*.2,0,0,2*pi); g.fill();
  const luz=g.createLinearGradient(x,y-3.1*r,x,y);
  luz.addColorStop(0,'#'+new T.Color(C.ola).lerp(new T.Color('#ffffff'),.22).getHexString()); luz.addColorStop(1,C.ola);
  g.shadowColor=C.ola; g.shadowBlur=r*.7; g.fillStyle=luz;
  g.beginPath(); g.arc(x,y-2.1*r,r,pi*.86,pi*.14); g.quadraticCurveTo(x+r*.55,y-r*.95,x,y); g.quadraticCurveTo(x-r*.55,y-r*.95,x-r*.905,y-1.675*r); g.fill();
  g.shadowBlur=0; g.fillStyle=C.texto; g.beginPath(); g.arc(x,y-2.1*r,r*.4,0,2*pi); g.fill();
  g.restore();
  g.save(); g.globalAlpha=1-paso(o,.6,.9);
  frase(nombre,x,y+r*.95,r*.86,W*.7,sat((b-.7)/.16),C.texto);
  g.restore();
}
export function foto(t){
  const a=sat(t/D.telefono), b=sat((t-D.telefono)/D.vuelo);
  const o=sat((t-D.telefono-D.vuelo)/D.ola);
  const c=sat((t-D.telefono-D.vuelo-D.ola)/D.cierre);
  vuelo(t,a,b,o,c);
  const pasoAlVuelo=paso(a,.64,1), cierre=paso(o,.73,1);
  g.fillStyle=C.fondo; g.fillRect(0,0,W,H);
  g.save();
  g.globalAlpha=(.29+.71*pasoAlVuelo)*(1-.98*cierre);
  if(a<1 || cierre>0) g.filter='blur('+(13*(1-pasoAlVuelo)+16*cierre)+'px)';
  g.drawImage(vista.canvas,0,0); g.restore();
  if(a<1){
    halo(g,...L.luces[0],C.ciudad,.79*(1-pasoAlVuelo));
    telefono(a);
    g.save(); g.globalAlpha=1-paso(a,.54,.72);
    frase(textos.inicio[0],L.titulo[0],L.titulo[1],L.titulo[3],L.titulo[4],a/.29+.22,C.texto);
    frase(textos.inicio[1],L.titulo[0],L.titulo[2],L.titulo[3],L.titulo[4],(a-.14)/.33,C.ruta);
    g.restore();
  }
  pin(b,o,cierre);
  if(b>0 && b<.83){
    g.save(); g.globalAlpha=1-paso(b,.63,.83);
    frase(textos.vuelo,...L.vuelo,(b-.12)/.39,C.texto,500);
    g.restore();
  }
  if(cierre>0){
    halo(g,L.luces[1][0]+132*Math.sin(c*2),L.luces[1][1],L.luces[1][2],C.ciudad,.43*cierre);
    halo(g,...L.luces[2],C.ruta,.15*cierre);
    g.save(); g.globalAlpha=cierre;
    frase(nombre,L.cierre[0],L.cierre[1],L.cierre[2]+8*c,L.cierre[3],1-(1-sat(c*2.6+.18*cierre))**3,C.texto);
    if(direccion) frase(direccion,...L.lugar,sat((c-.12)/.45),C.ruta,500);
    g.restore();
  }
  return cv;
}
