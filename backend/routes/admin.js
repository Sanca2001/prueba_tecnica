const express = require('express');
const Ticket  = require('../models/Ticket');
const Config  = require('../models/Config');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();
// Todas las rutas de este router requieren token + rol admin
router.use(authMiddleware, adminMiddleware);

// ── ESTADÍSTICAS DE VENTAS ────────────────────────────────────────────────
// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    let config = await Config.findOne({ singleton: true });
    if (!config) config = await Config.create({ singleton: true });

    // Calcular en tiempo real desde la colección de tickets
    const [ticketsSold, earningsResult] = await Promise.all([
      Ticket.countDocuments(),
      Ticket.aggregate([
        { $group: { _id: null, total: { $sum: '$pricePaid' } } }
      ])
    ]);

    const totalEarnings = earningsResult.length > 0
      ? parseFloat(earningsResult[0].total.toFixed(2))
      : 0;

    const availableCapacity = Math.max(0, config.totalCapacity - ticketsSold);

    res.json({
      ticketsSold,
      totalEarnings,
      totalCapacity: config.totalCapacity,
      availableCapacity
    });
  } catch (error) {
    console.error('Error en stats:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// ── LISTADO DE VENTAS (paginado) ──────────────────────────────────────────
// GET /api/admin/sales?page=1&limit=10
router.get('/sales', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const skip  = (page - 1) * limit;

    const [sales, total] = await Promise.all([
      Ticket.find()
        .populate('userId', 'name lastName email dni')
        .sort({ purchaseDate: -1 })
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments()
    ]);

    res.json({
      sales,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error en sales:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// ── LEER CONFIGURACIÓN ────────────────────────────────────────────────────
// GET /api/admin/config
router.get('/config', async (req, res) => {
  try {
    let config = await Config.findOne({ singleton: true });
    if (!config) {
      config = await Config.create({ singleton: true });
    } else {
      // Si el documento existe pero le faltan los campos de evento, los asignamos y guardamos
      let updated = false;
      const rawDoc = config.toObject({ defaults: false });
      if (rawDoc.eventTitle === undefined) { config.eventTitle = 'UEFA Champions League Final'; updated = true; }
      if (rawDoc.eventDate === undefined) { config.eventDate = 'Sáb 14.06.2025'; updated = true; }
      if (rawDoc.eventTime === undefined) { config.eventTime = '20:45 pm'; updated = true; }
      if (rawDoc.eventLocation === undefined) { config.eventLocation = 'Wembley, Inglaterra'; updated = true; }
      if (rawDoc.eventImage === undefined) { config.eventImage = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&fit=crop'; updated = true; }
      
      if (updated) {
        await config.save();
      }
    }
    res.json(config);
  } catch (error) {
    console.error('Error leyendo config:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// ── ACTUALIZAR CONFIGURACIÓN ──────────────────────────────────────────────
// PUT /api/admin/config
router.put('/config', async (req, res) => {
  try {
    const { 
      totalCapacity, 
      basePrice, 
      priceIncrement,
      eventTitle,
      eventDate,
      eventTime,
      eventLocation,
      eventImage
    } = req.body;

    const updated = await Config.findOneAndUpdate(
      { singleton: true },
      { 
        totalCapacity, 
        basePrice, 
        priceIncrement,
        eventTitle,
        eventDate,
        eventTime,
        eventLocation,
        eventImage
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ message: 'Configuración actualizada.', config: updated });
  } catch (error) {
    console.error('Error actualizando config:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

module.exports = router;
