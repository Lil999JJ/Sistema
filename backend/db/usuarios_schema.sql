-- Crear tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    rol TEXT NOT NULL CHECK(rol IN ('administrador', 'editor', 'consultor')),
    nombre_completo TEXT NOT NULL,
    activo INTEGER DEFAULT 1,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insertar usuario administrador por defecto
-- Username: admin
-- Password: admin123
INSERT OR IGNORE INTO usuarios (username, password_hash, rol, nombre_completo) 
VALUES ('admin', '$2b$10$vcyzlPQ4qOx1N1j.ekmrYOBNwEAagSw7b3VQtE8hCP9xotIrMI2E2', 'administrador', 'Administrador del Sistema');
