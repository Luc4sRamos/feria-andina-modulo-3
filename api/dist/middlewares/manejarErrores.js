import { ErrorDominio } from "../tipos/pedido";
/**
 * Verifica si un error corresponde a un JSON malformado devuelto por `express.json()`.
 */
function esErrorJsonMalformado(error) {
    if (!(error instanceof SyntaxError)) {
        return false;
    }
    const conStatus = error;
    return conStatus.status === 400;
}
/**
 * Middleware centralizado de manejo de errores.
 * Garantiza que todas las respuestas de error cumplan el formato `{ error: string }`.
 *
 * @param error Error capturado en la cadena de middlewares/rutas.
 * @param _req Petición Express.
 * @param res Respuesta Express.
 * @param _next Siguiente middleware (requerido por la firma de 4 argumentos en Express).
 */
export function manejarErrores(error, _req, res, _next) {
    if (error instanceof ErrorDominio) {
        res.status(error.statusCode).json({ error: error.message });
        return;
    }
    if (esErrorJsonMalformado(error)) {
        res.status(400).json({ error: "JSON inválido" });
        return;
    }
    res.status(500).json({ error: "Error interno del servidor" });
}
