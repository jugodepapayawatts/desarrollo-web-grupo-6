
import React, { useState, useEffect } from "react";
import "./Dados.css";

export default function Dados({ sesion, cambiarPagina }) {

  const [saldo, setSaldo] = useState(null);
  const [dado1, setDado1] = useState(1);
  const [dado2, setDado2] = useState(1);

  const [apuesta, setApuesta] = useState(null);
  const [monto, setMonto] = useState("");

  const [mensaje, setMensaje] = useState("");
  const [resultado, setResultado] = useState(
    "Esperando el lanzamiento"
  );

  const [cargando, setCargando] = useState(true);
  const [jugando, setJugando] = useState(false);
  const [recarga, setRecarga] = useState(0);

  const caras = [1, 2, 3, 4, 5, 6];

  const sumas = [
    2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12
  ];

  // Consultar saldo desde la base de datos

  useEffect(() => {

    if (!sesion) {
      setCargando(false);
      return;
    }

    const controlador = new AbortController();

    async function cargarSaldo() {

      setCargando(true);

      try {

        const token = sessionStorage.getItem("casinoToken");

        const respuesta = await fetch("/api/perfil", {
          headers: {
            Authorization: "Bearer " + token
          },
          signal: controlador.signal
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.error || "Error al consultar saldo"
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


  // Seleccionar una modalidad

  function seleccionar(tipo, valor, nombre) {

    setApuesta({ tipo, valor });
    setMensaje("Seleccionaste: " + nombre);

  }

  function estaSeleccionada(tipo, valor) {

    return apuesta?.tipo === tipo &&
           apuesta?.valor === valor;

  }

  function claseApuesta(tipo, valor) {

    return estaSeleccionada(tipo, valor)
      ? "boton-apuesta seleccionada"
      : "boton-apuesta";

  }


  // Enviar la partida a Express

  async function lanzarDados() {

    if (jugando || cargando || saldo === null) return;

    if (!apuesta) {
      setMensaje("Selecciona primero una opción.");
      return;
    }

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
    setMensaje("Lanzando dados...");

    try {

      const token = sessionStorage.getItem("casinoToken");

      const respuesta = await fetch("/api/dados/jugar", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },

        body: JSON.stringify({
          tipo: apuesta.tipo,
          valor: apuesta.valor,
          monto: cantidad,
          solicitudId: crypto.randomUUID()
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {

        setMensaje(
          datos.error || "Error al registrar la partida"
        );

        setRecarga(anterior => anterior + 1);
        return;

      }

      // Mostrar el resultado recibido desde el servidor

      setDado1(datos.dado1);
      setDado2(datos.dado2);
      setSaldo(datos.saldo);

      setResultado(
        `${datos.dado1} + ${datos.dado2} = ` +
        `${datos.suma} (${datos.paridad})`
      );

      if (datos.acerto) {

        setMensaje(
          `¡Acertaste! Premio total: ${datos.premio} créditos.`
        );

      } else {

        setMensaje("Esta vez no acertaste.");

      }

    } catch (error) {

      setSaldo(null);

      setMensaje(
        "No se pudo confirmar el resultado. " +
        "Consulta tu saldo antes de realizar otra partida."
      );

    } finally {

      setJugando(false);

    }
  }


  // Solicitar inicio de sesión

  if (!sesion) {

    return (
      <div className="panel">

        <h2>Mesa de dados</h2>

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

    <main className="contenedor-dados">

      <button
        className="boton"
        disabled={jugando}
        onClick={() => cambiarPagina("inicio")}
      >
        Volver
      </button>

      <header className="encabezado">

        <p className="marca">CASINO NOVA</p>

        <h1>Mesa de dados</h1>

        <p className="saldo">
          Saldo disponible:{" "}

          <strong>
            {cargando
              ? "Cargando..."
              : saldo === null
                ? "No disponible"
                : saldo.toLocaleString("es-CL")}
          </strong>

          {" "}créditos

        </p>

      </header>

      <section className="mesa">

        {/* DOBLES */}

        <section className="panel-apuesta dobles">

          <h2>DOBLES</h2>

          <h3>Premio total x8</h3>

          <p className="descripcion">
            Elige la pareja que saldrá en los dados.
          </p>

          <div className="opciones-dobles">

            {caras.map(numero => (

              <button
                key={numero}
                type="button"
                className={claseApuesta("dobles", numero)}
                aria-pressed={estaSeleccionada("dobles", numero)}
                disabled={jugando}
                onClick={() =>
                  seleccionar(
                    "dobles",
                    numero,
                    "Doble de " + numero
                  )
                }
              >

                Doble de {numero}

                <span className="dados-dobles">

                  <img
                    src={`/dados/caras/dado${numero}.png`}
                    alt=""
                  />

                  <img
                    src={`/dados/caras/dado${numero}.png`}
                    alt=""
                  />

                </span>

              </button>

            ))}

          </div>

        </section>


        {/* RESULTADO */}

        <section className="zona-dados">

          <p className="rotulo-dados">LANZAMIENTO</p>

          <div className="dados">

            <img
              src={`/dados/caras/dado${dado1}.png`}
              alt={`Primer dado: ${dado1}`}
            />

            <img
              src={`/dados/caras/dado${dado2}.png`}
              alt={`Segundo dado: ${dado2}`}
            />

          </div>

          <p className="resultado-dados" aria-live="polite">
            {resultado}
          </p>

        </section>


        {/* SUMA EXACTA */}

        <section className="panel-apuesta exacto">

          <h2>SUMA EXACTA</h2>

          <h3>Premio total x4</h3>

          <p className="descripcion">
            Adivina la suma de los dos dados.
          </p>

          <div className="opciones-exacto">

            {sumas.map(numero => (

              <button
                key={numero}
                type="button"
                className={claseApuesta("suma", numero)}
                aria-pressed={estaSeleccionada("suma", numero)}
                disabled={jugando}
                onClick={() =>
                  seleccionar("suma", numero, "Suma " + numero)
                }
              >
                {numero}
              </button>

            ))}

          </div>

        </section>


        {/* PAR O IMPAR */}

        <section className="panel-apuesta paridad">

          <h2>PAR / IMPAR</h2>

          <h3>Premio total x2</h3>

          <div className="opciones-paridad">

            {["par", "impar"].map(valor => (

              <button
                key={valor}
                type="button"
                className={claseApuesta("paridad", valor)}
                aria-pressed={estaSeleccionada("paridad", valor)}
                disabled={jugando}
                onClick={() =>
                  seleccionar("paridad", valor, valor)
                }
              >
                {valor.toUpperCase()}
              </button>

            ))}

          </div>

          <div className="control-monto">

            <label htmlFor="monto-apuesta">
              Monto de la apuesta
            </label>

            <input
              id="monto-apuesta"
              type="number"
              min="1"
              max="1000"
              step="1"
              placeholder="Ej.: 100"
              value={monto}
              disabled={jugando}
              onChange={e => setMonto(e.target.value)}
            />

          </div>

          <button
            className="boton-lanzar"
            onClick={lanzarDados}
            disabled={jugando || cargando || saldo === null}
          >

            {jugando
              ? "Lanzando..."
              : "Confirmar apuesta y tirar"}

          </button>

        </section>

      </section>

      <p className="mensaje" role="status">
        {mensaje}
      </p>

      {saldo === null && !cargando && (

        <button
          className="boton"
          onClick={() => setRecarga(anterior => anterior + 1)}
        >
          Volver a consultar saldo
        </button>

      )}

    </main>
  );
}
