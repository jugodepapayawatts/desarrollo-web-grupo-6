
import React, { useState } from "react";

export default function Registro({ cambiarPagina }) {

  const [datos, setDatos] = useState({
    nombre: "",
    apellido: "",
    correo: "",
    usuario: "",
    contrasena: "",
    edad: "",
    terminos: false
  });

  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);
  const [exito, setExito] = useState(false);

  function actualizarCampo(evento) {

    const { name, value, type, checked } = evento.target;

    setDatos(anterior => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function crearCuenta(evento) {

    evento.preventDefault();

    if (cargando || exito) return;

    const edad = Number(datos.edad);

    if (!Number.isInteger(edad) || edad < 18) {
      setAviso("Debes tener al menos 18 años.");
      return;
    }

    if (!datos.terminos) {
      setAviso("Debes aceptar los términos y condiciones.");
      return;
    }

    setCargando(true);
    setAviso("Creando cuenta...");

    try {

      const respuesta = await fetch("/api/registro", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nombre: datos.nombre.trim(),
          apellido: datos.apellido.trim(),
          correo: datos.correo.trim(),
          usuario: datos.usuario.trim(),
          contrasena: datos.contrasena,
          edad: edad
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        setAviso(resultado.error || "Error al crear cuenta.");
        return;
      }

      setExito(true);

      setAviso(
        "Cuenta creada correctamente. Ya puedes iniciar sesión."
      );

      setDatos(anterior => ({
        ...anterior,
        contrasena: ""
      }));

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
        Crear una cuenta
      </h1>

      <form id="formulario_cuenta" onSubmit={crearCuenta}>

        <label htmlFor="nombre">Nombre:</label>

        <input
          type="text"
          id="nombre"
          name="nombre"
          value={datos.nombre}
          onChange={actualizarCampo}
          pattern="[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+"
          autoComplete="given-name"
          required
        />

        <label htmlFor="apellido">Apellido:</label>

        <input
          type="text"
          id="apellido"
          name="apellido"
          value={datos.apellido}
          onChange={actualizarCampo}
          pattern="[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+"
          autoComplete="family-name"
          required
        />

        <label htmlFor="correo">
          Correo electrónico:
        </label>

        <input
          type="email"
          id="correo"
          name="correo"
          value={datos.correo}
          onChange={actualizarCampo}
          autoComplete="email"
          required
        />

        <label htmlFor="usuario">
          Nombre de usuario:
        </label>

        <input
          type="text"
          id="usuario"
          name="usuario"
          value={datos.usuario}
          onChange={actualizarCampo}
          autoComplete="username"
          minLength={3}
          maxLength={20}
          required
        />

        <label htmlFor="contrasena">
          Contraseña:
        </label>

        <input
          type="password"
          id="contrasena"
          name="contrasena"
          value={datos.contrasena}
          onChange={actualizarCampo}
          autoComplete="new-password"
          minLength={8}
          required
        />

        <label htmlFor="edad">Edad:</label>

        <input
          type="number"
          id="edad"
          name="edad"
          value={datos.edad}
          onChange={actualizarCampo}
          min={18}
          step={1}
          required
        />

        <div className="terminos_registro">

          <input
            type="checkbox"
            id="terminos"
            name="terminos"
            checked={datos.terminos}
            onChange={actualizarCampo}
            required
          />

          <label htmlFor="terminos">
            Acepto los términos y condiciones
          </label>

        </div>

        <input
          type="submit"
          value={cargando ? "Creando cuenta..." : "Crear cuenta"}
          disabled={cargando || exito}
        />

        <p
          id="aviso_cuenta"
          className={exito ? "mensaje_exito" : ""}
          role="status"
        >
          {aviso}
        </p>

        {exito && (
          <button
            type="button"
            className="boton"
            onClick={() => cambiarPagina("login")}
          >
            Iniciar sesión
          </button>
        )}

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
