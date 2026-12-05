import { Router } from "express";
import { validarQuery } from "../middlewares/validarRequest";
import { validarListarProductosQuery } from "../validaciones/productoValidaciones";
import { listarProductosControlador } from "../controladores/productoControlador";

/** Enrutador de recursos bajo `/api/productos`. */
export const productoRutas = Router();

productoRutas.get(
  "/",
  validarQuery(validarListarProductosQuery, "filtroProductos"),
  listarProductosControlador,
);
