const express = require('express');
const { runQuery, getAll, getOne } = require('../db.cjs');
const { auth } = require('../middleware/auth.cjs');

const router = express.Router();
router.use(auth);

router.get('/', (req, res) => {
  const courses = getAll('SELECT * FROM course_catalog ORDER BY name ASC');
  res.json(courses);
});

router.get('/:id', (req, res) => {
  const course = getOne('SELECT * FROM course_catalog WHERE id = ?', [req.params.id]);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json(course);
});

router.post('/', (req, res) => {
  const { name, description, price, duration } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Course name is required' });

  runQuery(
    'INSERT INTO course_catalog (name, description, price, duration) VALUES (?, ?, ?, ?)',
    [name.trim(), description || '', price || '', duration || '']
  );

  const course = getOne('SELECT * FROM course_catalog ORDER BY id DESC LIMIT 1');
  res.json(course);
});

router.put('/:id', (req, res) => {
  const course = getOne('SELECT * FROM course_catalog WHERE id = ?', [req.params.id]);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const { name, description, price, duration } = req.body;
  runQuery(
    'UPDATE course_catalog SET name=?, description=?, price=?, duration=? WHERE id=?',
    [
      name ?? course.name,
      description ?? course.description,
      price ?? course.price,
      duration ?? course.duration,
      course.id
    ]
  );

  res.json(getOne('SELECT * FROM course_catalog WHERE id = ?', [course.id]));
});

router.delete('/:id', (req, res) => {
  const course = getOne('SELECT * FROM course_catalog WHERE id = ?', [req.params.id]);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  runQuery('DELETE FROM course_catalog WHERE id = ?', [course.id]);
  res.json({ message: 'Course deleted' });
});

module.exports = router;
