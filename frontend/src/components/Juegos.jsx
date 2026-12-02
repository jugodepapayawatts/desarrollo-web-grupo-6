import React from "react";

const juegos = [
  {
    id: "ruleta",
    nombre: "Ruleta",
    imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoKemHIhzi9ye-WjvxiYQ2lQtF-5Mn_rhlHOUyL5CZTMB-GEcY2PPWVps&s=10",
    descripcion: "Selecciona una apuesta por color, paridad o rango de números. Gira la ruleta y comprueba si el resultado coincide con tu elección."
  },
  {
    id: "dados",
    nombre: "Dados",
    imagen: "https://preview.redd.it/angry-birds-dice-v0-ad3pw80to09f1.jpeg?auto=webp&s=f65d89d38a3d08dc05d48cad3da588701d51258b",
    descripcion: "Lanza dos dados y apuesta por una pareja de números, una suma exacta o si el resultado será par o impar."
  },
  {
    id: "tragamonedas",
    nombre: "Tragamonedas",
    imagen: "https://www.playcasino.com/es/img/slots/logo/fruit-cocktail-slot-logo_218_1778.png",
    descripcion: "Selecciona el monto de tu apuesta y gira los tres rodillos. Los premios dependen de los símbolos y las combinaciones obtenidas."
  },
  {
    id: "blackjack",
    nombre: "BlackJack",
    imagen: "https://i.redd.it/s2zpp28kw1231.jpg",
    descripcion: "Compite contra el repartidor intentando acercarte lo máximo posible a 21 sin pasarte. Puedes pedir cartas o plantarte."
  }
];

export default function Juegos({
  cambiarPagina,
  mostrarInformacion = false
}) {
  return (
    <>
      <div className="juegos" id="juegos">
        {juegos.map((juego) => (
          <button
            key={juego.id}
            className="boton_juego"
            onClick={() => cambiarPagina(juego.id)}
          >
            <img
              src={juego.imagen}
              alt={juego.nombre}
            />
            <p>{juego.nombre}</p>
          </button>
        ))}
      </div>

      {mostrarInformacion && (
        <section className="informacion-juegos">
          <h2>Información de nuestros juegos</h2>

          <p className="introduccion-juegos">
            Conoce las instrucciones de cada juego antes
            de comenzar a jugar.
          </p>

          <div className="descripcion-juegos">
            {juegos.map((juego) => (
              <article
                key={juego.id}
                className="detalle-juego"
              >
                <h3>{juego.nombre}</h3>
                <p>{juego.descripcion}</p>
              </article>
            ))}
          </div>

          <div className="reglas-generales">
            <h3>Información general</h3>

            <p>
              <strong>Saldo inicial:</strong> 10.000
              créditos ficticios al crear tu cuenta.
            </p>

            <p>
              <strong>Requisitos:</strong> debes iniciar
              sesión para participar en los juegos.
            </p>

            <p>
              <strong>Probabilidades:</strong> los resultados
              dependen del azar y de las reglas de cada juego.
            </p>

            <p>
              <strong>Créditos:</strong> todas las apuestas
              se realizan con créditos ficticios, sin
              utilizar dinero real.
            </p>
          </div>
        </section>
      )}
    </>
  );
}