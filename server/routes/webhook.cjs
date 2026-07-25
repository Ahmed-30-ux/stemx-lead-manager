const express = require('express');
const { runQuery, getOne } = require('../db.cjs');

const router = express.Router();

const CLASSIFICATIONS = ['High Paying', 'Budget', 'Online', 'In House', 'Partners'];

function extractPhone(from) {
  if (!from) return '';
  const jid = from.replace('@s.whatsapp.net', '').replace('@g.us', '');
  return jid.startsWith('+') ? jid : `+${jid}`;
}

function extractPhoneLocal(from) {
  if (!from) return '';
  const jid = from.replace('@s.whatsapp.net', '').replace('@g.us', '');
  const phone = jid.startsWith('+') ? jid : `+${jid}`;
  if (phone.startsWith('+92')) {
    return '0' + phone.slice(3);
  }
  return phone;
}

router.post('/openclaw', (req, res) => {
  try {
    const secret = req.headers['x-webhook-secret'] || req.query.secret;
    if (secret !== process.env.OPENCLAW_WEBHOOK_SECRET) {
      return res.status(401).json({ error: 'Invalid webhook secret' });
    }

    const { from, name, message, timestamp, type, chat_type, group_name, message_id } = req.body;

    const phone = extractPhone(from);
    const phoneLocal = extractPhoneLocal(from);

    if (!name && !phone && !phoneLocal) {
      return res.status(400).json({ error: 'At least name or phone required' });
    }

    const existingLead = getOne(
      'SELECT id FROM leads WHERE phone = ? OR phone = ?',
      [phone, phoneLocal]
    );

    if (existingLead) {
      if (message) {
        runQuery('INSERT INTO notes (lead_id, user_id, text) VALUES (?, ?, ?)', [
          existingLead.id, null, `[WhatsApp] ${message}`
        ]);
        runQuery(
          'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
          [existingLead.id, null, 'message_received', `New message: ${message.slice(0, 100)}`]
        );
      }
      return res.json({
        success: true,
        leadId: existingLead.id,
        message: `Message added to existing Lead #${existingLead.id}`,
        duplicate: true
      });
    }

    runQuery(
      `INSERT INTO leads (name, phone, email, source, classification, status) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name || 'WhatsApp Lead',
        phone || '',
        '',
        'WhatsApp',
        'Online',
        'New'
      ]
    );

    const lead = getOne('SELECT * FROM leads ORDER BY id DESC LIMIT 1');

    runQuery(
      'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
      [lead.id, null, 'auto_created', `Auto-created from WhatsApp (${chat_type || 'dm'})`]
    );

    if (message) {
      runQuery('INSERT INTO notes (lead_id, user_id, text) VALUES (?, ?, ?)', [
        lead.id, null, `[WhatsApp Message] ${message}`
      ]);
    }

    if (group_name) {
      runQuery('INSERT INTO notes (lead_id, user_id, text) VALUES (?, ?, ?)', [
        lead.id, null, `[Group] ${group_name}`
      ]);
    }

    res.json({ success: true, leadId: lead.id, message: `Lead #${lead.id} created successfully` });
  } catch (err) {
    console.error('OpenClaw webhook error:', err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

router.get('/openclaw', (req, res) => {
  res.json({ status: 'STEMX OpenClaw webhook is running', timestamp: new Date().toISOString() });
});

module.exports = router;
