const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true,
  },
  chapterNumber: {
    type: Number,
    required: true,
  },
  title: {
    type: String,
  },
  content: {
    type: String,
    required: true,
  },
});

// Index for faster queries
chapterSchema.index({ bookId: 1, chapterNumber: 1 });

module.exports = mongoose.model('Chapter', chapterSchema);
