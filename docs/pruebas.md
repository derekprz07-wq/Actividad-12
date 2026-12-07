# Bitácora de pruebas

Se verificaron las nueve vistas en Chromium con resoluciones de 360 × 640, 390 × 844, 768 × 1024, 1024 × 768, 1366 × 768 y 1920 × 1080. Cada página mantuvo el ancho del documento dentro del tamaño de la ventana. La tabla tiene su propio contenedor de desplazamiento. Se comprobó que el menú móvil se puede abrir con el teclado.

Las capturas de cada vista están en [móvil](capturas/360/), [tablet](capturas/768/) y [escritorio](capturas/1366/). La captura de evidencia muestra la alerta `#104` de la cuenta de demostración. Todas las páginas HTML se comprobaron con Nu Html Checker (W3C).

| Flujo probado | Resultado esperado y observado |
| --- | --- |
| Acceso sin sesión y por rol | La vista de administración envía al login si falta sesión y al mapa si se entra con una cuenta ciudadana. |
| Crear cuenta e iniciar sesión | Una contraseña diferente en la confirmación impide guardar. La cuenta creada inicia sesión y muestra su propio mapa vacío. Una contraseña incorrecta muestra un mensaje. |
| Mapa y registro | La búsqueda filtra las tarjetas y los marcadores. Se verificó la asignación de coordenadas con GPS emulado y selección del mapa. Guardar un árbol con estrés hídrico genera una alerta pendiente. |
| Evidencia e historial | Una foto válida se muestra en vista previa, se reduce y se guarda. La alerta aparece como validada en el historial y se puede abrir la foto. |
| Catálogo | La cuenta admin puede agregar, editar y eliminar una especie de prueba. El borrado de una especie asociada a un árbol se bloquea. |
| Inicio y cierre de sesión | El navegador muestra un aviso al iniciar y al cerrar sesión. Si se intenta volver a la portada o al acceso con sesión activa, redirige al panel. Tras cerrar sesión se vuelve a Inicio. |

| Gestión de cuentas | El administrador da de baja y reactiva una cuenta de prueba. La baja cierra su sesión en otra pestaña y bloquea un nuevo acceso. |
| Envío de alertas de riego | Una alerta para un árbol aparece como riego pendiente de su dueño e incrementa la cifra del tablero. Queda una sola alerta por árbol y riego. Al guardar evidencia, queda validada en el historial. |

Las capturas de Administración y Alertas muestran el envío de una alerta para el palo dulce y el riego pendiente de ese mismo árbol. Estas dos páginas se volvieron a verificar en las seis resoluciones tras el cambio.

Para las capturas, se descargaron las teselas reales de Esri con el cliente HTTPS del entorno y se entregaron al navegador de pruebas. Chromium en este entorno no confiaba en el certificado de la conexión directa con ese proveedor. La aplicación conserva la conexión HTTPS directa a Esri.

Queda pendiente la prueba en un teléfono físico que exige la actividad. El GPS de la prueba automatizada utilizó coordenadas simuladas. También corresponde al equipo completar la evidencia de colaboración y la coevaluación.
