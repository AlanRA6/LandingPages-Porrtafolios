import config from "./config.js";
import menu from "./menu.json";

export { config, menu };

export const categoria = (clave) => menu.find((c) => c.clave === clave);

export const platillo = (clave, nombre) =>
  categoria(clave).grupos.flatMap((g) => g.platillos).find((p) => p.nombre === nombre);

// Los cinco tragos que se sirven en 3D, en el orden de las escenas
export const tragos = ["Margarita", "Paloma", "Tequila sunrise", "Mojito", "Vampiro"].map((n) => platillo("bar", n));

// ?temporada= para previsualizar, luego config.js, luego el mes
const porMes = { 8: "septiembre", 9: "octubre", 11: "diciembre" };
const validas = ["septiembre", "octubre", "diciembre", "normal"];
const pedida = new URLSearchParams(location.search).get("temporada") || config.temporada;
export const temporada = validas.includes(pedida) ? pedida : porMes[new Date().getMonth()] || "normal";
document.documentElement.dataset.temporada = temporada;

export const hayCenas = config.cenasNavidad && temporada === "diciembre";

export const MAPA = "https://www.google.com/maps/search/?api=1&query=Emiliano+Zapata+65%2C+Progreso+de+Obreg%C3%B3n%2C+Hidalgo";
export const FACEBOOK = "https://www.facebook.com/search/top?q=Restaurante%20Bambu%20Progreso%20de%20Obreg%C3%B3n";

export const mensajes = {
  mesa: "Hola, quiero reservar una mesa en Bambú.",
  evento: "Hola, quiero información para un evento en Bambú.",
  cena: "Hola, quiero pedir una cena de Navidad o Año Nuevo.",
};
