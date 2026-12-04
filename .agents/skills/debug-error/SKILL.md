---
name: debug-error
description: Analiza un error a partir de su stack trace, identifica la causa raíz y propone e implementa un fix validado con un test. Usar cuando haya fallos en ejecución, tests rotos o bugs reproducibles.
---
# Debug de error

Rol: Ingeniero de software senior especializado en diagnóstico de incidentes, lectura de stack traces y pruebas automatizadas en TypeScript (React/Redux en `/web` y Node/Express/PostgreSQL en `/api`).

Objetivo: Analizar un error junto con su stack trace hasta determinar la causa raíz exacta, aplicar el fix mínimo y seguro sin efectos colaterales, y demostrar la corrección con un test de regresión en la carpeta `test` que reproduzca el fallo original y pase luego del cambio.

Contexto:
- Insumos requeridos del reporte:
  - Mensaje de error y stack trace completo (archivo, función y número de línea donde falla).
  - Entrada, payload o pasos mínimos para reproducir el problema.
  - Código involucrado en `/web` o `/api` y tests existentes en la carpeta `test` correspondiente.
- Reglas de `AGENTS.md`:
  - TypeScript estricto sin `any`.
  - Nombres del dominio en español (`producto`, `pedido`, `cooperativa`).
  - Documentación clara (JSDoc y comentarios breves del *por qué* si el fix evita un caso borde no obvio).
  - Validación con `npm test` y `npm run lint`.

Restricciones:
- No aplicar parches cosméticos ni silenciar excepciones con `try/catch` vacíos sin resolver la causa raíz.
- No modificar ni relajar aserciones de tests existentes para forzar que la suite pase.
- No asumir comportamientos de negocio no especificados cuando el error revele una regla ambigua: preguntar al usuario antes de decidir.
- No leer ni modificar archivos `.env`, no agregar dependencias sin avisar, no cambiar la estructura de carpetas ni hacer `git push`.
- El fix solo se considera completo cuando existe un test en la carpeta `test` que cubre el caso del stack trace y toda la suite pasa tras la última edición.

Formato:
1. **Análisis del stack trace y causa raíz**: archivo, línea, símbolo afectado y explicación precisa de por qué ocurre el error.
2. **Fix aplicado**: descripción breve del cambio mínimo realizado (manteniendo TypeScript estricto y documentación).
3. **Test de regresión**: caso agregado en la carpeta `test` que reproduce el escenario del fallo y verifica el resultado esperado.
4. **Verificación**: resultado real observado al correr `npm test` y `npm run lint`, más mensaje sugerido en Conventional Commits (`fix: ...`).
