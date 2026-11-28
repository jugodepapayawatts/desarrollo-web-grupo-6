# Registro de pruebas - Casino Nova

Pruebas hechas con Thunder Client contra http://localhost:3000.
Usuario de prueba: prueba1 / clave12345

| ID | Caso | Precondición | Enviado | Esperado | Obtenido | Evidencia | Commit |
|---|---|---|---|---|---|---|---|
| P01 | Login con credenciales inválidas | Servidor encendido | POST /api/login `{"usuario": "hola", "contrasena": "clave123"}` | 401 | 401 | [P01](evidencias/P01-login-invalido-401.png) | |
| P02 | Registro válido | Usuario prueba1 no existe | POST /api/registro con datos válidos y edad 20 | 201 | | | |
| P03 | Login válido | P02 hecha | POST /api/login `{"usuario": "prueba1", "contrasena": "clave12345"}` | 200 + token | | | |
| P04 | Perfil con token | Token de P03 | GET /api/perfil con Bearer token | 200 | | | |
| P05 | Perfil sin token | — | GET /api/perfil sin Authorization | 401 | | | |