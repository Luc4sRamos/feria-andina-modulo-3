import { ejecutarEnTransaccion } from "../config/baseDatos";
import type { ListarProductosQuery, ProductoListado } from "../tipos/producto";

/**
 * Consulta parametrizada para listar productos activos de una cooperativa.
 * Placeholders: $1 cooperativaId, $2 limite, $3 desplazamiento.
 */
const SQL_LISTAR_PRODUCTOS_POR_COOPERATIVA = `
SELECT id, cooperativa_id, nombre, descripcion, precio, stock
FROM productos
WHERE cooperativa_id = $1 AND activo = TRUE
ORDER BY id ASC
LIMIT $2 OFFSET $3
`;

/** Parámetros posicionales de la consulta de listado de productos. */
type ParametrosListarProductos = readonly [number, number, number];

/** Fila proyectada por la consulta de productos. */
interface FilaProductoListado {
  id: number;
  cooperativa_id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
}

/**
 * Ejecuta la consulta parametrizada de productos sobre el store JSON (dummy).
 * Mantiene la consulta SQL y sus parámetros separados para evitar interpolación
 * y facilitar el reemplazo futuro por PostgreSQL (`pool.query(sql, params)`).
 *
 * @param _sql Consulta SQL parametrizada.
 * @param parametros Valores posicionales de la consulta.
 * @returns Filas proyectadas que cumplen el filtro.
 */
async function ejecutarConsultaProductos(
  _sql: string,
  parametros: ParametrosListarProductos,
): Promise<FilaProductoListado[]> {
  const [cooperativaId, limite, desplazamiento] = parametros;

  return ejecutarEnTransaccion((tablas) => {
    return tablas.productos
      .filter(
        (producto) =>
          producto.cooperativa_id === cooperativaId && producto.activo === true,
      )
      .sort((a, b) => a.id - b.id)
      .slice(desplazamiento, desplazamiento + limite)
      .map((producto) => ({
        id: producto.id,
        cooperativa_id: producto.cooperativa_id,
        nombre: producto.nombre,
        descripcion: producto.descripcion,
        precio: producto.precio,
        stock: producto.stock,
      }));
  }, true);
}

/**
 * Lista productos activos de una cooperativa usando consulta parametrizada y paginación.
 *
 * @param consulta Filtros y paginación ya validados.
 * @returns Productos de la página solicitada con solo las columnas usadas por el front.
 */
export async function listarProductosPorCooperativa(
  consulta: ListarProductosQuery,
): Promise<ProductoListado[]> {
  const parametros: ParametrosListarProductos = [
    consulta.cooperativaId,
    consulta.limite,
    consulta.desplazamiento,
  ];

  const filas = await ejecutarConsultaProductos(
    SQL_LISTAR_PRODUCTOS_POR_COOPERATIVA,
    parametros,
  );

  return filas.map((fila) => ({
    id: fila.id,
    cooperativaId: fila.cooperativa_id,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    precio: fila.precio,
    stock: fila.stock,
  }));
}
