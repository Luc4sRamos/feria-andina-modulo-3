import {
  ESTADOS_PEDIDO,
  type ActualizarEstadoPedidoBody,
  type CrearPedidoBody,
  type EstadoPedido,
  type ItemPedidoEntrada,
} from "../tipos/pedido";

/**
 * Verifica si un valor desconocido es un objeto plano (no `null` ni array).
 */
function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/**
 * Verifica si un valor desconocido es un número entero positivo.
 */
function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

/**
 * Verifica si un valor desconocido corresponde a un `EstadoPedido` válido.
 */
function esEstadoPedido(valor: unknown): valor is EstadoPedido {
  return (
    typeof valor === "string" &&
    (ESTADOS_PEDIDO as readonly string[]).includes(valor)
  );
}

/**
 * Valida y normaliza el cuerpo de entrada para `POST /api/pedidos`.
 * Descarta campos extra del cliente (ej. `compradorId`, `estado`, `precioUnitario`).
 *
 * @param body Cuerpo recibido en la petición HTTP.
 * @returns Datos tipados y validados para crear el pedido.
 * @throws {Error} Si faltan campos, hay cantidades <= 0 o productos repetidos.
 */
export function validarCrearPedido(body: unknown): CrearPedidoBody {
  const mensajeError =
    "El pedido debe incluir al menos un producto con cantidad mayor a 0";

  if (!esObjetoPlano(body)) {
    throw new Error(mensajeError);
  }

  const { cooperativaId, items } = body;
  if (!esEnteroPositivo(cooperativaId) || !Array.isArray(items) || items.length === 0) {
    throw new Error(mensajeError);
  }

  const productosVistos = new Set<number>();
  const itemsValidados: ItemPedidoEntrada[] = [];

  for (const item of items) {
    if (!esObjetoPlano(item)) {
      throw new Error(mensajeError);
    }

    const { productoId, cantidad } = item;
    if (
      !esEnteroPositivo(productoId) ||
      !esEnteroPositivo(cantidad) ||
      productosVistos.has(productoId)
    ) {
      throw new Error(mensajeError);
    }

    productosVistos.add(productoId);
    itemsValidados.push({ productoId, cantidad });
  }

  return { cooperativaId, items: itemsValidados };
}

/**
 * Valida el parámetro de consulta opcional `?estado=` de `GET /api/pedidos`.
 * Rechaza valores fuera del dominio y parámetros repetidos (`string[]`).
 *
 * @param query Objeto `req.query` recibido en Express.
 * @returns Estado validado o `undefined` si no se envió filtro.
 * @throws {Error} Si el parámetro `estado` es inválido o repetido.
 */
export function validarFiltroEstadoPedido(
  query: unknown,
): EstadoPedido | undefined {
  if (!esObjetoPlano(query) || query.estado === undefined) {
    return undefined;
  }

  if (!esEstadoPedido(query.estado)) {
    throw new Error("Estado de filtro inválido");
  }

  return query.estado;
}

/**
 * Valida el parámetro de ruta `:id` como entero positivo estricto (`> 0`).
 *
 * @param params Objeto `req.params` recibido en Express.
 * @returns Identificador numérico entero positivo del pedido.
 * @throws {Error} Si `:id` no es un entero positivo válido.
 */
export function validarIdPedidoParam(params: unknown): number {
  if (!esObjetoPlano(params) || typeof params.id !== "string") {
    throw new Error("ID de pedido inválido");
  }

  if (!/^[1-9]\d*$/.test(params.id)) {
    throw new Error("ID de pedido inválido");
  }

  const idNumerico = Number(params.id);
  if (!Number.isSafeInteger(idNumerico) || idNumerico <= 0) {
    throw new Error("ID de pedido inválido");
  }

  return idNumerico;
}

/**
 * Valida el cuerpo de entrada para `PATCH /api/pedidos/:id/estado`.
 *
 * @param body Cuerpo recibido en la petición HTTP.
 * @returns Objeto validado con el nuevo estado permitido.
 * @throws {Error} Si el estado no pertenece a `recibido | preparado | entregado`.
 */
export function validarActualizarEstadoPedido(
  body: unknown,
): ActualizarEstadoPedidoBody {
  if (!esObjetoPlano(body) || !esEstadoPedido(body.estado)) {
    throw new Error(
      "Estado inválido. Valores permitidos: recibido, preparado, entregado",
    );
  }

  return { estado: body.estado };
}
