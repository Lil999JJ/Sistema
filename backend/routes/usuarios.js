const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { verificarToken, verificarAdmin } = require('../middleware/auth');

// Variable global db se pasa desde app.js
let db;

const setDb = (database) => {
    db = database;
};

// GET /api/usuarios - Obtener todos los usuarios (solo admin)
router.get('/', verificarToken, verificarAdmin, (req, res) => {
    db.all(
        'SELECT id, username, rol, nombre_completo, activo, fecha_creacion FROM usuarios ORDER BY fecha_creacion DESC',
        [],
        (err, usuarios) => {
            if (err) {
                return res.status(500).json({ error: 'Error al obtener usuarios' });
            }
            res.json(usuarios);
        }
    );
});

// POST /api/usuarios - Crear nuevo usuario (solo admin)
router.post('/', verificarToken, verificarAdmin, async (req, res) => {
    const { username, password, rol, nombre_completo } = req.body;

    if (!username || !password || !rol || !nombre_completo) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    if (!['administrador', 'editor', 'consultor'].includes(rol)) {
        return res.status(400).json({ error: 'Rol inválido' });
    }

    try {
        // Hashear contraseña
        const password_hash = await bcrypt.hash(password, 10);

        db.run(
            'INSERT INTO usuarios (username, password_hash, rol, nombre_completo) VALUES (?, ?, ?, ?)',
            [username, password_hash, rol, nombre_completo],
            function(err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(400).json({ error: 'El nombre de usuario ya existe' });
                    }
                    return res.status(500).json({ error: 'Error al crear usuario' });
                }

                res.status(201).json({
                    id: this.lastID,
                    username,
                    rol,
                    nombre_completo,
                    mensaje: 'Usuario creado exitosamente'
                });
            }
        );
    } catch (error) {
        res.status(500).json({ error: 'Error al procesar contraseña' });
    }
});

// PUT /api/usuarios/:id - Actualizar usuario (solo admin)
router.put('/:id', verificarToken, verificarAdmin, async (req, res) => {
    const { id } = req.params;
    const { password, rol, nombre_completo, activo } = req.body;

    let updates = [];
    let values = [];

    if (rol !== undefined) {
        if (!['administrador', 'editor', 'consultor'].includes(rol)) {
            return res.status(400).json({ error: 'Rol inválido' });
        }
        updates.push('rol = ?');
        values.push(rol);
    }

    if (nombre_completo !== undefined) {
        updates.push('nombre_completo = ?');
        values.push(nombre_completo);
    }

    if (activo !== undefined) {
        updates.push('activo = ?');
        values.push(activo ? 1 : 0);
    }

    if (password) {
        try {
            const password_hash = await bcrypt.hash(password, 10);
            updates.push('password_hash = ?');
            values.push(password_hash);
        } catch (error) {
            return res.status(500).json({ error: 'Error al procesar contraseña' });
        }
    }

    if (updates.length === 0) {
        return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    values.push(id);

    db.run(
        `UPDATE usuarios SET ${updates.join(', ')} WHERE id = ?`,
        values,
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Error al actualizar usuario' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }

            res.json({ mensaje: 'Usuario actualizado exitosamente' });
        }
    );
});

// DELETE /api/usuarios/:id - Eliminar usuario (solo admin)
router.delete('/:id', verificarToken, verificarAdmin, (req, res) => {
    const { id } = req.params;

    // No permitir eliminar al usuario administrador principal (id = 1)
    if (id === '1') {
        return res.status(403).json({ error: 'No se puede eliminar al administrador principal' });
    }

    db.run(
        'DELETE FROM usuarios WHERE id = ?',
        [id],
        function(err) {
            if (err) {
                return res.status(500).json({ error: 'Error al eliminar usuario' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }

            res.json({ mensaje: 'Usuario eliminado exitosamente' });
        }
    );
});

module.exports = { router, setDb };
