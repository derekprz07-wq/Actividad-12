# Qué se tomó de los ejemplos y qué se agregó

| Referencia | Cómo se aplicó en EcoBajío |
| --- | --- |
| Ejercicio 12 · `12_LocalStorage.zip` | Se conservó la organización por HTML, CSS y JavaScript separados. Al igual que en la lista de tareas, JavaScript lee y guarda arreglos con `localStorage`, `JSON.parse` y `JSON.stringify`, y vuelve a dibujar el listado con el DOM. |
| Ejercicio 14 · `14_sesion_LDSM402 2.zip` | Se conservó Bootstrap, la separación de vistas, la base de cuentas de ejemplo, la redirección por rol, `sessionStorage`, la comprobación de acceso y los avisos del navegador al entrar y al salir. EcoBajío usa los roles de ciudadano y administrador. |
| Repositorio EcoBajío | Se retomaron el color verde, las pantallas de acceso, mapa, registro de árbol, alertas y evidencia, y la API de Leaflet con las teselas de Esri que ya usaba el proyecto. |

## Lo que se agregó

1. **Inicio, crear cuenta, perfil y panel para administradores.** También se separó la portada del inicio de sesión. El registro comprueba correo, longitud y coincidencia de contraseñas. Una cuenta nueva queda guardada solo en el navegador en el que se creó. La contraseña ficticia de registro se transforma con Web Crypto y una sal antes de guardarse.
2. **Mapa con datos guardados y GPS.** En el repositorio los dos pines iniciales se creaban directamente en el HTML. Aquí Leaflet dibuja los pines a partir de los árboles guardados. Un nuevo árbol puede recibir coordenadas por clic, GPS o captura manual.
3. **Alertas calculadas y catálogo cerrado.** Cada especie tiene un intervalo de demostración. JavaScript suma ese intervalo a la fecha del último riego. Si se cumple el plazo, el árbol aparece como pendiente. El administrador puede cambiar las especies y sus intervalos.
4. **Fotografía vinculada a un riego.** El navegador muestra una vista previa, comprueba el formato, reduce la imagen y guarda el riego. El registro queda validado en el historial y se usa su fecha para calcular el siguiente aviso.
5. **Navegación responsiva.** Bootstrap aporta la rejilla y el menú hamburguesa. Se agregaron búsqueda, filtros, avisos y diálogos de confirmación.

6. **Baja y reactivación de usuarios.** En Administración puedes desactivar una cuenta ciudadana sin borrar sus árboles ni su historial. La baja impide iniciar sesión y cierra cualquier sesión que esté abierta en otra pestaña del mismo navegador.
7. **Alertas de riego desde Administración.** Selecciona un árbol registrado y pulsa **Enviar alerta**. El dueño verá ese árbol como pendiente en **Alertas e historial** en el mismo navegador. Al subir una foto se valida el riego y se puede abrir una nueva alerta para ese árbol cuando corresponda.

## Explicación corta para la exposición

> Usamos el mismo almacenamiento local del ejercicio de tareas para guardar árboles y riegos. La sesión sigue el ejercicio de roles. A eso le agregamos el mapa de Leaflet, que dibuja un marcador por cada árbol guardado. Las alertas salen de comparar la fecha actual con el último riego y el intervalo de la especie. Cuando guardamos una foto, el prototipo valida el riego y actualiza la fecha.

## Límites del prototipo

El navegador conserva los datos para ese sitio. El catálogo y las cuentas aparecen en otros roles del mismo navegador, mientras que los árboles y los riegos se muestran según la cuenta que los registró. Abrir el proyecto en otro origen, como pasar de localhost al sitio publicado, usa otro almacenamiento. La API de mapas es una excepción al alcance general de la actividad y responde a la petición del proyecto. La autenticación de producción, la base de datos, las notificaciones en segundo plano y la moderación con datos compartidos entre dispositivos corresponden a una etapa posterior.

## Cuentas de prueba

Escribe las credenciales en Inicio de sesión.

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Ciudadano | `demo@ecobajio.test` | `EcoDemo123` |
| Administrador | `admin@ecobajio.test` | `EcoAdmin123` |
