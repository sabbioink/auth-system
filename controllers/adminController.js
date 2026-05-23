const User = require('../models/User');

const getDashboard = async (req, res) => {
    try {
        const users = await User.find({}).select('-password -__v').lean();

        return res.status(200).json({
            success: true,
            message: `Panel de administración. Bienvenido, ${req.user.role}.`,
            data: {
                totalUsers: users.length,
                users,
            },
        });
    } catch (err) {
        console.error('[Admin Error]', err);
        return res.status(500).json({ success: false, error: 'Error interno del servidor.' });
    }
};

module.exports = { getDashboard };