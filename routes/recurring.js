const express = require('express');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');
const {
  formatDate,
  getNextBillingDate,
  getDueBillingDatesUntilToday,
  getDaysUntil,
  getMonthlyEquivalentAmount,
  findDuplicateWarnings
} = require('../utils/billing');

const router = express.Router();
router.use(requireLogin);

async function syncAutoPayments(userId) {
  const [items] = await pool.query(
    `SELECT id, price, cycle_months, billing_day, start_date, status
     FROM recurring_payments
     WHERE user_id = ?`,
    [userId]
  );

  for (const item of items) {
    if (item.status !== 'active') {
      await pool.query('DELETE FROM payments WHERE recurring_payment_id = ?', [item.id]);
      continue;
    }

    const dueDates = getDueBillingDatesUntilToday(item.start_date, item.cycle_months, item.billing_day);

    if (dueDates.length === 0) {
      await pool.query('DELETE FROM payments WHERE recurring_payment_id = ?', [item.id]);
      continue;
    }

    const placeholders = dueDates.map(() => '?').join(', ');
    await pool.query(
      `DELETE FROM payments
       WHERE recurring_payment_id = ? AND paid_on NOT IN (${placeholders})`,
      [item.id, ...dueDates]
    );

    for (const paidOn of dueDates) {
      await pool.query(
        `INSERT INTO payments (recurring_payment_id, paid_on, amount)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE amount = VALUES(amount)`,
        [item.id, paidOn, item.price]
      );
    }
  }
}

async function loadUserRecurringPayments(userId) {
  const [rows] = await pool.query(
    `SELECT rp.*, p.name AS plan_name, p.list_price, srv.id AS service_id, srv.name AS service_name,
            srv.category, srv.cancel_url
     FROM recurring_payments rp
     JOIN plans p ON rp.plan_id = p.id
     JOIN services srv ON p.service_id = srv.id
     WHERE rp.user_id = ?
     ORDER BY rp.created_at DESC`,
    [userId]
  );
  return rows.map((r) => {
    const nextDate = getNextBillingDate(r.start_date, r.cycle_months, r.billing_day);
    return {
      ...r,
      nextBillingDate: formatDate(nextDate),
      daysUntil: getDaysUntil(nextDate)
    };
  });
}

async function loadSortedPlans() {
  const [rows] = await pool.query(
    `SELECT p.*, s.name AS service_name, s.category
     FROM plans p
     JOIN services s ON p.service_id = s.id
     ORDER BY s.category ASC, s.name ASC, p.list_price ASC, p.id ASC`
  );
  return rows;
}

router.get('/dashboard', async (req, res) => {
  const userId = req.session.user.id;
  await syncAutoPayments(userId);

  const now = new Date();
  const year = now.getFullYear();
  const month1 = now.getMonth() + 1;

  const items = await loadUserRecurringPayments(userId);
  const activeItems = items.filter((s) => s.status === 'active');

  const monthlyTotal = activeItems.reduce(
    (sum, s) => sum + getMonthlyEquivalentAmount(s, year, month1),
    0
  );

  const upcoming7Days = activeItems
    .filter((s) => s.daysUntil >= 0 && s.daysUntil <= 7)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  const [benefits] = await pool.query(
    `SELECT pb.plan_id, pb.note, inc.name AS included_service_name
     FROM plan_benefits pb
     JOIN services inc ON pb.service_id = inc.id`
  );
  const warnings = findDuplicateWarnings(activeItems, benefits);

  const [recentPayments] = await pool.query(
    `SELECT pay.*, srv.name AS service_name, p.name AS plan_name
     FROM payments pay
     JOIN recurring_payments rp ON pay.recurring_payment_id = rp.id
     JOIN plans p ON rp.plan_id = p.id
     JOIN services srv ON p.service_id = srv.id
     WHERE rp.user_id = ?
     ORDER BY pay.paid_on DESC, pay.id DESC
     LIMIT 10`,
    [userId]
  );

  res.render('dashboard', {
    items,
    monthlyTotal,
    upcoming7Days,
    warnings,
    recentPayments,
    yearMonthLabel: `${year}-${String(month1).padStart(2, '0')}`
  });
});

router.get('/new', async (req, res) => {
  const plans = await loadSortedPlans();
  res.render('recurring/form', {
    item: null,
    plans,
    error: null
  });
});

router.post('/', async (req, res) => {
  const { plan_id, price, cycle_months, billing_day, start_date, status, picked_svc } = req.body;
  const [planRows] = await pool.query('SELECT * FROM plans WHERE id = ?', [plan_id]);
  if (!planRows.length) {
    return res.status(400).send('존재하지 않는 요금제입니다.');
  }
  const finalPrice = price !== '' && price !== undefined ? Number(price) : planRows[0].list_price;
  const finalCycle = Number(cycle_months || planRows[0].cycle_months || 1);
  const start = new Date(start_date);
  const finalDay = Number(billing_day || start.getDate());

  await pool.query(
    `INSERT INTO recurring_payments
      (user_id, plan_id, price, cycle_months, billing_day, start_date, status, picked_svc)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.session.user.id,
      Number(plan_id),
      finalPrice,
      finalCycle,
      finalDay,
      start_date,
      status || 'active',
      picked_svc ? picked_svc.trim() : null
    ]
  );
  res.redirect('/recurring/dashboard');
});

router.get('/:id/edit', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM recurring_payments WHERE id = ? AND user_id = ?', [
    req.params.id,
    req.session.user.id
  ]);
  if (!rows.length) return res.status(404).send('정기결제 정보를 찾을 수 없습니다.');

  const plans = await loadSortedPlans();
  const item = {
    ...rows[0],
    start_date_str: formatDate(new Date(rows[0].start_date))
  };
  res.render('recurring/form', { item, plans, error: null });
});

router.post('/:id', async (req, res) => {
  const { plan_id, price, cycle_months, billing_day, start_date, status, picked_svc } = req.body;
  const [rows] = await pool.query('SELECT * FROM recurring_payments WHERE id = ? AND user_id = ?', [
    req.params.id,
    req.session.user.id
  ]);
  if (!rows.length) return res.status(404).send('정기결제 정보를 찾을 수 없습니다.');

  await pool.query(
    `UPDATE recurring_payments
     SET plan_id = ?, price = ?, cycle_months = ?, billing_day = ?, start_date = ?, status = ?, picked_svc = ?
     WHERE id = ? AND user_id = ?`,
    [
      Number(plan_id),
      Number(price),
      Number(cycle_months),
      Number(billing_day),
      start_date,
      status,
      picked_svc ? picked_svc.trim() : null,
      req.params.id,
      req.session.user.id
    ]
  );
  res.redirect('/recurring/dashboard');
});

router.post('/:id/delete', async (req, res) => {
  await pool.query('DELETE FROM recurring_payments WHERE id = ? AND user_id = ?', [
    req.params.id,
    req.session.user.id
  ]);
  res.redirect('/recurring/dashboard');
});

module.exports = router;