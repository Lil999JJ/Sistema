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

// POST /api/tesis - Registrar una nueva tesis
router.post('/', (req, res) => {
    const db = getDB();
    const { carrera_codigo, codigo_tesis, tiene_portada, fecha, persona, observaciones } = req.body;

    // Validaciones
    if (!carrera_codigo || !codigo_tesis || tiene_portada === undefined || !fecha || !persona) {
        return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    // Validar formato de fecha (YYYY-MM-DD)
    const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!fechaRegex.test(fecha)) {
        return res.status(400).json({ error: 'Formato de fecha inválido. Use YYYY-MM-DD' });
    }

    const query = `
        INSERT INTO TesisRegistradas (carrera_codigo, codigo_tesis, tiene_portada, fecha, persona, observaciones)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(query, [carrera_codigo, codigo_tesis, tiene_portada ? 1 : 0, fecha, persona, observaciones || null], function(err) {
        if (err) {
            console.error('Error al registrar tesis:', err.message);
            res.status(500).json({ error: 'Error al registrar la tesis' });
        } else {
            res.status(201).json({
                id: this.lastID,
                message: 'Tesis registrada exitosamente'
            });
        }
        db.close();
    });
});

// PUT /api/tesis/:id - Actualizar una tesis existente
router.put('/:id', (req, res) => {
    const db = getDB();
    const { id } = req.params;
    const { carrera_codigo, codigo_tesis, tiene_portada, fecha, persona, observaciones } = req.body;

    // Validaciones
    if (!carrera_codigo || !codigo_tesis || tiene_portada === undefined || !fecha || !persona) {
        return res.status(400).json({ error: 'Faltan datos obligatorios' });
    }

    // Validar formato de fecha (YYYY-MM-DD)
    const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!fechaRegex.test(fecha)) {
        return res.status(400).json({ error: 'Formato de fecha inválido. Use YYYY-MM-DD' });
    }

    const query = `
        UPDATE TesisRegistradas 
        SET carrera_codigo = ?, codigo_tesis = ?, tiene_portada = ?, fecha = ?, persona = ?, observaciones = ?
        WHERE id = ?
    `;

    db.run(query, [carrera_codigo, codigo_tesis, tiene_portada ? 1 : 0, fecha, persona, observaciones || null, id], function(err) {
        if (err) {
            console.error('Error al actualizar tesis:', err.message);
            res.status(500).json({ error: 'Error al actualizar la tesis' });
        } else if (this.changes === 0) {
            res.status(404).json({ error: 'Tesis no encontrada' });
        } else {
            res.json({
                id: id,
                message: 'Tesis actualizada exitosamente'
            });
        }
        db.close();
    });
});

// GET /api/tesis - Obtener todas las tesis con filtros opcionales
router.get('/', (req, res) => {
    const db = getDB();
    const { carrera_codigo, carrera_nombre, codigo_tesis, persona, tiene_portada, fecha_desde, fecha_hasta } = req.query;

    let query = `
        SELECT t.*, c.nombre as carrera_nombre, c.nivel as carrera_nivel
        FROM TesisRegistradas t
        LEFT JOIN carreras c ON t.carrera_codigo = c.codigo
        WHERE 1=1
    `;
    let params = [];

    if (carrera_codigo) {
        query += ' AND t.carrera_codigo = ?';
        params.push(carrera_codigo);
    }

    if (carrera_nombre) {
        query += ' AND c.nombre LIKE ?';
        params.push(`%${carrera_nombre}%`);
    }

    if (codigo_tesis) {
        query += ' AND t.codigo_tesis LIKE ?';
        params.push(`%${codigo_tesis}%`);
    }

    if (persona) {
        query += ' AND t.persona LIKE ?';
        params.push(`%${persona}%`);
    }

    if (tiene_portada !== undefined) {
        query += ' AND t.tiene_portada = ?';
        params.push(tiene_portada === 'true' || tiene_portada === '1' ? 1 : 0);
    }

    if (fecha_desde) {
        query += ' AND t.fecha >= ?';
        params.push(fecha_desde);
    }

    if (fecha_hasta) {
        query += ' AND t.fecha <= ?';
        params.push(fecha_hasta);
    }

    query += ' ORDER BY t.fecha DESC, t.id DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('Error al obtener tesis:', err.message);
            res.status(500).json({ error: 'Error al obtener las tesis' });
        } else {
            res.json(rows);
        }
        db.close();
    });
});

// GET /api/tesis/:id - Obtener una tesis por ID
router.get('/:id', (req, res) => {
    const db = getDB();
    const { id } = req.params;

    const query = `
        SELECT t.*, c.nombre as carrera_nombre, c.nivel as carrera_nivel
        FROM TesisRegistradas t
        LEFT JOIN carreras c ON t.carrera_codigo = c.codigo
        WHERE t.id = ?
    `;

    db.get(query, [id], (err, row) => {
        if (err) {
            console.error('Error al obtener tesis:', err.message);
            res.status(500).json({ error: 'Error al obtener la tesis' });
        } else if (!row) {
            res.status(404).json({ error: 'Tesis no encontrada' });
        } else {
            res.json(row);
        }
        db.close();
    });
});

// GET /api/tesis/mes/:aaaa-mm - Estadísticas por mes
router.get('/mes/:periodo', (req, res) => {
    const db = getDB();
    const { periodo } = req.params;

    // Validar formato YYYY-MM
    const periodoRegex = /^\d{4}-\d{2}$/;
    if (!periodoRegex.test(periodo)) {
        return res.status(400).json({ error: 'Formato de periodo inválido. Use YYYY-MM' });
    }

    const query = `
        SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN tiene_portada = 1 THEN 1 ELSE 0 END) as con_portada,
            SUM(CASE WHEN tiene_portada = 0 THEN 1 ELSE 0 END) as sin_portada,
            persona,
            COUNT(*) as cantidad
        FROM TesisRegistradas
        WHERE strftime('%Y-%m', fecha) = ?
        GROUP BY persona
    `;

    db.all(query, [periodo], (err, rows) => {
        if (err) {
            console.error('Error al obtener estadísticas:', err.message);
            res.status(500).json({ error: 'Error al obtener estadísticas' });
            db.close();
            return;
        }

        // Calcular totales generales
        const queryTotales = `
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN tiene_portada = 1 THEN 1 ELSE 0 END) as con_portada,
                SUM(CASE WHEN tiene_portada = 0 THEN 1 ELSE 0 END) as sin_portada
            FROM TesisRegistradas
            WHERE strftime('%Y-%m', fecha) = ?
        `;

        db.get(queryTotales, [periodo], (err, totales) => {
            if (err) {
                console.error('Error al obtener totales:', err.message);
                res.status(500).json({ error: 'Error al obtener estadísticas' });
            } else {
                const por_persona = {};
                rows.forEach(row => {
                    por_persona[row.persona] = row.cantidad;
                });

                // Obtener estadísticas por carrera
                const queryCarreras = `
                    SELECT 
                        c.nombre as carrera,
                        c.nivel,
                        COUNT(*) as total,
                        SUM(CASE WHEN t.tiene_portada = 1 THEN 1 ELSE 0 END) as con_portada,
                        SUM(CASE WHEN t.tiene_portada = 0 THEN 1 ELSE 0 END) as sin_portada
                    FROM TesisRegistradas t
                    LEFT JOIN carreras c ON t.carrera_codigo = c.codigo
                    WHERE strftime('%Y-%m', t.fecha) = ?
                    GROUP BY t.carrera_codigo, c.nombre, c.nivel
                    ORDER BY total DESC
                `;

                db.all(queryCarreras, [periodo], (err, carreras) => {
                    if (err) {
                        console.error('Error al obtener estadísticas por carrera:', err.message);
                        res.status(500).json({ error: 'Error al obtener estadísticas' });
                    } else {
                        res.json({
                            periodo: periodo,
                            total: totales.total || 0,
                            con_portada: totales.con_portada || 0,
                            sin_portada: totales.sin_portada || 0,
                            por_persona: por_persona,
                            por_carrera: carreras || []
                        });
                    }
                    db.close();
                });
            }
        });
    });
});

// DELETE /api/tesis/:id - Eliminar una tesis (por error)
router.delete('/:id', (req, res) => {
    const db = getDB();
    const { id } = req.params;

    db.run('DELETE FROM TesisRegistradas WHERE id = ?', [id], function(err) {
        if (err) {
            console.error('Error al eliminar tesis:', err.message);
            res.status(500).json({ error: 'Error al eliminar la tesis' });
        } else if (this.changes === 0) {
            res.status(404).json({ error: 'Tesis no encontrada' });
        } else {
            res.json({ message: 'Tesis eliminada exitosamente' });
        }
        db.close();
    });
});

module.exports = router;
