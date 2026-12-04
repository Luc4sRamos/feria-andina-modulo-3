import type { NextFunction, Request, Response } from "express";
import type { UsuarioAutenticado } from "../tipos/autenticacion";
import {
  ErrorDominio,
  type ActualizarEstadoPedidoBody,
  type CrearPedidoBody,
  type EstadoPedido,
} from "../tipos/pedido";
import {
  cambiarEstadoPedido,
  confirmarPedido,
  listarPedidos,
  obtenerPedidoPorId,
} from "../servicios/pedidoServicio";

/**
 * Extrae el usuario autenticado de la petición o lanza `401`.
 */
function exigirUsuarioAutenticado(req: Request): UsuarioAutenticado {
  const usuario = req.usuarioAutenticado;
  if (!usuario) {
    throw new ErrorDominio(401, "No autenticado");
  }
  return usuario;
}

/**
 * Controlador HTTP para `POST /api/pedidos`.
 *
 * @param req Petición Express con `usuarioAutenticado` y body validado.
 * @param res Respuesta Express (`201 Created`).
 * @param next Delegación de errores al middleware `manejarErrores`.
 */
export async function crearPedidoControlador(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const usuario = exigirUsuarioAutenticado(req);
    const datos = req.body as CrearPedidoBody;
    const pedidoCreado = await confirmarPedido(usuario, datos);
    res.status(201).json(pedidoCreado);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Controlador HTTP para `GET /api/pedidos`.
 *
 * @param req Petición Express con `usuarioAutenticado`.
 * @param res Respuesta Express (`200 OK`).
 * @param next Delegación de errores al middleware `manejarErrores`.
 */
export async function listarPedidosControlador(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const usuario = exigirUsuarioAutenticado(req);
    const estado = res.locals.estadoFiltro as EstadoPedido | undefined;
    const pedidos = await listarPedidos(usuario, estado);
    res.status(200).json(pedidos);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Controlador HTTP para `GET /api/pedidos/:id`.
 *
 * @param req Petición Express con `usuarioAutenticado` y `:id` validado en `res.locals.pedidoId`.
 * @param res Respuesta Express (`200 OK`).
 * @param next Delegación de errores al middleware `manejarErrores`.
 */
export async function obtenerPedidoPorIdControlador(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const usuario = exigirUsuarioAutenticado(req);
    const pedidoId = res.locals.pedidoId as number;
    const pedido = await obtenerPedidoPorId(usuario, pedidoId);
    res.status(200).json(pedido);
  } catch (error: unknown) {
    next(error);
  }
}

/**
 * Controlador HTTP para `PATCH /api/pedidos/:id/estado`.
 *
 * @param req Petición Express con `usuarioAutenticado`, `:id` validado y body validado.
 * @param res Respuesta Express (`200 OK`).
 * @param next Delegación de errores al middleware `manejarErrores`.
 */
export async function actualizarEstadoPedidoControlador(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const usuario = exigirUsuarioAutenticado(req);
    const pedidoId = res.locals.pedidoId as number;
    const { estado } = req.body as ActualizarEstadoPedidoBody;
    const resultado = await cambiarEstadoPedido(usuario, pedidoId, estado);
    res.status(200).json(resultado);
  } catch (error: unknown) {
    next(error);
  }
}
