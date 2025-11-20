const express = require('express');
const cors = require('cors');
const path = require('path');

const carrerasRoutes = require('./routes/carreras');
const tesisRoutes = require('./routes/tesis');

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

// Rutas
app.use('/api/carreras', carrerasRoutes);
app.use('/api/tesis', tesisRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({
        message: 'API del Sistema de Control de Portadas',
        version: '1.0.0',
        endpoints: {
            carreras: '/api/carreras',
            tesis: '/api/tesis'
        }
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
