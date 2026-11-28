
import React, { useState, useEffect } from "react";
import EditarPerfil from "./EditarPerfil.jsx";
import EliminarCuenta from "./EliminarCuenta.jsx";
import Historial from "./Historial.jsx";
export default function Perfil({
  sesion,
  cambiarPagina,
  cerrarSesion
}) {

  const [usuario, setUsuario] = useState(null);
  const [estadisticas, setEstadisticas] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(false);
  const [mensajeEdicion, setMensajeEdicion] = useState("");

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


  async function guardarPerfil(datosActualizados) {

    setMensajeEdicion("");

    const token = sessionStorage.getItem("casinoToken");

    if (!token) {
      throw new Error("No hay una sesión válida.");
    }

    const respuesta = await fetch("/api/perfil", {

      method: "PATCH",

      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },

      body: JSON.stringify(datosActualizados)

    });

    let datos = {};

    try {
      datos = await respuesta.json();
    } catch {
      // La respuesta del servidor no contiene JSON.
    }

    if (respuesta.status === 404 ||
        respuesta.status === 405) {

      throw new Error(
        "La edición todavía no está implementada en el backend."
      );
    }

    if (respuesta.status === 401) {

      throw new Error(
        "Tu sesión no es válida. Inicia sesión nuevamente."
      );
    }

    if (!respuesta.ok) {

      throw new Error(
        datos.error || "No se pudo actualizar el perfil."
      );
    }

    const usuarioActualizado =
      datos.usuario && typeof datos.usuario === "object"
        ? datos.usuario
        : { ...usuario, ...datosActualizados };

    setUsuario(usuarioActualizado);

    setEditando(false);

    setMensajeEdicion(
      "Perfil actualizado correctamente."
    );

  }


  async function solicitarEliminacionCuenta() {

    const token = sessionStorage.getItem("casinoToken");

    if (!token) {
      throw new Error(
        "No existe una sesión activa."
      );
    }

    if (typeof cerrarSesion !== "function") {
      throw new Error(
        "No está disponible la función de cierre de sesión."
      );
    }

    const respuesta = await fetch("/api/perfil", {

      method: "DELETE",

      headers: {
        Authorization: "Bearer " + token
      }

    });

    let datos = {};

    try {
      datos = await respuesta.json();
    } catch {
      // El servidor puede responder sin contenido.
    }

    if (
      respuesta.status === 404 ||
      respuesta.status === 405
    ) {
      throw new Error(
        "La eliminación de cuentas todavía no está implementada en el backend."
      );
    }

    if (respuesta.status === 401) {
      throw new Error(
        "Tu sesión no es válida. Inicia sesión nuevamente."
      );
    }

    if (respuesta.status === 403) {
      throw new Error(
        "No tienes autorización para realizar esta operación."
      );
    }

    if (!respuesta.ok) {
      throw new Error(
        datos.error || "No se pudo eliminar la cuenta."
      );
    }

    // Cerrar sesión después de confirmar la eliminación.
    cerrarSesion();

  }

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

      <button
        className="boton"
        onClick={() => {
          setMensajeEdicion("");
          setEditando(true);
        }}
        disabled={editando}
      >
        Editar perfil
      </button>

      {mensajeEdicion && (
        <p className="mensaje-perfil" role="status">
          {mensajeEdicion}
        </p>
      )}

      {editando && usuario && (
        <EditarPerfil
          usuario={usuario}
          onGuardar={guardarPerfil}
          onCancelar={() => setEditando(false)}
        />
      )}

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
      <Historial sesion={sesion} />
      <EliminarCuenta
        onEliminar={solicitarEliminacionCuenta}
      />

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
