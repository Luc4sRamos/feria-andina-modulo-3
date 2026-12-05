/** Consulta validada para `GET /api/productos`. */
export interface ListarProductosQuery {
  /** Identificador de la cooperativa dueña de los productos (obligatorio). */
  cooperativaId: number;
  /** Número de página solicitada (base 1). */
  pagina: number;
  /** Cantidad máxima de registros por página. */
  limite: number;
  /** Cantidad de registros a desplazar según la página. */
  desplazamiento: number;
}

/**
 * Producto expuesto en el listado público de `GET /api/productos`.
 * Incluye solo las columnas necesarias para el front.
 */
export interface ProductoListado {
  /** Identificador único del producto. */
  id: number;
  /** Identificador de la cooperativa dueña del producto. */
  cooperativaId: number;
  /** Nombre del producto. */
  nombre: string;
  /** Descripción breve del producto. */
  descripcion: string | null;
  /** Precio unitario vigente. */
  precio: number;
  /** Unidades disponibles en inventario. */
  stock: number;
}
