
import React, { useState } from "react";

export default function Login({ iniciarSesion, cambiarPagina }) {
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);

  async function ingresar(evento) {
    evento.preventDefault();

    if (cargando) return;

    if (usuario.trim() === "" || contrasena === "") {
      setAviso("Ingresa tu usuario y contraseña.");
      return;
    }

    setCargando(true);
    setAviso("Iniciando sesión...");

    try {
      const respuesta = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          usuario: usuario.trim(),
          contrasena: contrasena
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setAviso(
          resultado.error || "Error al iniciar sesión."
        );
        return;
      }

      iniciarSesion(resultado);

    } catch (error) {
      setAviso("No se pudo conectar con el servidor.");
      console.error(error);

    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <h1 className="titulo_formulario">
        Inicio de sesión (jugadores)
      </h1>

      <form id="formulario_login" onSubmit={ingresar}>

        <label htmlFor="usuario_login">
          Usuario:
        </label>

        <input
          type="text"
          id="usuario_login"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          autoComplete="username"
          required
        />

        <label htmlFor="clave_login">
          Contraseña:
        </label>

        <input
          type="password"
          id="clave_login"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          autoComplete="current-password"
          required
        />

        <input
          type="submit"
          value={cargando ? "Ingresando..." : "Ingresar"}
          disabled={cargando}
        />

        <p id="aviso_login" role="status">
          {aviso}
        </p>

        <button
          type="button"
          className="boton"
          onClick={() => cambiarPagina("inicio")}
        >
          Volver al inicio
        </button>

      </form>
    </>
  );
}
