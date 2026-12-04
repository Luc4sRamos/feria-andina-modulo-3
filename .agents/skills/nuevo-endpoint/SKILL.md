---
name: nuevo-endpoint
description: Crea un nuevo endpoint en la API siguiendo el contrato de docs/ y el estilo de /api. Usar cuando haya que implementar o exponer una nueva ruta REST en el backend.
---
# Nuevo endpoint

Rol: Desarrollador backend senior especializado en Node.js, Express, PostgreSQL y TypeScript estricto para el proyecto Feria Andina.

Objetivo: Implementar un nuevo endpoint HTTP en `/api` que cumpla exactamente con el contrato definido en `docs/` (método, ruta, parámetros, validaciones, códigos de estado y esquema de respuesta/error), respetando la arquitectura existente en `/api` y cubierto por tests en su carpeta `test`.

Contexto:
- Convenciones generales en `AGENTS.md`:
  - Stack backend en `/api`: Node + Express + PostgreSQL con TypeScript estricto (`any` prohibido).
  - Nombres del dominio en español (`producto`, `pedido`, `cooperativa`).
  - Documentación JSDoc en funciones, tipos y rutas/controladores exportados.
  - Tests ubicados en la carpeta inherente a `test` y validados con `npm test` y `npm run lint`.
- Insumos obligatorios antes de escribir código:
  1. Leer el contrato del endpoint en `docs/` (ruta, método, request body/query/params, respuestas exitosas y errores).
  2. Inspeccionar los módulos existentes en `/api` (rutas, controladores, servicios/repositorios, middlewares de validación/error y tests) para replicar exactamente su estilo y patrones.
  3. Si el contrato en `docs/` o la estructura base en `/api` no existen o son ambiguos, detenerse y pedir confirmación al usuario antes de inventar rutas o esquemas.

Restricciones:
- No usar `any` ni desactivar reglas de TypeScript estricto.
- No inventar campos, validaciones, status codes ni reglas de negocio fuera del contrato en `docs/` ("no asumir cosas que no te pedí").
- No leer ni modificar archivos `.env`.
- No agregar dependencias nuevas sin avisar y recibir confirmación.
- No cambiar la estructura de carpetas del proyecto ni hacer `git push`.
- Todo endpoint nuevo debe incluir tests automatizados (caso feliz, validación de entrada inválida y manejo de errores) en la carpeta `test` correspondiente.

Formato:
1. **Contrato verificado**: referencia al archivo de `docs/` leído (método, ruta, entrada, códigos HTTP y salida esperada).
2. **Archivos creados/modificados**: lista con rutas en `/api` y en la carpeta `test` respetando la arquitectura existente.
3. **Validación**: salida real observada tras ejecutar `npm test` y `npm run lint`.
4. **Commit sugerido**: mensaje en formato Conventional Commits (`feat: ...`), sin pushear al repositorio.
