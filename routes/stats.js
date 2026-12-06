const express = require('express');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');
const { getMonthlyEquivalentAmount } = require('../utils/billing');

const router = express.Router();
router.use(requireLogin);

router.get('/', async (req, res) => {
  const now = new Date();
  const monthStr = req.query.month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [yStr, mStr] = monthStr.split('-');
  const year = Number(yStr) || now.getFullYear();
  const month1 = Number(mStr) || now.getMonth() + 1;

  const [rows] = await pool.query(
    `SELECT rp.*, p.name AS plan_name, srv.name AS service_name, srv.category, srv.cancel_url,
            uc.used
     FROM recurring_payments rp
     JOIN plans p ON rp.plan_id = p.id
     JOIN services srv ON p.service_id = srv.id
     LEFT JOIN usage_checks uc ON uc.recurring_payment_id = rp.id AND uc.month = ?
     WHERE rp.user_id = ? AND rp.status = 'active'
     ORDER BY srv.category ASC, srv.name ASC`,
    [monthStr, req.session.user.id]
  );

  let totalMonthlyEq = 0;
  let unusedMonthlySum = 0;
  let unusedAnnualWaste = 0;
  let unusedCount = 0;

  const categoryMap = new Map();

  const items = rows.map((r) => {
    const isUsed = r.used === null || r.used === undefined ? true : Boolean(r.used);
    const monthlyEq = getMonthlyEquivalentAmount(r, year, month1);
    const annualWaste = isUsed ? 0 : monthlyEq * 12;

    totalMonthlyEq += monthlyEq;
    if (!isUsed) {
      unusedCount += 1;
      unusedMonthlySum += monthlyEq;
      unusedAnnualWaste += annualWaste;
    }

    const prevCat = categoryMap.get(r.category) || { category: r.category, amount: 0, count: 0 };
    prevCat.amount += monthlyEq;
    prevCat.count += 1;
    categoryMap.set(r.category, prevCat);

    return {
      ...r,
      isUsed,
      monthlyEq,
      annualWaste
    };
  });

  const categoryStats = Array.from(categoryMap.values())
    .map((c) => ({
      ...c,
      ratio: totalMonthlyEq > 0 ? Math.round((c.amount / totalMonthlyEq) * 1000) / 10 : 0
    }))
    .sort((a, b) => b.amount - a.amount);

  const unusedItemRatio = items.length > 0 ? Math.round((unusedCount / items.length) * 1000) / 10 : 0;
  const unusedCostRatio = totalMonthlyEq > 0 ? Math.round((unusedMonthlySum / totalMonthlyEq) * 1000) / 10 : 0;

  res.render('stats', {
    monthStr,
    items,
    categoryStats,
    totalMonthlyEq,
    unusedCount,
    unusedMonthlySum,
    unusedAnnualWaste,
    unusedItemRatio,
    unusedCostRatio
  });
});

router.post('/toggle', async (req, res) => {
  const { recurring_payment_id, month, used } = req.body;
  const [owned] = await pool.query('SELECT id FROM recurring_payments WHERE id = ? AND user_id = ?', [
    recurring_payment_id,
    req.session.user.id
  ]);
  if (!owned.length) return res.status(404).send('정기결제 항목을 찾을 수 없습니다.');

  const usedVal = used === '1' || used === 1 || used === true ? 1 : 0;
  await pool.query(
    `INSERT INTO usage_checks (recurring_payment_id, \`month\`, used)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE used = VALUES(used)`,
    [Number(recurring_payment_id), month, usedVal]
  );
  res.redirect(`/stats?month=${encodeURIComponent(month)}`);
});

module.exports = router;
