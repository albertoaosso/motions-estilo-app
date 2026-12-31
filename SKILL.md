---
name: motions-estilo-app
description: Hace motions 3D estilo anuncio de app para cualquier negocio o marca, solo con código y en español. Teléfono en 3D, cámara que vuela por una ciudad siguiendo una ruta de luz, texto palabra por palabra, un pin que marca el local y, al final, el nombre con la dirección. Úsala cuando pidan «hazme un motion para mi negocio», «un anuncio estilo app», «una intro animada para mi marca», «un motion en 3D» o «un reel sin salir en cámara». Entrega un MP4 vertical de 1080 × 1920 a 60 cuadros por segundo.
---

# Motions estilo app

La persona da el nombre y la dirección de su negocio y sale un anuncio de 10 segundos: la cámara vuela por la ciudad hasta llegar a su local.

## 1. Pide solo dos cosas

1. **Nombre** del negocio.
2. **Dirección**, tal como quiere que se lea.

Con eso basta. Deduce el rubro por el nombre o pregúntalo si no se entiende, y propón tú la frase, el botón y los colores. Si la persona ya tiene colores de marca, usa los suyos.

La ciudad es inventada: no es el mapa real de esa calle. Dilo si preguntan. No inventes cifras, premios, precios ni testimonios.

## 2. Escribe los textos

| Campo | Qué es | Regla |
|---|---|---|
| `nombre` | Sale en el teléfono, junto al pin y en el cierre | Hasta 14 letras se ve enorme |
| `direccion` | Sale debajo del nombre, al final | Corta: calle, número y ciudad. Vacía no sale |
| `inicio` | El gancho, en dos líneas | 1 a 3 palabras por línea; la segunda va en el color de la marca |
| `boton` | La acción | Una o dos palabras, en infinitivo |
| `vuelo` | La promesa mientras la cámara vuela | 3 a 5 palabras |

El gancho nombra una situación del cliente, no al negocio. «¿Hambre a esta hora?» funciona mejor que «Somos La Esquina».

Hay tres ejemplos completos en `ejemplos/`: restaurante, inmobiliaria y gimnasio.

## 3. Haz el motion

Necesitas Node.js 20 o superior, Chrome y FFmpeg. Trabaja sobre una copia.

```sh
cp -R ~/.claude/skills/motions-estilo-app taller
cp taller/ejemplos/restaurante.json taller/plantilla/config.json   # o edita config.json
node taller/plantilla/render.mjs inicio.jpg 1.3
node taller/plantilla/render.mjs vuelo.jpg 4.3
node taller/plantilla/render.mjs ola.jpg 7.5
node taller/plantilla/render.mjs motion.mp4
```

Mira las tres imágenes antes de hacer el video. Chrome se encuentra solo; si está en otro sitio, pon su ruta en la variable `CHROME`. El programa no pisa archivos: para repetir, usa otro nombre.

`formato` puede ser `vertical` (1080 × 1920, para reels e historias) o `horizontal` (1720 × 720, para una web o una pantalla ancha). En `tiempos` cada número es lo que dura esa parte, en segundos.

## 4. Las reglas del estilo

Esto es lo que hace que se vea caro. Respétalo cuando cambies la escena.

1. **Una sola toma.** La cámara nunca corta: entra al teléfono, sale volando, llega al pin y termina en el nombre.
2. **Todo nace de un toque.** Un dedo en el botón enciende la ruta. La acción explica el negocio sin voz.
3. **La cámara acelera y frena.** Nunca va a velocidad pareja. Sube antes de cada curva y se inclina al girar.
4. **El texto entra palabra por palabra**, subiendo y frenando. Una idea por pantalla.
5. **Un color manda.** `ruta` es el de la marca: va en la luz, en el botón y en la segunda línea. `ola` y `destello` solo aparecen fuerte una vez.
6. **La explosión de color va al llegar**, no antes. Es el premio.
7. **El final es limpio.** El nombre y la dirección, sobre el color de fondo, con luz detrás.
8. **Los golpes caen con el movimiento.** Toque, giro, giro, explosión, nombre.

Paletas que funcionan: `fondo` casi negro con un tinte de la marca, `ciudad` en un tono medio de la misma familia, `ruta` muy viva y `ola` en contraste.

## 5. Adáptalo al negocio

La ciudad con ruta sirve para lo que llega, se busca o se visita: comida, casas, transporte, citas, eventos. Si el negocio pide otra cosa, cambia la escena en `main.js` y conserva las ocho reglas.

| Negocio | Botón | Qué recorre la luz | Qué pasa en la explosión |
|---|---|---|---|
| Restaurante | Pedir | La calle hasta la casa | Se encienden las ventanas |
| Inmobiliaria | Ver casas | El barrio | Se ilumina la casa elegida |
| Gimnasio | Empezar | Una pista que sube | La torre se llena de luz |
| Barbería o spa | Reservar | El camino al local | Se enciende el letrero |
| Curso o evento | Entrar | Las filas hasta el escenario | Se abre el telón de luz |

Dónde tocar: `nodos` es el recorrido, `pin` marca el local, `vuelo` es la cámara, `bloque` construye el escenario y `telefono` es la pantalla.

## 6. Sonido y entrega

El video sale sin audio. Pon música y efectos que la persona tenga derecho a usar y haz coincidir los golpes con estos momentos del ejemplo de 10 segundos: toque en 1,7, salida del teléfono en 2,8, giros en 4,5 y 5,2, pin en 5,4, explosión en 7,1 y nombre en 8,7. Ajusta mirando el video. Sin silencios de golpe entre un sonido y otro.

```sh
ffmpeg -n -i motion.mp4 -i mezcla.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest entrega.mp4
```

Revisa el video entero antes de entregarlo: que los textos se lean en un teléfono, que nada importante quede debajo de los botones de Instagram y que el nombre y la dirección estén bien escritos. No publiques nada sin permiso.
