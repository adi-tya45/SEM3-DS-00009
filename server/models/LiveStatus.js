const mongoose = require('mongoose');

const liveStatusSchema = new mongoose.Schema({
  location: {
    type: String,
    enum: ['Library', 'Cafeteria'],
    required: true,
    unique: true,
  },
  occupancyPercent: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('LiveStatus', liveStatusSchema);
