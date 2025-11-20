const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, verificarToken } = require('../middleware/auth');

// Variable global db se pasa desde app.js
let db;

const setDb = (database) => {
    db = database;
};

// POST /api/auth/login - Iniciar sesión
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
    }

    db.get(
        'SELECT * FROM usuarios WHERE username = ? AND activo = 1',
        [username],
        async (err, usuario) => {
            if (err) {
                return res.status(500).json({ error: 'Error al buscar usuario' });
            }

            if (!usuario) {
                return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
            }

            // Verificar contraseña
            const passwordValido = await bcrypt.compare(password, usuario.password_hash);

            if (!passwordValido) {
                return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
            }

            // Generar token JWT
            const token = jwt.sign(
                { 
                    id: usuario.id, 
                    username: usuario.username, 
                    rol: usuario.rol,
                    nombre_completo: usuario.nombre_completo
                },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.json({
                token,
                usuario: {
                    id: usuario.id,
                    username: usuario.username,
                    rol: usuario.rol,
                    nombre_completo: usuario.nombre_completo
                }
            });
        }
    );
});

// GET /api/auth/verify - Verificar token
router.get('/verify', verificarToken, (req, res) => {
    res.json({ 
        valido: true, 
        usuario: req.usuario 
    });
});

// POST /api/auth/logout - Cerrar sesión (solo para registro, el token se elimina en frontend)
router.post('/logout', verificarToken, (req, res) => {
    res.json({ mensaje: 'Sesión cerrada exitosamente' });
});

module.exports = { router, setDb };
