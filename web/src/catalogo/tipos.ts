/** Producto del catálogo proveniente de la API. */
export interface ProductoCatalogo {
  /** Identificador único del producto. */
  id: number;
  /** Identificador de la cooperativa dueña del producto. */
  cooperativaId: number;
  /** Nombre visible del producto. */
  nombre: string;
  /** Descripción breve del producto. */
  descripcion: string | null;
  /** Precio unitario vigente en pesos. */
  precio: number;
  /** Unidades disponibles en inventario. */
  stock: number;
}

/** Estados posibles de la carga del catálogo. */
export type EstadoCargaCatalogo = "inactivo" | "cargando" | "exitoso" | "error";
