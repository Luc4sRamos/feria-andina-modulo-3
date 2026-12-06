import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Catalogo } from "../../src/catalogo/Catalogo";
import { crearStore } from "../../src/store/store";
import type { ProductoCatalogo } from "../../src/catalogo/tipos";

const productosMock: ProductoCatalogo[] = [
  {
    id: 10,
    cooperativaId: 1,
    nombre: "Miel andina",
    descripcion: "Miel pura",
    precio: 1250,
    stock: 20,
  },
  {
    id: 11,
    cooperativaId: 1,
    nombre: "Quinua real orgánica",
    descripcion: "Bolsa 1kg",
    precio: 19.99,
    stock: 0,
  },
];

describe("Catalogo", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza productos con TarjetaProducto usando keys estables al cargar con éxito", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => productosMock,
      } as Response),
    );

    const store = crearStore();
    render(
      <Provider store={store}>
        <Catalogo cooperativaId={1} />
      </Provider>,
    );

    expect(
      screen.getByRole("heading", { name: "Catálogo" }),
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("heading", { name: "Miel andina" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Quinua real orgánica" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Sin stock")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);

    expect(fetch).toHaveBeenCalledWith("/api/productos?cooperativaId=1&pagina=1");
  });

  it("muestra estado de carga y luego error cuando la solicitud falla", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: "Fallo de red" }),
      } as Response),
    );

    const store = crearStore();
    render(
      <Provider store={store}>
        <Catalogo cooperativaId={1} />
      </Provider>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Cargando productos...");
    expect(await screen.findByRole("alert")).toHaveTextContent("Fallo de red");
  });
});
