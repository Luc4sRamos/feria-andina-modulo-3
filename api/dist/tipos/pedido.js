/** Lista ordenada de estados válidos de un pedido. */
export const ESTADOS_PEDIDO = [
    "recibido",
    "preparado",
    "entregado",
];
/** Mapa de transiciones secuenciales válidas de estado de un pedido. */
const TRANSICIONES_VALIDAS = {
    recibido: "preparado",
    preparado: "entregado",
    entregado: null,
};
/**
 * Verifica si una transición entre estados de pedido respeta el flujo secuencial
 * permitido (`recibido` -> `preparado` -> `entregado`).
 *
 * @param estadoActual Estado vigente del pedido.
 * @param nuevoEstado Estado destino solicitado.
 * @returns `true` si la transición está permitida.
 */
export function esTransicionEstadoValida(estadoActual, nuevoEstado) {
    return TRANSICIONES_VALIDAS[estadoActual] === nuevoEstado;
}
/** Error de dominio con código HTTP asociado para el middleware `manejarErrores`. */
export class ErrorDominio extends Error {
    /** Código de estado HTTP correspondiente al error de dominio. */
    statusCode;
    constructor(statusCode, mensaje) {
        super(mensaje);
        this.name = "ErrorDominio";
        this.statusCode = statusCode;
    }
}
