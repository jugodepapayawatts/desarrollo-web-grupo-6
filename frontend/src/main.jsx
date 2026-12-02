import React, { useState } from "react";
import { createRoot } from "react-dom/client";

import BarraSuperior from "./components/BarraSuperior.jsx";
import Navegacion from "./components/Navegacion.jsx";
import Bienvenida from "./components/Bienvenida.jsx";
import Juegos from "./components/Juegos.jsx";
import Login from "./components/Login.jsx";
import Perfil from "./components/Perfil.jsx";
import Registro from "./components/Registro.jsx";
import Dados from "./components/Dados.jsx";
import Ruleta from "./components/Ruleta.jsx";
import Tragamonedas from "./components/Tragamonedas.jsx";
import Blackjack from "./components/Blackjack.jsx";
import "./styles.css";

function App() {
  const [pagina, setPagina] = useState(
    () => (sessionStorage.getItem("casinoToken") ? "perfil" : "inicio")
  );

  const [sesion, setSesion] = useState(
    () => Boolean(sessionStorage.getItem("casinoToken"))
  );
  function iniciarSesion(resultado) {
  sessionStorage.setItem(
    "casinoToken",
    resultado.token
  );

  sessionStorage.setItem(
    "usuarioCasino",
    resultado.usuario.usuario
  );

  setSesion(true);
  setPagina("perfil");
}
  async function cerrarSesion() {
    const token = sessionStorage.getItem("casinoToken");

    // Invalidar el token en el servidor (POST /api/logout responde 204).
    // Si falla la red o el token ya no sirve (por ejemplo, tras eliminar
    // la cuenta), igualmente se cierra la sesión en el navegador.
    try {
      if (token) {
        await fetch("/api/logout", {
          method: "POST",
          headers: { Authorization: "Bearer " + token }
        });
      }
    } catch (error) {
      console.error(error);
    }

    sessionStorage.removeItem("casinoToken");
    sessionStorage.removeItem("usuarioCasino");

    setSesion(false);
    setPagina("inicio");
  }

  return (
    <>
      <BarraSuperior
        sesion={sesion}
        cambiarPagina={setPagina}
        cerrarSesion={cerrarSesion}
      />

      <Navegacion cambiarPagina={setPagina} />

      <h1 className="title" id="inicio">
        CASINO NOVA
      </h1>

      {pagina === "inicio" && (
        <>
          <Bienvenida />
          <Juegos cambiarPagina={setPagina} />
        </>
      )}

{pagina === "juegos" && (
  <>
    <h2>Juegos disponibles</h2>
    <Juegos
      cambiarPagina={setPagina}
      mostrarInformacion={true}
    />
  </>
)}

        {pagina === "login" && (
  <Login
    iniciarSesion={iniciarSesion}
    cambiarPagina={setPagina}
  />
)}


{pagina === "perfil" && (
  <Perfil
    sesion={sesion}
    cambiarPagina={setPagina}
    cerrarSesion={cerrarSesion}
  />
)}

{pagina === "registro" && (
  <Registro cambiarPagina={setPagina} />
)}


{pagina === "dados" && (
  <Dados
    sesion={sesion}
    cambiarPagina={setPagina}
  />
)}

{pagina === "ruleta" && (
  <Ruleta
    sesion={sesion}
    cambiarPagina={setPagina}
  />
)}

{pagina === "tragamonedas" && (
  <Tragamonedas
    sesion={sesion}
    cambiarPagina={setPagina}
  />
)}

{pagina === "blackjack" && (
  <Blackjack
    sesion={sesion}
    cambiarPagina={setPagina}
  />
)}

{pagina !== "inicio" &&
 pagina !== "juegos" &&
 pagina !== "login" &&
 pagina !== "perfil" &&
 pagina !== "registro" &&
 pagina !== "dados" &&
 pagina !== "ruleta" &&
 pagina !== "tragamonedas" &&
 pagina !== "blackjack" && (

        <div className="panel">
          <h2>{pagina.toUpperCase()}</h2>

          <p>
            Esta sección está pendiente de migración a React.
          </p>

          <button
            className="boton"
            onClick={() => setPagina("inicio")}
          >
            Volver al inicio
          </button>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
