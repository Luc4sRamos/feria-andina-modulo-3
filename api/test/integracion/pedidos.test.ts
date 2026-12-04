import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../../src/app";
import type { ProductoFila } from "../../src/config/baseDatos";
import type { UsuarioAutenticado } from "../../src/tipos/autenticacion";

const SECRETO_TEST = "secreto-jwt-pruebas-feria-andina";

const RUTA_DATA_ORIGINAL = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../data",
);

function firmarToken(usuario: UsuarioAutenticado): string {
  return jwt.sign(usuario, SECRETO_TEST, { expiresIn: "1h" });
}

const TOKEN_COMPRADOR_A = firmarToken({
  id: 4,
  rol: "comprador",
  cooperativaId: null,
});

const TOKEN_COMPRADOR_B = firmarToken({
  id: 5,
  rol: "comprador",
  cooperativaId: null,
});

const TOKEN_COOPERATIVA_A = firmarToken({
  id: 1,
  rol: "cooperativa",
  cooperativaId: 1,
});

const TOKEN_COOPERATIVA_B = firmarToken({
  id: 2,
  rol: "cooperativa",
  cooperativaId: 2,
});

describe("API de Pedidos (/api/pedidos)", () => {
  let directorioTemporal = "";
  let dataDirAnterior: string | undefined;
  let jwtSecretAnterior: string | undefined;

  beforeEach(async () => {
    dataDirAnterior = process.env.DATA_DIR;
    jwtSecretAnterior = process.env.JWT_SECRET;
    directorioTemporal = await mkdtemp(
      path.join(os.tmpdir(), "feria-andina-int-"),
    );
    await cp(RUTA_DATA_ORIGINAL, directorioTemporal, { recursive: true });
    process.env.DATA_DIR = directorioTemporal;
    process.env.JWT_SECRET = SECRETO_TEST;
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (dataDirAnterior === undefined) {
      delete process.env.DATA_DIR;
    } else {
      process.env.DATA_DIR = dataDirAnterior;
    }
    if (jwtSecretAnterior === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = jwtSecretAnterior;
    }
    if (directorioTemporal) {
      await rm(directorioTemporal, { recursive: true, force: true });
    }
  });

  describe("POST /api/pedidos", () => {
    it("devuelve 201 cuando el comprador confirma un pedido e ignora campos sensibles del body", async () => {
      const respuesta = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({
          cooperativaId: 1,
          compradorId: 999,
          estado: "entregado",
          items: [{ productoId: 10, cantidad: 2, precioUnitario: 1 }],
        });

      expect(respuesta.status).toBe(201);
      expect(respuesta.body).toMatchObject({
        compradorId: 4,
        cooperativaId: 1,
        estado: "recibido",
        total: 2500,
        items: [
          {
            productoId: 10,
            cantidad: 2,
            precioUnitario: 1250,
            subtotal: 2500,
          },
        ],
      });
      expect(typeof respuesta.body.id).toBe("number");
      expect(typeof respuesta.body.creadoEn).toBe("string");

      const productos = JSON.parse(
        await readFile(path.join(directorioTemporal, "productos.json"), "utf8"),
      ) as ProductoFila[];
      expect(productos.find((p) => p.id === 10)?.stock).toBe(18);
    });

    it("devuelve 400 cuando el pedido tiene ítems inválidos, vacíos, duplicados o JSON malformado", async () => {
      const resCantidadCero = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 0 }] });

      expect(resCantidadCero.status).toBe(400);
      expect(resCantidadCero.body).toEqual({
        error:
          "El pedido debe incluir al menos un producto con cantidad mayor a 0",
      });

      const resItemsVacios = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({ cooperativaId: 1, items: [] });
      expect(resItemsVacios.status).toBe(400);

      const resDuplicados = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({
          cooperativaId: 1,
          items: [
            { productoId: 10, cantidad: 1 },
            { productoId: 10, cantidad: 2 },
          ],
        });
      expect(resDuplicados.status).toBe(400);

      const resJsonMalformado = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .set("Content-Type", "application/json")
        .send("{malformado");
      expect(resJsonMalformado.status).toBe(400);
      expect(resJsonMalformado.body).toEqual({ error: "JSON inválido" });
    });

    it("devuelve 401 cuando falta el token o es inválido/expirado", async () => {
      const sinToken = await request(app)
        .post("/api/pedidos")
        .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 2 }] });

      expect(sinToken.status).toBe(401);
      expect(sinToken.body).toEqual({ error: "No autenticado" });

      const tokenInvalido = await request(app)
        .post("/api/pedidos")
        .set("Authorization", "Bearer token-falso")
        .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 2 }] });

      expect(tokenInvalido.status).toBe(401);
      expect(tokenInvalido.body).toEqual({ error: "No autenticado" });
    });

    it("devuelve 403 cuando el rol autenticado es cooperativa", async () => {
      const respuesta = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 2 }] });

      expect(respuesta.status).toBe(403);
      expect(respuesta.body).toEqual({
        error: "Solo un comprador puede confirmar pedidos",
      });
    });

    it("devuelve 404 cuando la cooperativa o producto no existe, está inactivo o es de otra cooperativa", async () => {
      const resCoopInexistente = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({ cooperativaId: 999, items: [{ productoId: 10, cantidad: 1 }] });

      expect(resCoopInexistente.status).toBe(404);
      expect(resCoopInexistente.body).toEqual({
        error: "Cooperativa o producto no encontrado",
      });

      const resProductoInactivo = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({ cooperativaId: 1, items: [{ productoId: 13, cantidad: 1 }] });

      expect(resProductoInactivo.status).toBe(404);
      expect(resProductoInactivo.body).toEqual({
        error: "Cooperativa o producto no encontrado",
      });
    });

    it("devuelve 409 cuando el stock es insuficiente", async () => {
      const respuesta = await request(app)
        .post("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({ cooperativaId: 1, items: [{ productoId: 10, cantidad: 99 }] });

      expect(respuesta.status).toBe(409);
      expect(respuesta.body).toEqual({
        error: "Stock insuficiente para el producto solicitado",
      });
    });

    it("en peticiones concurrentes sobre el último stock responde 201 a una y 409 a la otra", async () => {
      const [res1, res2] = await Promise.all([
        request(app)
          .post("/api/pedidos")
          .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
          .send({ cooperativaId: 1, items: [{ productoId: 12, cantidad: 2 }] }),
        request(app)
          .post("/api/pedidos")
          .set("Authorization", `Bearer ${TOKEN_COMPRADOR_B}`)
          .send({ cooperativaId: 1, items: [{ productoId: 12, cantidad: 2 }] }),
      ]);

      const estados = [res1.status, res2.status].sort((a, b) => a - b);
      expect(estados).toEqual([201, 409]);
    });
  });

  describe("GET /api/pedidos", () => {
    it("lista los pedidos del comprador o cooperativa autenticada y soporta filtro ?estado=", async () => {
      const resComprador = await request(app)
        .get("/api/pedidos")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`);

      expect(resComprador.status).toBe(200);
      expect(resComprador.body).toHaveLength(2);

      const resFiltrado = await request(app)
        .get("/api/pedidos?estado=preparado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`);

      expect(resFiltrado.status).toBe(200);
      expect(resFiltrado.body).toHaveLength(1);
      expect(resFiltrado.body[0].estado).toBe("preparado");

      const resVacio = await request(app)
        .get("/api/pedidos?estado=entregado")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`);

      expect(resVacio.status).toBe(200);
      expect(resVacio.body).toEqual([]);
    });

    it("devuelve 400 ante estado de filtro inválido o query repetido", async () => {
      const resInvalido = await request(app)
        .get("/api/pedidos?estado=cancelado")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`);

      expect(resInvalido.status).toBe(400);
      expect(resInvalido.body).toEqual({ error: "Estado de filtro inválido" });

      const resRepetido = await request(app)
        .get("/api/pedidos?estado=recibido&estado=preparado")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`);

      expect(resRepetido.status).toBe(400);
      expect(resRepetido.body).toEqual({ error: "Estado de filtro inválido" });
    });

    it("devuelve 401 sin autenticación", async () => {
      const respuesta = await request(app).get("/api/pedidos");
      expect(respuesta.status).toBe(401);
      expect(respuesta.body).toEqual({ error: "No autenticado" });
    });
  });

  describe("GET /api/pedidos/:id", () => {
    it("devuelve 200 con el detalle completo para el comprador dueño o la cooperativa destinataria", async () => {
      const resComprador = await request(app)
        .get("/api/pedidos/1")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`);

      expect(resComprador.status).toBe(200);
      expect(resComprador.body).toMatchObject({
        id: 1,
        compradorId: 4,
        cooperativaId: 1,
        estado: "recibido",
        total: 2500,
        items: [
          {
            productoId: 10,
            nombre: "Miel andina",
            cantidad: 2,
            precioUnitario: 1250,
            subtotal: 2500,
          },
        ],
      });

      const resCoop = await request(app)
        .get("/api/pedidos/1")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`);

      expect(resCoop.status).toBe(200);
    });

    it("devuelve 400 si el ID es inválido", async () => {
      const respuesta = await request(app)
        .get("/api/pedidos/abc")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`);

      expect(respuesta.status).toBe(400);
      expect(respuesta.body).toEqual({ error: "ID de pedido inválido" });
    });

    it("devuelve 401 sin autenticación", async () => {
      const respuesta = await request(app).get("/api/pedidos/1");
      expect(respuesta.status).toBe(401);
      expect(respuesta.body).toEqual({ error: "No autenticado" });
    });

    it("devuelve 403 ante acceso IDOR de otro comprador u otra cooperativa", async () => {
      const resOtroComprador = await request(app)
        .get("/api/pedidos/1")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_B}`);

      expect(resOtroComprador.status).toBe(403);
      expect(resOtroComprador.body).toEqual({
        error: "No tenés permiso para ver este pedido",
      });

      const resOtraCoop = await request(app)
        .get("/api/pedidos/1")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_B}`);

      expect(resOtraCoop.status).toBe(403);
      expect(resOtraCoop.body).toEqual({
        error: "No tenés permiso para ver este pedido",
      });
    });

    it("devuelve 404 cuando el pedido no existe", async () => {
      const respuesta = await request(app)
        .get("/api/pedidos/9999")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`);

      expect(respuesta.status).toBe(404);
      expect(respuesta.body).toEqual({ error: "Pedido no encontrado" });
    });
  });

  describe("PATCH /api/pedidos/:id/estado", () => {
    it("devuelve 200 al avanzar recibido -> preparado -> entregado", async () => {
      const paso1 = await request(app)
        .patch("/api/pedidos/1/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ estado: "preparado" });

      expect(paso1.status).toBe(200);
      expect(paso1.body).toMatchObject({
        id: 1,
        estado: "preparado",
      });
      expect(typeof paso1.body.actualizadoEn).toBe("string");

      const paso2 = await request(app)
        .patch("/api/pedidos/1/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ estado: "entregado" });

      expect(paso2.status).toBe(200);
      expect(paso2.body.estado).toBe("entregado");
    });

    it("devuelve 400 ante :id inválido o estado fuera de dominio", async () => {
      const resIdInvalido = await request(app)
        .patch("/api/pedidos/0/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ estado: "preparado" });

      expect(resIdInvalido.status).toBe(400);
      expect(resIdInvalido.body).toEqual({ error: "ID de pedido inválido" });

      const resEstadoInvalido = await request(app)
        .patch("/api/pedidos/1/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ estado: "cancelado" });

      expect(resEstadoInvalido.status).toBe(400);
      expect(resEstadoInvalido.body).toEqual({
        error:
          "Estado inválido. Valores permitidos: recibido, preparado, entregado",
      });
    });

    it("devuelve 401 sin autenticación", async () => {
      const respuesta = await request(app)
        .patch("/api/pedidos/1/estado")
        .send({ estado: "preparado" });

      expect(respuesta.status).toBe(401);
      expect(respuesta.body).toEqual({ error: "No autenticado" });
    });

    it("devuelve 403 si intenta un comprador o una cooperativa distinta a la dueña", async () => {
      const resComprador = await request(app)
        .patch("/api/pedidos/1/estado")
        .set("Authorization", `Bearer ${TOKEN_COMPRADOR_A}`)
        .send({ estado: "preparado" });

      expect(resComprador.status).toBe(403);
      expect(resComprador.body).toEqual({
        error: "Solo la cooperativa del pedido puede cambiar su estado",
      });

      const resOtraCoop = await request(app)
        .patch("/api/pedidos/1/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_B}`)
        .send({ estado: "preparado" });

      expect(resOtraCoop.status).toBe(403);
      expect(resOtraCoop.body).toEqual({
        error: "Solo la cooperativa del pedido puede cambiar su estado",
      });
    });

    it("devuelve 404 antes de evaluar pertenencia cuando el pedido no existe", async () => {
      const respuesta = await request(app)
        .patch("/api/pedidos/9999/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_B}`)
        .send({ estado: "preparado" });

      expect(respuesta.status).toBe(404);
      expect(respuesta.body).toEqual({ error: "Pedido no encontrado" });
    });

    it("devuelve 409 ante transiciones no permitidas (salto, retroceso o mismo estado)", async () => {
      const salto = await request(app)
        .patch("/api/pedidos/1/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ estado: "entregado" });

      expect(salto.status).toBe(409);
      expect(salto.body).toEqual({
        error: "Transición de estado no permitida",
      });

      const retroceso = await request(app)
        .patch("/api/pedidos/2/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ estado: "recibido" });
      expect(retroceso.status).toBe(409);

      const mismoEstado = await request(app)
        .patch("/api/pedidos/2/estado")
        .set("Authorization", `Bearer ${TOKEN_COOPERATIVA_A}`)
        .send({ estado: "preparado" });
      expect(mismoEstado.status).toBe(409);
    });
  });
});
