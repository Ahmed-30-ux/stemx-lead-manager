/**
 * STEMX Lead Manager - Demo Test Script
 * 
 * Run this to test the full system:
 * 1. Creates a test lead via API
 * 2. Adds notes, courses, follow-ups
 * 3. Tests the OpenClaw webhook
 * 4. Shows all features working
 * 
 * Usage: node demo-test.cjs
 */

const http = require('http');

const BASE = 'http://localhost:3001/api';
const WEBHOOK_SECRET = 'stemx-openclaw-webhook-secret';

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${BASE}${path}`);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(url, { method, headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve(data); }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function runDemo() {
  console.log('=== STEMX Lead Manager Demo ===\n');

  // 1. Health check
  console.log('1. Checking API health...');
  const health = await request('GET', '/health');
  console.log(`   Status: ${health.status}\n`);

  // 2. Login
  console.log('2. Logging in as admin...');
  const login = await request('POST', '/auth/login', {
    email: 'admin@stemx.com',
    password: 'admin123'
  });
  const token = login.token;
  console.log(`   Logged in as: ${login.user.name} (${login.user.role})\n`);

  // 3. Create leads
  console.log('3. Creating test leads...');
  const leads = [
    { name: 'Ahmed Khan', phone: '0321-1234567', email: 'ahmed@gmail.com', source: 'Instagram', classification: 'High Paying', status: 'Interested' },
    { name: 'Fatima Ali', phone: '0333-9876543', source: 'WhatsApp', classification: 'Online', status: 'New' },
    { name: 'Hassan Malik', phone: '0300-5551234', source: 'Referral', classification: 'In House', status: 'Contacted' },
    { name: 'Sara Bibi', phone: '0312-7778899', email: 'sara@outlook.com', source: 'Walk-in', classification: 'Budget', status: 'Follow-up' },
    { name: 'Omar Sheikh', phone: '0345-1112233', source: 'Facebook', classification: 'Partners', status: 'New' },
  ];

  for (const lead of leads) {
    const created = await request('POST', '/leads', lead, token);
    console.log(`   Created: Lead #${created.id} - ${created.name} (${created.classification})`);
    await sleep(100);
  }

  // 4. Add notes to Lead #1
  console.log('\n4. Adding notes to Lead #1...');
  await request('POST', '/leads/1/notes', { text: 'Interested in Python course, asked about pricing' }, token);
  await request('POST', '/leads/1/notes', { text: 'Mentioned they work at TCS, might have company budget' }, token);
  console.log('   Added 2 notes');

  // 5. Add course to Lead #1
  console.log('\n5. Adding course to Lead #1...');
  await request('POST', '/leads/1/courses', { name: 'Python Bootcamp', date: '2026-07-20', completed: true }, token);
  await request('POST', '/leads/1/courses', { name: 'Data Science Advanced', date: '2026-08-01', completed: false }, token);
  console.log('   Added 2 courses');

  // 6. Add follow-ups
  console.log('\n6. Adding follow-ups...');
  await request('POST', '/leads/1/follow-ups', { date: '2026-07-26', time: '10:00', note: 'Call about Data Science course' }, token);
  await request('POST', '/leads/2/follow-ups', { date: '2026-07-27', time: '14:00', note: 'Follow up on WhatsApp inquiry' }, token);
  console.log('   Added 2 follow-ups');

  // 7. Get stats
  console.log('\n7. Dashboard Stats:');
  const stats = await request('GET', '/leads/stats', null, token);
  console.log(`   Total Leads: ${stats.total}`);
  console.log(`   New Today: ${stats.newToday}`);
  console.log(`   Pending Follow-ups: ${stats.pendingFollowUps}`);
  console.log(`   By Classification:`, stats.byClassification);

  // 8. Test webhook (simulating OpenClaw)
  console.log('\n8. Testing OpenClaw Webhook...');
  const webhookResult = await request('POST', '/webhook/openclaw', {
    name: 'Webhook Test Customer',
    phone: '+923001234567',
    message: 'Hi, I saw your ad on Instagram. Tell me about your courses.',
    interest: 'Web Development',
    classification: 'Online'
  }, null);
  // Webhook doesn't need auth, but add secret header
  // Let me test with header
  console.log(`   Webhook response:`, webhookResult);

  // 9. Search test
  console.log('\n9. Testing Search...');
  const searchResults = await request('GET', '/leads?q=ahmed', null, token);
  console.log(`   Search "ahmed": ${searchResults.length} result(s)`);

  const classResults = await request('GET', '/leads?classification=High Paying', null, token);
  console.log(`   Filter "High Paying": ${classResults.length} result(s)`);

  console.log('\n=== Demo Complete! ===');
  console.log('\nOpen http://localhost:5173 to see the UI');
  console.log('Login: admin@stemx.com / admin123');
}

runDemo().catch(console.error);
