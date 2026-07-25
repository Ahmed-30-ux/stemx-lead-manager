const express = require('express');
const { runQuery, getAll, getOne } = require('../db.cjs');
const { auth } = require('../middleware/auth.cjs');

const router = express.Router();

router.use(auth);

const CLASSIFICATIONS = ['High Paying', 'Budget', 'Online', 'In House', 'Partners'];
const STATUSES = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Lost'];

router.get('/', (req, res) => {
  const { q, classification, status, sort } = req.query;
  let sql = 'SELECT * FROM leads WHERE 1=1';
  const params = [];

  if (q) {
    sql += ' AND (name LIKE ? OR phone LIKE ? OR email LIKE ? OR id = ?)';
    const like = `%${q}%`;
    params.push(like, like, like, isNaN(q) ? -1 : parseInt(q));
  }
  if (classification && classification !== 'All') {
    sql += ' AND classification = ?';
    params.push(classification);
  }
  if (status && status !== 'All') {
    sql += ' AND status = ?';
    params.push(status);
  }

  if (sort === 'oldest') sql += ' ORDER BY created_at ASC';
  else if (sort === 'name') sql += ' ORDER BY name ASC';
  else sql += ' ORDER BY created_at DESC';

  const leads = getAll(sql, params);

  const enriched = leads.map(l => {
    const notes = getAll('SELECT COUNT(*) as count FROM notes WHERE lead_id = ?', [l.id]);
    const courses = getAll('SELECT COUNT(*) as count FROM courses WHERE lead_id = ?', [l.id]);
    const pendingFollowUps = getAll(
      "SELECT COUNT(*) as count FROM follow_ups WHERE lead_id = ? AND status = 'Pending'", [l.id]
    );
    return {
      ...l,
      notes_count: notes[0]?.count || 0,
      courses_count: courses[0]?.count || 0,
      pending_followups: pendingFollowUps[0]?.count || 0,
    };
  });

  res.json(enriched);
});

router.get('/stats', (req, res) => {
  const total = getOne('SELECT COUNT(*) as count FROM leads');
  const today = new Date().toISOString().split('T')[0];
  const newToday = getOne("SELECT COUNT(*) as count FROM leads WHERE created_at LIKE ?", [`${today}%`]);
  const pendingFollowUps = getOne("SELECT COUNT(*) as count FROM follow_ups WHERE status = 'Pending'");
  const totalCourses = getOne('SELECT COUNT(*) as count FROM courses');

  const byClassification = {};
  CLASSIFICATIONS.forEach(c => {
    const r = getOne('SELECT COUNT(*) as count FROM leads WHERE classification = ?', [c]);
    byClassification[c] = r?.count || 0;
  });

  const byStatus = {};
  STATUSES.forEach(s => {
    const r = getOne('SELECT COUNT(*) as count FROM leads WHERE status = ?', [s]);
    byStatus[s] = r?.count || 0;
  });

  const recentLeads = getAll('SELECT * FROM leads ORDER BY created_at DESC LIMIT 5');

  const upcomingFollowUps = getAll(`
    SELECT f.*, l.name as lead_name, l.id as lead_id
    FROM follow_ups f
    JOIN leads l ON f.lead_id = l.id
    WHERE f.status = 'Pending'
    ORDER BY f.date ASC
    LIMIT 5
  `);

  res.json({
    total: total?.count || 0,
    newToday: newToday?.count || 0,
    pendingFollowUps: pendingFollowUps?.count || 0,
    totalCourses: totalCourses?.count || 0,
    byClassification,
    byStatus,
    recentLeads,
    upcomingFollowUps,
  });
});

router.get('/export', (req, res) => {
  const leads = getAll('SELECT * FROM leads ORDER BY created_at DESC');
  const csv = [
    ['Lead #', 'Name', 'Phone', 'Email', 'Source', 'Classification', 'Status', 'Date Added'].join(','),
    ...leads.map(l =>
      [l.id, `"${l.name}"`, l.phone, l.email, l.source, l.classification, l.status, l.created_at].join(',')
    )
  ].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=stemx-leads-${new Date().toISOString().split('T')[0]}.csv`);
  res.send(csv);
});

router.get('/:id', (req, res) => {
  const lead = getOne('SELECT * FROM leads WHERE id = ?', [req.params.id]);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  lead.notes = getAll('SELECT * FROM notes WHERE lead_id = ? ORDER BY created_at DESC', [lead.id]);
  lead.courses = getAll('SELECT * FROM courses WHERE lead_id = ? ORDER BY date DESC', [lead.id]);
  lead.followUps = getAll('SELECT * FROM follow_ups WHERE lead_id = ? ORDER BY date ASC', [lead.id]);
  lead.activity = getAll('SELECT * FROM activity_log WHERE lead_id = ? ORDER BY created_at DESC LIMIT 20', [lead.id]);

  res.json(lead);
});

router.post('/', (req, res) => {
  const { name, phone, email, source, classification, status } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });

  runQuery(
    'INSERT INTO leads (name, phone, email, source, classification, status, assigned_to) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name.trim(), phone || '', email || '', source || '', classification || 'Online', status || 'New', req.user.id]
  );

  const lead = getOne('SELECT * FROM leads ORDER BY id DESC LIMIT 1');

  runQuery(
    'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
    [lead.id, req.user.id, 'created', `Lead created by ${req.user.name}`]
  );

  res.json(lead);
});

router.put('/:id', (req, res) => {
  const lead = getOne('SELECT * FROM leads WHERE id = ?', [req.params.id]);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  const { name, phone, email, source, classification, status } = req.body;
  runQuery(
    'UPDATE leads SET name=?, phone=?, email=?, source=?, classification=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?',
    [
      name ?? lead.name,
      phone ?? lead.phone,
      email ?? lead.email,
      source ?? lead.source,
      classification ?? lead.classification,
      status ?? lead.status,
      lead.id
    ]
  );

  runQuery(
    'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
    [lead.id, req.user.id, 'updated', `Lead updated by ${req.user.name}`]
  );

  res.json(getOne('SELECT * FROM leads WHERE id = ?', [lead.id]));
});

router.delete('/:id', (req, res) => {
  const lead = getOne('SELECT * FROM leads WHERE id = ?', [req.params.id]);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  runQuery('DELETE FROM follow_ups WHERE lead_id = ?', [lead.id]);
  runQuery('DELETE FROM courses WHERE lead_id = ?', [lead.id]);
  runQuery('DELETE FROM notes WHERE lead_id = ?', [lead.id]);
  runQuery('DELETE FROM activity_log WHERE lead_id = ?', [lead.id]);
  runQuery('DELETE FROM leads WHERE id = ?', [lead.id]);

  res.json({ message: 'Lead deleted' });
});

router.post('/:id/notes', (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Note text required' });

  runQuery('INSERT INTO notes (lead_id, user_id, text) VALUES (?, ?, ?)', [req.params.id, req.user.id, text.trim()]);
  runQuery(
    'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
    [req.params.id, req.user.id, 'note_added', `Note added by ${req.user.name}`]
  );

  const note = getOne('SELECT * FROM notes ORDER BY id DESC LIMIT 1');
  res.json(note);
});

router.delete('/:id/notes/:noteId', (req, res) => {
  runQuery('DELETE FROM notes WHERE id = ? AND lead_id = ?', [req.params.noteId, req.params.id]);
  res.json({ message: 'Note deleted' });
});

router.post('/:id/courses', (req, res) => {
  const { name, date, completed } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Course name required' });

  runQuery(
    'INSERT INTO courses (lead_id, name, date, completed) VALUES (?, ?, ?, ?)',
    [req.params.id, name.trim(), date || '', completed ? 1 : 0]
  );
  runQuery(
    'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
    [req.params.id, req.user.id, 'course_added', `Course "${name}" added by ${req.user.name}`]
  );

  const course = getOne('SELECT * FROM courses ORDER BY id DESC LIMIT 1');
  res.json(course);
});

router.delete('/:id/courses/:courseId', (req, res) => {
  runQuery('DELETE FROM courses WHERE id = ? AND lead_id = ?', [req.params.courseId, req.params.id]);
  res.json({ message: 'Course deleted' });
});

router.post('/:id/follow-ups', (req, res) => {
  const { date, time, note } = req.body;
  if (!date) return res.status(400).json({ error: 'Date required' });

  runQuery(
    'INSERT INTO follow_ups (lead_id, date, time, note) VALUES (?, ?, ?, ?)',
    [req.params.id, date, time || '', note || '']
  );
  runQuery(
    'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
    [req.params.id, req.user.id, 'followup_scheduled', `Follow-up scheduled for ${date} by ${req.user.name}`]
  );

  const followUp = getOne('SELECT * FROM follow_ups ORDER BY id DESC LIMIT 1');
  res.json(followUp);
});

router.put('/:id/follow-ups/:followUpId', (req, res) => {
  const { status, date, time, note } = req.body;
  runQuery(
    'UPDATE follow_ups SET status=COALESCE(?,status), date=COALESCE(?,date), time=COALESCE(?,time), note=COALESCE(?,note) WHERE id=? AND lead_id=?',
    [status, date, time, note, req.params.followUpId, req.params.id]
  );

  if (status) {
    runQuery(
      'INSERT INTO activity_log (lead_id, user_id, action, details) VALUES (?, ?, ?, ?)',
      [req.params.id, req.user.id, 'followup_completed', `Follow-up marked as ${status} by ${req.user.name}`]
    );
  }

  res.json(getOne('SELECT * FROM follow_ups WHERE id = ?', [req.params.followUpId]));
});

router.delete('/:id/follow-ups/:followUpId', (req, res) => {
  runQuery('DELETE FROM follow_ups WHERE id = ? AND lead_id = ?', [req.params.followUpId, req.params.id]);
  res.json({ message: 'Follow-up deleted' });
});

module.exports = router;
