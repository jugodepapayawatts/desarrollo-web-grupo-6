
import React from "react";

const juegos = [
  {
    id: "ruleta",
    nombre: "Ruleta",
    imagen: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRoKemHIhzi9ye-WjvxiYQ2lQtF-5Mn_rhlHOUyL5CZTMB-GEcY2PPWVps&s=10"
  },
  {
    id: "dados",
    nombre: "Dados",
    imagen: "https://preview.redd.it/angry-birds-dice-v0-ad3pw80to09f1.jpeg?auto=webp&s=f65d89d38a3d08dc05d48cad3da588701d51258b"
  },
  {
    id: "tragamonedas",
    nombre: "Tragamonedas",
    imagen: "https://www.playcasino.com/es/img/slots/logo/fruit-cocktail-slot-logo_218_1778.png"
  },
  {
    id: "blackjack",
    nombre: "BlackJack",
    imagen: "https://i.redd.it/s2zpp28kw1231.jpg"
  }
];

export default function Juegos({ cambiarPagina }) {
  return (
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
  );
}
