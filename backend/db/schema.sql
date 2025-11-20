-- Tabla de carreras, maestrías y especialidades
CREATE TABLE IF NOT EXISTS carreras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT NOT NULL UNIQUE,
    nivel TEXT NOT NULL,
    nombre TEXT NOT NULL
);

-- Tabla de tesis registradas
CREATE TABLE IF NOT EXISTS TesisRegistradas(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    carrera_codigo TEXT NOT NULL,
    codigo_tesis TEXT NOT NULL,
    tiene_portada INTEGER NOT NULL,
    fecha TEXT NOT NULL,
    persona TEXT NOT NULL,
    observaciones TEXT,
    FOREIGN KEY (carrera_codigo) REFERENCES carreras(codigo)
);
