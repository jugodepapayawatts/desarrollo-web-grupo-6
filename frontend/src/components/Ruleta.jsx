
import React, { useState, useEffect } from "react";
import "./Ruleta.css";

export default function Ruleta({ sesion, cambiarPagina }) {

    const [saldo, setSaldo] = useState(null);
    const [apuesta, setApuesta] = useState("rojo");
    const [monto, setMonto] = useState("");

    const [resultado, setResultado] = useState(null);
    const [historial, setHistorial] = useState([]);
    const [mensaje, setMensaje] = useState("");

    const [cargando, setCargando] = useState(true);
    const [jugando, setJugando] = useState(false);
    const [recarga, setRecarga] = useState(0);

    function formatoDinero(cantidad) {
        return cantidad.toLocaleString("es-CL") + " créditos";
    }

    // Consultar el saldo real

    useEffect(() => {

        if (!sesion) {
            setCargando(false);
            return;
        }

        const controlador = new AbortController();

        async function cargarSaldo() {

            setCargando(true);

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
                        datos.error || "Error al cargar saldo."
                    );
                }

                setSaldo(datos.usuario.saldo);

            } catch (error) {

                if (error.name !== "AbortError") {
                    setSaldo(null);
                    setMensaje(error.message);
                }

            } finally {

                if (!controlador.signal.aborted) {
                    setCargando(false);
                }
            }
        }

        cargarSaldo();

        return () => controlador.abort();

    }, [sesion, recarga]);


    // Registrar una partida en Express

    async function girarRuleta(evento) {

        evento.preventDefault();

        if (jugando || cargando || saldo === null) return;

        const cantidad = Number(monto);

        if (
            !Number.isSafeInteger(cantidad) ||
            cantidad < 1 ||
            cantidad > 1000
        ) {
            setMensaje("Ingresa entre 1 y 1000 créditos.");
            return;
        }

        if (cantidad > saldo) {
            setMensaje("Saldo insuficiente.");
            return;
        }

        setJugando(true);
        setMensaje("Cargando resultados...");

        try {

            const token =
                sessionStorage.getItem("casinoToken");

            const solicitudId = crypto.randomUUID();

            const respuesta = await fetch("/api/ruleta/jugar", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    Authorization: "Bearer " + token
                },

                body: JSON.stringify({
                    apuesta: apuesta,
                    monto: cantidad,
                    solicitudId: solicitudId
                })

            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {

                setMensaje(datos.error || "Error al jugar.");
                setRecarga(anterior => anterior + 1);
                return;

            }

            // Actualizar los estados de React

            setSaldo(datos.saldo);

            setResultado({
                ...datos,
                monto: cantidad
            });

            setHistorial(anterior => [
                {
                    id: solicitudId,
                    numero: datos.numero,
                    color: datos.color,
                    gano: datos.gano,
                    monto: cantidad
                },
                ...anterior
            ]);

            setMensaje(
                datos.gano
                    ? "Ronda ganada."
                    : "Ronda perdida."
            );

            setMonto("");

        } catch (error) {

            setSaldo(null);

            setMensaje(
                "No se pudo confirmar el resultado. " +
                "Consulta tu saldo antes de volver a jugar."
            );

        } finally {

            setJugando(false);

        }
    }


    // Comprobar inicio de sesión

    if (!sesion) {

        return (
            <div className="panel">

                <h2>Ruleta</h2>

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


    // Interfaz principal

    return (

        <main className="contenedor-ruleta">

            <button
                disabled={jugando}
                onClick={() => cambiarPagina("inicio")}
            >
                Volver
            </button>

            <h1>Bienvenido a la Ruleta</h1>

            <section className="panel-ruleta">

                <p>
                    Saldo disponible:{" "}

                    <strong className="saldo-ruleta">

                        {cargando
                            ? "Cargando..."
                            : saldo === null
                                ? "No disponible"
                                : formatoDinero(saldo)}

                    </strong>
                </p>

                <form onSubmit={girarRuleta}>

                    <label htmlFor="tipo-apuesta-ruleta">
                        Tipo de apuesta
                    </label>

                    <select
                        id="tipo-apuesta-ruleta"
                        value={apuesta}
                        disabled={jugando}
                        onChange={e => setApuesta(e.target.value)}
                    >

                        <option value="rojo">Rojo</option>
                        <option value="negro">Negro</option>
                        <option value="par">Par</option>
                        <option value="impar">Impar</option>
                        <option value="bajo">Bajo (1-18)</option>
                        <option value="alto">Alto (19-36)</option>

                    </select>

                    <label htmlFor="monto-ruleta">
                        Monto de la apuesta
                    </label>

                    <input
                        id="monto-ruleta"
                        type="number"
                        min="1"
                        max="1000"
                        step="1"
                        placeholder="Ej.: 100"
                        value={monto}
                        disabled={jugando}
                        onChange={e => setMonto(e.target.value)}
                        required
                    />

                    <button
                        type="submit"
                        disabled={
                            jugando || cargando || saldo === null
                        }
                    >

                        {jugando
                            ? "Cargando resultados..."
                            : "Realizar apuesta y girar ruleta"}

                    </button>

                </form>

                <p className="mensaje-ruleta" role="status">
                    {mensaje}
                </p>

                {saldo === null && !cargando && (

                    <button
                        onClick={() =>
                            setRecarga(anterior => anterior + 1)
                        }
                    >
                        Volver a consultar saldo
                    </button>

                )}

            </section>


            {/* Resultado */}

            <section className="panel-ruleta">

                <h2>Resultado</h2>

                {!resultado ? (

                    <p>Todavía no hay resultados.</p>

                ) : (

                    <div aria-live="polite">

                        <div
                            className={
                                "numero-ruleta " + resultado.color
                            }
                        >
                            {resultado.numero}
                        </div>

                        <p className="numero-ganador">
                            Número {resultado.numero}
                            {" - "}
                            {resultado.color}
                        </p>

                        <p>
                            {resultado.gano
                                ? "Premio total: " +
                                  formatoDinero(resultado.premio)
                                : "Perdiste " +
                                  formatoDinero(resultado.monto)}
                        </p>

                    </div>

                )}

            </section>


            {/* Historial de la vista actual */}

            <section className="panel-ruleta">

                <h2>Historial de rondas</h2>

                <ul className="historial-ruleta">

                    {historial.length === 0 ? (

                        <li>No hay rondas jugadas.</li>

                    ) : (

                        historial.map(ronda => (

                            <li key={ronda.id}>

                                Número {ronda.numero}
                                {" (" + ronda.color + "): "}

                                {ronda.gano ? "Ganada" : "Perdida"}

                                {" — " + formatoDinero(ronda.monto)}

                            </li>

                        ))

                    )}

                </ul>

            </section>

        </main>
    );
}
