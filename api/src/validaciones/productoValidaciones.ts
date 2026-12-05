import type { ListarProductosQuery } from "../tipos/producto";

/** Cantidad fija de productos por página. */
const TAMANO_PAGINA_PRODUCTOS = 20;

/** Mensaje de error para consultas inválidas del listado de productos. */
const MENSAJE_CONSULTA_INVALIDA =
  "Los parámetros de consulta son inválidos: cooperativaId es obligatorio y pagina debe ser un entero mayor a 0";

/**
 * Verifica si un valor desconocido es un objeto plano (no `null` ni array).
 *
 * @param valor Valor a inspeccionar.
 * @returns `true` cuando es un objeto plano.
 */
function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/**
 * Valida que un valor de query sea un entero positivo estricto.
 * Rechaza arrays (parámetros repetidos), decimales, cero y negativos.
 *
 * @param valor Valor recibido en `req.query`.
 * @returns Entero positivo validado.
 * @throws {Error} Si el valor no es un entero positivo estricto.
 */
function parsearEnteroPositivo(valor: unknown): number {
  if (typeof valor !== "string" || !/^[1-9]\d*$/.test(valor)) {
    throw new Error(MENSAJE_CONSULTA_INVALIDA);
  }

  const numero = Number(valor);
  if (!Number.isSafeInteger(numero) || numero <= 0) {
    throw new Error(MENSAJE_CONSULTA_INVALIDA);
  }

  return numero;
}

/**
 * Valida y normaliza la query de `GET /api/productos`.
 * Exige `cooperativaId` y aplica `pagina=1` por defecto con tamaño de página fijo (20).
 *
 * @param query Objeto `req.query` recibido en Express.
 * @returns Consulta tipada y segura para ejecutar el listado paginado.
 * @throws {Error} Si `cooperativaId` falta o es inválido, o si `pagina` es inválida.
 */
export function validarListarProductosQuery(
  query: unknown,
): ListarProductosQuery {
  if (!esObjetoPlano(query)) {
    throw new Error(MENSAJE_CONSULTA_INVALIDA);
  }

  const cooperativaId = parsearEnteroPositivo(query.cooperativaId);
  const pagina =
    query.pagina === undefined ? 1 : parsearEnteroPositivo(query.pagina);

  return {
    cooperativaId,
    pagina,
    limite: TAMANO_PAGINA_PRODUCTOS,
    desplazamiento: (pagina - 1) * TAMANO_PAGINA_PRODUCTOS,
  };
}
