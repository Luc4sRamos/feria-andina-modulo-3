import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { RolUsuario, UsuarioAutenticado } from "../tipos/autenticacion";

/**
 * Obtiene el secreto JWT configurado en variables de entorno.
 */
function obtenerSecretoJwt(): string | null {
  const secreto = process.env.JWT_SECRET ?? process.env.AUTH_SECRET;
  if (!secreto || secreto.trim().length === 0) {
    return null;
  }
  return secreto;
}

/**
 * Verifica que un valor desconocido sea un entero positivo.
 */
function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

/**
 * Valida y normaliza el payload decodificado de un JWT en `UsuarioAutenticado`.
 */
function extraerUsuarioDePayload(payload: unknown): UsuarioAutenticado | null {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return null;
  }

  const registro = payload as Record<string, unknown>;
  const { id, rol, cooperativaId } = registro;

  if (!esEnteroPositivo(id)) {
    return null;
  }

  if (rol !== "comprador" && rol !== "cooperativa") {
    return null;
  }

  const rolValidado: RolUsuario = rol;

  if (rolValidado === "comprador") {
    if (cooperativaId !== undefined && cooperativaId !== null) {
      return null;
    }
    return { id, rol: "comprador", cooperativaId: null };
  }

  if (!esEnteroPositivo(cooperativaId)) {
    return null;
  }

  return { id, rol: "cooperativa", cooperativaId };
}

/**
 * Middleware de autenticación JWT Bearer.
 * Verifica la firma del token usando `jsonwebtoken` y valida el payload del usuario;
 * ante ausencia, expiración o token inválido responde `401 { error: "No autenticado" }`.
 *
 * @param req Petición HTTP entrante.
 * @param res Respuesta HTTP.
 * @param next Continuación hacia el siguiente middleware.
 */
export function autenticar(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const encabezado = req.headers.authorization;
  if (typeof encabezado !== "string") {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  const coincidencia = /^Bearer\s+(\S+)$/i.exec(encabezado.trim());
  if (!coincidencia) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  const secreto = obtenerSecretoJwt();
  if (!secreto) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  try {
    const payloadDecodificado = jwt.verify(coincidencia[1], secreto);
    const usuario = extraerUsuarioDePayload(payloadDecodificado);

    if (!usuario) {
      res.status(401).json({ error: "No autenticado" });
      return;
    }

    req.usuarioAutenticado = usuario;
    next();
  } catch {
    res.status(401).json({ error: "No autenticado" });
  }
}
