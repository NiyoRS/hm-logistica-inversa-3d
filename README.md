# H&M · Simulador 3D de logística inversa textil H.

Versión 2.1, elaborada a partir del proyecto original. Conserva la tienda, camión, planta, cinta y operarios, con nuevas funciones de inspección y trazabilidad. No incorpora dashboard de KPIs ni planes de contingencia.

## Cómo abrirlo

1. Descomprime el ZIP en una carpeta. Abre esa carpeta en Visual Studio Code.
2. Instala la extensión Live Server si no la tienes.
3. Haz clic derecho sobre `index.html` y selecciona **Open with Live Server**. No abras con doble clic porque los módulos JavaScript necesitan un servidor HTTP.
4. Pulsa **Configurar** para escoger modo, cantidad de prendas, capacidad, operarios y duración del trayecto. Pulsa **Aplicar configuración**, y después **Entrar al recorrido**.
5. Para una exposición, selecciona **Exposición automática**. El sistema ejecuta toda la secuencia, incluyendo la inspección y las animaciones de clasificación.

La versión predeterminada usa Three.js 0.170.0 desde CDN y necesita conexión a internet para cargarlo. No necesita fuentes externas ni paquetes adicionales si solo usas Live Server.

## Preparar una versión sin internet

Instala Node.js y, desde la terminal de la carpeta del proyecto (con internet disponible una vez), ejecuta:

```bash
npm install
npm run offline
```

El segundo comando copia los archivos de Three.js y su licencia en `vendor/three` y cambia el import map de `index.html` a una ruta local. Posteriormente, usa Live Server sin internet. La biblioteca no está incluida en este ZIP porque el entorno de preparación no pudo descargarla. Los enlaces externos de las fuentes siguen necesitando conexión.

## Modos y controles

- **Interactivo guiado**: exige completar las operaciones en orden.
- **Exploración libre**: permite visitar los espacios mediante las etapas, pero las operaciones conservan las validaciones del lote.
- **Exposición automática**: recorre y procesa el lote sin intervención manual.
- **Escenario configurable**: elige 4, 8 o 12 prendas; capacidad del camión de 4, 8 o 12; 1 o 2 operarios y traslado de 5, 8 o 12 segundos simulados. El lote debe caber en el camión porque la maqueta utiliza un solo viaje.

WASD o flechas: caminar o conducir. E: recoger, depositar, cargar, verificar/descargar o inspeccionar. 1–4: elegir destino después de inspeccionar. Arrastra el mouse para mirar o pulsa Cursor 3D para activar bloqueo del puntero; ESC lo libera. También se puede clicar las cajas 3D y usar los botones de clasificación. La vista aérea permite desplazamiento por el plano. Los móviles disponen de flechas táctiles y botón de acción. El botón de ayuda muestra/oculta la tarjeta de instrucciones.

## Secuencia de operaciones

1. Recoge una muestra sin código de trazabilidad y llévala al punto verde de recepción en tienda. Al pulsar E para confirmar la recepción se genera `HM-001`, `HM-002`, etc., en orden de recepción (no de posición de las muestras). La primera entrada del historial registra ese momento. Cada prenda se registra una sola vez y conserva el mismo código en todas las etapas. Antes de la recepción no figura en Trazabilidad. Los códigos son únicos dentro del lote y vuelven a comenzar al reiniciar la simulación.
2. En acopio, consulta el peso total supuesto y verifica que el lote cabe en el camión. Carga con E.
3. Mantén W para conducir hasta la planta. En recepción, pulsa E para verificar y descargar.
4. La cinta mueve una prenda por vez hasta el punto de inspección. Pulsa E y consulta material y estado. Elige entre las cuatro rutas. Si el destino es incorrecto, el sistema solicita corregirlo antes de trasladar la prenda.
5. El operario disponible recoge y lleva la prenda a la caja elegida. Cada caja admite hasta tres prendas y los lotes completos o remanentes se trasladan al acopio final. Las prendas originales se conservan como los mismos objetos, sin una segunda ronda ni copias de inventario.
6. Consulta Trazabilidad para revisar la historia y el destino de cada prenda.

## Archivos de código

- `index.html`: estructura de interfaz, controles, modales y tarjetas de inspección.
- `styles.css`: estilo, disposición adaptable, controles táctiles y paneles.
- `app.js`: escena Three.js, cámaras, movimiento, interacción, animaciones de trabajadores, minimapa y sonido opcional.
- `model.mjs`: reglas logísticas y registros de prendas, independiente de Three.js. Incluye la validación del destino, estado del lote y trazabilidad.
- `package.json`: dependencia fijada y comandos de pruebas y preparación offline.
- `prepare-offline.mjs`: descarga indirecta mediante npm y configuración de biblioteca local.
- `tests/model.test.mjs`: ocho pruebas del modelo de logística. Ejecuta `npm test` (no requiere instalar Three.js para estas pruebas).

## Fuentes y alcance

H&M, «Recogida de prendas»: https://www2.hm.com/es_es/sustainability-hm/services/garment-collecting.html

Video de referencia del proyecto original: https://www.youtube.com/watch?v=AccPE8tXmQM

El texto del proyecto original atribuye a los resultados de clasificación de 2025 los siguientes porcentajes: 63% reventa, 24% reutilización y reciclaje, 3% reciclaje textil a textil y aproximadamente 10% fuera de esas rutas. Se mantienen como referencias históricas en los letreros, no como cuotas de los lotes generados ni como métricas calculadas. Los casos de clasificación, pesos, cantidades, capacidad, tiempos y recursos son supuestos didácticos, no datos operativos reales de H&M. La categoría residual se representa como gestión de residuos, sin afirmar un destino final específico.

## Verificación y límites

- Sintaxis de JavaScript comprobada con Node.js. Las ocho pruebas del modelo pasan, incluidas las cantidades de 4, 8 y 12 prendas, la prohibición de saltos en el flujo, clasificación previa a la inspección, corrección de destinos equivocados, generación de códigos al confirmar la recepción en tienda y conservación del identificador hasta el destino final.
- No se pudo ejecutar la escena WebGL completa ni verificar visualmente todas las animaciones y controles en navegador, porque no se pudo acceder al CDN de Three.js ni instalar la dependencia en este entorno. Prueba los tres modos y las vistas antes de la exposición.
- La animación y los espacios son simplificaciones; los sonidos son avisos sintéticos opcionales, no grabaciones reales de maquinaria. No se implementa transporte de varios viajes ni persistencia del historial después de reiniciar.
