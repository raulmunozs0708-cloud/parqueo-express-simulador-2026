import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { cargarDatos, guardarDatos } from "./archivo";
import { registrarEntrada, registrarSalida } from "./estancias";
import {
    crearEspacio,
    actualizarEspacio,
    eliminarEspacio
} from "./espacios";

import {
    buscarEstanciasPorPlaca,
    filtrarEspaciosPorEstado,
    consultarMovimientos
} from "./consultas";

const datos = cargarDatos();

const rl = createInterface({
    input: stdin,
    output: stdout
});

// Consultar todos los espacios
function mostrarEspacios(): void {
    console.log("\n===== ESPACIOS DEL PARQUEO =====");

    datos.espacios.forEach(espacio => {
        console.log(
            `Código: ${espacio.codigo} | Estado: ${espacio.estado}`
        );
    });
}

// Registrar entrada de vehículo
async function registrarIngreso(): Promise<void> {
    console.log("\n===== REGISTRAR ENTRADA =====");

    const placa = await rl.question("Ingrese la placa del vehículo: ");

    const libres = datos.espacios.filter(
        espacio => espacio.estado === "libre"
    );

    if (libres.length === 0) {
        console.log("No hay espacios disponibles.");
        return;
    }

    console.log("\nEspacios disponibles:");

    libres.forEach(espacio => {
        console.log(espacio.codigo);
    });

    const codigo = await rl.question(
        "\nSeleccione el código del espacio: "
    );

    const resultado = registrarEntrada(datos, placa, codigo);

    if (resultado) {
        guardarDatos(datos);
        console.log("Entrada registrada correctamente.");
    } else {
        console.log("No se pudo registrar la entrada.");
    }
}

// Registrar salida de vehículo
async function registrarEgreso(): Promise<void> {
    console.log("\n===== REGISTRAR SALIDA =====");

    const placa = await rl.question("Ingrese la placa del vehículo: ");

    const estancia = datos.estancias.find(
        e => e.placa === placa.trim().toUpperCase()
            && e.estado === "activa"
    );

    if (!estancia) {
        console.log("No existe una estancia activa para esa placa.");
        return;
    }

    registrarSalida(datos, estancia.id);
    guardarDatos(datos);

    console.log("Salida registrada correctamente.");
    console.log("Pago: $1");
}

// Mostrar resumen
function mostrarResumen(): void {
    const activas = datos.estancias.filter(
        estancia => estancia.estado === "activa"
    );

    console.log("\n===== RESUMEN DEL PARQUEO =====");
    console.log("Total de espacios:", datos.espacios.length);

    console.log(
        "Espacios ocupados:",
        datos.espacios.filter(e => e.estado === "ocupado").length
    );

    console.log(
        "Espacios libres:",
        datos.espacios.filter(e => e.estado === "libre").length
    );

    console.log("Vehículos activos:", activas.length);
    console.log("Recaudación total: $" + datos.recaudacion);
}

// Crear espacio
async function menuCrearEspacio(): Promise<void> {
    console.log("\n===== CREAR ESPACIO =====");

    const codigo = await rl.question("Ingrese el código del nuevo espacio: ");

    if (crearEspacio(datos, codigo)) {
        guardarDatos(datos);
        console.log("Espacio creado correctamente.");
    } else {
        console.log("No se pudo crear. El código está vacío o ya existe.");
    }
}

// Actualizar espacio
async function menuActualizarEspacio(): Promise<void> {
    console.log("\n===== MODIFICAR ESPACIO =====");

    mostrarEspacios();

    const actual = await rl.question("\nCódigo actual: ");
    const nuevo = await rl.question("Nuevo código: ");

    if (actualizarEspacio(datos, actual, nuevo)) {
        guardarDatos(datos);
        console.log("Espacio actualizado correctamente.");
    } else {
        console.log("No se pudo actualizar el espacio.");
    }
}

// Eliminar espacio
async function menuEliminarEspacio(): Promise<void> {
    console.log("\n===== ELIMINAR ESPACIO =====");

    mostrarEspacios();

    const codigo = await rl.question("\nCódigo del espacio que desea eliminar: ");

    if (eliminarEspacio(datos, codigo)) {
        guardarDatos(datos);
        console.log("Espacio eliminado correctamente.");
    } else {
        console.log("No se puede eliminar. Compruebe que exista, esté libre y no tenga estancias asociadas.");
    }
}

// Buscar vehículo por placa
async function buscarVehiculo(): Promise<void> {
    console.log("\n===== BUSCAR VEHÍCULO =====");

    const placa = await rl.question("Ingrese la placa: ");

    const resultados = buscarEstanciasPorPlaca(datos, placa);

    if (resultados.length === 0) {
        console.log("No se encontraron registros.");
        return;
    }

    resultados.forEach(estancia => {
        console.log("\nPlaca:", estancia.placa);
        console.log("Espacio:", estancia.codigoEspacio);
        console.log("Estado:", estancia.estado);
        console.log("Fecha de entrada:", estancia.fechaEntrada);
        console.log("Fecha de salida:", estancia.fechaSalida ?? "Sin salida");
    });
}

// Filtrar espacios
async function filtrarEspacios(): Promise<void> {
    console.log("\n===== FILTRAR ESPACIOS =====");
    console.log("1. Mostrar espacios libres");
    console.log("2. Mostrar espacios ocupados");

    const opcion = await rl.question("Seleccione una opción: ");

    if (opcion !== "1" && opcion !== "2") {
        console.log("Opción no válida.");
        return;
    }

    const estado = opcion === "1" ? "libre" : "ocupado";

    const resultados = filtrarEspaciosPorEstado(datos, estado);

    console.log("\nResultados:");

    if (resultados.length === 0) {
        console.log("No hay espacios en este estado.");
        return;
    }

    resultados.forEach(espacio => {
        console.log(`${espacio.codigo} - ${espacio.estado}`);
    });
}

// Consultar historial de movimientos
async function mostrarHistorial(): Promise<void> {
    console.log("\n===== HISTORIAL DE MOVIMIENTOS =====");
    console.log("1. Todos los movimientos");
    console.log("2. Solo entradas");
    console.log("3. Solo salidas");

    const opcion = await rl.question("Seleccione una opción: ");

    let tipo: "TODOS" | "ENTRADA" | "SALIDA";

    switch (opcion) {
        case "1":
            tipo = "TODOS";
            break;
        case "2":
            tipo = "ENTRADA";
            break;
        case "3":
            tipo = "SALIDA";
            break;
        default:
            console.log("Opción no válida.");
            return;
    }

    const movimientos = consultarMovimientos(datos, tipo);

    if (movimientos.length === 0) {
        console.log("No hay movimientos registrados.");
        return;
    }

    movimientos.forEach(movimiento => {
        console.log("\nTipo:", movimiento.tipo);
        console.log("Placa:", movimiento.placa);
        console.log("Espacio:", movimiento.codigoEspacio);
        console.log("Fecha:", new Date(movimiento.fecha).toLocaleString());
    });
}

// Menú principal
async function iniciar(): Promise<void> {
    let opcion = "";

    while (opcion !== "0") {
        console.log("\n================================");
        console.log("       PARQUEO EXPRESS");
        console.log("================================");
        console.log("1. Consultar espacios");
        console.log("2. Registrar entrada");
        console.log("3. Registrar salida");
        console.log("4. Mostrar resumen");
        console.log("5. Crear espacio");
        console.log("6. Modificar espacio");
        console.log("7. Eliminar espacio");
console.log("8. Buscar vehículo por placa");
console.log("9. Filtrar espacios por estado");
console.log("10. Consultar historial de movimientos");
console.log("0. Salir");
        console.log("================================");

        opcion = await rl.question("Seleccione una opción: ");

        switch (opcion) {
            case "1":
                mostrarEspacios();
                break;

            case "2":
                await registrarIngreso();
                break;

            case "3":
                await registrarEgreso();
                break;

            case "4":
                mostrarResumen();
                break;

            case "5":
                await menuCrearEspacio();
                break;

            case "6":
                await menuActualizarEspacio();
                break;

            case "7":
                await menuEliminarEspacio();
                break;
case "8":
    await buscarVehiculo();
    break;

case "9":
    await filtrarEspacios();
    break;

case "10":
    await mostrarHistorial();
    break;

            case "0":
                console.log("Gracias por utilizar Parqueo Express.");
                break;

            default:
                console.log("Opción no válida.");
        }
    }

    rl.close();
}

iniciar();