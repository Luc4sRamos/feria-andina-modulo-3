import type { ProductoCatalogo } from "./tipos";
import estilos from "./TarjetaProducto.module.css";

/** Propiedades del componente TarjetaProducto. */
export interface TarjetaProductoProps {
  /** Producto a mostrar en la tarjeta. */
  producto: ProductoCatalogo;
}

/**
 * Formatea un precio numérico como moneda en pesos argentinos.
 *
 * @param precio Valor numérico a formatear.
 * @returns Precio formateado en pesos.
 */
function formatearPrecioEnPesos(precio: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 2,
  }).format(precio);
}

/**
 * Muestra la información principal de un producto del catálogo.
 *
 * @param props Propiedades del componente.
 * @param props.producto Producto a renderizar.
 * @returns Tarjeta con nombre, precio y disponibilidad.
 */
export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const sinStock = producto.stock === 0;

  return (
    <article className={estilos.tarjeta} aria-label={producto.nombre}>
      <h3 className={estilos.nombre}>{producto.nombre}</h3>
      <p className={estilos.precio}>{formatearPrecioEnPesos(producto.precio)}</p>
      {sinStock ? (
        <p className={estilos.sinStock}>Sin stock</p>
      ) : (
        <p className={estilos.stock}>Stock: {producto.stock}</p>
      )}
    </article>
  );
}
