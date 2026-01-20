const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true,
  },
  uploadDate: {
    type: Date,
    default: Date.now,
  },
  path: {
    type: String, // Store file path if needed
  },
});

module.exports = mongoose.model('Book', bookSchema);
