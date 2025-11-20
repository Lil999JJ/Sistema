const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db', 'control_academico.db');
const SCHEMA_PATH = path.join(__dirname, 'db', 'schema.sql');
const SEED_PATH = path.join(__dirname, 'db', 'carreras_seed.sql');

// Crear la base de datos
console.log('🔧 Inicializando base de datos...');

const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('❌ Error al crear la base de datos:', err.message);
        process.exit(1);
    }
    console.log('✅ Base de datos creada/conectada correctamente.');
});

// Leer y ejecutar el schema
const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');

db.exec(schema, (err) => {
    if (err) {
        console.error('❌ Error al crear las tablas:', err.message);
        db.close();
        process.exit(1);
    }
    console.log('✅ Tablas creadas correctamente.');

    // Leer y ejecutar el seed de carreras
    const seed = fs.readFileSync(SEED_PATH, 'utf8');

    db.exec(seed, (err) => {
        if (err) {
            console.error('❌ Error al insertar datos iniciales:', err.message);
            db.close();
            process.exit(1);
        }
        console.log('✅ Datos iniciales insertados correctamente.');

        // Verificar los datos insertados
        db.all('SELECT COUNT(*) as total FROM carreras', [], (err, rows) => {
            if (err) {
                console.error('❌ Error al verificar datos:', err.message);
            } else {
                console.log(`📊 Total de carreras cargadas: ${rows[0].total}`);
            }

            db.close((err) => {
                if (err) {
                    console.error('❌ Error al cerrar la base de datos:', err.message);
                } else {
                    console.log('✅ Base de datos inicializada exitosamente.');
                    console.log('🚀 Puedes iniciar el servidor con: npm start');
                }
            });
        });
    });
});
