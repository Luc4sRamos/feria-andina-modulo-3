import type { ListarProductosQuery, ProductoListado } from "../tipos/producto";
import { listarProductosPorCooperativa } from "../repositorios/productoRepositorio";

/**
 * Obtiene el listado paginado de productos activos de una cooperativa.
 *
 * @param consulta Filtros y paginación validados.
 * @returns Productos de la cooperativa para la página solicitada.
 */
export async function listarProductos(
  consulta: ListarProductosQuery,
): Promise<ProductoListado[]> {
  return listarProductosPorCooperativa(consulta);
}
