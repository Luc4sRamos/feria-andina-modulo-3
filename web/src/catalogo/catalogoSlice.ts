import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { EstadoCargaCatalogo, ProductoCatalogo } from "./tipos";

/** Estado del slice de catálogo. */
export interface CatalogoEstado {
  /** Listado de productos cargados. */
  productos: ProductoCatalogo[];
  /** Estado actual de la solicitud de carga. */
  estado: EstadoCargaCatalogo;
  /** Mensaje de error legible cuando la carga falla. */
  error: string | null;
}

/** Estado inicial del catálogo. */
const estadoInicial: CatalogoEstado = {
  productos: [],
  estado: "inactivo",
  error: null,
};

/**
 * Obtiene el listado de productos del catálogo desde la API.
 *
 * @param cooperativaId Identificador de la cooperativa a consultar.
 * @returns Arreglo de productos del catálogo.
 * @throws {Error} Cuando la respuesta HTTP no es exitosa o el mensaje de error es inválido.
 */
export const obtenerProductos = createAsyncThunk<
  ProductoCatalogo[],
  number,
  { rejectValue: string }
>("catalogo/obtenerProductos", async (cooperativaId, { rejectWithValue }) => {
  const respuesta = await fetch(
    `/api/productos?cooperativaId=${encodeURIComponent(String(cooperativaId))}&pagina=1`,
  );

  if (!respuesta.ok) {
    const cuerpo: unknown = await respuesta.json().catch(() => null);
    let mensaje = "No se pudieron cargar los productos.";
    if (typeof cuerpo === "object" && cuerpo !== null && "error" in cuerpo) {
      const valorError = (cuerpo as { error: unknown }).error;
      if (typeof valorError === "string") {
        mensaje = valorError;
      }
    }
    return rejectWithValue(mensaje);
  }

  const datos: unknown = await respuesta.json();
  return datos as ProductoCatalogo[];
});

/** Slice Redux del catálogo de productos. */
const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(obtenerProductos.pending, (state) => {
        state.estado = "cargando";
        state.error = null;
      })
      .addCase(obtenerProductos.fulfilled, (state, action) => {
        state.estado = "exitoso";
        state.productos = action.payload;
        state.error = null;
      })
      .addCase(obtenerProductos.rejected, (state, action) => {
        state.estado = "error";
        state.productos = [];
        state.error =
          action.payload ?? action.error.message ?? "No se pudieron cargar los productos.";
      });
  },
});

export default catalogoSlice.reducer;
