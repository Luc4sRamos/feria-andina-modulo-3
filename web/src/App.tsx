import { Catalogo } from "./catalogo/Catalogo";

/** ID de cooperativa mostrado por defecto en la pantalla de catálogo. */
const COOPERATIVA_ID_POR_DEFECTO = 1;

/**
 * Componente raíz de la aplicación web.
 * Renderiza el catálogo consumiendo la API real.
 *
 * @returns Aplicación web de Feria Andina.
 */
export function App() {
  return (
    <main>
      <h1>Feria Andina</h1>
      <Catalogo cooperativaId={COOPERATIVA_ID_POR_DEFECTO} />
    </main>
  );
}
