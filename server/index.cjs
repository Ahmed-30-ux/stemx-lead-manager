require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb } = require('./db.cjs');

const authRoutes = require('./routes/auth.cjs');
const leadRoutes = require('./routes/leads.cjs');
const webhookRoutes = require('./routes/webhook.cjs');
const courseRoutes = require('./routes/courses.cjs');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/webhook', webhookRoutes);
app.use('/api/courses', courseRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'STEMX Lead Manager API', timestamp: new Date().toISOString() });
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'dist')));
  app.get('{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
  });
}

async function start() {
  await getDb();
  console.log('Database initialized');

  const bcrypt = require('bcryptjs');
  const { getOne, runQuery } = require('./db.cjs');

  const existingAdmin = getOne("SELECT id FROM users WHERE email = 'admin@stemx.com'");
  if (!existingAdmin) {
    const hash = await bcrypt.hash('admin123', 10);
    runQuery(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ['Admin', 'admin@stemx.com', hash, 'admin']
    );
    console.log('Default admin created: admin@stemx.com / admin123');
  }

  app.listen(PORT, () => {
    console.log(`STEMX Lead Manager API running on port ${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
    console.log(`OpenClaw Webhook: http://localhost:${PORT}/api/webhook/openclaw`);
  });
}

start().catch(console.error);
