
import React, { useState } from "react";
import "./EliminarCuenta.css";

export default function EliminarCuenta({ onEliminar }) {

    const [confirmando, setConfirmando] = useState(false);
    const [eliminando, setEliminando] = useState(false);
    const [error, setError] = useState("");

    async function confirmarEliminacion() {

        if (eliminando) return;

        setEliminando(true);
        setError("");

        try {

            await onEliminar();

        } catch (error) {

            setError(
                error.message ||
                "No se pudo eliminar la cuenta."
            );

        } finally {

            setEliminando(false);

        }
    }

    return (

        <section className="zona-eliminar-cuenta">

            <h3>Zona de peligro</h3>

            <p>
                Desde aquí puedes eliminar tu cuenta
                de Casino Nova.
            </p>

            <button
                type="button"
                className="boton-eliminar-cuenta"
                onClick={() => {
                    setError("");
                    setConfirmando(true);
                }}
                disabled={eliminando}
            >
                Eliminar mi cuenta
            </button>

            {confirmando && (

                <div
                    className="confirmacion-eliminar"
                    role="alertdialog"
                    aria-modal="true"
                    aria-labelledby="titulo-eliminar"
                    aria-describedby="descripcion-eliminar"
                >

                    <h3 id="titulo-eliminar">
                        ¿Eliminar tu cuenta?
                    </h3>

                    <p id="descripcion-eliminar">
                        Esta acción es permanente.
                        Perderás el acceso a tu cuenta
                        y a los datos asociados según
                        las políticas del sistema.
                    </p>

                    <p>
                        ¿Estás seguro de que deseas continuar?
                    </p>

                    <div className="acciones-eliminar">

                        <button
                            type="button"
                            className="confirmar-eliminacion"
                            onClick={confirmarEliminacion}
                            disabled={eliminando}
                        >
                            {eliminando
                                ? "Eliminando..."
                                : "Sí, eliminar cuenta"}
                        </button>

                        <button
                            type="button"
                            className="cancelar-eliminacion"
                            onClick={() => {
                                setConfirmando(false);
                                setError("");
                            }}
                            disabled={eliminando}
                        >
                            Cancelar
                        </button>

                    </div>

                    {error && (

                        <p
                            className="error-eliminacion"
                            role="alert"
                        >
                            {error}
                        </p>

                    )}

                </div>

            )}

        </section>

    );
}
