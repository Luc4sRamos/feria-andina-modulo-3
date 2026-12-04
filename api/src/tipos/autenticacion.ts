/** Roles de usuario soportados en Feria Andina. */
export type RolUsuario = "comprador" | "cooperativa";

/** Contexto del usuario autenticado extraído del token JWT. */
export interface UsuarioAutenticado {
  /** Identificador único del usuario. */
  id: number;
  /** Rol operativo dentro de la plataforma. */
  rol: RolUsuario;
  /** ID de la cooperativa asociada cuando `rol === "cooperativa"`, o `null` si es comprador. */
  cooperativaId: number | null;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Usuario autenticado inyectado por el middleware `autenticar`. */
      usuarioAutenticado?: UsuarioAutenticado;
    }
  }
}
