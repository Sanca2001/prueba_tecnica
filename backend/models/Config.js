const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
  // Solo existirá UN documento de configuración en la BD
  singleton: {
    type: Boolean,
    default: true,
    unique: true
  },
  totalCapacity: {
    type: Number,
    required: true,
    default: 500
  },
  basePrice: {
    type: Number,
    required: true,
    default: 20
  },
  // Cuánto sube el precio por cada ticket vendido
  priceIncrement: {
    type: Number,
    required: true,
    default: 1
  },
  // Detalles del evento único
  eventTitle: {
    type: String,
    required: true,
    default: 'UEFA Champions League Final'
  },
  eventDate: {
    type: String,
    required: true,
    default: 'Sáb 14.06.2025'
  },
  eventTime: {
    type: String,
    required: true,
    default: '20:45 pm'
  },
  eventLocation: {
    type: String,
    required: true,
    default: 'Wembley, Inglaterra'
  },
  eventImage: {
    type: String,
    required: true,
    default: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&fit=crop'
  }
}, { timestamps: true });

module.exports = mongoose.model('Config', configSchema);
