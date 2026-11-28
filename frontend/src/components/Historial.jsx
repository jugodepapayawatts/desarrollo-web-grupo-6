
import React, { useState, useEffect } from "react";
import "./Historial.css";

function formatearCreditos(valor) {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return "No disponible";
  }

  return new Intl.NumberFormat("es-CL").format(numero);
}

function formatearFecha(fecha) {
  const fechaPartida = new Date(fecha);

  if (Number.isNaN(fechaPartida.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(fechaPartida);
}

function obtenerResultado(resultado) {
  const resultados = {
    ganada: "Ganada",
    perdida: "Perdida",
    empate: "Empate",
    en_curso: "En curso"
  };

  return resultados[resultado] || "Sin resultado";
}

export default function Historial({ sesion }) {

  const [partidas, setPartidas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    if (!sesion) {
      setPartidas([]);
      setError("");
      setCargando(false);
      return;
    }

    const controlador = new AbortController();

    async function cargarHistorial() {

      setCargando(true);
      setError("");

      const token = sessionStorage.getItem("casinoToken");

      if (!token) {
        setError("No existe una sesión activa.");
        setCargando(false);
        return;
      }

      try {

        const respuesta = await fetch(
          "/api/historial",
          {
            headers: {
              Authorization: "Bearer " + token
            },
            signal: controlador.signal
          }
        );

        let datos = {};

        try {
          datos = await respuesta.json();
        } catch {
          // El servidor puede responder sin JSON.
        }

        if (
          respuesta.status === 404 ||
          respuesta.status === 405
        ) {
          throw new Error(
            "El historial todavía no está implementado en el backend."
          );
        }

        if (respuesta.status === 401) {
          throw new Error(
            "Tu sesión no es válida. Inicia sesión nuevamente."
          );
        }

        if (!respuesta.ok) {
          throw new Error(
            datos.error || "No se pudo cargar el historial."
          );
        }

        if (!Array.isArray(datos.partidas)) {
          throw new Error(
            "La respuesta del historial tiene un formato incorrecto."
          );
        }

        setPartidas(datos.partidas);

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

    cargarHistorial();

    return () => controlador.abort();

  }, [sesion]);

  return (

    <section className="historial-perfil">

      <h3>Historial de partidas</h3>

      <p className="historial-descripcion">
        Consulta tus partidas realizadas en Casino Nova.
      </p>

      {cargando && (
        <p role="status">
          Cargando historial...
        </p>
      )}

      {error && (
        <p className="historial-error" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && partidas.length === 0 && (
        <p className="historial-vacio">
          Todavía no tienes partidas registradas.
        </p>
      )}

      {!cargando && !error && partidas.length > 0 && (

        <div className="historial-lista">

          {partidas.map((partida, indice) => {

            const resultado = String(
              partida.resultado || ""
            ).toLowerCase();

            const claseResultado = [
              "ganada",
              "perdida",
              "empate",
              "en_curso"
            ].includes(resultado)
              ? resultado
              : "desconocido";

            const saldoAnterior = Number(
              partida.saldoAnterior
            );

            const saldoPosterior = Number(
              partida.saldoPosterior
            );

            const variacion =
              saldoPosterior - saldoAnterior;

            const variacionValida =
              Number.isFinite(variacion);

            const claseVariacion = !variacionValida
              ? ""
              : variacion > 0
                ? "positivo"
                : variacion < 0
                  ? "negativo"
                  : "neutro";

            return (

              <article
                className="historial-partida"
                key={partida._id || indice}
              >

                <div className="historial-partida-cabecera">

                  <div>
                    <h4>{partida.juego}</h4>

                    <time>
                      {formatearFecha(partida.createdAt)}
                    </time>
                  </div>

                  <span
                    className={`historial-estado ${claseResultado}`}
                  >
                    {obtenerResultado(resultado)}
                  </span>

                </div>

                <div className="historial-datos">

                  <div>
                    <span>Apuesta</span>
                    <strong>
                      {formatearCreditos(partida.apuesta)}
                    </strong>
                  </div>

                  <div>
                    <span>Premio</span>
                    <strong>
                      {formatearCreditos(partida.premio)}
                    </strong>
                  </div>

                  <div>
                    <span>Variación del saldo</span>

                    <strong className={claseVariacion}>
                      {variacionValida
                        ? `${variacion > 0 ? "+" : ""}${formatearCreditos(variacion)}`
                        : "No disponible"}
                    </strong>
                  </div>

                  <div>
                    <span>Saldo posterior</span>
                    <strong>
                      {formatearCreditos(partida.saldoPosterior)}
                    </strong>
                  </div>

                </div>

              </article>

            );

          })}

        </div>

      )}

    </section>

  );

}
