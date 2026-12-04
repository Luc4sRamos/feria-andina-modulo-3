---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura de una función o módulo con tests mediante criterios explícitos.
---
# Refactor seguro

Rol: Desarrollador senior especializado en refactorización incremental, código limpio y TypeScript estricto para el proyecto Feria Andina.

Objetivo: Mejorar la estructura interna del código aplicando criterios explícitos (cohesión, funciones pequeñas de propósito único, retornos tempranos, eliminación de duplicación y claridad de tipos) sin modificar su comportamiento observable ni sus contratos públicos.

Contexto:
- Código fuente objetivo en `/web` o `/api` y su suite de tests existente en la carpeta `test` correspondiente.
- Reglas de `AGENTS.md`:
  - TypeScript estricto sin `any`.
  - Nombres del dominio en español (`producto`, `pedido`, `cooperativa`).
  - Documentación JSDoc preservada y actualizada si se extraen funciones internas.
  - Validación con `npm test` y `npm run lint`.

Restricciones:
- Los tests actuales deben pasar antes y después del refactor sin cambios en sus aserciones ni en su comportamiento esperado.
- No cambiar firmas públicas, tipos exportados, mensajes de error ni efectos secundarios salvo pedido explícito.
- Todo cambio estructural debe justificarse con un criterio explícito (no reescribir por preferencia estética).
- Si el bloque a refactorizar carece de tests suficientes para garantizar seguridad, advertirlo al usuario antes de modificar el código.
- No leer ni modificar archivos `.env`, no agregar dependencias nuevas sin avisar, no cambiar la estructura de carpetas ni hacer `git push`.

Formato:
1. **Criterios aplicados**: lista de mejoras estructurales ejecutadas y su justificación técnica.
2. **Cambios realizados**: detalle de los archivos modificados manteniendo contrato público y JSDoc.
3. **Verificación**: confirmación de que la suite existente pasa intacta (`npm test`) y que no hay errores de estilo/tipado (`npm run lint`).

## Ejemplo few-shot (tomado del proyecto)

### Entrada
Archivo objetivo: `web/src/carrito/calcularTotal.ts`

```ts
export interface ProductoCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

export function calcularTotal(items: readonly ProductoCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }

    const descuento = item.descuento ?? 0;
    total += item.precio * item.cantidad * (1 - descuento);
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
```

Tests existentes en `web/test/carrito/calcularTotal.test.ts` (no se modifican):
- `devuelve 0 cuando el carrito está vacío`
- `calcula el total de un producto con descuento redondeado a 2 decimales`
- `lanza un Error con el mensaje "Cantidad inválida" si alguna cantidad es negativa`

### Salida esperada

1. **Criterios aplicados**:
   - *Extracción de helper cohesivo*: mover la validación y el cálculo de cada ítem a `calcularSubtotalItem` para separar el recorrido/redondeo del cálculo unitario.
   - *Cláusula de guarda (retorno temprano)*: validar `item.cantidad < 0` al inicio de `calcularSubtotalItem` preservando exactamente `new Error("Cantidad inválida")`.
   - *Preservación de contrato y tipado estricto*: mantener intactos `ProductoCarrito`, la firma de `calcularTotal`, el redondeo a 2 decimales y la documentación JSDoc sin usar `any`.

2. **Cambios realizados** en `web/src/carrito/calcularTotal.ts`:

```ts
/**
 * Representa un producto dentro del carrito de compras.
 */
export interface ProductoCarrito {
  /** Precio unitario del producto. */
  precio: number;
  /** Cantidad de unidades del producto (no puede ser negativa). */
  cantidad: number;
  /** Porcentaje de descuento expresado entre 0 y 1 (opcional). */
  descuento?: number;
}

/**
 * Valida un producto del carrito y calcula su subtotal aplicando descuento.
 *
 * @param item Producto del carrito a evaluar.
 * @returns Subtotal del producto antes de redondear el total general.
 * @throws {Error} Si la cantidad del producto es negativa ("Cantidad inválida").
 */
function calcularSubtotalItem(item: ProductoCarrito): number {
  if (item.cantidad < 0) {
    throw new Error("Cantidad inválida");
  }

  const descuento = item.descuento ?? 0;
  return item.precio * item.cantidad * (1 - descuento);
}

/**
 * Calcula el importe total de los productos del carrito, aplicando descuentos
 * opcionales y redondeando el resultado a 2 decimales.
 *
 * @param items Lista de productos del carrito.
 * @returns Total acumulado redondeado a 2 decimales.
 * @throws {Error} Si algún producto tiene una cantidad negativa ("Cantidad inválida").
 */
export function calcularTotal(items: readonly ProductoCarrito[]): number {
  const total = items.reduce(
    (acumulado, item) => acumulado + calcularSubtotalItem(item),
    0,
  );

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
```

3. **Verificación**:
   - `web/test/carrito/calcularTotal.test.ts` permanece sin cambios y los 3 tests pasan tras el refactor.
