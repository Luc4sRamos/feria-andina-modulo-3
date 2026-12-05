import { Router } from "express";
import { pedidoRutas } from "./pedidoRutas";
import { productoRutas } from "./productoRutas";

/** Router principal montado bajo `/api` (incluye `/pedidos`, `/productos` y futuros recursos MVP). */
export const rutasApi = Router();

rutasApi.use("/pedidos", pedidoRutas);
rutasApi.use("/productos", productoRutas);
