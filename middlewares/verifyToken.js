const jwt = require('jsonwebtoken');

/**
 * Middleware que verifica la validez del JWT.
 * Busca el token en (por orden de prioridad):
 *  1. Cookie httpOnly 'authToken'
 *  2. Header Authorization: Bearer <token>
 */
const verifyToken = (req, res, next) => {
    const tokenFromCookie = req.cookies?.authToken;
    const authHeader = req.headers['authorization'];
    const tokenFromHeader = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : null;

    const token = tokenFromCookie || tokenFromHeader;

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'No autenticado. Token no proporcionado.',
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;    // { userId, role, iat, exp }
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                error: 'El token ha expirado. Por favor, inicia sesión nuevamente.',
            });
        }
        return res.status(401).json({
            success: false,
            error: 'Token inválido.',
        });
    }
};

module.exports = verifyToken;