import type { DatosParqueo } from "./tipos";

export function crearEspacio(
    datos: DatosParqueo,
    codigo: string
): boolean {
    const nuevoCodigo = codigo.trim().toUpperCase();

    if (nuevoCodigo === "") {
        return false;
    }

    const existe = datos.espacios.some(
        espacio => espacio.codigo === nuevoCodigo
    );

    if (existe) {
        return false;
    }

    datos.espacios.push({
        codigo: nuevoCodigo,
        estado: "libre"
    });

    return true;
}

export function actualizarEspacio(
    datos: DatosParqueo,
    codigoActual: string,
    codigoNuevo: string
): boolean {
    const actual = codigoActual.trim().toUpperCase();
    const nuevo = codigoNuevo.trim().toUpperCase();

    if (actual === "" || nuevo === "") {
        return false;
    }

    const espacio = datos.espacios.find(
        elemento => elemento.codigo === actual
    );

    if (!espacio) {
        return false;
    }

    const repetido = datos.espacios.some(
        elemento =>
            elemento.codigo === nuevo &&
            elemento.codigo !== actual
    );

    if (repetido) {
        return false;
    }

    espacio.codigo = nuevo;

    return true;
}

export function eliminarEspacio(
    datos: DatosParqueo,
    codigo: string
): boolean {
    const codigoBuscado = codigo.trim().toUpperCase();

    const espacio = datos.espacios.find(
        elemento => elemento.codigo === codigoBuscado
    );

    if (!espacio || espacio.estado !== "libre") {
        return false;
    }

    const tieneEstancias = datos.estancias.some(
        estancia => estancia.codigoEspacio === codigoBuscado
    );

    if (tieneEstancias) {
        return false;
    }

    datos.espacios = datos.espacios.filter(
        elemento => elemento.codigo !== codigoBuscado
    );

    return true;
}