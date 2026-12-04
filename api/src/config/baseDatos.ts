import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { RolUsuario } from "../tipos/autenticacion";
import type { EstadoPedido } from "../tipos/pedido";

/** Fila de la tabla `cooperativas`. */
export interface CooperativaFila {
  id: number;
  nombre: string;
  descripcion: string | null;
  creado_en: string;
}

/** Fila de la tabla `usuarios`. */
export interface UsuarioFila {
  id: number;
  nombre: string;
  email: string;
  password_hash: string;
  rol: RolUsuario;
  cooperativa_id: number | null;
  creado_en: string;
}

/** Fila de la tabla `productos`. */
export interface ProductoFila {
  id: number;
  cooperativa_id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
}

/** Fila de la tabla `pedidos`. */
export interface PedidoFila {
  id: number;
  comprador_id: number;
  cooperativa_id: number;
  estado: EstadoPedido;
  total: number;
  creado_en: string;
  actualizado_en: string;
}

/** Fila de la tabla `pedido_items`. */
export interface PedidoItemFila {
  id: number;
  pedido_id: number;
  producto_id: number;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

/** Conjunto completo de tablas almacenadas en `data/[nombre-tabla].json`. */
export interface BaseDatosTablas {
  cooperativas: CooperativaFila[];
  usuarios: UsuarioFila[];
  productos: ProductoFila[];
  pedidos: PedidoFila[];
  pedido_items: PedidoItemFila[];
}

const DIRECTORIO_POR_DEFECTO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../data",
);

/** Cola de promesas para serializar transacciones y evitar condiciones de carrera. */
let colaTransacciones: Promise<void> = Promise.resolve();

/**
 * Resuelve el directorio donde residen los archivos JSON de las tablas.
 * Permite sobrescribir la ruta mediante `process.env.DATA_DIR` en pruebas.
 */
export function obtenerDirectorioDatos(): string {
  const rutaEnv = process.env.DATA_DIR;
  if (rutaEnv && rutaEnv.trim().length > 0) {
    return path.resolve(rutaEnv);
  }
  return DIRECTORIO_POR_DEFECTO;
}

/**
 * Lee y parsea una tabla JSON desde el directorio de datos activo.
 */
async function leerTabla<T>(directorio: string, nombreArchivo: string): Promise<T[]> {
  const rutaArchivo = path.join(directorio, nombreArchivo);
  const contenido = await readFile(rutaArchivo, "utf8");
  return JSON.parse(contenido) as T[];
}

/**
 * Escribe una tabla completa en formato JSON legible.
 */
async function escribirTabla<T>(
  directorio: string,
  nombreArchivo: string,
  registros: readonly T[],
): Promise<void> {
  const rutaArchivo = path.join(directorio, nombreArchivo);
  await writeFile(rutaArchivo, `${JSON.stringify(registros, null, 2)}\n`, "utf8");
}

/**
 * Carga en memoria un snapshot de todas las tablas desde `data/*.json`.
 */
async function cargarTablas(directorio: string): Promise<BaseDatosTablas> {
  const [cooperativas, usuarios, productos, pedidos, pedido_items] = await Promise.all([
    leerTabla<CooperativaFila>(directorio, "cooperativas.json"),
    leerTabla<UsuarioFila>(directorio, "usuarios.json"),
    leerTabla<ProductoFila>(directorio, "productos.json"),
    leerTabla<PedidoFila>(directorio, "pedidos.json"),
    leerTabla<PedidoItemFila>(directorio, "pedido_items.json"),
  ]);

  return { cooperativas, usuarios, productos, pedidos, pedido_items };
}

/**
 * Persiste en disco las tablas mutables tras confirmar una transacción exitosa.
 */
async function persistirTablasMutables(
  directorio: string,
  tablas: BaseDatosTablas,
): Promise<void> {
  await Promise.all([
    escribirTabla(directorio, "productos.json", tablas.productos),
    escribirTabla(directorio, "pedidos.json", tablas.pedidos),
    escribirTabla(directorio, "pedido_items.json", tablas.pedido_items),
  ]);
}

/**
 * Ejecuta una operación sobre los datos dummy JSON simulando una transacción ACID:
 * - Serializa ejecuciones concurrentes mediante cola (equivalente a `FOR UPDATE`).
 * - Opera sobre una copia en memoria: si la operación lanza un error, hace rollback
 *   implícito sin modificar los archivos en disco.
 * - Si finaliza con éxito y `soloLectura` es `false`, persiste los cambios en disco.
 *
 * Nota: Cuando se conecte PostgreSQL, esta función se reemplazará por `pool.connect()`
 * con `BEGIN / COMMIT / ROLLBACK`.
 *
 * @param operacion Callback transaccional que recibe el snapshot de tablas.
 * @param soloLectura Si es `true`, omite la escritura en disco al finalizar.
 * @returns Resultado devuelto por `operacion`.
 */
export async function ejecutarEnTransaccion<T>(
  operacion: (tablas: BaseDatosTablas) => Promise<T> | T,
  soloLectura = false,
): Promise<T> {
  const turnoAnterior = colaTransacciones;
  let liberarTurno: () => void = () => {};
  colaTransacciones = new Promise<void>((resolve) => {
    liberarTurno = resolve;
  });

  await turnoAnterior;

  try {
    const directorio = obtenerDirectorioDatos();
    const tablas = await cargarTablas(directorio);
    const resultado = await operacion(tablas);

    if (!soloLectura) {
      await persistirTablasMutables(directorio, tablas);
    }

    return resultado;
  } finally {
    liberarTurno();
  }
}
