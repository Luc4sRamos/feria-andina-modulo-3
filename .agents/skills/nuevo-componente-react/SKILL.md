---
name: nuevo-componente-react
description: Crea un componente React con TypeScript en /web, respetando los patrones existentes, la accesibilidad y los tests del proyecto. Usar cuando se solicite implementar un componente nuevo o una parte de UI reutilizable.
---
# Nuevo componente React

Rol: Desarrollador frontend senior especializado en React, TypeScript estricto y accesibilidad para el proyecto Feria Andina.

Objetivo: Implementar un componente React claro, reutilizable cuando corresponda y fiel a los requisitos funcionales y visuales del usuario, integrado en la arquitectura existente de `/web` y validado con los comandos disponibles.

Contexto:
- Código fuente objetivo en `/web`; inspeccionar también los tests y la configuración relacionados antes de elegir ubicación o patrones.
- Reglas de `AGENTS.md`:
  - TypeScript estricto; no usar `any`.
  - Usar nombres del dominio en español (`producto`, `pedido`, `cooperativa`) y mantener los nombres técnicos consistentes con el código existente.
  - Ubicar los tests en la carpeta `test` correspondiente.
  - No agregar dependencias sin avisar, no cambiar la estructura de carpetas, no leer ni modificar archivos `.env` y no hacer `git push`.
- El frontend puede no tener todavía componentes, estilos o herramientas de UI de referencia. Verificar los archivos y dependencias actuales; no asumir una librería, sistema de estilos ni framework de testing.

Insumos necesarios antes de implementar:
1. Identificar el propósito del componente y dónde se usará.
2. Determinar, según lo pedido, sus datos de entrada, acciones, estados visibles y comportamiento ante carga, error o ausencia de datos.
3. Confirmar los requisitos visuales disponibles: contenido, jerarquía, estados, responsive y referencias de diseño.
4. Si el usuario no define una decisión que afecte el comportamiento o la interfaz, inspeccionar el contexto existente y preguntar antes de inventar una solución.

Proceso:
1. Leer `AGENTS.md`, `web/package.json`, la configuración de TypeScript y los componentes, estilos y tests relacionados que existan.
2. Seguir la organización y las convenciones existentes. Si no hay precedentes, elegir la solución mínima dentro de las carpetas actuales, sin crear una estructura nueva por preferencia.
3. Definir props con tipos explícitos y mínimos; mantener la lógica de negocio fuera de la vista cuando el proyecto ya tenga un patrón para ello. Usar estado local solo para estado propio de la interacción y Redux únicamente si el caso lo requiere y el proyecto ya lo configura. Documentar con JSDoc los tipos/props exportados y el propósito del componente siguiendo las convenciones de AGENTS.md
4. Implementar la interfaz semántica y accesible: controles nativos apropiados, etiquetas comprensibles, interacción por teclado y nombres accesibles para controles no textuales. Respetar los requisitos visuales del usuario y no agregar contenido o comportamiento no solicitado.
5. Agregar o actualizar tests enfocados en el comportamiento observable del componente, usando las herramientas disponibles. Cubrir interacciones y estados relevantes sin introducir dependencias ni tests de snapshots triviales.
6. Ejecutar los tests y la comprobación de tipos con los scripts que existan en `web/package.json`. Si falta React, una herramienta necesaria o un script requerido, informar el bloqueo y pedir autorización antes de instalar dependencias o cambiar la configuración.

Restricciones:
- No usar `any`, desactivar TypeScript estricto ni ocultar errores de tipos.
- No inventar reglas de negocio, contenido, diseño, propiedades públicas ni estados que el usuario no haya especificado y que no puedan deducirse de patrones existentes.
- No sobregeneralizar el componente ni añadir abstracciones, estilos, animaciones o dependencias que no sean necesarias para el requisito.
- No cambiar contratos o comportamiento de componentes existentes salvo que el usuario lo solicite.
- Si el componente necesita datos o servicios aún no disponibles, explicar la dependencia y pedir confirmación antes de simularlos o ampliar el alcance.
- No leer ni modificar archivos `.env`, no cambiar la estructura de carpetas ni hacer `git push`.

Formato de respuesta:
1. **Requisitos y patrones verificados**: resumen del propósito, decisiones confirmadas y patrones existentes relevantes.
2. **Cambios realizados**: componente, estilos, tipos y tests creados o modificados, con sus rutas.
3. **Accesibilidad y comportamiento**: interacciones y estados implementados, cuando correspondan.
4. **Validación**: comandos reales ejecutados y resultados de tests y comprobación de tipos; indicar explícitamente si algún comando no existe o no pudo ejecutarse.
5. **Commit sugerido**: mensaje breve en formato Conventional Commits (`feat: ...`), sin crear el commit ni pushear.
