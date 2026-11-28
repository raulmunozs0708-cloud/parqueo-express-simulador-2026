import type { DatosParqueo, Estancia, Espacio } from "./tipos";

// Buscar estancias por placa
export function buscarEstanciasPorPlaca(
    datos: DatosParqueo,
    placa: string
): Estancia[] {
    const placaBuscada = placa.trim().toUpperCase();

    if (placaBuscada === "") {
        return [];
    }

    return datos.estancias.filter(
        estancia => estancia.placa.toUpperCase().includes(placaBuscada)
    );
}

// Filtrar espacios libres u ocupados
export function filtrarEspaciosPorEstado(
    datos: DatosParqueo,
    estado: "libre" | "ocupado"
): Espacio[] {
    return datos.espacios.filter(
        espacio => espacio.estado === estado
    );
}

// Consultar movimientos
export interface Movimiento {
    id: number;
    placa: string;
    codigoEspacio: string;
    tipo: "ENTRADA" | "SALIDA";
    fecha: string;
}

export function consultarMovimientos(
    datos: DatosParqueo,
    tipo: "TODOS" | "ENTRADA" | "SALIDA"
): Movimiento[] {
    const movimientos: Movimiento[] = [];

    datos.estancias.forEach(estancia => {
        movimientos.push({
            id: estancia.id,
            placa: estancia.placa,
            codigoEspacio: estancia.codigoEspacio,
            tipo: "ENTRADA",
            fecha: estancia.fechaEntrada
        });

        if (estancia.fechaSalida !== null) {
            movimientos.push({
                id: estancia.id,
                placa: estancia.placa,
                codigoEspacio: estancia.codigoEspacio,
                tipo: "SALIDA",
                fecha: estancia.fechaSalida
            });
        }
    });

    return movimientos
        .filter(movimiento =>
            tipo === "TODOS" || movimiento.tipo === tipo
        )
        .sort((a, b) =>
            new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
        );
}