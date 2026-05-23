const User = require('../models/User');

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-password -__v');

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'Usuario no encontrado.',
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (err) {
        console.error('[Profile Error]', err);
        return res.status(500).json({ success: false, error: 'Error interno del servidor.' });
    }
};

module.exports = { getProfile };