# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
Opencode - Big Pickle

## Decisiones sobre el código de la IA
### 1. La capa de datos debe ser SQL parametrizado real (pg/PostgreSQL). Confirmás agregar pg/ajustar config y cómo corren los tests
- Decisión: 🟡 ajustar 
- Por qué: Porque quiero que existan las consultas parametrizadas para SQL, pero por el momento no voy a implementar una conexion a postgreSQL, asi que se mantienen los dummy JSON como base de datos. 
- Qué cambié: No se agrega la libreria pg. Se mantienen los dummy JSON como base de datos

### 2. Pagina es opcional con default 1. Incluimos solo productos activo = true
- Decisión: 🟢 aceptar 
- Por qué: Porque no es necesario una query para especificar que la pagina sea la 1. Por default toma la pagina 1
- Qué cambié: -
### 3. Agregué dependencias en web/package.json (react, react-dom, react-redux, @reduxjs/toolkit, y dev: @testing-library/react, @testing-library/jest-dom, @types/react*, jsdom). También agregué web/vitest.config.ts, web/test/setup.ts y web/src/css-modules.d.ts (declaración tipada para CSS Modules) para soportar TS estricto + tests DOM. No se agregaron deps fuera de lo necesario.
- Decisión: 🟢 aceptar 
- Por qué: Son las dependencias necesarias para trabajar con Redux y Testing Library
- Qué cambié: -
### 4. const SQL_LISTAR_PRODUCTOS_POR_COOPERATIVA = `SELECT id, cooperativa_id, nombre, descripcion, precio, stock FROM productos WHERE cooperativa_id = $1 AND activo = TRUE ORDER BY id ASC LIMIT $2 OFFSET $3 `;
- Decisión: 🟢 aceptar 
- Por qué: La consulta SQL se encuentra parametrizada.
- Qué cambié: -
### 5. Hacer cooperativaId opcional en GET /api/productos (si falta, lista productos activos de todas las cooperativas; se mantiene pagina de a 20). El front consume la API real y pide páginas (pagina=1..n) hasta traerlos todos. Esto sí muestra “todos los productos” de forma real, pero cambia el contrato que antes definimos como obligatorio. Requiere tu confirmación explícita.
- Decisión: 🔴 descartar
- Por qué: Rompe el contrato de endpoints que definimos anteriormente: Filtra por cooperativaId (obligatorio) y pagina de a 20 (?pagina=).
- Qué cambié: Se decide mantener el catálogo por cooperativa

## Prueba de los tests
Qué rompí a propósito y qué test falló.

Rompi el listado de productos, donde todos devuelven el id 1. Fallaron 2 test. Los de GET api/productos, donde todos los productos listados esperan distintos ids.

Rompi el status que devuelve /api/productos?cooperativaId=1, el cual es 200 por 201 y fallo el test que controla el estado de respuesta de la api

## Lo que sumaría al AGENTS.md
Sumaria el uso de las librerias de testing tales como Vitest + Supertest y Testing Library. Tambien que al momento de recibir un prompt siempre ejecute en plan mode, porque se me escapo el modo builder al implementar el frontend.