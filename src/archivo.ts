import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { DatosParqueo } from "./tipos";

const RUTA_DATOS = resolve(process.cwd(), "data", "parqueo.json");

export function cargarDatos(): DatosParqueo {
    const contenido = readFileSync(RUTA_DATOS, "utf-8")
        .replace(/^\uFEFF/, "");

    return JSON.parse(contenido) as DatosParqueo;
}

export function guardarDatos(datos: DatosParqueo): void {
    const contenido = JSON.stringify(datos, null, 2);
    writeFileSync(RUTA_DATOS, contenido, "utf-8");
}