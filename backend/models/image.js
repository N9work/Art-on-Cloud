const mongoose = require('mongoose');

const ImageSchema = new mongoose.Schema({
  filename: { type: String, required: true },   // ชื่อไฟล์บนดิสก์
  originalName: { type: String },
  title: { type: String },
  description: { type: String },
  mimeType: { type: String },
  size: { type: Number },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Image', ImageSchema);
