# API de Pedidos · Feria Andina

## Modelo de datos

Modelo relacional en PostgreSQL para soportar el MVP de Feria Andina (login simple de roles `cooperativa` y `comprador`, ABM de productos con stock, armado y confirmación de pedidos, gestión de estados y panel de ventas por producto y por mes).

### Relaciones entre tablas

| Tabla origen | Tabla destino | Cardinalidad | Clave foránea | Regla / Propósito |
|---|---|---|---|---|
| `usuarios` | `cooperativas` | N : 1 (opcional) | `usuarios.cooperativa_id` → `cooperativas.id` | Obligatoria cuando `rol = 'cooperativa'`; `NULL` cuando `rol = 'comprador'`. |
| `productos` | `cooperativas` | N : 1 | `productos.cooperativa_id` → `cooperativas.id` | Cada producto pertenece a una cooperativa que administra su ABM y stock. |
| `pedidos` | `usuarios` | N : 1 | `pedidos.comprador_id` → `usuarios.id` | Identifica al usuario con rol `comprador` que confirmó el pedido. |
| `pedidos` | `cooperativas` | N : 1 | `pedidos.cooperativa_id` → `cooperativas.id` | Asigna el pedido a una cooperativa para gestionar su estado (`recibido` → `preparado` → `entregado`). |
| `pedido_items` | `pedidos` | N : 1 | `pedido_items.pedido_id` → `pedidos.id` | Detalle de líneas del pedido (`ON DELETE CASCADE`). |
| `pedido_items` | `productos` | N : 1 | `pedido_items.producto_id` → `productos.id` | Referencia al producto vendido (`ON DELETE RESTRICT` para preservar historial de ventas). |

### Tablas

#### `cooperativas`
| Campo | Tipo (PostgreSQL) | Restricciones | Descripción |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Identificador único de la cooperativa. |
| `nombre` | `VARCHAR(120)` | `NOT NULL`, `UNIQUE` | Nombre comercial o institucional de la cooperativa. |
| `descripcion` | `TEXT` | `NULL` | Descripción breve de la cooperativa. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Fecha de alta. |

#### `usuarios`
| Campo | Tipo (PostgreSQL) | Restricciones | Descripción |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Identificador único del usuario. |
| `nombre` | `VARCHAR(120)` | `NOT NULL` | Nombre visible del usuario. |
| `email` | `VARCHAR(180)` | `NOT NULL`, `UNIQUE` | Correo electrónico usado para el login simple. |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash de la contraseña. |
| `rol` | `VARCHAR(20)` | `NOT NULL`, `CHECK (rol IN ('cooperativa', 'comprador'))` | Rol del usuario dentro de la plataforma. |
| `cooperativa_id` | `INTEGER` | `NULL`, `REFERENCES cooperativas(id)` | Vínculo con la cooperativa si `rol = 'cooperativa'` (validado con `CHECK ((rol = 'cooperativa' AND cooperativa_id IS NOT NULL) OR (rol = 'comprador' AND cooperativa_id IS NULL))`). |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Fecha de registro. |

#### `productos`
| Campo | Tipo (PostgreSQL) | Restricciones | Descripción |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Identificador único del producto. |
| `cooperativa_id` | `INTEGER` | `NOT NULL`, `REFERENCES cooperativas(id)` | Cooperativa dueña del producto. |
| `nombre` | `VARCHAR(150)` | `NOT NULL` | Nombre del producto. |
| `descripcion` | `TEXT` | `NULL` | Detalle o presentación del producto. |
| `precio` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (precio >= 0)` | Precio unitario vigente. |
| `stock` | `INTEGER` | `NOT NULL`, `CHECK (stock >= 0)` | Unidades disponibles en inventario. |
| `activo` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Permite baja lógica en ABM sin perder historial en `pedido_items`. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Fecha de creación. |
| `actualizado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Última modificación de datos o stock. |

#### `pedidos`
| Campo | Tipo (PostgreSQL) | Restricciones | Descripción |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Identificador único del pedido. |
| `comprador_id` | `INTEGER` | `NOT NULL`, `REFERENCES usuarios(id)` | Usuario comprador que arma y confirma el pedido. |
| `cooperativa_id` | `INTEGER` | `NOT NULL`, `REFERENCES cooperativas(id)` | Cooperativa responsable de preparar y entregar el pedido. |
| `estado` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'recibido'`, `CHECK (estado IN ('recibido', 'preparado', 'entregado'))` | Estado operativo gestionado por la cooperativa. |
| `total` | `NUMERIC(12, 2)` | `NOT NULL`, `CHECK (total >= 0)` | Importe total confirmado del pedido. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Fecha y hora de confirmación (base para agrupar ventas por mes). |
| `actualizado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Último cambio de estado. |

#### `pedido_items`
| Campo | Tipo (PostgreSQL) | Restricciones | Descripción |
|---|---|---|---|
| `id` | `SERIAL` | `PRIMARY KEY` | Identificador único de la línea del pedido. |
| `pedido_id` | `INTEGER` | `NOT NULL`, `REFERENCES pedidos(id) ON DELETE CASCADE` | Pedido al que pertenece el ítem. |
| `producto_id` | `INTEGER` | `NOT NULL`, `REFERENCES productos(id) ON DELETE RESTRICT` | Producto incluido en el pedido. |
| `cantidad` | `INTEGER` | `NOT NULL`, `CHECK (cantidad > 0)` | Cantidad solicitada (descontada de `productos.stock` al confirmar). |
| `precio_unitario` | `NUMERIC(10, 2)` | `NOT NULL`, `CHECK (precio_unitario >= 0)` | Snapshot del precio del producto al momento de confirmar el pedido (asegura consistencia del panel de ventas aunque luego cambie el precio en el ABM). |
| `subtotal` | `NUMERIC(12, 2)` | `NOT NULL`, `CHECK (subtotal >= 0)` | Importe de la línea (`cantidad * precio_unitario`). |

> Constraint recomendada en `pedido_items`: `UNIQUE (pedido_id, producto_id)` para evitar filas duplicadas del mismo producto dentro de un mismo pedido.

### Cobertura del MVP

- **Login simple con dos roles**: resuelto mediante `usuarios.email`, `usuarios.password_hash`, `usuarios.rol` y `usuarios.cooperativa_id`.
- **ABM de productos con stock**: `productos` soporta alta, modificación, baja lógica (`activo = FALSE`) y control de inventario (`stock >= 0`).
- **Armado y confirmación de pedido**: el comprador arma el carrito en el front (Redux) y al confirmar crea un registro en `pedidos` + `pedido_items`, validando y descontando `productos.stock`.
- **Gestión de estados por la cooperativa**: `pedidos.estado` restringido a `'recibido'`, `'preparado'` y `'entregado'`, asociado a `pedidos.cooperativa_id`.
- **Panel de ventas por producto y por mes**: agregación directa uniendo `pedido_items` y `pedidos` filtrados por `cooperativa_id`, agrupando por `pedido_items.producto_id` y `DATE_TRUNC('month', pedidos.creado_en)` usando `pedido_items.precio_unitario` y `pedido_items.cantidad`.


## Contrato REST · Pedidos

Contrato mínimo del MVP para `pedidos` (sin pagos ni envíos). Todos los endpoints requieren sesión autenticada y devuelven errores con formato `{ "error": string }`.

| Método | Ruta | Body de ejemplo | Respuesta exitosa | Errores (`HTTP` + `{ error: string }`) |
|---|---|---|---|---|
| `POST` | `/api/pedidos` | `{ "cooperativaId": 1, "items": [{ "productoId": 10, "cantidad": 2 }] }` | `201 Created`: `{ "id": 15, "compradorId": 4, "cooperativaId": 1, "estado": "recibido", "total": 2500, "creadoEn": "2026-12-03T22:30:00Z", "items": [{ "productoId": 10, "cantidad": 2, "precioUnitario": 1250, "subtotal": 2500 }] }` | `400` `{ "error": "El pedido debe incluir al menos un producto con cantidad mayor a 0" }`<br>`401` `{ "error": "No autenticado" }`<br>`403` `{ "error": "Solo un comprador puede confirmar pedidos" }`<br>`404` `{ "error": "Cooperativa o producto no encontrado" }`<br>`409` `{ "error": "Stock insuficiente para el producto solicitado" }` |
| `GET` | `/api/pedidos` | `—` *(query opcional: `?estado=recibido\|preparado\|entregado`)* | `200 OK`: `[{ "id": 15, "compradorId": 4, "cooperativaId": 1, "estado": "recibido", "total": 2500, "creadoEn": "2026-12-03T22:30:00Z" }]` *(filtra por `compradorId` o `cooperativaId` según el rol)* | `400` `{ "error": "Estado de filtro inválido" }`<br>`401` `{ "error": "No autenticado" }` |
| `GET` | `/api/pedidos/:id` | `—` | `200 OK`: `{ "id": 15, "compradorId": 4, "cooperativaId": 1, "estado": "recibido", "total": 2500, "creadoEn": "2026-12-03T22:30:00Z", "actualizadoEn": "2026-12-03T22:30:00Z", "items": [{ "productoId": 10, "nombre": "Miel andina", "cantidad": 2, "precioUnitario": 1250, "subtotal": 2500 }] }` | `400` `{ "error": "ID de pedido inválido" }`<br>`401` `{ "error": "No autenticado" }`<br>`403` `{ "error": "No tenés permiso para ver este pedido" }`<br>`404` `{ "error": "Pedido no encontrado" }` |
| `PATCH` | `/api/pedidos/:id/estado` | `{ "estado": "preparado" }` | `200 OK`: `{ "id": 15, "estado": "preparado", "actualizadoEn": "2026-12-03T22:45:00Z" }` | `400` `{ "error": "Estado inválido. Valores permitidos: recibido, preparado, entregado" }`<br>`401` `{ "error": "No autenticado" }`<br>`403` `{ "error": "Solo la cooperativa del pedido puede cambiar su estado" }`<br>`404` `{ "error": "Pedido no encontrado" }`<br>`409` `{ "error": "Transición de estado no permitida" }` |


## Estructura de Carpetas

Planificación de la arquitectura backend en `/api` (Node + Express + PostgreSQL + TypeScript estricto) alineada con `AGENTS.md`, el modelo de datos y el contrato REST de pedidos. Replica la convención `src/` + `test/` utilizada en `/web`, usa nombres del dominio en español (`pedido`, `producto`, `cooperativa`) y valida los tests con **Vitest** y **Supertest**.

### Árbol propuesto (`/api`)

```text
api/
├── package.json                          # Scripts (test con vitest, lint) y deps de test (vitest, supertest)
├── tsconfig.json                         # strict: true, noImplicitAny: true (sin `any`)
├── src/
│   ├── app.ts                            # Instancia de Express (exportada para Supertest), JSON parser, rutas y manejarErrores
│   ├── server.ts                         # Arranque del servidor HTTP leyendo puerto desde variables de entorno
│   ├── config/
│   │   └── baseDatos.ts                  # Pool de PostgreSQL y helper de transacciones (BEGIN / COMMIT / ROLLBACK)
│   ├── tipos/
│   │   ├── autenticacion.ts              # Tipos de usuario autenticado (id, rol, cooperativaId) y extensión de Request
│   │   └── pedido.ts                     # Tipos estrictos de Pedido, ItemPedido, EstadoPedido y DTOs del contrato
│   ├── middlewares/
│   │   ├── autenticar.ts                 # Valida sesión/token -> 401 { error: "No autenticado" }
│   │   ├── requerirRol.ts                # Verifica rol ('comprador' | 'cooperativa') -> 403
│   │   ├── validarRequest.ts             # Ejecuta validaciones de body/params/query -> 400
│   │   └── manejarErrores.ts             # Traduce errores de dominio (400/403/404/409) y fallos inesperados (500) a { error: string }
│   ├── validaciones/
│   │   └── pedidoValidaciones.ts         # Reglas en TS puro para POST /pedidos, GET ?estado=, :id numérico y PATCH /:id/estado
│   ├── rutas/
│   │   ├── index.ts                      # Router /api (monta /pedidos y futuros recursos MVP: /auth, /productos, /ventas)
│   │   └── pedidoRutas.ts                # Define POST /, GET /, GET /:id y PATCH /:id/estado con sus middlewares
│   ├── controladores/
│   │   └── pedidoControlador.ts          # Extrae datos tipados de req/res, invoca pedidoServicio y devuelve status HTTP
│   ├── servicios/
│   │   └── pedidoServicio.ts             # Lógica de negocio: validación de stock/activos, cálculo de precios/total y transición de estados
│   └── repositorios/
│       └── pedidoRepositorio.ts          # Consultas SQL parametrizadas y bloqueo/descuento de stock en transacción
└── test/
    ├── integracion/
    │   └── pedidos.test.ts               # Pruebas HTTP con Vitest + Supertest sobre src/app.ts (201, 200, 400, 401, 403, 404, 409)
    └── unitarias/
        ├── pedidoServicio.test.ts        # Pruebas con Vitest: cálculo de total, stock insuficiente y transición de estados
        └── pedidoValidaciones.test.ts    # Pruebas con Vitest de validadores de entrada
```

### Responsabilidades por capa y flujo de una petición

`Ruta (rutas/)` → `Autenticación / Rol / Validación (middlewares/ + validaciones/)` → `Controlador (controladores/)` → `Servicio (servicios/)` → `Repositorio SQL (repositorios/)` → `PostgreSQL` *(y ante cualquier error, `manejarErrores` responde `{ error: string }`)*.

| Carpeta | Responsabilidad | Regla / Restricción (`AGENTS.md` y contrato) |
|---|---|---|
| `src/rutas/` | Mapear método HTTP + URL hacia middlewares y controladores. | Solo enrutamiento bajo `/api/pedidos` (`POST`, `GET`, `GET /:id`, `PATCH /:id/estado`). |
| `src/middlewares/` | Cortes transversales: sesión (`401`), rol (`403`), validación (`400`) y manejo centralizado de errores. | Garantiza el formato uniforme `{ "error": string }` en todas las respuestas de error. |
| `src/validaciones/` | Verificar tipos, campos requeridos y valores permitidos en `body`, `params` y `query`. | TypeScript estricto sin `any` ni dependencias externas de validación no autorizadas. |
| `src/controladores/` | Adaptar la capa HTTP (`req`/`res`) y delegar al servicio sin lógica de negocio ni SQL. | Toma `compradorId` y `cooperativaId` exclusivamente de `req` autenticado, nunca del `body`. |
| `src/servicios/` | Aplicar reglas del dominio: cálculo de `precioUnitario`/`total`, validación de pertenencia y transiciones `recibido` → `preparado` → `entregado`. | Lanzar errores de dominio tipados (`403`, `404`, `409`) con mensajes alineados al contrato. |
| `src/repositorios/` | Ejecutar queries parametrizadas y transacciones en PostgreSQL (`pedidos`, `pedido_items`, `productos`, `cooperativas`). | Descuento atómico de `productos.stock` en `POST /api/pedidos` verificando `activo = TRUE` y `stock >= cantidad`. |
| `src/tipos/` y `src/config/` | Contratos TypeScript internos y configuración del pool PostgreSQL por variables de entorno. | No usar `any`; prohibido leer o modificar archivos `.env`. |
| `test/` | Pruebas unitarias (`Vitest`) y de integración HTTP (`Vitest + Supertest` sobre `src/app.ts`) en carpeta inherente a `test`. | Cubrir casos felices y todos los códigos de error del contrato; ejecutables con `npm test`. |


## Endpoint: Ejemplo

Implementación de referencia para **`POST /api/pedidos`** (confirmación de pedido con validación y descuento atómico de stock), pensada como plantilla para futuros endpoints del proyecto. Respeta el contrato REST de este documento, la arquitectura definida en `## Estructura de Carpetas` y las convenciones de `AGENTS.md` (TypeScript estricto sin `any`, nombres en español, JSDoc y tests con Vitest + Supertest).

### 1. Tipos (`api/src/tipos/pedido.ts`)

```ts
/** Estados operativos permitidos para un pedido. */
export type EstadoPedido = "recibido" | "preparado" | "entregado";

/** Ítem enviado en el body de `POST /api/pedidos`. */
export interface ItemPedidoEntrada {
  /** Identificador del producto a comprar. */
  productoId: number;
  /** Cantidad solicitada (entero mayor a 0). */
  cantidad: number;
}

/** Cuerpo esperado en `POST /api/pedidos`. */
export interface CrearPedidoBody {
  /** Cooperativa a la que pertenecen los productos del pedido. */
  cooperativaId: number;
  /** Lista no vacía de productos solicitados. */
  items: readonly ItemPedidoEntrada[];
}

/** Ítem confirmado devuelto en la respuesta de `POST /api/pedidos`. */
export interface ItemPedidoCreado {
  productoId: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

/** Respuesta exitosa (`201 Created`) de `POST /api/pedidos`. */
export interface PedidoCreadoRespuesta {
  id: number;
  compradorId: number;
  cooperativaId: number;
  estado: EstadoPedido;
  total: number;
  creadoEn: string;
  items: ItemPedidoCreado[];
}
```

### 2. Validación (`api/src/validaciones/pedidoValidaciones.ts`)

```ts
import type { CrearPedidoBody, ItemPedidoEntrada } from "../tipos/pedido";

/**
 * Verifica si un valor desconocido es un número entero positivo.
 *
 * @param valor Valor a inspeccionar.
 * @returns `true` cuando es entero y mayor a 0.
 */
function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

/**
 * Valida y normaliza el cuerpo de entrada para `POST /api/pedidos`.
 *
 * @param body Cuerpo recibido en la petición HTTP.
 * @returns Datos tipados y validados para crear el pedido.
 * @throws {Error} Si faltan campos, hay cantidades <= 0 o productos repetidos.
 */
export function validarCrearPedido(body: unknown): CrearPedidoBody {
  if (typeof body !== "object" || body === null) {
    throw new Error("El pedido debe incluir al menos un producto con cantidad mayor a 0");
  }

  const { cooperativaId, items } = body as Record<string, unknown>;
  if (!esEnteroPositivo(cooperativaId) || !Array.isArray(items) || items.length === 0) {
    throw new Error("El pedido debe incluir al menos un producto con cantidad mayor a 0");
  }

  const productosVistos = new Set<number>();
  const itemsValidados: ItemPedidoEntrada[] = [];

  for (const item of items) {
    if (typeof item !== "object" || item === null) {
      throw new Error("El pedido debe incluir al menos un producto con cantidad mayor a 0");
    }

    const { productoId, cantidad } = item as Record<string, unknown>;
    if (!esEnteroPositivo(productoId) || !esEnteroPositivo(cantidad) || productosVistos.has(productoId)) {
      throw new Error("El pedido debe incluir al menos un producto con cantidad mayor a 0");
    }

    productosVistos.add(productoId);
    itemsValidados.push({ productoId, cantidad });
  }

  return { cooperativaId, items: itemsValidados };
}
```

### 3. Repositorio SQL (`api/src/repositorios/pedidoRepositorio.ts`)

```ts
import type { PoolClient } from "pg";
import type { ItemPedidoCreado, ItemPedidoEntrada, PedidoCreadoRespuesta } from "../tipos/pedido";
import { ejecutarEnTransaccion } from "../config/baseDatos";

/** Fila mínima de producto obtenida con bloqueo de escritura. */
interface ProductoParaPedido {
  id: number;
  precio: number;
  stock: number;
}

/** Error de dominio con código HTTP asociado para el middleware `manejarErrores`. */
export class ErrorDominio extends Error {
  public readonly statusCode: number;

  constructor(statusCode: number, mensaje: string) {
    super(mensaje);
    this.statusCode = statusCode;
  }
}

/**
 * Verifica la existencia de la cooperativa, bloquea productos activos, valida stock
 * y persiste `pedidos` + `pedido_items` de forma atómica en PostgreSQL.
 *
 * @param compradorId ID del usuario comprador autenticado.
 * @param cooperativaId ID de la cooperativa destinataria.
 * @param items Productos y cantidades validadas.
 * @returns Pedido creado con su detalle e importes calculados.
 */
export async function crearPedidoConStock(
  compradorId: number,
  cooperativaId: number,
  items: readonly ItemPedidoEntrada[],
): Promise<PedidoCreadoRespuesta> {
  return ejecutarEnTransaccion(async (cliente: PoolClient) => {
    const coopRes = await cliente.query<{ id: number }>(
      "SELECT id FROM cooperativas WHERE id = $1",
      [cooperativaId],
    );
    if (coopRes.rowCount === 0) {
      throw new ErrorDominio(404, "Cooperativa o producto no encontrado");
    }

    const idsProductos = items.map((item) => item.productoId);
    const prodRes = await cliente.query<ProductoParaPedido>(
      `SELECT id, precio::float8 AS precio, stock
       FROM productos
       WHERE cooperativa_id = $1 AND activo = TRUE AND id = ANY($2::int[])
       FOR UPDATE`,
      [cooperativaId, idsProductos],
    );

    const productosPorId = new Map<number, ProductoParaPedido>(
      prodRes.rows.map((fila) => [fila.id, fila]),
    );

    const itemsCalculados: ItemPedidoCreado[] = [];
    let total = 0;

    for (const item of items) {
      const producto = productosPorId.get(item.productoId);
      if (!producto) {
        throw new ErrorDominio(404, "Cooperativa o producto no encontrado");
      }
      if (producto.stock < item.cantidad) {
        throw new ErrorDominio(409, "Stock insuficiente para el producto solicitado");
      }

      const subtotal = Math.round((producto.precio * item.cantidad + Number.EPSILON) * 100) / 100;
      total = Math.round((total + subtotal + Number.EPSILON) * 100) / 100;
      itemsCalculados.push({
        productoId: item.productoId,
        cantidad: item.cantidad,
        precioUnitario: producto.precio,
        subtotal,
      });

      await cliente.query(
        "UPDATE productos SET stock = stock - $1, actualizado_en = NOW() WHERE id = $2",
        [item.cantidad, item.productoId],
      );
    }

    const pedidoRes = await cliente.query<{ id: number; creadoEn: string }>(
      `INSERT INTO pedidos (comprador_id, cooperativa_id, estado, total)
       VALUES ($1, $2, 'recibido', $3)
       RETURNING id, creado_en AS "creadoEn"`,
      [compradorId, cooperativaId, total],
    );

    const pedido = pedidoRes.rows[0];
    for (const item of itemsCalculados) {
      await cliente.query(
        `INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [pedido.id, item.productoId, item.cantidad, item.precioUnitario, item.subtotal],
      );
    }

    return {
      id: pedido.id,
      compradorId,
      cooperativaId,
      estado: "recibido",
      total,
      creadoEn: new Date(pedido.creadoEn).toISOString(),
      items: itemsCalculados,
    };
  });
}
```

### 4. Servicio (`api/src/servicios/pedidoServicio.ts`)

```ts
import type { CrearPedidoBody, PedidoCreadoRespuesta } from "../tipos/pedido";
import type { UsuarioAutenticado } from "../tipos/autenticacion";
import { crearPedidoConStock, ErrorDominio } from "../repositorios/pedidoRepositorio";

/**
 * Orquesta la confirmación de un pedido para un usuario con rol `comprador`.
 *
 * @param usuario Usuario autenticado que realiza la solicitud.
 * @param datos Cuerpo validado del pedido.
 * @returns Pedido confirmado con su detalle e importes calculados en servidor.
 * @throws {ErrorDominio} 403 si el rol no es `comprador`, 404 si falta cooperativa/producto o 409 por falta de stock.
 */
export async function confirmarPedido(
  usuario: UsuarioAutenticado,
  datos: CrearPedidoBody,
): Promise<PedidoCreadoRespuesta> {
  if (usuario.rol !== "comprador") {
    throw new ErrorDominio(403, "Solo un comprador puede confirmar pedidos");
  }

  return crearPedidoConStock(usuario.id, datos.cooperativaId, datos.items);
}
```

### 5. Controlador (`api/src/controladores/pedidoControlador.ts`)

```ts
import type { NextFunction, Request, Response } from "express";
import type { CrearPedidoBody } from "../tipos/pedido";
import { confirmarPedido } from "../servicios/pedidoServicio";

/**
 * Controlador HTTP para `POST /api/pedidos`.
 * Toma el usuario autenticado y los datos ya validados, y responde `201 Created`.
 *
 * @param req Petición Express con `usuarioAutenticado` y body validado.
 * @param res Respuesta Express.
 * @param next Delegación de errores al middleware `manejarErrores`.
 */
export async function crearPedidoControlador(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const usuario = req.usuarioAutenticado;
    if (!usuario) {
      res.status(401).json({ error: "No autenticado" });
      return;
    }

    const datos = req.body as CrearPedidoBody;
    const pedidoCreado = await confirmarPedido(usuario, datos);
    res.status(201).json(pedidoCreado);
  } catch (error: unknown) {
    next(error);
  }
}
```

### 6. Rutas (`api/src/rutas/pedidoRutas.ts`)

```ts
import { Router } from "express";
import { autenticar } from "../middlewares/autenticar";
import { requerirRol } from "../middlewares/requerirRol";
import { validarRequest } from "../middlewares/validarRequest";
import { validarCrearPedido } from "../validaciones/pedidoValidaciones";
import { crearPedidoControlador } from "../controladores/pedidoControlador";

/** Enrutador de recursos bajo `/api/pedidos`. */
export const pedidoRutas = Router();

pedidoRutas.post(
  "/",
  autenticar,
  requerirRol("comprador", "Solo un comprador puede confirmar pedidos"),
  validarRequest(validarCrearPedido),
  crearPedidoControlador,
);
```

### 7. Test de integración (`api/test/integracion/pedidos.test.ts`)

```ts
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { app } from "../../src/app";
import * as pedidoRepositorio from "../../src/repositorios/pedidoRepositorio";
import { ErrorDominio } from "../../src/repositorios/pedidoRepositorio";

describe("POST /api/pedidos", () => {
  it("devuelve 201 cuando el comprador confirma un pedido con stock suficiente", async () => {
    vi.spyOn(pedidoRepositorio, "crearPedidoConStock").mockResolvedValueOnce({
      id: 15,
      compradorId: 4,
      cooperativaId: 1,
      estado: "recibido",
      total: 2500,
      creadoEn: "2026-12-03T22:30:00.000Z",
      items: [{ productoId: 10, cantidad: 2, precioUnitario: 1250, subtotal: 2500 }],
    });

    const respuesta = await request(app)
      .post("/api/pedidos")
      .set("Authorization", "Bearer token-comprador-valido")
      .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 2 }] });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.estado).toBe("recibido");
    expect(respuesta.body.total).toBe(2500);
  });

  it("devuelve 400 cuando el pedido no tiene ítems válidos", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .set("Authorization", "Bearer token-comprador-valido")
      .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 0 }] });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({
      error: "El pedido debe incluir al menos un producto con cantidad mayor a 0",
    });
  });

  it("devuelve 401 cuando falta autenticación", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 2 }] });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ error: "No autenticado" });
  });

  it("devuelve 403 cuando el rol autenticado es cooperativa", async () => {
    const respuesta = await request(app)
      .post("/api/pedidos")
      .set("Authorization", "Bearer token-cooperativa-valido")
      .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 2 }] });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body).toEqual({ error: "Solo un comprador puede confirmar pedidos" });
  });

  it("devuelve 409 cuando el stock es insuficiente", async () => {
    vi.spyOn(pedidoRepositorio, "crearPedidoConStock").mockRejectedValueOnce(
      new ErrorDominio(409, "Stock insuficiente para el producto solicitado"),
    );

    const respuesta = await request(app)
      .post("/api/pedidos")
      .set("Authorization", "Bearer token-comprador-valido")
      .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 99 }] });

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({
      error: "Stock insuficiente para el producto solicitado",
    });
  });
});
```


## Tests

Estrategia de pruebas con **Vitest** (unitarias) y **Vitest + Supertest** (integración HTTP sobre `src/app.ts`) para cubrir todos los contratos de `## Contrato REST · Pedidos`.

### 1. Validaciones necesarias por endpoint del contrato

| Endpoint | Validaciones obligatorias (entrada, auth, dominio y salida) | Códigos a verificar |
|---|---|---|
| `POST /api/pedidos` | - Sesión autenticada válida (`autenticar`).<br>- Rol exclusivo `comprador` (`requerirRol`).<br>- Body es objeto JSON válido con `cooperativaId` entero `> 0` y `items` array no vacío.<br>- Cada ítem tiene `productoId` entero `> 0`, `cantidad` entero `> 0` y sin `productoId` repetidos.<br>- `cooperativaId` existente y cada `productoId` existente, `activo = TRUE` y perteneciente a `cooperativaId`.<br>- `productos.stock >= item.cantidad` para todos los ítems.<br>- `compradorId` tomado de la sesión (ignorar si viene en body), `estado = "recibido"`, precios/totales calculados en servidor y descuento atómico de stock. | `201`, `400`, `401`, `403`, `404`, `409` |
| `GET /api/pedidos` | - Sesión autenticada válida (`autenticar`).<br>- Query opcional `estado`: si se envía, debe ser string único dentro de `'recibido' \| 'preparado' \| 'entregado'`.<br>- Filtrado estricto según rol: `comprador` solo ve sus pedidos (`compradorId`); `cooperativa` solo ve pedidos de su `cooperativaId`.<br>- Si no hay resultados, responde arreglo vacío `[]` (no `404`). | `200`, `400`, `401` |
| `GET /api/pedidos/:id` | - Sesión autenticada válida (`autenticar`).<br>- Parámetro `:id` debe ser entero positivo (`> 0`).<br>- Pedido existente en base de datos.<br>- Autorización sobre el recurso: solo el `compradorId` dueño o la `cooperativaId` destinataria pueden consultarlo.<br>- Respuesta incluye `items` con `productoId`, `nombre`, `cantidad`, `precioUnitario`, `subtotal`, `creadoEn` y `actualizadoEn`. | `200`, `400`, `401`, `403`, `404` |
| `PATCH /api/pedidos/:id/estado` | - Sesión autenticada válida (`autenticar`).<br>- Rol exclusivo `cooperativa`.<br>- Parámetro `:id` entero positivo (`> 0`).<br>- Body contiene `estado` dentro de `'recibido' \| 'preparado' \| 'entregado'`.<br>- Pedido existente y perteneciente a la `cooperativaId` del usuario autenticado.<br>- Transición secuencial válida únicamente: `recibido` → `preparado` y `preparado` → `entregado`.<br>- Actualización de `actualizadoEn` al persistir el cambio. | `200`, `400`, `401`, `403`, `404`, `409` |

### 2. Casos borde a contemplar

1. **Rollback en pedido multi-ítem con stock insuficiente parcial**: si el ítem 1 tiene stock suficiente pero el ítem 2 falla por `stock < cantidad`, la transacción debe hacer `ROLLBACK` completo (sin crear registro en `pedidos` ni descontar stock del ítem 1).
2. **Concurrencia sobre las últimas unidades (`FOR UPDATE`)**: dos `POST /api/pedidos` simultáneos por el stock restante de un mismo producto; solo uno debe responder `201` y el segundo `409` sin dejar `stock < 0`.
3. **Ítems duplicados en un mismo pedido**: `items: [{ productoId: 10, cantidad: 1 }, { productoId: 10, cantidad: 2 }]` debe rechazarse con `400` antes de llegar al constraint `UNIQUE (pedido_id, producto_id)` en PostgreSQL.
4. **Producto inactivo (`activo = FALSE`) o de otra cooperativa**: aunque el `productoId` exista con stock en otra cooperativa o dado de baja lógica, `POST /api/pedidos` debe devolver `404` (`Cooperativa o producto no encontrado`).
5. **Tipos malformados en JSON y parámetros**: `body` vacío/`null`/array, `cooperativaId: "1"` (string), `cantidad: 1.5` (decimal), `cantidad: -2`, o `:id` en ruta como `abc`, `0`, `-5` o `1.2` (`400`).
6. **Manipulación de campos sensibles en el cliente**: si el comprador envía `compradorId` de otro usuario, `estado: "entregado"` o `precioUnitario: 1` en `POST /api/pedidos`, el backend debe ignorarlos y usar la sesión y `productos.precio`.
7. **Precisión de punto flotante**: precios decimales (ej. `19.99 * 3`) deben calcular `subtotal` y `total` redondeados a 2 decimales (`59.97`) sin errores binarios (`59.97000000000001`).
8. **Aislamiento entre usuarios y cooperativas (IDOR)**:
   - Un comprador B no puede consultar `GET /api/pedidos/:id` de un comprador A (`403`).
   - Una cooperativa B no puede ver (`GET /:id`) ni cambiar el estado (`PATCH /:id/estado`) de un pedido de la cooperativa A (`403`).
9. **Orden de validación `404` vs `403` en `:id`**: cuando una cooperativa autenticada intenta `PATCH /api/pedidos/9999/estado` sobre un ID inexistente, debe devolver `404` antes de evaluar pertenencia de `cooperativaId`.
10. **Transiciones inválidas en `PATCH /api/pedidos/:id/estado`**: salto `recibido` → `entregado`, retroceso `preparado` → `recibido` / `entregado` → `preparado`, o reenvío del mismo estado (`preparado` → `preparado`) deben devolver `409`.
11. **Query string repetido en `GET /api/pedidos`**: `?estado=recibido&estado=preparado` (Express lo parsea como `string[]`) debe responder `400` (`Estado de filtro inválido`).

### 3. Análisis de los tests en `## Endpoint: Ejemplo`

Evaluación sobre el bloque `api/test/integracion/pedidos.test.ts` incluido en `## Endpoint: Ejemplo`:

#### Qué es correcto
- **Herramientas adecuadas**: usa `Vitest` (`describe`, `it`, `expect`, `vi`) junto con `Supertest` (`request(app)`) sin abrir puerto HTTP real.
- **Fidelidad al contrato**: verifica los códigos `201`, `400`, `401`, `403` y `409` y comprueba el formato exacto `{ error: string }` con los mensajes definidos en `## Contrato REST · Pedidos`.
- **Cobertura de middleware de seguridad**: prueba ausencia de autenticación (`401`) y rechazo por rol `cooperativa` (`403`).

#### Brechas y mejoras necesarias antes de llevarlos a producción
1. **Falta limpieza de spies (`afterEach`)**: no invoca `vi.restoreAllMocks()` entre tests; si un mock o test falla o cambia el orden, puede contaminar casos posteriores.
2. **Falta test del caso `404`**: el contrato de `POST /api/pedidos` define `404` (`Cooperativa o producto no encontrado`), pero `## Endpoint: Ejemplo` no incluye un test para cooperativa inexistente, producto inactivo o producto de otra cooperativa.
3. **Mockear `crearPedidoConStock` oculta la lógica crítica del repositorio**: al espiar `pedidoRepositorio.crearPedidoConStock`, el test de integración no ejercita la transacción SQL, el cálculo de `total`/`subtotal`, el bloqueo `FOR UPDATE`, el rollback parcial ni el `stock < cantidad` real. Debe complementarse con tests unitarios/de repositorio (`pedidoRepositorio.test.ts` contra PostgreSQL de pruebas o `PoolClient` mockeado) que validen la lógica de stock y transacción.
4. **Dependencia implícita del middleware `autenticar`**: los tests envían `Bearer token-comprador-valido` y `Bearer token-cooperativa-valido` asumiendo que `autenticar` los reconoce; en la implementación real de `/api/test` conviene explicitar un helper o mock de sesión/JWT para que la suite sea autocontenida.
5. **Aserciones incompletas en `201` y falta de casos `400` borde**: el caso `201` solo verifica `status`, `estado` y `total` (conviene validar también `compradorId`, `cooperativaId`, `creadoEn` e `items`), y los casos `400` deberían cubrir `items: []`, `productoId` duplicado y body malformado.
