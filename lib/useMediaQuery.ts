import { useCallback, useSyncExternalStore } from "react";

/** true mientras la media query se cumpla. En el servidor siempre es false. */
export function useMediaQuery(query: string): boolean {
  const suscribir = useCallback(
    (avisar: () => void) => {
      const lista = window.matchMedia(query);
      lista.addEventListener("change", avisar);
      return () => lista.removeEventListener("change", avisar);
    },
    [query]
  );
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(query).matches,
    () => false
  );
}

/** Desplazamiento suave, salvo que la persona pida menos movimiento. */
export const comportamientoScroll = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
