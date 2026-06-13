const express = require('express');
const User = require('../models/User');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// ── BUSCAR USUARIOS por nombre o DNI (Admin, paginado) ────────────────────
// GET /api/users/search?q=texto&page=1&limit=10
router.get('/search', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const q     = (req.query.q || '').trim();
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const skip  = (page - 1) * limit;

    // $regex con string literal para que el 0 inicial no se interprete como octal
    // 'i' = case-insensitive
    // Se busca coincidencia parcial tanto en nombre como en DNI
    const searchFilter = q
      ? {
          $or: [
            { name:     { $regex: q, $options: 'i' } },
            { lastName: { $regex: q, $options: 'i' } },
            { dni:      { $regex: q, $options: 'i' } }
          ]
        }
      : {};

    const [users, total] = await Promise.all([
      User.find(searchFilter, '-password')   // nunca devolver la contraseña
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(searchFilter)
    ]);

    res.json({
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error buscando usuarios:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// ── LISTAR TODOS LOS USUARIOS (Admin, paginado) ───────────────────────────
// GET /api/users?page=1&limit=10
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const skip  = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({}, '-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments()
    ]);

    res.json({ users, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Error listando usuarios:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

module.exports = router;
