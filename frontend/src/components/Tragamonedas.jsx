
import React, { useState, useEffect } from "react";
import "./Tragamonedas.css";

const simbolos = [
    {
        valor: "🍒",
        nombre: "Cherry",
        clase: "cherry",
        descripcion: "Trío x2 / Par x0,5"
    },
    {
        valor: "BAR",
        nombre: "Bar",
        clase: "bar",
        descripcion: "Trío x4 / Par x1,5"
    },
    {
        valor: "7",
        nombre: "Lucky 7",
        clase: "seven",
        descripcion: "Trío x8 / Par x2"
    },
    {
        valor: "💎",
        nombre: "Diamante",
        clase: "diamond",
        descripcion: "Trío = Jackpot"
    }
];

export default function Tragamonedas({
    sesion,
    cambiarPagina
}) {

    const [saldo, setSaldo] = useState(null);
    const [jackpot, setJackpot] = useState(null);

    const [carretes, setCarretes] = useState([
        "7", "🍒", "BAR"
    ]);
    const [carretesAnimados, setCarretesAnimados] = useState([
    "7", "🍒", "BAR"
    ]);

    const [apuesta, setApuesta] = useState(10);
    const [ultimaApuesta, setUltimaApuesta] = useState(null);

    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(true);
    const [girando, setGirando] = useState(false);
    const [recarga, setRecarga] = useState(0);

useEffect(() => {

    if (!girando) return;

    const animacion = setInterval(() => {

        setCarretesAnimados(
            Array.from({ length: 3 }, () =>
                simbolos[
                    Math.floor(Math.random() * simbolos.length)
                ].valor
            )
        );

    }, 90);

    return () => clearInterval(animacion);

}, [girando]);


    function formatoDinero(cantidad) {
        return cantidad.toLocaleString("es-CL") + " créditos";
    }

    // Consultar saldo y jackpot desde Express

    useEffect(() => {

        if (!sesion) {
            setCargando(false);
            return;
        }

        const controlador = new AbortController();

        async function cargarEstado() {

            setCargando(true);

            try {

                const token =
                    sessionStorage.getItem("casinoToken");

                const respuesta = await fetch(
                    "/api/tragamonedas/estado",
                    {
                        headers: {
                            Authorization: "Bearer " + token
                        },
                        signal: controlador.signal
                    }
                );

                const datos = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(
                        datos.error || "Error al cargar el juego."
                    );
                }

                setSaldo(datos.saldo);
                setJackpot(datos.jackpot);

            } catch (error) {

                if (error.name !== "AbortError") {
                    setSaldo(null);
                    setJackpot(null);
                    setMensaje(error.message);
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


    // Registrar la partida

    async function realizarGiro() {

        if (girando || cargando || saldo === null) return;

        if (apuesta > saldo) {
            setMensaje("Saldo insuficiente.");
            return;
        }

        setGirando(true);
        setCarretesAnimados(carretes);
        setMensaje("Girando...");
        setUltimaApuesta(apuesta);

        try {

            const token =
                sessionStorage.getItem("casinoToken");

            const respuesta = await fetch(
                "/api/tragamonedas/jugar",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: "Bearer " + token
                    },

                    body: JSON.stringify({
                        monto: apuesta,
                        solicitudId: crypto.randomUUID()
                    })
                }
            );

            const datos = await respuesta.json();
            await new Promise(resolve => setTimeout(resolve, 800));

            if (!respuesta.ok) {

                setMensaje(
                    datos.error || "No se pudo registrar la partida."
                );

                setRecarga(anterior => anterior + 1);
                return;
            }

            setCarretes(datos.simbolos);
            setSaldo(datos.saldo);
            setJackpot(datos.jackpot);

            const resultadoNeto = datos.premio - apuesta;

            setMensaje(
                "Premio total: " +
                formatoDinero(datos.premio) +
                ". Resultado neto: " +
                (resultadoNeto > 0 ? "+" : "") +
                formatoDinero(resultadoNeto) +
                "."
            );

        } catch (error) {

            setSaldo(null);
            setJackpot(null);

            setMensaje(
                "No se pudo confirmar el resultado. " +
                "Consulta tu saldo antes de repetir la operación."
            );

        } finally {

            setGirando(false);

        }
    }


    // Comprobar inicio de sesion

    if (!sesion) {

        return (
            <div className="panel">

                <h2>Tragamonedas</h2>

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


    // Interfaz del juego

    return (

        <main className="contenedor-tragamonedas">

            <button
                className="action-btn"
                disabled={girando}
                onClick={() => cambiarPagina("inicio")}
            >
                Volver
            </button>

            <h1>Bienvenido a Tragamonedas</h1>

            <div className="layout-juego">

                {/* RESUMEN DE SIMBOLOS */}

                <aside className="panel-traga izquierda">

                    <h2>Resumen de símbolos</h2>

                    <ul className="symbols-list">

                        {simbolos.map(simbolo => (

                            <li key={simbolo.nombre}>

                                <span
                                    className={
                                        "symbol-icon " +
                                        simbolo.clase
                                    }
                                >
                                    {simbolo.valor}
                                </span>

                                <div>

                                    <strong>
                                        {simbolo.nombre}
                                    </strong>

                                    <small>
                                        {simbolo.descripcion}
                                    </small>

                                </div>

                            </li>

                        ))}

                    </ul>

                </aside>


                {/* MAQUINA CENTRAL */}

                <section className="maquina">

                    <div className="machine-header">

                        <span>CASINO NOVA</span>

                        <span id="jackpot">

                            Jackpot:{" "}

                            {jackpot === null
                                ? "No disponible"
                                : formatoDinero(jackpot)}

                        </span>

                    </div>

                    <div className="machine-visual">

                        <div
                            className="slot-window"
                            aria-live="polite"
                        >

                            {(girando ? carretesAnimados : carretes).map((simbolo, indice) => (

                                <div
                                    className={girando ? "reel girando" : "reel"}
                                    key={indice}
                                >

                                    <span>{simbolo}</span>

                                </div>

                            ))}

                        </div>

                    </div>

                    <div className="machine-footer">

                        <div className="balance-box">

                            <span>Saldo</span>

                            <strong>

                                {cargando
                                    ? "Cargando..."
                                    : saldo === null
                                        ? "No disponible"
                                        : formatoDinero(saldo)}

                            </strong>

                        </div>

                    </div>

                    <p className="mensaje-traga" role="status">
                        {mensaje}
                    </p>

                    {saldo === null && !cargando && (

                        <button
                            className="action-btn"
                            onClick={() =>
                                setRecarga(anterior => anterior + 1)
                            }
                        >
                            Volver a consultar saldo
                        </button>

                    )}

                </section>


                {/* CONTROLES */}

                <aside className="panel-traga derecha">

                    <h2>Apuestas</h2>

                    <div className="bet-buttons">

                        {[10, 20, 50, 100].map(monto => (

                            <button
                                key={monto}

                                className={
                                    apuesta === monto
                                        ? "bet-btn active"
                                        : "bet-btn"
                                }

                                aria-pressed={apuesta === monto}

                                disabled={girando || cargando}

                                onClick={() => setApuesta(monto)}
                            >
                                {monto} créditos
                            </button>

                        ))}

                    </div>

                    <div className="bet-summary">

                        <span>Última apuesta</span>

                        <strong>

                            {ultimaApuesta === null
                                ? "Ninguna"
                                : formatoDinero(ultimaApuesta)}

                        </strong>

                    </div>

                    <button
                        className="action-btn"

                        onClick={realizarGiro}

                        disabled={
                            girando ||
                            cargando ||
                            saldo === null
                        }
                    >

                        {girando ? "Consultando..." : "Girar"}

                    </button>

                </aside>

            </div>

        </main>
    );
}
