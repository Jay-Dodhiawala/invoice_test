const multer = require('multer');
const path = require('path');
const { UPLOADS_DIR } = require('../utils/filePaths');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    // Keep original name; multer will ensure uniqueness if needed
    cb(null, file.originalname);
  },
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.csv' || ext === '.xlsx' || ext === '.xls') {
    return cb(null, true);
  }
  cb(new Error('Only .csv, .xls, .xlsx files are allowed'));
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 20 * 1024 * 1024 } });

module.exports = upload;


