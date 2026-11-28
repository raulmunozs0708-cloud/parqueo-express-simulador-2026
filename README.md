# PARQUEO EXPRESS
### Sistema de control de estacionamiento

## 1. Integrantes del equipo

- Integrante 1: Raul Alexander Muñoz Sosa
- Integrante 2: Pedro Amilcar Muñoz Portillo
- integrante 3: Manuel Sebastian Castaño Cruz
- integrante 4: Oscar Antonio Amaya Olivares
## 2. Descripción del proyecto

Parqueo Express es un simulador de estacionamiento desarrollado para administrar espacios y controlar el ingreso y salida de vehículos.

El sistema permite consultar espacios disponibles y ocupados, registrar vehículos, controlar movimientos, buscar placas y calcular la recaudación.

El proyecto cuenta con una versión de consola y una interfaz web.

## 3. Tecnologías utilizadas

- Vite.
- Vanilla TypeScript.
- JavaScript.
- HTML5.
- CSS3.
- Node.js.
- JSON.
- Visual Studio Code.

## 4. Funcionalidades

### Versión de consola

- Consultar espacios.
- Registrar entradas de vehículos.
- Registrar salidas de vehículos.
- Crear espacios.
- Modificar códigos de espacios.
- Eliminar espacios permitidos.
- Buscar vehículos por placa.
- Filtrar espacios libres y ocupados.
- Consultar historial de movimientos.
- Mostrar resumen de ocupación.
- Calcular recaudación.
- Guardar información en JSON.

### Versión web

- Mostrar resumen del estacionamiento.
- Registrar entradas y salidas.
- Consultar espacios.
- Agregar espacios.
- Modificar espacios.
- Eliminar espacios permitidos.
- Buscar vehículos por placa.
- Filtrar espacios.
- Consultar historial de movimientos.
- Mostrar mensajes de validación.

## 5. Estructura del proyecto

```text
consola/
├── data/
│   └── parqueo.json
├── src/
│   ├── archivo.ts
│   ├── consultas.ts
│   ├── espacios.ts
│   ├── estancias.ts
│   ├── index.ts
│   └── tipos.ts
├── web/
│   ├── public/
│   │   └── data/
│   │       └── parqueo.json
│   ├── index.html
│   ├── estilos.css
│   └── app.ts
├── evidencias/
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
└── tsconfig.json
```

## 6. Instalación

Es necesario tener Node.js instalado.

Abrir una terminal dentro de la carpeta principal del proyecto y ejecutar:

```bash
npm install
```

## 7. Ejecutar la versión web

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

Abrir en el navegador la dirección indicada por Vite, normalmente:

```text
http://localhost:5173/
```

## 8. Ejecutar la versión de consola

Para iniciar la aplicación:

```bash
npx tsx src/index.ts
```

## 9. Comprobar TypeScript

Para verificar que el proyecto no tenga errores de tipos:

```bash
npx tsc --noEmit
```

Para generar la versión de producción:

```bash
npm run build
```

## 10. Almacenamiento de información

La versión de consola utiliza el archivo `data/parqueo.json` para almacenar espacios, estancias y recaudación.

La versión web carga los datos desde `web/public/data/parqueo.json` mediante Fetch.

Los cambios realizados en la versión web se mantienen temporalmente en memoria y se restablecen al recargar la página. No modifican el archivo JSON original.

## 11. Tarifa del estacionamiento

El simulador establece una tarifa fija de $1 por cada salida de vehículo.

## 12. Pruebas realizadas

Se realizaron pruebas de:

- Registro de entradas y salidas.
- Consulta de espacios.
- Creación de espacios.
- Modificación de espacios.
- Eliminación de espacios.
- Búsqueda de vehículos.
- Filtros de espacios.
- Consulta de historial.
- Validación de placas y códigos repetidos.
- Búsquedas sin resultados.
- Cálculo de recaudación.
- Persistencia de información en la versión de consola.

## 13. Uso de herramientas de apoyo

Se utilizó ChatGPT como herramienta de apoyo para comprender conceptos de programación, organizar algunas funciones, identificar errores y orientar la solución de problemas durante el desarrollo.

El equipo revisó, adaptó y probó el código dentro del proyecto.

## 14. Conclusión

Parqueo Express permite simular las operaciones principales de un estacionamiento mediante una aplicación de consola y una interfaz web.

Durante su desarrollo se aplicaron conocimientos de TypeScript, funciones, interfaces, arreglos, objetos, validaciones, manipulación del DOM, eventos, HTML, CSS y almacenamiento de información mediante JSON.