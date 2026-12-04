import express from "express";
import { manejarErrores } from "./middlewares/manejarErrores";
import { rutasApi } from "./rutas/index";

/** Instancia de Express exportada para pruebas de integración y arranque del servidor. */
export const app = express();

app.use(express.json());
app.use("/api", rutasApi);
app.use(manejarErrores);
