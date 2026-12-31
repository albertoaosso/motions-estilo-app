# Motions estilo app

Una skill gratis para Claude Code. Le das el nombre y la dirección de tu negocio y te hace un anuncio en 3D: la cámara vuela por la ciudad hasta llegar a tu local.

![Ejemplos: restaurante, inmobiliaria y gimnasio](ejemplos/muestra.jpg)

## Qué te hace

- Un teléfono en 3D con tu nombre y tu botón.
- La cámara entra en la pantalla y sale volando por una ciudad.
- Tu frase aparece palabra por palabra.
- La luz llega a un pin con tu nombre y todo explota en color.
- Cierra con tu nombre y tu dirección.

Sale en vertical, 1080 × 1920 y a 60 cuadros por segundo, listo para un reel. No tienes que salir en cámara ni saber editar.

## Cómo se instala

1. Descarga este proyecto: botón verde **Code** y luego **Download ZIP**.
2. Descomprímelo, cambia el nombre de la carpeta a `motions-estilo-app` y ponla en `~/.claude/skills/`. El archivo `SKILL.md` tiene que quedar justo dentro.
3. Ten instalados Node.js 20 o superior, Google Chrome y FFmpeg. Si no sabes cómo, pídeselo a Claude Code.

## Qué le escribes a Claude

> Hazme un motion estilo app para mi negocio. Se llama La Esquina y está en Calle del Sol 120, Miami.

Si quieres, dile también qué vendes y tus colores. Si no, los propone Claude.

## Qué puedes cambiar

El nombre, la dirección, los textos, el botón, los colores y lo que dura cada parte, sin tocar código. Si tu negocio pide otra escena, Claude la cambia siguiendo las ocho reglas del estilo que vienen en `SKILL.md`.

Sale sin sonido: la música y los efectos los pones tú. La ciudad es inventada, no es el mapa real de tu calle.

---

Hecho por Alberto Osso · MOVA Agency ([@albertoaosso](https://instagram.com/albertoaosso) · [@movaagency.us](https://instagram.com/movaagency.us))

Código con licencia MIT. Las licencias de three.js y de la letra Poppins están en `licencias/`.
