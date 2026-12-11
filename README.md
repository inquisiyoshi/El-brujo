# THE WITCHER: LEGACY OF THE SCHOOLS — Prototype 0.1

Prototipo fan-made no oficial, inspirado en el universo de The Witcher. No está afiliado ni respaldado por CD PROJEKT RED ni por los titulares de derechos.

## Cómo jugar
1. Descomprime la carpeta.
2. Abre `index.html` en un navegador moderno.
3. Pulsa **Comenzar nueva partida**.
4. Escribe el nombre y elige una de las seis escuelas.

No requiere instalación ni servidor para esta primera versión.

## Controles
- WASD o flechas: movimiento.
- Espacio: ataque con espada.
- 1–5: seleccionar señal.
- Q: lanzar señal.
- E: interactuar / avanzar diálogos.
- R: volver al último punto si caes.
- Botón Guardar: guardar localmente en el navegador.

En celular aparecen controles táctiles cuando el dispositivo los admite.

## Estructura
- `index.html`: interfaz y canvas.
- `css/styles.css`: presentación adaptable.
- `js/data.js`: escuelas, señales y diálogos.
- `js/world.js`: mapa y renderizado isométrico.
- `js/game.js`: lógica, movimiento, combate, enemigos y guardado.
- `js/ui.js`: menús, HUD, diálogos y controles.

## Alcance del prototipo
Incluye una aldea y bosque abstractos, dos NPC, tres enemigos, combate básico, cinco señales, una misión corta y guardado local. Es una base técnica inicial: sprites, animaciones, mapa artístico, audio, inventario real, alquimia y contenido narrativo ampliado quedan para las siguientes iteraciones.

## Nota de desarrollo
El mapa y los personajes se dibujan proceduralmente en Canvas para que el prototipo funcione sin descargar recursos externos. La tipografía decorativa usa Google Fonts si hay conexión; el juego funciona también sin ella.
