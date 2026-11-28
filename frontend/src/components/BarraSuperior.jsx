
import React from "react";

export default function BarraSuperior({
  sesion,
  cambiarPagina,
  cerrarSesion
}) {
  return (
    <div className="barra_superior">
      {!sesion ? (
        <>
          <button
            className="boton_inicio"
            onClick={() => cambiarPagina("registro")}
          >
            Crear cuenta
          </button>

          <button
            className="boton_inicio"
            onClick={() => cambiarPagina("login")}
          >
            Iniciar sesión
          </button>
        </>
      ) : (
        <button
          className="boton_inicio"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>
      )}
    </div>
  );
}
