const express = require('express');
const cors = require('cors');
const { initDB } = require('./db');
const { initIPFS, isHeliaActive } = require('./ipfs');
const { startTimer } = require('./timer');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/vault', require('./routes/vault'));
app.use('/api/secrets', require('./routes/secrets'));
app.use('/api/beneficiaries', require('./routes/beneficiaries'));
app.use('/api/notifications', require('./routes/notifications'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', ipfs: isHeliaActive() ? 'helia' : 'fallback' });
});

async function start() {
  initDB();
  console.log('[DB] SQLite initialized');

  await initIPFS();

  startTimer();

  const PORT = 3001;
  app.listen(PORT, () => {
    console.log(`[Server] Vault API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
