const express = require('express');
const verifyToken = require('../middlewares/verifyToken');
const authorizeRole = require('../middlewares/authorizeRole');
const { getProfile } = require('../controllers/profileController');
const { getDashboard } = require('../controllers/adminController');

const router = express.Router();

// Cualquier usuario autenticado (con JWT válido)
router.get('/profile', verifyToken, getProfile);

// Solo usuarios con rol 'admin'
router.get('/admin', verifyToken, authorizeRole('admin'), getDashboard);

module.exports = router;