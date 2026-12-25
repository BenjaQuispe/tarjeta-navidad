/* =========================================================
   CONTROL DE ESCENAS
   ========================================================= */
const scenePortada = document.getElementById('scenePortada');
const sceneTarjeta = document.getElementById('sceneTarjeta');
const sobre = document.getElementById('sobre');
const mensaje = document.getElementById('mensaje');
const toast = document.getElementById('toast');

let transicionEnCurso = false;

function abrirTarjeta(){
  if(transicionEnCurso) return;
  if(sobre.classList.contains('abierto')) return;
  transicionEnCurso = true;
  sobre.classList.add('abierto');
  setTimeout(rafaga, 1500);
  setTimeout(()=>{
    scenePortada.classList.remove('active');
    sceneTarjeta.classList.add('active');
    revelarMensaje();
    transicionEnCurso = false;
  }, 2600);
}

sobre.addEventListener('click', abrirTarjeta);

function revelarMensaje(){
  const parrafos = mensaje.querySelectorAll('p');
  parrafos.forEach((p,i)=>{
    setTimeout(()=>p.classList.add('visible'), 400 + i*500);
  });
}

document.getElementById('btnVolver').addEventListener('click', ()=>{
  if(transicionEnCurso) return;
  transicionEnCurso = true;
  sceneTarjeta.classList.remove('active');
  setTimeout(()=>{
    sobre.classList.remove('abierto');
    mensaje.querySelectorAll('p').forEach(p=>p.classList.remove('visible'));
    scenePortada.classList.add('active');
    transicionEnCurso = false;
  }, 500);
});

/* =========================================================
   TOAST
   ========================================================= */
let toastTimer = null;
function mostrarToast(texto){
  toast.textContent = texto;
  toast.classList.add('show');
  if(toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{
    toast.classList.remove('show');
  }, 2400);
}

/* =========================================================
   MÚSICA — Control del <audio> local (musica-navidad.mp3)
   ========================================================= */
const audio = document.getElementById('audioNavidad');
const btnMusica = document.getElementById('btnMusica');
const icoMusica = document.getElementById('icoMusica');
const txtMusica = document.getElementById('txtMusica');
let audioError = false;

function actualizarBotonMusica(reproduciendo){
  if(reproduciendo){
    icoMusica.textContent = '❚❚';
    txtMusica.textContent = 'Pausa';
    btnMusica.setAttribute('aria-label', 'Pausar música navideña');
    btnMusica.setAttribute('aria-pressed', 'true');
  } else {
    icoMusica.textContent = '♪';
    txtMusica.textContent = 'Música';
    btnMusica.setAttribute('aria-label', 'Activar música navideña');
    btnMusica.setAttribute('aria-pressed', 'false');
  }
}

btnMusica.addEventListener('click', async ()=>{
  if(audioError){
    mostrarToast('Añade musica-navidad.mp3 para activar la música');
    return;
  }

  if(audio.paused){
    try{
      await audio.play();
    }catch(err){
      audioError = true;
      actualizarBotonMusica(false);
      mostrarToast('Añade musica-navidad.mp3 para activar la música');
    }
  } else {
    audio.pause();
    audioError = false;
    actualizarBotonMusica(false);
  }
});

audio.addEventListener('play',  ()=> actualizarBotonMusica(true));
audio.addEventListener('pause', ()=> actualizarBotonMusica(false));
audio.addEventListener('ended', ()=>{
  audio.currentTime = 0;
  audioError = false;
  actualizarBotonMusica(false);
});
audio.addEventListener('error', ()=>{
  audioError = true;
  actualizarBotonMusica(false);
});

/* =========================================================
   NIEVE EN CANVAS
   ========================================================= */
const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');
let copos = [];
let animId;
const motionOK = true; // la nieve se muestra siempre

function obtenerNumCopos(){
  const w = window.innerWidth;
  if(w < 480) return 200;
  if(w < 900) return 300;
  return 420;
}

function resizeCanvas(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', ()=>{
  resizeCanvas();
  copos = crearCopos();
});

function crearCopos(){
  const n = obtenerNumCopos();
  const arr = [];
  for(let i=0;i<n;i++){
    arr.push({
      x: Math.random()*canvas.width,
      y: Math.random()*canvas.height,
      r: Math.random()*2.8 + 1,
      vx: (Math.random()-0.5)*0.3,
      vy: Math.random()*1.8 + 1.2,
      o: Math.random()*0.6 + 0.3
    });
  }
  return arr;
}
copos = crearCopos();

function animarNieve(){
  if(!motionOK) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(const c of copos){
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(248,237,208,${c.o})`;
    ctx.fill();
    c.x += c.vx;
    c.y += c.vy;
    if(c.y > canvas.height && !c.temp){ c.y = -5; c.x = Math.random()*canvas.width; }
    if(c.x > canvas.width) c.x = 0;
    if(c.x < 0) c.x = canvas.width;
  }
  copos = copos.filter(c => !(c.temp && c.y > canvas.height));
  animId = requestAnimationFrame(animarNieve);
}
if(motionOK) animarNieve();

document.addEventListener('visibilitychange', ()=>{
  if(document.hidden){
    if(animId) cancelAnimationFrame(animId);
  } else if(motionOK){
    animarNieve();
  }
});
// Ráfaga de nieve en la transición (cae una sola vez)
function rafaga(){
  for(let i=0;i<260;i++){
    copos.push({
      x: Math.random()*canvas.width,
      y: -Math.random()*canvas.height*0.7,
      r: Math.random()*3 + 1.2,
      vx: (Math.random()-0.5)*0.8,
      vy: Math.random()*4 + 4,
      o: Math.random()*0.4 + 0.6,
      temp: true
    });
  }
}

// Música: intenta al entrar; si el navegador la bloquea, arranca con el primer toque
audio.loop = true;
const iniciarMusica = () => audio.play().catch(() => {});
iniciarMusica();
document.addEventListener('click', iniciarMusica, { once: true });

// Pantalla de entrada: al tocarla empieza la música, antes de abrir el sobre
const entrada = document.createElement('button');
entrada.type = 'button';
entrada.textContent = '✦ Toca para entrar ✦';
entrada.style.cssText = 'position:fixed;inset:0;width:100%;z-index:8;border:0;cursor:pointer;background:rgba(40,4,8,.82);color:#f2c86a;font:1.6rem Georgia,serif';
entrada.addEventListener('click', () => { iniciarMusica(); entrada.remove(); });
document.body.appendChild(entrada);

// Botón flotante de pausa / música (abajo a la derecha)
document.body.appendChild(btnMusica);
txtMusica.style.display = 'none';
btnMusica.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:7;width:52px;height:52px;padding:0;border-radius:50%;justify-content:center;background:rgba(48,4,10,.9);border-color:#f2c86a';

// La música suena una vez; al terminar, "Volver" la reinicia
audio.loop = false;
let musicaTerminada = false;
audio.addEventListener('ended', () => musicaTerminada = true);
audio.addEventListener('play', () => musicaTerminada = false);
document.getElementById('btnVolver').addEventListener('click', () => {
  if (musicaTerminada) iniciarMusica();
});