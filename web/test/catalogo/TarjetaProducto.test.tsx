import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TarjetaProducto } from "../../src/catalogo/TarjetaProducto";
import type { ProductoCatalogo } from "../../src/catalogo/tipos";

const productoBase: ProductoCatalogo = {
  id: 10,
  cooperativaId: 1,
  nombre: "Miel andina",
  descripcion: "Miel pura de flores de altura 500g",
  precio: 1250,
  stock: 20,
};

describe("TarjetaProducto", () => {
  it("muestra nombre, precio en pesos y stock cuando hay disponibilidad", () => {
    render(<TarjetaProducto producto={productoBase} />);

    expect(
      screen.getByRole("heading", { name: "Miel andina" }),
    ).toBeInTheDocument();
    expect(screen.getByText("$ 1.250,00")).toBeInTheDocument();
    expect(screen.getByText("Stock: 20")).toBeInTheDocument();
    expect(screen.queryByText("Sin stock")).not.toBeInTheDocument();
  });

  it("muestra exactamente «Sin stock» cuando el stock es 0", () => {
    render(<TarjetaProducto producto={{ ...productoBase, stock: 0 }} />);

    expect(
      screen.getByRole("heading", { name: "Miel andina" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Sin stock")).toBeInTheDocument();
    expect(screen.queryByText(/Stock:/)).not.toBeInTheDocument();
  });
});
