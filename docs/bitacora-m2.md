# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Antigravity

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt: 
    @[AGENTS.md]  Vamos a iniciar una secuencia de
  prompts encadenados: consta de 5 pasos y vamos a
  empezar con el primero:
   Modelo de datos: Plan para modelar las tablas de
  cooperativas, productos, pedidos y sus relaciones.
  Debe reflejar el MVP siguiente:
  Alcance mínimo (MVP)
  Dos roles, cooperativa y comprador, con login simple.
  ABM de productos con stock.
  Un comprador arma un pedido y lo confirma.
  La cooperativa cambia el estado del pedido: recibido,
  preparado, entregado.
  Panel con ventas por producto y por mes.
  Tests, pipeline de CI y README.
  Stack: React + TypeScript + Redux en el front; Node +
  Express + SQL en el back.
  Formato de salida: Tablas relacionadas en Markdown
  dentro de la seccion de "Modelo de datos" del archivo
  @[docs/api-pedidos.md]
- Qué revisé: Revise que se tome en cuenta los archivos del AGENTS.md y el MVP de Feria Andina
- Qué corregí y por qué: No fue necesario corregir algo.

### Paso 2 · Contrato de endpoints
- Prompt: 
    Este es el modelo de datos que aprobamos
  (docs/api-pedidos.md, sección Modelo):
  @[docs/api-pedidos.md]
  Con ese modelo, proponé el contrato REST para
  pedidos.
  Para cada endpoint: método, ruta, body de ejemplo,
  respuestas exitosas y errores (código
  HTTP + { error: string }).
  Restricciones: solo lo necesario para el MVP; nada de
  pagos ni envíos.
  Formato: una tabla en Markdown, lista para agregar a
  docs/api-pedidos.md.
- Qué revisé: Revise que los endpoints sean coherentes con el modelo de datos realizado en el paso anterior.
- Qué corregí y por qué: No fue necesario corregir algo.

### Paso 3 · Estructura de carpetas
- Prompt: 
    Sos un dev Senior con experiencia en backend
  Node + Express. Usa el modelo de datos y el contrato
  de endpoints del archivo @[docs/api-pedidos.md] para
  planificar la estructura del proyecto con las
  capretas de rutas, controladores, servicios y
  validaciones. Debe respetar el @[AGENTS.md] y si es
  necesario, añadir una carpeta de middlewares.
  Formato de salida: Añadir la seccion de Estructura de
  Carpetas dentro del archivo @[docs/api-pedidos.md]
  con la planificacion de la estructura.
- Qué revisé: Revise si la estructura que me ofrecia el agente contemplara las carpetas de controlador y rutas. 
- Qué corregí y por qué: Corregi la manera de como se iban a desarrollar los test, donde sugeri al agente implementar Vitest + Supertest para las validaciones.

### Paso 4 · Endpoint de ejemplo
- Prompt: 
    /nuevo-endpoint Usa esta skill para crear el endpoint
  de POST /pedidos con validacion de stock especificado
  en el documento @[docs/api-pedidos.md]
  Formato de salida: Agregar la seccion Endpoint:
  Ejemplo para que puede servir como estructura de
  futuros endpoints dentro del archivo
  @[docs/api-pedidos.md]
- Qué revisé: Revise que la estructura del endpoint esté basado en lo que definimos en el paso 2, el contrato de endpoints.
- Qué corregí y por qué: En el siguiente paso, analice la estructura de los test y se hicieron correcciones sobre el ejemplo debido a que existian casos bordes no contemplados

### Paso 5 · Tests y validaciones
- Prompt: 
    Sos un dev Senior con experiencia en testing
  con Vitest y Supertest. Necesito que hagas una lista
  de las validaciones necesarias que debe tener el
  contrato de endpoints del archivo
  @[docs/api-pedidos.md] para cada uno de los
  contratos. Analiza los casos borde que puede haber y
  tambien si los test de la seccion de Endpoint:
  Ejemplo son correctos.
  Formato de salida: Agregar una seccion de Tests en el
  archivo @[docs/api-pedidos.md] que contenga lo
  obtenido anteriormente
- Qué revisé: Revise que los tests contemplaran los posibles casos bordes de cada endpoint y si los tests del ejemplo del paso 4 estaban bien diseñados.
- Qué corregí y por qué: No fue necesario corregir algo. 

## Una decisión que tomó el equipo (y no la IA)
El uso de Vitest + Supertest para el diseño de los tests dentro del proyecto y jwt para validar tokens. Ademas, usar json de datos dummy de las tablas diseñadas en el modelo por el momento antes de iniciar una conexion con postgreSQL.

## Qué skill usaría más y por qué
El skill debug-error no lo pude usar en esta cadena de prompts pero creo que es una skill que llegaria a usar mas para entender que es lo que esta fallando en un error dado y poder entender como se podria resolver.