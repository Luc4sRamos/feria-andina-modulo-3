import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const DIRECTORIO_POR_DEFECTO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data");
/** Cola de promesas para serializar transacciones y evitar condiciones de carrera. */
let colaTransacciones = Promise.resolve();
/**
 * Resuelve el directorio donde residen los archivos JSON de las tablas.
 * Permite sobrescribir la ruta mediante `process.env.DATA_DIR` en pruebas.
 */
export function obtenerDirectorioDatos() {
    const rutaEnv = process.env.DATA_DIR;
    if (rutaEnv && rutaEnv.trim().length > 0) {
        return path.resolve(rutaEnv);
    }
    return DIRECTORIO_POR_DEFECTO;
}
/**
 * Lee y parsea una tabla JSON desde el directorio de datos activo.
 */
async function leerTabla(directorio, nombreArchivo) {
    const rutaArchivo = path.join(directorio, nombreArchivo);
    const contenido = await readFile(rutaArchivo, "utf8");
    return JSON.parse(contenido);
}
/**
 * Escribe una tabla completa en formato JSON legible.
 */
async function escribirTabla(directorio, nombreArchivo, registros) {
    const rutaArchivo = path.join(directorio, nombreArchivo);
    await writeFile(rutaArchivo, `${JSON.stringify(registros, null, 2)}\n`, "utf8");
}
/**
 * Carga en memoria un snapshot de todas las tablas desde `data/*.json`.
 */
async function cargarTablas(directorio) {
    const [cooperativas, usuarios, productos, pedidos, pedido_items] = await Promise.all([
        leerTabla(directorio, "cooperativas.json"),
        leerTabla(directorio, "usuarios.json"),
        leerTabla(directorio, "productos.json"),
        leerTabla(directorio, "pedidos.json"),
        leerTabla(directorio, "pedido_items.json"),
    ]);
    return { cooperativas, usuarios, productos, pedidos, pedido_items };
}
/**
 * Persiste en disco las tablas mutables tras confirmar una transacción exitosa.
 */
async function persistirTablasMutables(directorio, tablas) {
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
export async function ejecutarEnTransaccion(operacion, soloLectura = false) {
    const turnoAnterior = colaTransacciones;
    let liberarTurno = () => { };
    colaTransacciones = new Promise((resolve) => {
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
    }
    finally {
        liberarTurno();
    }
}
