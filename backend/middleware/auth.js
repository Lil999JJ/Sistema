const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'tu_clave_secreta_muy_segura_cambiar_en_produccion';

// Middleware para verificar token JWT
const verificarToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'No se proporcionó token de autenticación' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.usuario = decoded; // { id, username, rol }
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Token inválido o expirado' });
    }
};

// Middleware para verificar rol de administrador
const verificarAdmin = (req, res, next) => {
    if (req.usuario.rol !== 'administrador') {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de administrador' });
    }
    next();
};

// Middleware para verificar rol de editor o superior
const verificarEditor = (req, res, next) => {
    if (req.usuario.rol !== 'administrador' && req.usuario.rol !== 'editor') {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de editor o administrador' });
    }
    next();
};

module.exports = {
    verificarToken,
    verificarAdmin,
    verificarEditor,
    JWT_SECRET
};
