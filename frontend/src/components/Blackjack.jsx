
import React, { useState, useEffect, useRef } from "react";
import "./Blackjack.css";

const cartasIniciales = ["BACK", "BACK"];

// Mostrar las imagenes de las cartas

function Cartas({ cartas }) {
    return (
        <div className="cartas-blackjack">

            {cartas.map((carta, indice) => (

                <img
                    key={indice}
                    src={`/blackjack/cards/${carta}.png`}
                    alt={
                        carta === "BACK"
                            ? "Carta oculta"
                            : carta
                    }
                />

            ))}

        </div>
    );
}

// Calcular los puntos visibles del dealer

function puntosVisiblesDealer(cartas) {

    const carta = cartas.find(c => c !== "BACK");

    if (!carta) return "—";

    const numero = carta.split("-")[0];

    if (numero === "A") return "1 o 11";

    if (["J", "Q", "K"].includes(numero)) return 10;

    return numero;
}

// Componente principal

export default function Blackjack({
    sesion,
    cambiarPagina
}) {

    const [saldo, setSaldo] = useState(null);
    const [monto, setMonto] = useState("");

    const [partida, setPartida] = useState(null);
    const [clavePartida, setClavePartida] = useState(null);

    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(true);
    const [procesando, setProcesando] = useState(false);

    const [requiereRecuperacion, setRequiereRecuperacion] =
        useState(false);

    const [recarga, setRecarga] = useState(0);

    const bloqueo = useRef(false);

    // Comunicacion con el backend

    async function consultarAPI(cuerpo, signal) {

        const token = sessionStorage.getItem("casinoToken");

        const respuesta = await fetch("/api/blackjack/jugar", {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + token
            },

            body: JSON.stringify(cuerpo),
            signal

        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {

            const error = new Error(
                datos.error || "No se pudo procesar la partida."
            );

            error.status = respuesta.status;

            throw error;
        }

        return datos;
    }

    // Mostrar los resultados enviados por Express

    function mostrarEstado(datos, clave) {

        setPartida(datos);
        setSaldo(datos.saldo);
        setRequiereRecuperacion(false);

        if (datos.finalizada) {

            const resultados = {
                ganada: "¡Ganaste!",
                perdida: "¡Perdiste!",
                empate: "¡Empate!"
            };

            setMensaje(
                resultados[datos.resultado] +
                " Premio total: " +
                datos.premio +
                " créditos."
            );

            sessionStorage.removeItem(clave);

        } else {

            setMensaje("Partida en curso.");

        }
    }

    // Recuperar el saldo y una posible partida activa

    useEffect(() => {

        if (!sesion) {
            setCargando(false);
            return;
        }

        const controlador = new AbortController();

        async function cargarEstado() {

            setCargando(true);
            setMensaje("");

            try {

                const token =
                    sessionStorage.getItem("casinoToken");

                const respuesta = await fetch("/api/perfil", {

                    headers: {
                        Authorization: "Bearer " + token
                    },

                    signal: controlador.signal

                });

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(
                        datos.error || "Error al cargar el perfil."
                    );
                }

                setSaldo(datos.usuario.saldo);

                const clave =
                    "nova:blackjack:" + datos.usuario.id;

                setClavePartida(clave);

                const solicitudId =
                    sessionStorage.getItem(clave);

                if (solicitudId) {

                    try {

                        const estado = await consultarAPI({

                            accion: "estado",
                            solicitudId

                        }, controlador.signal);

                        mostrarEstado(estado, clave);

                    } catch (error) {

                        if (error.status === 404) {

                            sessionStorage.removeItem(clave);

                            setPartida(null);
                            setRequiereRecuperacion(false);

                            setMensaje(
                                "No se encontró la partida anterior."
                            );

                        } else {

                            throw error;

                        }
                    }

                } else {

                    setPartida(null);
                    setRequiereRecuperacion(false);

                }

            } catch (error) {

                if (error.name !== "AbortError") {

                    setMensaje(error.message);
                    setRequiereRecuperacion(true);

                }

            } finally {

                if (!controlador.signal.aborted) {
                    setCargando(false);
                }

            }
        }

        cargarEstado();

        return () => controlador.abort();

    }, [sesion, recarga]);

    // Iniciar partida, pedir carta o plantarse

    async function jugar(accion) {

        if (
            bloqueo.current ||
            cargando ||
            requiereRecuperacion ||
            saldo === null ||
            !clavePartida
        ) return;

        let solicitudId =
            sessionStorage.getItem(clavePartida);

        const cuerpo = { accion };

        if (accion === "iniciar") {

            const cantidad = Number(monto);

            if (
                !Number.isSafeInteger(cantidad) ||
                cantidad < 1 ||
                cantidad > 1000
            ) {

                setMensaje(
                    "Ingresa entre 1 y 1000 créditos."
                );

                return;
            }

            if (cantidad > saldo) {

                setMensaje("Saldo insuficiente.");

                return;
            }

            if (solicitudId || partida) return;

            solicitudId = crypto.randomUUID();

            sessionStorage.setItem(
                clavePartida,
                solicitudId
            );

            cuerpo.monto = cantidad;

        } else {

            if (
                !solicitudId ||
                !partida ||
                partida.finalizada
            ) return;

            cuerpo.paso = partida.paso + 1;

        }

        cuerpo.solicitudId = solicitudId;

        bloqueo.current = true;

        setProcesando(true);
        setMensaje("Procesando partida...");

        try {

            const datos = await consultarAPI(cuerpo);

            mostrarEstado(datos, clavePartida);

        } catch (error) {

            setMensaje(
                error.message +
                " Consulta el estado antes de continuar."
            );

            setRequiereRecuperacion(true);

        } finally {

            bloqueo.current = false;
            setProcesando(false);

        }
    }

    // Preparar una nueva partida

    function volverAJugar() {

        if (procesando || !partida?.finalizada) return;

        setPartida(null);
        setMonto("");
        setMensaje("");

        setRecarga(anterior => anterior + 1);
    }

    // Verificar que exista una sesion

    if (!sesion) {

        return (

            <div className="panel">

                <h2>Blackjack</h2>

                <p>Debes iniciar sesión para jugar.</p>

                <button
                    className="boton"
                    onClick={() => cambiarPagina("login")}
                >
                    Iniciar sesión
                </button>

            </div>
        );
    }

    // Datos de la interfaz

    const cartasDealer =
        partida?.cartasDealer || cartasIniciales;

    const cartasJugador =
        partida?.cartasJugador || cartasIniciales;

    const puntosDealer = partida

        ? partida.finalizada
            ? partida.puntosDealer
            : puntosVisiblesDealer(cartasDealer)

        : "—";

    const puntosJugador =
        partida?.puntosJugador ?? "—";

    const partidaActiva =
        partida !== null && !partida.finalizada;

    const deshabilitado =
        cargando || procesando || requiereRecuperacion;

    const textoResultado = {

        ganada: "¡Ganaste!",
        perdida: "¡Perdiste!",
        empate: "¡Empate!"

    }[partida?.resultado] || "";

    // Interfaz principal

    return (

        <main className="contenedor-blackjack">

            <button
                disabled={procesando}
                onClick={() => cambiarPagina("inicio")}
            >
                Volver
            </button>

            <h1>Bienvenido a Blackjack</h1>

            {/* CARTAS DEL DEALER */}

            <h2>Dealer: {puntosDealer}</h2>

            <Cartas cartas={cartasDealer} />

            {/* CARTAS DEL JUGADOR */}

            <h2>Jugador: {puntosJugador}</h2>

            <Cartas cartas={cartasJugador} />

            {/* BOTONES DEL JUEGO */}

            <div className="acciones-blackjack">

                <button
                    disabled={!partidaActiva || deshabilitado}
                    onClick={() => jugar("pedir")}
                >
                    Hit (Pedir carta)
                </button>

                <button
                    disabled={!partidaActiva || deshabilitado}
                    onClick={() => jugar("plantarse")}
                >
                    Stay (Plantarse)
                </button>

                {partida?.finalizada && (

                    <button
                        disabled={deshabilitado}
                        onClick={volverAJugar}
                    >
                        Volver a jugar
                    </button>

                )}

            </div>

            <p
                className="resultado-blackjack"
                aria-live="polite"
            >
                {textoResultado}
            </p>

            {/* PANEL DE APUESTA */}

            <section className="panel-blackjack">

                <p className="saldo-blackjack">

                    Saldo disponible:{" "}

                    <strong>

                        {cargando

                            ? "Cargando..."

                            : saldo === null

                                ? "No disponible"

                                : saldo.toLocaleString("es-CL") +
                                  " créditos"}

                    </strong>

                </p>

                <p className="instruccion-apuesta">

                    {partidaActiva

                        ? "Partida en curso"

                        : partida?.finalizada

                            ? "Partida finalizada"

                            : "¡Realiza tu apuesta!"}

                </p>

                <label htmlFor="monto-blackjack">
                    Monto de la apuesta
                </label>

                <input
                    id="monto-blackjack"
                    type="number"
                    min="1"
                    max="1000"
                    step="1"
                    value={monto}
                    placeholder="Ej.: 100"

                    disabled={
                        deshabilitado || partida !== null
                    }

                    onChange={e => setMonto(e.target.value)}
                />

                <button
                    disabled={
                        deshabilitado ||
                        partida !== null ||
                        saldo === null ||
                        !clavePartida
                    }

                    onClick={() => jugar("iniciar")}
                >

                    {procesando
                        ? "Procesando..."
                        : "Realizar apuesta"}

                </button>

                <p
                    className="mensaje-blackjack"
                    role="status"
                >
                    {mensaje}
                </p>

                {requiereRecuperacion && (

                    <button
                        disabled={cargando || procesando}

                        onClick={() =>
                            setRecarga(anterior => anterior + 1)
                        }
                    >
                        Recuperar estado de la partida
                    </button>

                )}

            </section>

        </main>
    );
}
