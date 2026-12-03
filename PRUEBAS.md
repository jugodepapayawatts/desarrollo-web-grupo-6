# Registro de pruebas - Casino Nova

Pruebas manuales hechas con Thunder Client contra `http://localhost:3000`, salvo que se indique otra cosa.

| Dato | Valor |
|---|---|
| Usuario de prueba | `prueba1` / `clave12345` |
| Commit del código probado en producción | `fe30edb` |
| URL desplegada | https://54.243.72.252 |

**Cómo leer la tabla**

- **Estado:** `OK` (obtenido = esperado), `FALLA → corregido` (falló y se repitió en otro caso), `PENDIENTE` (todavía no ejecutado; no hay resultado obtenido).
- **Commit:** versión del código con la que se ejecutó el caso. Reemplazar `COMMIT` por el SHA corto correspondiente. `COMMIT_PREVIO` marca los dos casos que fallaron antes de la corrección.

## Casos

| ID | Caso | Precondición | Enviado | Esperado | Obtenido | Estado | Evidencia | Commit |
|---|---|---|---|---|---|---|---|---|
| P1 | Login con credenciales inválidas | Servidor encendido | POST /api/login `{"usuario": "hola", "contrasena": "clave123"}` | 401 | 401 | OK | [P1](evidencias/P1_login_invalido_err401.png) | 56c3e22 |
| P2 | Registro válido | Usuario prueba1 no existe | POST /api/registro con datos válidos y edad 20 | 201 | 201 | OK | [P2](evidencias/P2_signup_valido_201.png) | b8a2a67 |
| P3 | Login válido | P2 hecha | POST /api/login `{"usuario": "prueba1", "contrasena": "clave12345"}` | 200 + token | 200 + token | OK | [P3](<evidencias/P3_login_valido_200 .png>) | b8a2a67 |
| P4 | Perfil con token | Token de P3 | GET /api/perfil con Bearer token | 200 | 200 | OK | [P4](evidencias/P4_perfil_token_200.png) | b8a2a67 |
| P5 | Perfil sin token | — | GET /api/perfil sin Authorization | 401 | 401 | OK | [P5](evidencias/P5_perfil_sin_token_401.png) | b8a2a67 |
| P6 | Logout | Token válido de prueba1 (P3) y P4 dando 200 | POST /api/logout con Bearer token | 204 sin cuerpo | 204 sin cuerpo | OK | [P6](evidencias/P6_logout_204.png) | b8a2a67 |
| P7 | Token antiguo después del logout | P6 hecha con ese mismo token | GET /api/perfil con el mismo token | 401 | 401 "Sesión inválida o vencida" | OK | [P7](evidencias/P7_perfil_token_viejo_401.png) | b8a2a67 |
| P8 | Ruta /api inexistente | Servidor encendido | POST /api/perfil (método no existe) | 404 en JSON | 404 en HTML | FALLA → corregido (ver P29) | [P8](evidencias/P8_ruta_inexistente_404_html.png) | b8a2a67 |
| P9 | Registro válido | prueba2 no existe | POST /api/registro con datos válidos | 201 | 201 | OK | [P9](evidencias/P9_registro_valido_201.png) | e305f9a |
| P10 | Registro inválido: edad | — | POST /api/registro con edad fuera de 18-100 | 400 | 400 | OK | [P10](evidencias/P10_registro_edad_invalida_400.png) | e305f9a |
| P11 | Registro inválido: nombre | — | POST /api/registro con nombre con caracteres no permitidos | 400 | 400 | OK | [P11](evidencias/P11_registro_nombre_invalido_400.png) | e305f9a |
| P12 | Registro inválido: correo | — | POST /api/registro con correo sin formato válido | 400 | 400 | OK | [P12](evidencias/P12_registro_correo_invalido_400.png) | e305f9a |
| P13 | Registro inválido: usuario | — | POST /api/registro con usuario de menos de 3 o más de 20 caracteres | 400 | 400 | OK | [P13](evidencias/P13_registro_usuario_invalido_400.png) | e305f9a |
| P14 | PATCH válido: nombre | Token válido de prueba1 | PATCH /api/perfil con `{"nombre": "Nuevo"}` | 200 | 200 | OK | [P14](evidencias/P14_PATCH-nombre_200.png) | 590c491 |
| P15 | PATCH intentando cambiar el saldo | Token válido de prueba1 | PATCH /api/perfil con `{"nombre": "Prueba", "saldo": 999999}` | 200, nombre cambia y saldo se mantiene | 200, nombre cambió y saldo sin cambios | OK | [P15](evidencias/P15_PATCH_nombre_sin_cambio_saldo_200.png) | 590c491 |
| P16 | PATCH inválido: correo | Token válido de prueba1 | PATCH /api/perfil con `{"correo": "hola"}` | 400 | 400 | OK | [P16](evidencias/P16_PATCH_correo_invalido_400.png) | 590c491 |
| P17 | PATCH inválido: correo de otro usuario | Token válido de prueba1; prueba2 existe con prueba2@test.com | PATCH /api/perfil con `{"correo": "prueba2@test.com"}` | 409 | 409 | OK | [P17](evidencias/P17_PATCH_correo_existente_409.png) | 590c491 |
| P18 | Eliminar cuenta | Token válido de prueba2 | DELETE /api/perfil con Bearer token (sin body) | 204 sin cuerpo | 204 sin cuerpo | OK | [P18](evidencias/P18_DELETE_perfil_prueba2_204.png) | 590c491 |
| P19 | Token después de eliminar la cuenta | P18 hecha, mismo token | GET /api/perfil con el mismo token | 401 | 401 "Cuenta no encontrada" | OK | [P19](evidencias/P19_DELETE_GET_perfil_borrado_401.png) | 590c491 |
| P20 | Login de cuenta eliminada | P18 hecha | POST /api/login `{"usuario": "prueba2", "contrasena": "clave12345"}` | 401 | 401 "Usuario o contraseña incorrectos" | OK | [P20](<evidencias/P20_.DELETE_fallo_cuenta no existe_401.png>) | 590c491 |
| P21 | Historial: lista de partidas | Token de prueba1; 2 partidas jugadas (Ruleta y Dados) | GET /api/historial | 200 con `{ partidas: [...] }`, de la más reciente a la más antigua | 200, 2 partidas: Dados (más reciente) y Ruleta | OK | [P21](evidencias/P21_GET_historial_token_200.png) | 8ac90ea |
| P22 | Historial filtrado por juego | Token de prueba1 | GET /api/historial?juego=Ruleta | 200, solo partidas de Ruleta | 200, 1 partida de Ruleta | OK | [P22](evidencias/P22_GET_historial_ruleta_token_200.png) | 8ac90ea |
| P23 | Detalle de una partida | Token de prueba1; _id 6b0c4b42def832def2dc4938 obtenido en P21 | GET /api/historial/6b0c4b42def832def2dc4938 | 200 con `{ partida }` | 200, partida de Dados con apuesta 5000 | OK | [P23](evidencias/P23_GET_historial_id_token_200.png) | 8ac90ea |
| P24 | Detalle con id inválido | Token de prueba1 | GET /api/historial/ab | 400 | 400 "ID de partida inválido" | OK | [P24](evidencias/P24_GET_historial_id_invalido_400.png) | 8ac90ea |
| P25 | Historial sin token | — | GET /api/historial sin Authorization | 401 | 401 "Debes iniciar sesión" | OK | [P25](evidencias/P25_GET_historial_sin_token_invalido_401.png) | 8ac90ea |
| P26 | Ruta /api inexistente | Servidor encendido | GET /api/noexiste | 404 en JSON | 404 `{"error": "Ruta no encontrada"}` | OK | [P26](evidencias/P26_ruta_inexistente_error_JSON_404.png) | 8a6bee4 |
| P27 | Login con body que no es JSON | Servidor encendido | POST /api/login con Body Text `{malo` (Content-Type: text/plain) | 400 | 500 "Error al iniciar sesión" | FALLA → corregido (ver P30) | [P27](<evidencias/P27_login_body_no_JSON(fallo)_500.png>) | 8a6bee4 |
| P28 | JSON mal formado | Servidor encendido | POST /api/login con header Content-Type: application/json y body Text `{malo` | 400 "JSON inválido" | 400 `{"error": "JSON inválido"}` | OK | [Headers](<evidencias/P28_JSON_invalido_(header)_400.png>) · [Body](<evidencias/P28_JSON_invalido_(body)_400.png>) | 8a6bee4 |
| P29 | Repetición de P8 tras la corrección | Cambios aplicados (404 en JSON para /api) | POST /api/perfil (método no existe) | 404 en JSON | 404 `{"error": "Ruta no encontrada"}` | OK (corrige P8) | [P29](<evidencias/P29_P8(repetida)_cambio_nombre_error_404.png>) | 8a6bee4 |
| P30 | Repetición de P27 tras el arreglo | Cambio `req.body \|\| {}` aplicado en login y registro | POST /api/login con Body Text `{malo` (Content-Type: text/plain) | 400 | 400 "Ingresa usuario y contraseña" | OK (corrige P27) | [P30](<evidencias/P30_login_body_no_JSON_400(corregido P27).png>) | 8a6bee4 |

## Pruebas de integración y funcionamiento

Estas pruebas comprueban la persistencia de datos, las reglas de los juegos, la seguridad, el manejo de sesiones y el funcionamiento de la aplicación en producción.

| ID | Caso | Precondición | Enviado | Esperado | Obtenido | Estado | Evidencia | Commit |
|---|---|---|---|---|---|---|---|---|
| P31 | Persistencia tras reiniciar solo Express | Usuario con sesión; misma base de datos (sin vaciarla) | En la interfaz (localhost:3000): crear cuenta, iniciar sesión, jugar una partida y revisar saldo e historial; detener Express (Ctrl+C), volver a iniciar con `npm start`, iniciar sesión de nuevo y revisar saldo e historial | Mismo saldo y misma partida en el historial después de reiniciar | Tras reiniciar, el saldo se mantuvo en 10.500 y el historial mostró la misma partida | OK | [P31](evidencias/P31_persistencia.png) | b53e05d |
| P32 | Ruleta: apuesta válida | Sesión iniciada de prueba1 con saldo suficiente | En la interfaz (localhost:3000): apostar 100 a rojo en Ruleta y jugar una ronda | Respuesta correcta del servidor; saldo = anterior − 100 + premio; la partida aparece en el historial | Ronda ganada: el saldo pasó de 10.500 a 10.600 (+100) | OK | [P32](evidencias/P32_evidencia.png) | 6773473 |
| P33 | Ruleta: apuesta inválida | Sesión iniciada de prueba1; saldo anotado antes (10.600) | Desde la consola del navegador: POST /api/ruleta/jugar con `{"apuesta": "verde", "monto": 100, "solicitudId": "<UUID>"}` y con `{"apuesta": "rojo", "monto": -5, "solicitudId": "<UUID>"}` | 400 "Apuesta inválida" en ambos; saldo e historial sin cambios | Ambas respuestas fueron 400 "Apuesta inválida"; el saldo siguió en 10.600 | OK | [P33](evidencias/P33_evidencia.png) | 16ae939 |
| P34 | Saldo insuficiente | Sesión iniciada de prueba1; saldo anotado antes (10.600) | Desde la consola del navegador: POST /api/dados/jugar con `{"tipo": "paridad", "valor": "par", "monto": 99999999, "solicitudId": "<UUID>"}` | 400 "Saldo insuficiente"; saldo e historial sin cambios | 400 "Saldo insuficiente"; el saldo siguió en 10.600 | OK | [P34](evidencias/P34_evidencia.png) | 33b9343 |
| P35 | Solicitud repetida (mismo solicitudId) | Sesión iniciada de prueba1; saldo anotado antes (10.600) | Desde la consola del navegador: POST /api/ruleta/jugar `{"apuesta": "rojo", "monto": 100, "solicitudId": "<UUID>"}` enviado dos veces con el mismo solicitudId | 1.º intento 200; 2.º intento 409 "Esta partida ya fue registrada"; el saldo cambia una sola vez | 1.º intento 200 (jugada registrada); 2.º intento 409 "Esta partida ya fue registrada"; el saldo pasó de 10.600 a 10.500 (una sola apuesta de 100) | OK | [P35](evidencias/P35_evidencia.png) | 9f4c33a |
| P36 | Partida de otro usuario | Usuario prueba1 con partidas; segunda cuenta (prueba3) con sesión iniciada | Desde la consola del navegador: GET /api/historial/:id con el `_id` de una partida de prueba1, usando el token de prueba3 | 404 "Partida no encontrada" | 404 "Partida no encontrada" | OK | [P36](evidencias/P36_evidencia.png) | 5548eb7 |
| P37 | Juego sin sesión | Sin enviar el token (sin Authorization) | Desde la consola del navegador: POST /api/ruleta/jugar `{"apuesta": "rojo", "monto": 100, "solicitudId": "<UUID>"}` sin cabecera Authorization | 401 "Debes iniciar sesión" | 401 "Debes iniciar sesión"; el saldo no cambió | OK | [P37](evidencias/P37_evidencia.png) | 9f8af8c |
| P38 | Logout desde la interfaz (React) | Sesión iniciada en la app; token copiado desde DevTools → Application → Session Storage | Pulsar "Cerrar sesión" en la interfaz; luego GET /api/perfil con el token copiado | 401 "Sesión inválida o vencida" | 401 "Sesión inválida o vencida" | OK | [P38](evidencias/P38_evidencia.png) | 539fe17 |
| P39 | Recarga de la interfaz con sesión | Sesión iniciada | Recargar el navegador (F5) estando en Perfil | Se mantiene la sesión y se muestran los datos del jugador | Tras recargar, se mantuvo en Perfil con la sesión iniciada y los datos del jugador | OK | [P39](evidencias/P39_evidencia.png) | 8793608 |
| P40 | Flujo completo en la URL pública | URL HTTPS desplegada en AWS | Registro, inicio de sesión, Dados, Ruleta, Tragamonedas, Blackjack, consulta de saldo e historial, edición de perfil y cierre de sesión | Funcionamiento correcto de React, Express y MongoDB Atlas | Todas las funcionalidades probadas correctamente mediante HTTPS | OK | [Evidencias de producción](evidencias/produccion/) | fe30edb |
| P41 | Responsividad y teclado | App abierta | Repetir el flujo principal a 390 px y a 1366 px de ancho, usando solo Tab y Shift+Tab | Flujo completable en ambos anchos; foco visible; campos con etiqueta | Flujo completable a 390 px y a 1366 px; sin cortes ni scroll horizontal; foco visible al navegar con Tab | OK | [P41](evidencias/P41_responsivo.png) | bb9be7c |
## Evidencias de producción

Pruebas realizadas el 1 de diciembre de 2026 en la aplicación desplegada en AWS EC2 mediante HTTPS.

URL: https://54.243.72.252

| Evidencia | Captura |
|---|---|
| Página principal | [Ver captura](evidencias/produccion/01_inicio_https.png) |
| Certificado HTTPS | [Ver captura](evidencias/produccion/02_certificado_https.png) |
| Dados | [Ver captura](evidencias/produccion/03_dados.png) |
| Ruleta | [Ver captura](evidencias/produccion/04_ruleta.png) |
| Tragamonedas | [Ver captura](evidencias/produccion/05_tragamonedas.png) |
| Blackjack | [Ver captura](evidencias/produccion/06_blackjack.png) |
| Perfil, saldo e historial | [Ver captura](evidencias/produccion/07_perfil_historial.png) |
| MongoDB Atlas | [Captura 1](evidencias/produccion/08_mongodb.png) |
| MongoDB Atlas | [Captura 2](evidencias/produccion/09_mongodb.png) |
| MongoDB Atlas | [Captura 3](evidencias/produccion/10_mongodb.png) |
| Instancia AWS EC2 | [Ver captura](evidencias/produccion/11_aws_ec2.png) |

Se comprobó el funcionamiento de los cuatro juegos desde un dispositivo móvil, la actualización del saldo y el registro de partidas. También se configuró HTTPS con Let's Encrypt y se verificó la renovación automática del certificado.
## Evidencia complementaria P31

Se comprobó la persistencia de los datos antes y
después de reiniciar Express y recargar la página.

Se mantienen los siguientes datos:

- Mismo identificador del usuario.
- Nombre: Mario Bros.
- Saldo: 36559 créditos.
- Historial: 38 partidas.
- Mismos identificadores y resultados de partidas.

Resultado: OK.

### Evidencias

- [Antes del reinicio](evidencias/P31_antes_reinicio.png)
- [Después del reinicio](evidencias/P31_despues_reinicio.png)

## Versión de la entrega 3

Versión de referencia del código: 4362517.

Las pruebas y evidencias se encuentran documentadas
en PRUEBAS.md y en la carpeta evidencias.