export interface Espacio {
    codigo: string;
    estado: "libre" | "ocupado";
}

export interface Estancia {
    id: number;
    placa: string;
    codigoEspacio: string;
    fechaEntrada: string;
    fechaSalida: string | null;
    estado: "activa" | "finalizada";
}

export interface DatosParqueo {
    espacios: Espacio[];
    estancias: Estancia[];
    recaudacion: number;
}