const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const Image = require('./models/image');

const app = express();
app.use(cors());
app.use(express.json());

// ตั้งค่า MongoDB connection (แก้ URL ตามของคุณ)
const MONGO_URL = process.env.MONGO_URL || 'mongodb://user:password@localhost:27017/image_gallery?authSource=image_gallery';
mongoose.connect(MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> console.log('Mongo connected'))
  .catch(err => console.error('Mongo connect error', err));

// เก็บไฟล์ลงโฟลเดอร์ uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});
const upload = multer({ storage });

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// สร้างภาพใหม่ (multipart/form-data: file + description)
app.post('/api/images', upload.single('image'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const img = new Image({
      filename: file.filename,
      originalName: file.originalname,
      title: req.body.title || '',
      description: req.body.description || '',
      mimeType: file.mimetype,
      size: file.size
    });
    await img.save();
    res.json(img);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ดึงรายการภาพ
app.get('/api/images', async (req, res) => {
  const imgs = await Image.find().sort({ createdAt: -1 });
  res.json(imgs);
});

// ลบภาพ
app.delete('/api/images/:id', async (req, res) => {
  try {
    const img = await Image.findByIdAndDelete(req.params.id);
    if (!img) return res.status(404).json({ error: 'Not found' });
    // ลบไฟล์จากดิสก์ (ไม่บล็อก)
    const fs = require('fs');
    const p = path.join(__dirname, 'uploads', img.filename);
    fs.unlink(p, () => {});
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server listening on port ${PORT}`));
