import type { NextFunction, Request, Response } from "express";
import type { ListarProductosQuery } from "../tipos/producto";
import { listarProductos } from "../servicios/productoServicio";

/**
 * Controlador HTTP para `GET /api/productos`.
 * Lee la consulta validada y responde con el listado paginado.
 *
 * @param _req Petición Express (la query validada se lee de `res.locals`).
 * @param res Respuesta Express (`200 OK`).
 * @param next Delegación de errores al middleware `manejarErrores`.
 */
export async function listarProductosControlador(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const consulta = res.locals.filtroProductos as ListarProductosQuery;
    const productos = await listarProductos(consulta);
    res.status(200).json(productos);
  } catch (error: unknown) {
    next(error);
  }
}
