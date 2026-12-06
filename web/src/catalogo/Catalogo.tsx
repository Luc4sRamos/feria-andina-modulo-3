import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/hooks";
import { obtenerProductos } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import estilos from "./Catalogo.module.css";

/** Propiedades del componente Catalogo. */
export interface CatalogoProps {
  /** Identificador de la cooperativa cuyos productos se listan. */
  cooperativaId: number;
}

/**
 * Pantalla de catálogo de productos.
 * Carga los productos de la cooperativa indicada y muestra estados de carga, error y éxito.
 *
 * @param props Propiedades del componente.
 * @param props.cooperativaId Cooperativa a consultar.
 * @returns Sección con el listado de productos.
 */
export function Catalogo({ cooperativaId }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(obtenerProductos(cooperativaId));
  }, [dispatch, cooperativaId]);

  return (
    <section className={estilos.contenedor} aria-labelledby="catalogo-titulo">
      <h2 id="catalogo-titulo" className={estilos.titulo}>
        Catálogo
      </h2>

      {estado === "cargando" && (
        <p className={estilos.mensaje} role="status" aria-live="polite">
          Cargando productos...
        </p>
      )}

      {estado === "error" && (
        <p className={estilos.mensajeError} role="alert">
          {error ?? "No se pudieron cargar los productos."}
        </p>
      )}

      {estado === "exitoso" && productos.length === 0 && (
        <p className={estilos.mensaje}>No hay productos disponibles.</p>
      )}

      {estado === "exitoso" && productos.length > 0 && (
        <ul className={estilos.lista}>
          {productos.map((producto) => (
            <li key={producto.id} className={estilos.item}>
              <TarjetaProducto producto={producto} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
