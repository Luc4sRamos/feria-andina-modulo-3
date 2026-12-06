import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "../catalogo/catalogoSlice";

/**
 * Crea la store de Redux de la aplicación.
 * Se expone como factory para facilitar tests aislados.
 *
 * @returns Store de Redux configurada.
 */
export function crearStore() {
  return configureStore({
    reducer: {
      catalogo: catalogoReducer,
    },
  });
}

/** Store por defecto de la aplicación web. */
export const store = crearStore();

/** Tipo del estado raíz de la aplicación. */
export type RootState = ReturnType<typeof store.getState>;

/** Tipo del dispatcher de la aplicación. */
export type AppDispatch = typeof store.dispatch;
