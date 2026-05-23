require('dotenv').config();
const express  = require('express');
const passport = require('passport');
const jwt      = require('jsonwebtoken');
const { register, login, logout } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register);
router.post(
    '/login',
    passport.authenticate('local', { session: false, failWithError: true }),
    login,
    (err, req, res, next) => res.status(401).json({ success: false, error: err.message || 'Credenciales incorrectas.' })
);
router.post('/logout', logout);

router.get('/session', (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(200).json({ authenticated: false });
    }
    return res.status(200).json({ authenticated: true, user: req.user });
});

router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get(
    '/github/callback',
    passport.authenticate('github', { failureRedirect: '/login?error=oauth_failed', session: true }),
    (req, res) => {
        const token = jwt.sign(
            { userId: req.user._id.toString(), role: req.user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );
        res.cookie('authToken', token, {
            httpOnly: true, sameSite: 'Lax',
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 1000,
        });
        res.redirect(`${process.env.CLIENT_ORIGIN}/dashboard`);
    }
);

module.exports = router;