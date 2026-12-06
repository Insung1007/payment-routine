const express = require('express');
const pool = require('../config/db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAdmin);

router.get('/', async (req, res) => {
  const [plans] = await pool.query(
    `SELECT p.*, s.name AS service_name, s.category
     FROM plans p
     JOIN services s ON p.service_id = s.id
     ORDER BY s.category ASC, s.name ASC, p.list_price ASC`
  );
  res.render('admin', { plans });
});

router.post('/plans/:id/price', async (req, res) => {
  const { list_price } = req.body;
  await pool.query(
    'UPDATE plans SET list_price = ?, checked_at = CURDATE() WHERE id = ?',
    [Number(list_price), req.params.id]
  );
  res.redirect('/admin');
});

module.exports = router;
