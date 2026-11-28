import { DatosParqueo, Estancia } from "./tipos";

// Registrar la entrada de un vehículo
export function registrarEntrada(
    datos: DatosParqueo,
    placa: string,
    codigoEspacio: string
): Estancia {

    // Normalizar la placa y el código del espacio
    const placaNormalizada = placa.trim().toUpperCase();
    const codigoNormalizado = codigoEspacio.trim().toUpperCase();

    // Validar que la placa no esté vacía
    if (placaNormalizada === "") {
        throw new Error("La placa es obligatoria.");
    }

    // Buscar el espacio
    const espacio = datos.espacios.find(
        espacio => espacio.codigo === codigoNormalizado
    );

    // Validar que el espacio exista
    if (!espacio) {
        throw new Error("El espacio no existe.");
    }

    // Validar que el espacio esté libre
    if (espacio.estado !== "libre") {
        throw new Error("El espacio está ocupado.");
    }

    // Validar que la placa no tenga otra estancia activa
    const placaDuplicada = datos.estancias.some(
        estancia =>
            estancia.placa === placaNormalizada &&
            estancia.estado === "activa"
    );

    if (placaDuplicada) {
        throw new Error("La placa ya tiene una estancia activa.");
    }

    // Crear la estancia
    const nuevaEstancia: Estancia = {
        id: datos.estancias.length + 1,
        placa: placaNormalizada,
        codigoEspacio: codigoNormalizado,
        fechaEntrada: new Date().toISOString(),
        fechaSalida: null,
        estado: "activa"
    };

    // Guardar la estancia
    datos.estancias.push(nuevaEstancia);

    // Ocupar el espacio
    espacio.estado = "ocupado";

    return nuevaEstancia;
}

// Registrar la salida de un vehículo
export function registrarSalida(
    datos: DatosParqueo,
    idEstancia: number
): void {

    // Buscar la estancia
    const estancia = datos.estancias.find(
        estancia => estancia.id === idEstancia
    );

    // Validar que la estancia exista
    if (!estancia) {
        throw new Error("La estancia no existe.");
    }

    // Validar que la estancia esté activa
    if (estancia.estado !== "activa") {
        throw new Error("La estancia ya fue finalizada.");
    }

    // Buscar el espacio asociado
    const espacio = datos.espacios.find(
        espacio => espacio.codigo === estancia.codigoEspacio
    );

    // Validar que el espacio exista y esté ocupado
    if (!espacio || espacio.estado !== "ocupado") {
        throw new Error("El espacio asociado no es válido.");
    }

    // Finalizar la estancia
    estancia.fechaSalida = new Date().toISOString();
    estancia.estado = "finalizada";

    // Liberar el espacio
    espacio.estado = "libre";

    // Cobrar exactamente un dólar
    datos.recaudacion += 1;
}