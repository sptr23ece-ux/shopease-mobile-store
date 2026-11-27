const path = require('path');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, path.join(process.cwd(), 'uploads'));
  },
  filename: (req, file, callback) => {
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    callback(null, `${suffix}-${file.originalname}`);
  }
});

function fileFilter(req, file, callback) {
  if (!file.mimetype.startsWith('image/')) {
    callback(new Error('Only image files are allowed'));
    return;
  }
  callback(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = upload;