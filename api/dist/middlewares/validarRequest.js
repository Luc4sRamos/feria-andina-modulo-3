import { ErrorDominio } from "../tipos/pedido";
/**
 * Envuelve una función validadora para el `body` de Express.
 * Reemplaza `req.body` con el resultado tipado o delega un `ErrorDominio(400)`.
 *
 * @param validador Función pura que valida `req.body`.
 * @returns Middleware Express.
 */
export function validarRequest(validador) {
    return (req, _res, next) => {
        try {
            req.body = validador(req.body);
            next();
        }
        catch (error) {
            const mensaje = error instanceof Error ? error.message : "Datos de entrada inválidos";
            next(new ErrorDominio(400, mensaje));
        }
    };
}
/**
 * Valida `req.params` sin mutar propiedades de solo lectura en Express 5,
 * guardando el valor tipado en `res.locals`.
 *
 * @param validador Función pura que valida `req.params`.
 * @param clave Clave en `res.locals` donde se almacenará el resultado.
 * @returns Middleware Express.
 */
export function validarParams(validador, clave) {
    return (req, res, next) => {
        try {
            res.locals[clave] = validador(req.params);
            next();
        }
        catch (error) {
            const mensaje = error instanceof Error ? error.message : "Parámetros inválidos";
            next(new ErrorDominio(400, mensaje));
        }
    };
}
/**
 * Valida `req.query` sin mutar el getter `req.query` de Express 5,
 * guardando el valor tipado en `res.locals`.
 *
 * @param validador Función pura que valida `req.query`.
 * @param clave Clave en `res.locals` donde se almacenará el resultado.
 * @returns Middleware Express.
 */
export function validarQuery(validador, clave) {
    return (req, res, next) => {
        try {
            res.locals[clave] = validador(req.query);
            next();
        }
        catch (error) {
            const mensaje = error instanceof Error ? error.message : "Parámetros de consulta inválidos";
            next(new ErrorDominio(400, mensaje));
        }
    };
}
