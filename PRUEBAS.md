# Registro de pruebas - Casino Nova

Pruebas hechas con Thunder Client contra http://localhost:3000.
Usuario de prueba: prueba1 / clave12345

| ID | Caso | Precondición | Enviado | Esperado | Obtenido | Evidencia | Commit |
|---|---|---|---|---|---|---|---|
| P01 | Login con credenciales inválidas | Servidor encendido | POST /api/login `{"usuario": "hola", "contrasena": "clave123"}` | 401 | 401 | [P01](evidencias/P01-login-invalido-401.png) | |
| P02 | Registro válido | Usuario prueba1 no existe | POST /api/registro con datos válidos y edad 20 | 201 |[P2](evidencias/P2_signup_valido_201.png) | | |
| P03 | Login válido | P02 hecha | POST /api/login `{"usuario": "prueba1", "contrasena": "clave12345"}` | 200 + token |[P3](evidencias/P3_login_valido_200%20OK.png) | | |
| P04 | Perfil con token | Token de P03 | GET /api/perfil con Bearer token | 200 | [P4](evidencias/P4_perfil_token_200.png )| | |
| P05 | Perfil sin token | — | GET /api/perfil sin Authorization | 401 | [P5](evidencias/P5_perfil_sin_token_401.png) | | |
| P06 | Logout | Token válido de prueba1 (P03) y P04 dando 200 | POST /api/logout con Bearer token | 204 sin cuerpo | 204 sin cuerpo | [P6](evidencias/P6_logout_204.png) | |
| P07 | Token antiguo después del logout | P06 hecha con ese mismo token | GET /api/perfil con el mismo token | 401 | 401 "Sesión inválida o vencida" | [P7](evidencias/P7_token_post_logout_401.png) | |
| P08 | Ruta /api inexistente | Servidor encendido | POST /api/perfil (método no existe) | 404 en JSON | 404 en HTML – FALLA (pendiente Tarea 6) | [P8](evidencias/P8_ruta_inexistente_404_html_antes.png) | |