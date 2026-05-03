const mongoose = require('mongoose');

const LocationSchema = new mongoose.Schema({
  locationId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  type: {
    type: String,
    default: 'Monument'
  },
  summary: {
    type: String
  },
  imageUrl: {
    type: String
  },
  source: {
    type: String,
    default: 'Wikipedia'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Location', LocationSchema);
