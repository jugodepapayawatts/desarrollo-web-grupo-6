
import React from "react";

export default function Navegacion({ cambiarPagina }) {
  return (
    <nav className="moverse">
      <button onClick={() => cambiarPagina("inicio")}>
        Inicio
      </button>

      <button onClick={() => cambiarPagina("juegos")}>
        Juegos
      </button>

      <button onClick={() => cambiarPagina("perfil")}>
        Perfil
      </button>
    </nav>
  );
}
