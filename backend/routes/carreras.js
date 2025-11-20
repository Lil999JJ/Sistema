const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db', 'control_academico.db');

// Función helper para ejecutar queries
const getDB = () => {
    return new sqlite3.Database(DB_PATH, (err) => {
        if (err) {
            console.error('Error al conectar con la base de datos:', err.message);
        }
    });
};

// GET /api/carreras - Obtener todas las carreras
router.get('/', (req, res) => {
    const db = getDB();
    const { nivel } = req.query;

    let query = 'SELECT * FROM carreras';
    let params = [];

    if (nivel) {
        query += ' WHERE nivel = ?';
        params.push(nivel.toUpperCase());
    }

    query += ' ORDER BY nivel, nombre';

    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('Error al obtener carreras:', err.message);
            res.status(500).json({ error: 'Error al obtener las carreras' });
        } else {
            res.json(rows);
        }
        db.close();
    });
});

// GET /api/carreras/:codigo - Obtener una carrera por código
router.get('/:codigo', (req, res) => {
    const db = getDB();
    const { codigo } = req.params;

    db.get('SELECT * FROM carreras WHERE codigo = ?', [codigo], (err, row) => {
        if (err) {
            console.error('Error al obtener carrera:', err.message);
            res.status(500).json({ error: 'Error al obtener la carrera' });
        } else if (!row) {
            res.status(404).json({ error: 'Carrera no encontrada' });
        } else {
            res.json(row);
        }
        db.close();
    });
});

module.exports = router;
