import { ErrorDominio, } from "../tipos/pedido";
import { cambiarEstadoPedido, confirmarPedido, listarPedidos, obtenerPedidoPorId, } from "../servicios/pedidoServicio";
/**
 * Extrae el usuario autenticado de la petición o lanza `401`.
 */
function exigirUsuarioAutenticado(req) {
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
export async function crearPedidoControlador(req, res, next) {
    try {
        const usuario = exigirUsuarioAutenticado(req);
        const datos = req.body;
        const pedidoCreado = await confirmarPedido(usuario, datos);
        res.status(201).json(pedidoCreado);
    }
    catch (error) {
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
export async function listarPedidosControlador(req, res, next) {
    try {
        const usuario = exigirUsuarioAutenticado(req);
        const estado = res.locals.estadoFiltro;
        const pedidos = await listarPedidos(usuario, estado);
        res.status(200).json(pedidos);
    }
    catch (error) {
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
export async function obtenerPedidoPorIdControlador(req, res, next) {
    try {
        const usuario = exigirUsuarioAutenticado(req);
        const pedidoId = res.locals.pedidoId;
        const pedido = await obtenerPedidoPorId(usuario, pedidoId);
        res.status(200).json(pedido);
    }
    catch (error) {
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
export async function actualizarEstadoPedidoControlador(req, res, next) {
    try {
        const usuario = exigirUsuarioAutenticado(req);
        const pedidoId = res.locals.pedidoId;
        const { estado } = req.body;
        const resultado = await cambiarEstadoPedido(usuario, pedidoId, estado);
        res.status(200).json(resultado);
    }
    catch (error) {
        next(error);
    }
}
