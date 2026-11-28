
import React, { useState } from "react";
import "./EditarPerfil.css";

export default function EditarPerfil({
    usuario,
    onGuardar,
    onCancelar
}) {

    const [formulario, setFormulario] = useState({
        nombre: usuario?.nombre ?? "",
        correo: usuario?.correo ?? ""
    });

    const [mensaje, setMensaje] = useState("");
    const [guardando, setGuardando] = useState(false);

    function actualizarCampo(evento) {

        const { name, value } = evento.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: value
        }));

        setMensaje("");
    }

    async function guardarCambios(evento) {

        evento.preventDefault();

        if (guardando) return;

        const datos = {
            nombre: formulario.nombre.trim(),
            correo: formulario.correo.trim()
        };

        if (!datos.nombre || !datos.correo) {
            setMensaje("Completa todos los campos.");
            return;
        }

        if (datos.nombre.length > 80) {
            setMensaje("El nombre es demasiado largo.");
            return;
        }

        const correoValido =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!correoValido.test(datos.correo)) {
            setMensaje("Ingresa un correo válido.");
            return;
        }

        setGuardando(true);
        setMensaje("");

        try {

            await onGuardar(datos);

        } catch (error) {

            setMensaje(
                error.message || "Error al actualizar el perfil."
            );

        } finally {

            setGuardando(false);

        }
    }

    return (

        <section className="editar-perfil">

            <h2>Editar perfil</h2>

            <p className="descripcion-edicion">
                Actualiza tus datos personales.
            </p>

            <form onSubmit={guardarCambios}>

                <div className="campo-edicion">

                    <label htmlFor="editar-nombre">
                        Nombre
                    </label>

                    <input
                        id="editar-nombre"
                        name="nombre"
                        type="text"
                        value={formulario.nombre}
                        onChange={actualizarCampo}
                        maxLength={80}
                        disabled={guardando}
                        required
                    />

                </div>

                <div className="campo-edicion">

                    <label htmlFor="editar-correo">
                        Correo electrónico
                    </label>

                    <input
                        id="editar-correo"
                        name="correo"
                        type="email"
                        value={formulario.correo}
                        onChange={actualizarCampo}
                        maxLength={254}
                        disabled={guardando}
                        required
                    />

                </div>

                <p className="aviso-edicion">
                    Tu nombre de usuario, saldo y estadísticas
                    permanecerán sin modificaciones.
                </p>

                <div className="acciones-edicion">

                    <button
                        type="submit"
                        className="guardar-edicion"
                        disabled={guardando}
                    >
                        {guardando
                            ? "Guardando..."
                            : "Guardar cambios"}
                    </button>

                    <button
                        type="button"
                        className="cancelar-edicion"
                        disabled={guardando}
                        onClick={onCancelar}
                    >
                        Cancelar
                    </button>

                </div>

                {mensaje && (

                    <p
                        className="mensaje-edicion error-edicion"
                        role="alert"
                    >
                        {mensaje}
                    </p>

                )}

            </form>

        </section>
    );
}
