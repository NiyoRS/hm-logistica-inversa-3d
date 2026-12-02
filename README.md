# H&M · Logística inversa textil (recorrido 3D)

Presentación educativa navegable en 3D. Quien explora toma tres prendas de muestra en la tienda (en buen estado, reparable y deteriorada), deposita las tres, carga y conduce el camión hasta la planta, y descarga en recepción. Esas mismas tres prendas avanzan separadas por la cinta y pasan dos veces: una ronda inicial y una segunda y última ronda, sin generar muestras adicionales. Al seleccionar una, un operario camina hacia ella, la lleva visiblemente en las manos a la caja elegida y, al completar lotes o cada ronda, traslada las prendas al acopio correspondiente. Los lotes de cada ronda se acomodan separados para que se distingan en las áreas de destino. Los letreros se leen correctamente desde ambos lados y las luminarias del techo iluminan la planta bajo paneles translúcidos. La clasificación usa directamente las tres cajas abiertas bajo los letreros **63 %**, **24 %** y **3 %**. El camión se detiene antes de la cinta, y la cabina y la plataforma de carga están separadas para evitar intersecciones visuales. La simulación termina al concluir la segunda ronda.

## Abrir en Visual Studio Code

1. Descomprime la carpeta y ábrela en Visual Studio Code.
2. Instala **Live Server** (Ritwick Dey), si aún no lo tienes.
3. Haz clic derecho en `index.html` y selecciona **Open with Live Server**.
4. Pulsa **Entrar al recorrido**. Acércate a cada una de las tres prendas de muestra y pulsa **E** para tomarla; llévala al contenedor verde y vuelve a pulsar **E**. El camión se habilita al depositarlas todas.
5. En el punto de acopio, pulsa **E** para cargar el camión. Mantén **W** para avanzar hasta la planta; usa **S** para retroceder.
6. Al llegar, pulsa **E** en recepción. En clasificación, pulsa **E** para enviar la prenda a reventa o haz clic en otra caja para reutilización o reciclaje textil. Verás al operario acercarse, recoger la prenda y llevarla a la caja seleccionada.
7. Clasifica las mismas tres prendas en dos rondas. Cada caja admite hasta tres; al terminar cada ronda, los operarios llevan los lotes y remanentes a sus áreas rotuladas. La cinta deja de alimentar prendas tras la segunda ronda. **ESC** libera el cursor para usar los botones. **Volver al inicio** reinicia la experiencia.

Los botones de etapas permiten explorar o saltar a una zona; para completar el ejercicio, sigue las acciones indicadas. Requiere conexión a internet para cargar Three.js y las fuentes desde sus CDN. Puede publicarse como sitio estático en GitHub Pages.

## Archivos

- `index.html`: interfaz y contenido.
- `styles.css`: estilos responsivos.
- `app.js`: escena Three.js, movimiento, interacciones y animaciones.

## Fuentes y alcance

- La imagen compartida por la estudiante: resume el flujo de entrega, clasificación, reventa, reutilización y reciclaje, y menciona I:CO.
- H&M, «Recogida de prendas»: https://www2.hm.com/es_es/sustainability-hm/services/garment-collecting.html
- Video compartido: https://www.youtube.com/watch?v=AccPE8tXmQM

La página de H&M describe la colaboración de Looper Textile Co. (H&M Group y REMONDIS) y reporta cifras de clasificación de 2025: 63% reventa, 24% reutilización/reciclaje, 3% reciclaje textil a textil y alrededor de 10% fuera de esas rutas. Son resultados reportados, no una garantía para cada tienda o lote.

El entorno 3D es una **representación didáctica simplificada**. No representa una planta real de H&M ni afirma que todas las prendas sigan exactamente esta ruta. El video se incluye como fuente; el contenido no se reproduce dentro de la presentación.
