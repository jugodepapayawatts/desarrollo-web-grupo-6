
import React, { useState, useEffect } from "react";

export default function Perfil({ sesion, cambiarPagina }) {

  const [usuario, setUsuario] = useState(null);
  const [estadisticas, setEstadisticas] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    if (!sesion) {
      setCargando(false);
      return;
    }

    const controlador = new AbortController();

    async function cargarPerfil() {

      setCargando(true);
      setError("");

      const token = sessionStorage.getItem("casinoToken");

      try {

        const opciones = {
          headers: {
            Authorization: "Bearer " + token
          },
          signal: controlador.signal
        };

        // Recuperar los datos del jugador
        const respuestaPerfil = await fetch(
          "/api/perfil",
          opciones
        );

        const datosPerfil = await respuestaPerfil.json();

        if (!respuestaPerfil.ok) {
          throw new Error(
            datosPerfil.error || "Error al cargar el perfil"
          );
        }

        setUsuario(datosPerfil.usuario);

        // Recuperar las estadísticas
        const respuestaEstadisticas = await fetch(
          "/api/estadisticas",
          opciones
        );

        const datosEstadisticas =
          await respuestaEstadisticas.json();

        if (!respuestaEstadisticas.ok) {
          throw new Error(
            datosEstadisticas.error ||
            "Error al cargar las estadísticas"
          );
        }

        setEstadisticas(datosEstadisticas);

      } catch (error) {

        if (error.name !== "AbortError") {
          setError(error.message);
        }

      } finally {

        if (!controlador.signal.aborted) {
          setCargando(false);
        }

      }
    }

    cargarPerfil();

    return () => controlador.abort();

  }, [sesion]);

  // Si no hay sesión iniciada
  if (!sesion) {
    return (
      <div className="panel">
        <h2>Perfil del jugador</h2>

        <p>Debes iniciar sesión para ver tu perfil.</p>

        <button
          className="boton"
          onClick={() => cambiarPagina("login")}
        >
          Iniciar sesión
        </button>
      </div>
    );
  }

  // Mientras se consultan los datos
  if (cargando) {
    return (
      <div className="panel" role="status">
        <h2>Cargando perfil...</h2>
        <p>Consultando los datos del jugador.</p>
      </div>
    );
  }

  // Si ocurre un error
  if (error) {
    return (
      <div className="panel">
        <h2>Error al cargar el perfil</h2>

        <p role="alert">{error}</p>

        <button
          className="boton"
          onClick={() => cambiarPagina("inicio")}
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  // Mostrar el perfil
  return (
    <div className="panel" id="perfil">

      <h2>Perfil del jugador</h2>

      <p>Nombre: {usuario.nombre}</p>

      <p>Usuario: {usuario.usuario}</p>

      <p>Correo: {usuario.correo}</p>

      <p>
        Saldo: <strong>{usuario.saldo}</strong> créditos
      </p>

      <h3>Actividad reciente</h3>

      <p>
        Última actividad: {estadisticas.ultimaActividad}
      </p>

      <p>
        Partidas realizadas: {estadisticas.partidasJugadas}
      </p>

      <h3>Estadísticas</h3>

      <p>
        Partidas totales: {estadisticas.partidasJugadas}
      </p>

      <p>
        Partidas ganadas: {estadisticas.partidasGanadas}
      </p>

      <p>
        Partidas perdidas: {estadisticas.partidasPerdidas}
      </p>

      <h3>Volver</h3>

      <button
        className="boton"
        onClick={() => cambiarPagina("juegos")}
      >
        Ver juegos
      </button>

      <button
        className="boton"
        onClick={() => cambiarPagina("inicio")}
      >
        Inicio
      </button>

    </div>
  );
}
