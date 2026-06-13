const express = require('express');
const Ticket = require('../models/Ticket');
const Config = require('../models/Config');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// ── INFORMACIÓN DE TICKETS (Público) ──────────────────────────────────────────
router.get('/landing-info', async (req, res) => {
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

    const ticketsSold = await Ticket.countDocuments();
    const availableTickets = Math.max(0, config.totalCapacity - ticketsSold);
    const currentPrice = parseFloat(
      (config.basePrice + ticketsSold * config.priceIncrement).toFixed(2)
    );

    res.json({
      totalCapacity: config.totalCapacity,
      ticketsSold,
      availableTickets,
      currentPrice,
      eventTitle: config.eventTitle,
      eventDate: config.eventDate,
      eventTime: config.eventTime,
      eventLocation: config.eventLocation,
      eventImage: config.eventImage
    });
  } catch (error) {
    console.error('Error al obtener info de landing:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// ── COMPRAR TICKET (Protegido) ─────────────────────────────────────────────
router.post('/buy', authMiddleware, async (req, res) => {
  try {
    const { pricePaid: clientPricePaid } = req.body;

    // Obtener config (o crearla con defaults si no existe)
    let config = await Config.findOne({ singleton: true });
    if (!config) {
      config = await Config.create({ singleton: true });
    }

    // Contar tickets vendidos para calcular el precio dinámico
    const ticketsSold = await Ticket.countDocuments();

    // Verificar aforo
    if (ticketsSold >= config.totalCapacity) {
      return res.status(400).json({ message: 'No hay más entradas disponibles. Aforo agotado.' });
    }

    // Calcular precio: basePrice + (ticketsSold * priceIncrement)
    const pricePaid = parseFloat(
      (config.basePrice + ticketsSold * config.priceIncrement).toFixed(2)
    );

    // Validar que el precio cobrado sea el mismo que el usuario vio
    if (clientPricePaid !== undefined) {
      const clientPrice = parseFloat(clientPricePaid);
      if (Math.abs(clientPrice - pricePaid) > 0.01) {
        return res.status(400).json({
          message: `El precio del ticket ha cambiado. El precio actual es $${pricePaid.toFixed(2)}. Por favor, recarga la página.`
        });
      }
    }

    const newTicket = new Ticket({
      userId: req.user.id,
      pricePaid
    });

    await newTicket.save();

    res.status(201).json({
      message: 'Ticket comprado exitosamente.',
      ticket: newTicket
    });
  } catch (error) {
    console.error('Error al comprar ticket:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// ── MIS TICKETS (Protegido, paginado) ─────────────────────────────────────
router.get('/my-tickets', authMiddleware, async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 6);
    const skip  = (page - 1) * limit;

    const [tickets, total, config] = await Promise.all([
      Ticket.find({ userId: req.user.id })
        .sort({ purchaseDate: -1 })
        .skip(skip)
        .limit(limit),
      Ticket.countDocuments({ userId: req.user.id }),
      Config.findOne({ singleton: true })
    ]);

    res.json({
      tickets,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      eventTitle: config?.eventTitle || 'UEFA Champions League Final',
      eventDate: config?.eventDate || 'Sáb 14.06.2025',
      eventTime: config?.eventTime || '20:45 pm',
      eventLocation: config?.eventLocation || 'Wembley, Inglaterra',
      eventImage: config?.eventImage || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&fit=crop'
    });
  } catch (error) {
    console.error('Error al obtener tickets:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

// ── DETALLE DE UN TICKET (Protegido) ──────────────────────────────────────
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('userId', 'name lastName email dni');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket no encontrado.' });
    }

    // Solo el dueño o un admin puede ver el detalle
    if (ticket.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Acceso denegado.' });
    }

    const config = await Config.findOne({ singleton: true });

    res.json({
      ...ticket.toObject(),
      eventTitle: config?.eventTitle || 'UEFA Champions League Final',
      eventDate: config?.eventDate || 'Sáb 14.06.2025',
      eventTime: config?.eventTime || '20:45 pm',
      eventLocation: config?.eventLocation || 'Wembley, Inglaterra',
      eventImage: config?.eventImage || 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&fit=crop'
    });
  } catch (error) {
    console.error('Error al obtener detalle del ticket:', error);
    res.status(500).json({ message: 'Error interno del servidor.' });
  }
});

module.exports = router;
