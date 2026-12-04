import { Router } from "express";
import { pedidoRutas } from "./pedidoRutas";

/** Router principal montado bajo `/api` (incluye `/pedidos` y futuros recursos MVP). */
export const rutasApi = Router();

rutasApi.use("/pedidos", pedidoRutas);
