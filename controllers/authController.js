require('dotenv').config();
const User = require('../models/User');
const jwt  = require('jsonwebtoken');

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const register = async (req, res) => {
    const { email, password, displayName } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, error: 'Email y contraseña son obligatorios.' });
    }

    try {
        const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (existingUser) {
            return res.status(409).json({ success: false, error: 'Ya existe una cuenta con ese email.' });
        }

        const newUser = new User({
            email,
            password,
            displayName: displayName || email.split('@')[0],
            authProvider: 'local',
        });
        await newUser.save();

        return res.status(201).json({
            success: true,
            message: 'Usuario registrado.',
            data: { id: newUser._id, email: newUser.email, role: newUser.role },
        });
    } catch (err) {
        console.error('[Register Error Name]:', err.name);
        console.error('[Register Error Message]:', err.message);
        if (err.name === 'ValidationError') {
            return res.status(422).json({ success: false, error: Object.values(err.errors).map(e => e.message).join('. ') });
        }
        return res.status(500).json({ success: false, error: err.message });
    }
};

const login = (req, res) => {
    const user  = req.user;
    const token = jwt.sign(
        { userId: user._id.toString(), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );

    res.cookie('authToken', token, {
        httpOnly: true,
        sameSite: 'Lax',
        secure:   IS_PRODUCTION,
        maxAge:   60 * 60 * 1000,
    });

    return res.status(200).json({
        success: true,
        message: 'Inicio de sesión exitoso.',
        token,
        user: { id: user._id, email: user.email, displayName: user.displayName, role: user.role },
    });
};

const logout = (req, res) => {
    req.logout((err) => { if (err) console.error(err); });

    if (req.session) {
        req.session.destroy((err) => { if (err) console.error(err); });
    }

    res.clearCookie('authToken', { httpOnly: true, sameSite: 'Lax', secure: IS_PRODUCTION, path: '/' });
    res.clearCookie('sid',       { httpOnly: true, sameSite: 'Lax', secure: IS_PRODUCTION, path: '/' });

    return res.status(200).json({ success: true, message: 'Sesión cerrada correctamente.' });
};

module.exports = { register, login, logout };