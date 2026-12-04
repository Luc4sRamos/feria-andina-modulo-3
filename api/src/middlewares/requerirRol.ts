import type { NextFunction, Request, Response } from "express";
import type { RolUsuario } from "../tipos/autenticacion";

/**
 * Crea un middleware que restringe el acceso a un rol específico.
 * Responde `401` si no hay sesión autenticada y `403` si el rol no coincide.
 *
 * @param rolPermitido Rol requerido para continuar.
 * @param mensajeError Mensaje devuelto en `{ error }` ante un `403`.
 * @returns Middleware Express.
 */
export function requerirRol(
  rolPermitido: RolUsuario,
  mensajeError: string,
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    const usuario = req.usuarioAutenticado;
    if (!usuario) {
      res.status(401).json({ error: "No autenticado" });
      return;
    }

    if (usuario.rol !== rolPermitido) {
      res.status(403).json({ error: mensajeError });
      return;
    }

    next();
  };
}
