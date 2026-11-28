import type { DatosParqueo, Espacio } from "../src/tipos";
import type { Movimiento } from "../src/consultas";

import {
    registrarEntrada,
    registrarSalida
} from "../src/estancias";

import {
    crearEspacio,
    actualizarEspacio,
    eliminarEspacio
} from "../src/espacios";

import {
    buscarEstanciasPorPlaca,
    filtrarEspaciosPorEstado,
    consultarMovimientos
} from "../src/consultas";

// ========================================
// DATOS DEL SISTEMA
// ========================================

let datos: DatosParqueo = {
    espacios: [],
    estancias: [],
    recaudacion: 0
};

// ========================================
// ELEMENTOS HTML
// ========================================

function obtenerElemento<T extends HTMLElement>(id: string): T {
    const elemento = document.getElementById(id);

    if (!elemento) {
        throw new Error("No se encontró el elemento: " + id);
    }

    return elemento as T;
}

const mensaje = obtenerElemento<HTMLDivElement>("mensaje");

const totalEspacios = obtenerElemento<HTMLElement>("totalEspacios");
const espaciosLibres = obtenerElemento<HTMLElement>("espaciosLibres");
const espaciosOcupados = obtenerElemento<HTMLElement>("espaciosOcupados");
const vehiculosActivos = obtenerElemento<HTMLElement>("vehiculosActivos");
const recaudacion = obtenerElemento<HTMLElement>("recaudacion");

const formEntrada = obtenerElemento<HTMLFormElement>("formEntrada");
const formSalida = obtenerElemento<HTMLFormElement>("formSalida");
const formCrearEspacio = obtenerElemento<HTMLFormElement>("formCrearEspacio");

const placaEntrada = obtenerElemento<HTMLInputElement>("placaEntrada");
const espacioEntrada = obtenerElemento<HTMLSelectElement>("espacioEntrada");
const placaSalida = obtenerElemento<HTMLInputElement>("placaSalida");
const codigoNuevoEspacio = obtenerElemento<HTMLInputElement>("codigoNuevoEspacio");

const filtroEstado = obtenerElemento<HTMLSelectElement>("filtroEstado");
const buscarPlaca = obtenerElemento<HTMLInputElement>("buscarPlaca");
const filtroMovimiento = obtenerElemento<HTMLSelectElement>("filtroMovimiento");

const tablaEspacios = obtenerElemento<HTMLTableSectionElement>("tablaEspacios");
const tablaHistorial = obtenerElemento<HTMLTableSectionElement>("tablaHistorial");

// ========================================
// MOSTRAR MENSAJES
// ========================================

function mostrarMensaje(texto: string, tipo: string = ""): void {
    mensaje.textContent = texto;
    mensaje.className = "mensaje";

    if (tipo !== "") {
        mensaje.classList.add(tipo);
    }
}

// ========================================
// CARGAR DATOS
// ========================================

async function cargarDatos(): Promise<void> {
    try {
        const respuesta = await fetch("/data/parqueo.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo JSON.");
        }

        const informacion = await respuesta.json() as DatosParqueo;

        if (
            !Array.isArray(informacion.espacios) ||
            !Array.isArray(informacion.estancias) ||
            typeof informacion.recaudacion !== "number"
        ) {
            throw new Error("Los datos del JSON no son válidos.");
        }

        datos = informacion;

        actualizarInterfaz();

        mostrarMensaje("Información cargada correctamente.", "exito");

    } catch (error) {
        console.error(error);
        mostrarMensaje("No se pudieron cargar los datos.", "error");
    }
}

// ========================================
// ACTUALIZAR INTERFAZ
// ========================================

function actualizarInterfaz(): void {
    actualizarResumen();
    mostrarEspacios();
    cargarEspaciosDisponibles();
    mostrarHistorial();
}

// ========================================
// RESUMEN
// ========================================

function actualizarResumen(): void {
    const libres = datos.espacios.filter(
        espacio => espacio.estado === "libre"
    ).length;

    const ocupados = datos.espacios.filter(
        espacio => espacio.estado === "ocupado"
    ).length;

    const activas = datos.estancias.filter(
        estancia => estancia.estado === "activa"
    ).length;

    totalEspacios.textContent = String(datos.espacios.length);
    espaciosLibres.textContent = String(libres);
    espaciosOcupados.textContent = String(ocupados);
    vehiculosActivos.textContent = String(activas);

    recaudacion.textContent = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(datos.recaudacion);
}

// ========================================
// ESPACIOS DISPONIBLES
// ========================================

function cargarEspaciosDisponibles(): void {
    espacioEntrada.replaceChildren();

    const opcionInicial = document.createElement("option");
    opcionInicial.value = "";
    opcionInicial.textContent = "Seleccione un espacio";

    espacioEntrada.appendChild(opcionInicial);

    const disponibles = datos.espacios.filter(
        espacio => espacio.estado === "libre"
    );

    disponibles.forEach(espacio => {
        const opcion = document.createElement("option");

        opcion.value = espacio.codigo;
        opcion.textContent = espacio.codigo;

        espacioEntrada.appendChild(opcion);
    });
}

// ========================================
// MOSTRAR ESPACIOS Y CRUD
// ========================================

function mostrarEspacios(): void {
    tablaEspacios.replaceChildren();

    const estado = filtroEstado.value;
    const placa = buscarPlaca.value.trim().toUpperCase();

    let espaciosFiltrados: Espacio[];

    if (estado === "libre" || estado === "ocupado") {
        espaciosFiltrados = filtrarEspaciosPorEstado(datos, estado);
    } else {
        espaciosFiltrados = datos.espacios;
    }

    const coincidencias = placa !== ""
        ? buscarEstanciasPorPlaca(datos, placa)
        : [];

    const resultados = espaciosFiltrados.filter(espacio =>
        placa === "" ||
        coincidencias.some(
            estancia => estancia.codigoEspacio === espacio.codigo
        )
    );

    if (resultados.length === 0) {
        agregarFilaVacia(
            tablaEspacios,
            4,
            "No se encontraron resultados."
        );
        return;
    }

    resultados.forEach(espacio => {
        const fila = document.createElement("tr");

        const celdaCodigo = crearCelda(espacio.codigo);

        const celdaEstado = crearCelda(
            espacio.estado === "libre" ? "Libre" : "Ocupado",
            espacio.estado
        );

        const estancia = placa !== ""
            ? coincidencias.find(
                elemento => elemento.codigoEspacio === espacio.codigo
            )
            : datos.estancias.find(
                elemento =>
                    elemento.codigoEspacio === espacio.codigo &&
                    elemento.estado === "activa"
            );

        let vehiculo = "—";

        if (estancia) {
            vehiculo = estancia.placa;

            if (estancia.estado === "finalizada") {
                vehiculo += " (finalizado)";
            }
        }

        const celdaVehiculo = crearCelda(vehiculo);

        // BOTÓN EDITAR
        const celdaAcciones = document.createElement("td");

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.textContent = "Editar";

        botonEditar.addEventListener("click", () => {
            const nuevoCodigo = prompt(
                "Ingrese el nuevo código:",
                espacio.codigo
            );

            if (nuevoCodigo === null) {
                return;
            }

            const resultado = actualizarEspacio(
                datos,
                espacio.codigo,
                nuevoCodigo
            );

            if (resultado) {
                actualizarInterfaz();
                mostrarMensaje("Espacio modificado correctamente.", "exito");
            } else {
                mostrarMensaje(
                    "No se pudo modificar. Compruebe el código.",
                    "error"
                );
            }
        });

        // BOTÓN ELIMINAR
        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.textContent = "Eliminar";
        botonEliminar.style.marginLeft = "8px";

        botonEliminar.addEventListener("click", () => {
            const confirmar = confirm(
                "¿Desea eliminar el espacio " + espacio.codigo + "?"
            );

            if (!confirmar) {
                return;
            }

            const resultado = eliminarEspacio(datos, espacio.codigo);

            if (resultado) {
                actualizarInterfaz();
                mostrarMensaje("Espacio eliminado correctamente.", "exito");
            } else {
                mostrarMensaje(
                    "No se puede eliminar: el espacio debe estar libre y sin estancias asociadas.",
                    "error"
                );
            }
        });

        celdaAcciones.appendChild(botonEditar);
        celdaAcciones.appendChild(botonEliminar);

        fila.appendChild(celdaCodigo);
        fila.appendChild(celdaEstado);
        fila.appendChild(celdaVehiculo);
        fila.appendChild(celdaAcciones);

        tablaEspacios.appendChild(fila);
    });
}

// ========================================
// CREAR ESPACIO
// ========================================

formCrearEspacio.addEventListener("submit", (evento: SubmitEvent) => {
    evento.preventDefault();

    const codigo = codigoNuevoEspacio.value.trim().toUpperCase();

    if (codigo === "") {
        mostrarMensaje("Ingrese un código válido.", "error");
        return;
    }

    const resultado = crearEspacio(datos, codigo);

    if (!resultado) {
        mostrarMensaje(
            "No se pudo crear. El código ya existe o no es válido.",
            "error"
        );
        return;
    }

    formCrearEspacio.reset();

    actualizarInterfaz();

    mostrarMensaje("Espacio creado correctamente: " + codigo, "exito");
});

// ========================================
// CREAR CELDAS Y FILAS VACÍAS
// ========================================

function crearCelda(
    texto: string,
    clase: string = ""
): HTMLTableCellElement {
    const celda = document.createElement("td");

    celda.textContent = texto;

    if (clase !== "") {
        celda.className = clase;
    }

    return celda;
}

function agregarFilaVacia(
    tabla: HTMLTableSectionElement,
    columnas: number,
    texto: string
): void {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");

    celda.colSpan = columnas;
    celda.textContent = texto;

    fila.appendChild(celda);
    tabla.appendChild(fila);
}

// ========================================
// REGISTRAR ENTRADA
// ========================================

formEntrada.addEventListener("submit", (evento: SubmitEvent) => {
    evento.preventDefault();

    const placa = placaEntrada.value.trim().toUpperCase();
    const codigo = espacioEntrada.value;

    if (placa === "" || codigo === "") {
        mostrarMensaje("Complete todos los campos.", "error");
        return;
    }

    const resultado = registrarEntrada(datos, placa, codigo);

    if (!resultado) {
        mostrarMensaje(
            "No se pudo registrar la entrada. Revise los datos.",
            "error"
        );
        return;
    }

    formEntrada.reset();

    actualizarInterfaz();

    mostrarMensaje("Entrada registrada correctamente: " + placa, "exito");
});

// ========================================
// REGISTRAR SALIDA
// ========================================

formSalida.addEventListener("submit", (evento: SubmitEvent) => {
    evento.preventDefault();

    const placa = placaSalida.value.trim().toUpperCase();

    if (placa === "") {
        mostrarMensaje("Ingrese una placa.", "error");
        return;
    }

    const estancia = datos.estancias.find(
        elemento =>
            elemento.placa === placa &&
            elemento.estado === "activa"
    );

    if (!estancia) {
        mostrarMensaje(
            "No existe una estancia activa para esta placa.",
            "error"
        );
        return;
    }

    registrarSalida(datos, estancia.id);

    formSalida.reset();

    actualizarInterfaz();

    mostrarMensaje("Salida registrada correctamente. Pago: $1", "exito");
});

// ========================================
// HISTORIAL
// ========================================

function mostrarHistorial(): void {
    tablaHistorial.replaceChildren();

    const opcion = filtroMovimiento.value;

    const tipo: "TODOS" | "ENTRADA" | "SALIDA" =
        opcion === "ENTRADA" || opcion === "SALIDA"
            ? opcion
            : "TODOS";

    const movimientos: Movimiento[] = consultarMovimientos(datos, tipo);

    if (movimientos.length === 0) {
        agregarFilaVacia(
            tablaHistorial,
            4,
            "No hay movimientos registrados."
        );
        return;
    }

    movimientos.forEach(movimiento => {
        const fila = document.createElement("tr");

        const fecha = new Date(movimiento.fecha).toLocaleString("es-SV");

        fila.appendChild(crearCelda(movimiento.placa));
        fila.appendChild(crearCelda(movimiento.codigoEspacio));
        fila.appendChild(crearCelda(movimiento.tipo));
        fila.appendChild(crearCelda(fecha));

        tablaHistorial.appendChild(fila);
    });
}

// ========================================
// EVENTOS DE FILTROS
// ========================================

filtroEstado.addEventListener("change", mostrarEspacios);
buscarPlaca.addEventListener("input", mostrarEspacios);
filtroMovimiento.addEventListener("change", mostrarHistorial);

// ========================================
// INICIAR APLICACIÓN
// ========================================

cargarDatos();