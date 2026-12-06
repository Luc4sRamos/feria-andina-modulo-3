import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { App } from "./App";
import { store } from "./store/store";

const contenedorRaiz = document.getElementById("root");

if (!contenedorRaiz) {
  throw new Error("No se encontró el elemento raíz para montar la aplicación.");
}

createRoot(contenedorRaiz).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
