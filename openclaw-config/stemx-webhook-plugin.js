/**
 * STEMX Webhook Plugin for OpenClaw
 * 
 * This plugin calls the STEMX Lead Manager API to create leads
 * when the agent detects a new conversation.
 * 
 * Install: Copy this file to ~/.openclaw/plugins/stemx-webhook/
 */

const https = require('https');
const http = require('http');

const WEBHOOK_URL = process.env.STEMX_WEBHOOK_URL || 'http://localhost:3001/api/webhook/openclaw';
const WEBHOOK_SECRET = process.env.STEMX_WEBHOOK_SECRET || 'stemx-openclaw-webhook-secret';

async function createLead(leadData) {
  return new Promise((resolve, reject) => {
    const url = new URL(WEBHOOK_URL);
    const payload = JSON.stringify(leadData);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': WEBHOOK_SECRET,
        'Content-Length': Buffer.byteLength(payload),
      },
    };

    const req = client.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve({ raw: data });
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

// OpenClaw plugin registration
module.exports = {
  name: 'stemx-webhook',
  version: '1.0.0',

  async onToolCall(toolName, args, context) {
    if (toolName === 'create_lead') {
      try {
        const result = await createLead({
          name: args.name,
          phone: args.phone,
          email: args.email || '',
          interest: args.interest || '',
          message: args.message || '',
          classification: args.classification || 'Online',
          source: 'WhatsApp (OpenClaw)',
        });

        return {
          success: true,
          message: `Lead #${result.leadId} created successfully in STEMX Lead Manager`,
          leadId: result.leadId,
        };
      } catch (err) {
        return {
          success: false,
          message: `Failed to create lead: ${err.message}`,
        };
      }
    }
  },
};
