import { describe, expect, it } from "vitest";
import {
  validarActualizarEstadoPedido,
  validarCrearPedido,
  validarFiltroEstadoPedido,
  validarIdPedidoParam,
} from "../../src/validaciones/pedidoValidaciones";

describe("pedidoValidaciones", () => {
  describe("validarCrearPedido", () => {
    it("acepta un body válido y descarta campos extra sensibles enviados por el cliente", () => {
      const resultado = validarCrearPedido({
        cooperativaId: 1,
        compradorId: 999,
        estado: "entregado",
        items: [{ productoId: 10, cantidad: 2, precioUnitario: 1 }],
      });

      expect(resultado).toEqual({
        cooperativaId: 1,
        items: [{ productoId: 10, cantidad: 2 }],
      });
    });

    it.each([
      null,
      undefined,
      [],
      {},
      { cooperativaId: "1", items: [{ productoId: 10, cantidad: 2 }] },
      { cooperativaId: 0, items: [{ productoId: 10, cantidad: 2 }] },
      { cooperativaId: 1.5, items: [{ productoId: 10, cantidad: 2 }] },
      { cooperativaId: 1, items: [] },
      { cooperativaId: 1, items: [null] },
      { cooperativaId: 1, items: [{ productoId: 10, cantidad: 0 }] },
      { cooperativaId: 1, items: [{ productoId: 10, cantidad: -2 }] },
      { cooperativaId: 1, items: [{ productoId: 10, cantidad: 1.5 }] },
      {
        cooperativaId: 1,
        items: [
          { productoId: 10, cantidad: 1 },
          { productoId: 10, cantidad: 2 },
        ],
      },
    ])("rechaza entrada inválida (%j)", (entradaInvalida) => {
      expect(() => validarCrearPedido(entradaInvalida)).toThrowError(
        "El pedido debe incluir al menos un producto con cantidad mayor a 0",
      );
    });
  });

  describe("validarFiltroEstadoPedido", () => {
    it("devuelve undefined cuando no se envía filtro de estado", () => {
      expect(validarFiltroEstadoPedido({})).toBeUndefined();
    });

    it.each(["recibido", "preparado", "entregado"] as const)(
      "acepta el estado permitido '%s'",
      (estadoValido) => {
        expect(validarFiltroEstadoPedido({ estado: estadoValido })).toBe(
          estadoValido,
        );
      },
    );

    it.each([
      { estado: "" },
      { estado: "cancelado" },
      { estado: ["recibido", "preparado"] },
      { estado: 123 },
    ])("rechaza filtro inválido (%j)", (queryInvalida) => {
      expect(() => validarFiltroEstadoPedido(queryInvalida)).toThrowError(
        "Estado de filtro inválido",
      );
    });
  });

  describe("validarIdPedidoParam", () => {
    it("parsea un ID entero positivo válido", () => {
      expect(validarIdPedidoParam({ id: "15" })).toBe(15);
    });

    it.each([
      { id: "abc" },
      { id: "0" },
      { id: "-5" },
      { id: "1.2" },
      { id: "10abc" },
      {},
    ])("rechaza parámetro de ID inválido (%j)", (paramsInvalidos) => {
      expect(() => validarIdPedidoParam(paramsInvalidos)).toThrowError(
        "ID de pedido inválido",
      );
    });
  });

  describe("validarActualizarEstadoPedido", () => {
    it.each(["recibido", "preparado", "entregado"] as const)(
      "acepta el estado '%s'",
      (estado) => {
        expect(validarActualizarEstadoPedido({ estado })).toEqual({ estado });
      },
    );

    it.each([
      null,
      [],
      {},
      { estado: "cancelado" },
      { estado: 1 },
    ])("rechaza body de cambio de estado inválido (%j)", (bodyInvalido) => {
      expect(() => validarActualizarEstadoPedido(bodyInvalido)).toThrowError(
        "Estado inválido. Valores permitidos: recibido, preparado, entregado",
      );
    });
  });
});
