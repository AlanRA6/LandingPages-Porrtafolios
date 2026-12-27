import { useEffect, useRef } from "react";
import { irAlEnlace } from "./enlaceDirecto.js";

// Monta una escena 3D al aparecer el componente y la desmonta al salir.
// `cargar(signal)` devuelve los controles de la escena, que quedan en el ref.
// Si el 3D falla, la página sigue con su versión sin 3D (sin la clase con3d).
export function useEscena(cargar, alFallar) {
  const controles = useRef(null);
  useEffect(() => {
    const fin = new AbortController();
    cargar(fin.signal)
      .then((c) => { controles.current = c; irAlEnlace(); })
      .catch((e) => {
        if (fin.signal.aborted) return;
        if (alFallar) alFallar();
        else document.documentElement.classList.remove("con3d");
        console.warn("Sin 3D:", e.message);
      });
    return () => { fin.abort(); controles.current = null; };
  }, []);
  return controles;
}
