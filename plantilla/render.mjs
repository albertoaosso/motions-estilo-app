/* Solo módulos de Node. El navegador recibe recursos locales y devuelve un JPEG por cuadro. */
import {createServer} from 'node:http';
import {spawn, spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const [archivo='pelicula.mp4', segundo] = process.argv.slice(2);
const tipos = {js:'text/javascript',html:'text/html',json:'application/json',ttf:'font/ttf'};
const recursos = new Map(['index.html','config.json','main.js','lib/three.module.js',
  'fuentes/Poppins-Bold.ttf','fuentes/Poppins-Medium.ttf'].map(f=>[f,readFileSync(new URL(f,import.meta.url))]));
const {nombre,textos,colores,tiempos} = JSON.parse(recursos.get('config.json'));
const fases = ['telefono','vuelo','ola','cierre'].map(k=>tiempos[k]);
if (!fases.every(t=>Number.isFinite(t) && t>0)) throw Error('Usa duraciones positivas en segundos.');
if (!Array.isArray(textos.inicio) || textos.inicio.length!==2 ||
    ![nombre,...textos.inicio,textos.boton,textos.vuelo].every(s=>typeof s==='string' && s.trim()))
  throw Error('Revisa el nombre, las dos líneas de inicio y los textos.');
if (!['fondo','ruta','ciudad','ola','destello','texto'].every(k=>/^#[0-9a-f]{6}$/i.test(colores[k])))
  throw Error('Usa colores hexadecimales de seis dígitos.');
const total = Math.round(60*fases.reduce((a,b)=>a+b,0));
if (total<1) throw Error('La película necesita al menos un cuadro.');
if (archivo==='--comprobar') {
  console.log('Recursos y configuración listos · '+total+' cuadros · '+total/60+' s. Sin render.');
  process.exit(0);
}
const foto = segundo!==undefined, inicio = foto ? Math.round(60*Number(segundo)) : 0;
const fin = foto ? inicio+1 : total, destino = resolve(archivo);
if (!(inicio>=0 && inicio<total) || !(foto ? /\.jpg$/i : /\.mp4$/i).test(archivo))
  throw Error('Usa render.mjs pelicula.mp4 o render.mjs prueba.jpg SEGUNDO (dentro de la película).');
if (existsSync(destino)) throw Error('Ya existe la salida. Usa otro nombre.');
const chrome = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(existsSync) ||
  ['chrome','google-chrome','chromium'].find(n=>
  spawnSync(process.platform==='win32'?'where.exe':'which',[n],{stdio:'ignore'}).status===0);
if (!chrome) throw Error('Define CHROME con la ruta del ejecutable de Chrome.');
if (!foto && spawnSync('ffmpeg',['-version'],{stdio:'ignore'}).status!==0) throw Error('Falta ffmpeg.');

const tmp = mkdtempSync(destino+'.tmp-'), parcial = join(tmp,foto?'foto.jpg':'video.mp4');
let n=inicio, navegador, ff, reloj, terminar, fallo;
const tarea = new Promise((ok,mal)=>{terminar=ok; fallo=mal;});
function vigilar() {
  clearTimeout(reloj);
  reloj=setTimeout(()=>fallo(Error('Chrome no entregó el cuadro '+n+' en 90 s. Revisa WebGL 2.')),90000);
}
const servidor = createServer(async (req,res)=>{
  try {
    const ruta=req.url.slice(1);
    if(req.method==='GET' && recursos.has(ruta)) {
      res.setHeader('Content-Type',tipos[ruta.split('.').at(-1)]);
      return res.end(recursos.get(ruta));
    }
    if(req.method==='GET' && ruta==='tramo') return res.end(JSON.stringify({inicio,fin}));
    if(req.method!=='POST' || req.headers.origin!==origen || ![('cuadro/'+n),'error'].includes(ruta)) {
      res.writeHead(404); return res.end();
    }
    const partes=[];
    for await(const b of req) partes.push(b);
    const jpeg=Buffer.concat(partes);
    if(ruta==='error') throw Error(jpeg.toString());
    if(jpeg[0]!==255 || jpeg[1]!==216) throw Error('El navegador no devolvió una imagen.');
    if(foto) writeFileSync(parcial,jpeg);
    else if(!ff.stdin.write(jpeg)) await once(ff.stdin,'drain');
    n++; vigilar(); res.end('ok');
    if(n%60===0 || n===fin) console.log((n-inicio)+' / '+(fin-inicio));
    if(n===fin) { if(foto) terminar(); else ff.stdin.end(); }
  } catch(e) { res.writeHead(500); res.end(); fallo(e); }
});
let origen;
try {
  servidor.listen(0,'127.0.0.1');
  await once(servidor,'listening');
  origen='http://127.0.0.1:'+servidor.address().port;
  if(!foto) {
    ff=spawn('ffmpeg',['-v','error','-f','image2pipe','-c:v','mjpeg','-framerate','60','-i','pipe:0',
      '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-c:v','libx264','-crf','13',
      '-preset','fast','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709',
      '-color_trc','bt709','-movflags','+faststart',parcial],{stdio:['pipe','ignore','inherit']});
    ff.on('error',fallo); ff.stdin.on('error',fallo);
    ff.on('close',code=>code===0 && n===fin ? terminar() : fallo(Error('FFmpeg no terminó.')));
  }
  navegador=spawn(chrome,['--headless','--disable-background-networking','--no-first-run',
    '--no-default-browser-check','--disable-sync','--user-data-dir='+join(tmp,'perfil'),
    origen+'/index.html'],{stdio:'ignore'});
  navegador.on('error',fallo);
  navegador.on('exit',()=>{if(n<fin) fallo(Error('Chrome terminó antes del último cuadro.'));});
  vigilar();
  await tarea;
  renameSync(parcial,destino);
  console.log(archivo);
} finally {
  clearTimeout(reloj);
  servidor.close(); servidor.closeAllConnections();
  for(const p of [navegador,ff]) if(p?.pid && p.exitCode===null && p.signalCode===null) {
    const finProceso=once(p,'close'); p.kill(); await finProceso;
  }
  rmSync(tmp,{force:true,recursive:true,maxRetries:5,retryDelay:150});
}
