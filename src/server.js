const express = require('express');
const path = require('path');
const fs = require('fs');

const { ensureBaseDirs, DOWNLOADS_DIR } = require('./utils/filePaths');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();

// Ensure upload/download directories exist at startup
ensureBaseDirs();

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Serve annotated files
app.use('/downloads', express.static(DOWNLOADS_DIR));

// Routes
app.use('/', uploadRoutes);

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;


