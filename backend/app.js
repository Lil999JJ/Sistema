require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const carrerasRoutes = require('./routes/carreras');
const tesisRoutes = require('./routes/tesis');
const authRoutes = require('./routes/auth');
const usuariosRoutes = require('./routes/usuarios');
const { verificarToken, verificarEditor } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Log de peticiones
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Inicializar base de datos y tabla de usuarios
const DB_PATH = path.join(__dirname, 'db', 'control_academico.db');
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error al conectar con la base de datos:', err.message);
    } else {
        console.log('✅ Conectado a la base de datos SQLite');
        
        // Crear tabla de usuarios si no existe
        const schemaPath = path.join(__dirname, 'db', 'usuarios_schema.sql');
        if (fs.existsSync(schemaPath)) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            db.exec(schema, (err) => {
                if (err) {
                    console.error('Error al crear tabla de usuarios:', err.message);
                } else {
                    console.log('✅ Tabla de usuarios inicializada');
                }
            });
        }
    }
});

// Pasar db a las rutas
authRoutes.setDb(db);
usuariosRoutes.setDb(db);

// Rutas públicas
app.use('/api/auth', authRoutes.router);

// Rutas protegidas
app.use('/api/usuarios', usuariosRoutes.router);
app.use('/api/carreras', verificarToken, carrerasRoutes);
app.use('/api/tesis', verificarToken, verificarEditor, tesisRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({
        message: 'API del Sistema de Control de Portadas',
        version: '2.0.0',
        endpoints: {
            auth: '/api/auth',
            usuarios: '/api/usuarios',
            carreras: '/api/carreras',
            tesis: '/api/tesis'
        },
        nota: 'Las rutas requieren autenticación JWT excepto /api/auth/login'
    });
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores general
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📚 API disponible en http://localhost:${PORT}/api`);
});

module.exports = app;
