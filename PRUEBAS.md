# Registro de pruebas - Casino Nova

Pruebas hechas con Thunder Client contra http://localhost:3000.
Usuario de prueba: prueba1 / clave12345

| ID | Caso | Precondición | Enviado | Esperado | Obtenido | Evidencia | Commit |
|---|---|---|---|---|---|---|---|
| P1 | Login con credenciales inválidas | Servidor encendido | POST /api/login `{"usuario": "hola", "contrasena": "clave123"}` | 401 | 401 | [P01](evidencias/P1_login_invalido_err401.png) | |
| P2 | Registro válido | Usuario prueba1 no existe | POST /api/registro con datos válidos y edad 20 | 201 |[P2](evidencias/P2_signup_valido_201.png) | | |
| P3 | Login valido | P02 hecha | POST /api/login `{"usuario": "prueba1", "contrasena": "clave12345"}` | 200 + token |[P3](evidencias/P3_login_valido_200%20.png) | | |
| P4 | Perfil con token | Token de P03 | GET /api/perfil con Bearer token | 200 | [P4](evidencias/P4_perfil_token_200.png )| | |
| P5 | Perfil sin token | — | GET /api/perfil sin Authorization | 401 | [P5](evidencias/P5_perfil_sin_token_401.png) | | |
| P6 | Logout | Token válido de prueba1 (P03) y P04 dando 200 | POST /api/logout con Bearer token | 204 sin cuerpo | 204 sin cuerpo | [P6](evidencias/P6_logout_204.png) | |
| P7 | Token antiguo después del logout | P06 hecha con ese mismo token | GET /api/perfil con el mismo token | 401 | 401 "Sesión inválida o vencida" | [P7](evidencias/P7_token_post_logout_401.png) | |
| P8 | Ruta /api inexistente | Servidor encendido | POST /api/perfil (método no existe) | 404 en JSON | 404 en HTML – FALLA (pendiente Tarea 6) | [P8](evidencias/P8_ruta_inexistente_404_html.png) | |
 P9 | Registro valido | - |POST/api/registro | 201| 201 | [P9](evidencias/P9_registro_valido_201.png) | |
 P10| Registro invalido:edad | - |POST/api/registro | 400| 400 | [P10](evidencias/P10_registro_edad_invalida_400.png) | |
 P11 | Registro invalido:nombre | - |POST/api/registro | 400| 400| [P11](evidencias/P11_registro_nombre_invalido_400.png) | |
 P12 | Registro invalido:correo | - |POST/api/registro | 400| 400 | [P12](evidencias/P12_registro_correo_invalido_400.png) | |
 P13 | Registro invalido:usuario | - |POST/api/registro | 400| 400 | [P13](evidencias/P13_registro_usuario_invalido_400.png) | |
| P14 | PATCH válido: nombre | Token válido de prueba1 | PATCH /api/perfil con {"nombre": "Nuevo"} | 200 | 200 | [P14](evidencias/P14_PATCH-nombre_200.png) | |
| P15 | PATCH intentando cambiar el saldo | Token válido de prueba1 | PATCH /api/perfil con {"nombre": "Prueba", "saldo": 999999} | 200, nombre cambia y saldo se mantiene | 200, nombre cambió y saldo sin cambios | [P15](evidencias/P15_PATCH_nombre_sin_cambio_saldo_200.png) | |
| P16 | PATCH inválido: correo | Token válido de prueba1 | PATCH /api/perfil con {"correo": "hola"} | 400 | 400 | [P16](evidencias/P16_PATCH_correo_invalido_400.png) | |
| P17 | PATCH inválido: correo de otro usuario | Token válido de prueba1; prueba2 existe con prueba2@test.com | PATCH /api/perfil con {"correo": "prueba2@test.com"} | 409 | 409 | [P17](evidencias/P17_PATCH_correo_existente_409.png) | |
| P18 | Eliminar cuenta | Token válido de prueba2 | DELETE /api/perfil con Bearer token (sin body) | 204 sin cuerpo | 204 sin cuerpo | [P18](evidencias/P18_DELETE_perfil_prueba2_204.png) | |
| P19 | Token después de eliminar la cuenta | P18 hecha, mismo token | GET /api/perfil con el mismo token | 401 | 401 "Cuenta no encontrada" | [P19](evidencias/P19_DELETE_GET_perfil_borrado_401.png) | |
| P20 | Login de cuenta eliminada | P18 hecha | POST /api/login {"usuario": "prueba2", "contrasena": "clave12345"} | 401 | 401 "Usuario o contraseña incorrectos" | [P20](evidencias/P20_.DELETE_fallo_cuenta%20no%20existe_401.png) | | 
| P21 | Historial: lista de partidas | Token de prueba1; 2 partidas jugadas (Ruleta y Dados) | GET /api/historial | 200 con { partidas: [...] } ordenadas de la más reciente a la más antigua | 200, 2 partidas: Dados (más reciente) y Ruleta | [P21](evidencias/P21_GET_historial_token_200.png) | |
| P22 | Historial filtrado por juego | Token de prueba1 | GET /api/historial?juego=Ruleta | 200, solo partidas de Ruleta | 200, 1 partida de Ruleta | [P22](evidencias/P22_GET_historial_ruleta_token_200.png) | |
| P23 | Detalle de una partida | Token de prueba1; _id 6b0c4b42def832def2dc4938 obtenido en P21 | GET /api/historial/6b0c4b42def832def2dc4938 | 200 con { partida } | 200, partida de Dados con apuesta 5000 | [P23](evidencias/P23_GET_historial_id_token_200.png) | |
| P24 | Detalle con id inválido | Token de prueba1 | GET /api/historial/ab | 400 | 400 "ID de partida inválido" | [P24](evidencias/P24_GET_historial_id_invalido_400.png) | |
| P25 | Historial sin token | — | GET /api/historial sin Authorization | 401 | 401 "Debes iniciar sesión" | [P25](evidencias/P25_GET_historial_sin_token_invalido_401.png) | |
| P26 | Ruta /api inexistente | Servidor encendido | GET /api/noexiste | 404 en JSON | 404 {"error": "Ruta no encontrada"} | [P26](evidencias/P26_ruta_inexistente_error_JSON_404.png) | |
| P27 | Login con body que no es JSON | Servidor encendido | POST /api/login con Body Text "{malo" (Content-Type: text/plain) | 400 | 500 "Error al iniciar sesión" – FALLA (corregido en P30) | [P27](evidencias/P27_login_body_no_json_500_fallo.png) | |
| P28 | JSON mal formado | Servidor encendido | POST /api/login con header Content-Type: application/json y body Text "{malo" | 400 "JSON inválido" | 400 {"error": "JSON inválido"} | [Headers](evidencias/P28_JSON_invalido_(header)_400.png) [Body](evidencias/P28_JSON_invalido_(body)_400.png) | |
| P29 | Repetición de P08 tras Tarea 6 | Cambios de la Tarea 6 aplicados (404 en JSON para /api) | POST /api/perfil (método no existe) | 404 en JSON | 404 {"error": "Ruta no encontrada"} – CORREGIDO (ver P08) | [P29](evidencias/P29_P8(repetida)_cambio_nombre_error_404.png) | |
| P30 | Repetición de P27 tras el arreglo | Cambio req.body \|\| {} aplicado en login y registro | POST /api/login con Body Text "{malo" (Content-Type: text/plain) | 400 | 400 "Ingresa usuario y contraseña" – CORREGIDO (ver P27) | [P30](evidencias/P30_login_body_no_JSON_400(corregido%20P27).png) | |
