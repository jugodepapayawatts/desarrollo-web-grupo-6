# Proyecto Desarrollo Web: Casino Nova

## Descripción

Casino Nova es una página de casino ficticio que permite jugar y realizar apuestas con créditos virtuales. El proyecto fue desarrollado con fines académicos y no utiliza dinero real.

## Tecnologías utilizadas

- HTML5, CSS3 y JavaScript.
- React.
- Vite.
- Node.js.
- Express.
- MongoDB Atlas.
- Mongoose.
- JWT y bcrypt.
- Git y GitHub.
- AWS EC2 y Nginx.

## Funcionalidades

- Registro e inicio de sesión.
- Edición y eliminación de cuentas.
- Perfil del jugador.
- Sistema de saldo compartido entre los juegos.
- Historial y estadísticas de las partidas.
- Almacenamiento permanente de usuarios, saldo y partidas.
- Validación de datos y protección de rutas.
- Diseño adaptable a distintos tamaños de pantalla.

## Juegos disponibles

- Ruleta.
- Dados.
- Blackjack.
- Tragamonedas.

Los cuatro juegos permiten realizar apuestas utilizando el saldo virtual del usuario. Las ganancias y pérdidas se registran en la base de datos.

## Estructura del proyecto

- `frontend/`: interfaz de usuario y juegos desarrollados en React.
- `backend/`: servidor, rutas de la API y conexión con MongoDB.
- `backend/models/`: modelos de usuarios y partidas.
- `evidencias/`: capturas de las pruebas realizadas.
- `PRUEBAS.md`: documentación de las pruebas.
- `README.md`: información del proyecto.

## Instalación y ejecución

Para ejecutar el proyecto se necesita tener instalado Node.js y npm, además de contar con una conexión a MongoDB Atlas.

Crear un archivo `.env` dentro de la carpeta `backend`, utilizando como referencia el archivo `.env.example`.

Configurar las variables `MONGODB_URI`, `JWT_SECRET` y `PORT`.

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

Desde la raíz del proyecto, abrir otra terminal y ejecutar:

```bash
cd frontend
npm install
npm run dev
```

La página estará disponible en http://localhost:5173.

### Ejecución en producción

Desde la raíz del proyecto:

```bash
cd frontend
npm install
npm run build
cd ../backend
npm install
npm start
```

La aplicación integrada estará disponible en http://localhost:3000.

## Base de datos

Se utiliza MongoDB Atlas para almacenar los usuarios, sus saldos y las partidas realizadas. Las contraseñas se almacenan mediante hashes generados con bcrypt.

## Despliegue

El proyecto está desplegado en una instancia de AWS EC2 con Ubuntu y Nginx, junto con el backend de Express y el frontend compilado de React. La página utiliza HTTPS con un certificado de Let's Encrypt y renovación automática.

Página web: https://54.243.72.252

## Pruebas

Las pruebas realizadas y sus resultados se encuentran documentados en [PRUEBAS.md](PRUEBAS.md) y en la carpeta [evidencias](evidencias/).

También se realizaron pruebas en producción desde un computador y un dispositivo móvil, comprobando el funcionamiento de los juegos, el manejo de sesiones, la actualización del saldo y el almacenamiento de partidas en MongoDB Atlas.

Las capturas de estas pruebas se encuentran en [evidencias/produccion](evidencias/produccion/).

## Avances de la tercera entrega

En esta última entrega se migró la interfaz a React, se implementó el backend con Express y se incorporó MongoDB Atlas para almacenar permanentemente los datos.

También se completaron los cuatro juegos, el sistema de autenticación, la gestión de cuentas y el historial de partidas.

## Autores

- Benjamín Muñoz.
- José Pablo.
- Vicente Gallardo.