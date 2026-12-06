const express = require('express');
const pool = require('../config/db');
const { requireLogin } = require('../middleware/auth');
const {
  daysInMonth,
  getBillingDayForYearMonth,
  getMonthlyEquivalentAmount
} = require('../utils/billing');

const router = express.Router();
router.use(requireLogin);

router.get('/', async (req, res) => {
  const now = new Date();
  const ym = req.query.ym || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [yStr, mStr] = ym.split('-');
  const year = Number(yStr) || now.getFullYear();
  const month1 = Number(mStr) || now.getMonth() + 1;

  const [items] = await pool.query(
    `SELECT rp.*, p.name AS plan_name, srv.name AS service_name, srv.category
     FROM recurring_payments rp
     JOIN plans p ON rp.plan_id = p.id
     JOIN services srv ON p.service_id = srv.id
     WHERE rp.user_id = ? AND rp.status = 'active'`,
    [req.session.user.id]
  );

  const totalDays = daysInMonth(year, month1);
  const firstDow = new Date(year, month1 - 1, 1).getDay();

  const dayEvents = {};
  for (let d = 1; d <= totalDays; d++) dayEvents[d] = [];

  let monthEquivalentSum = 0;
  let monthCalendarChargeSum = 0;

  for (const s of items) {
    monthEquivalentSum += getMonthlyEquivalentAmount(s, year, month1);
    const bDay = getBillingDayForYearMonth(s, year, month1);
    if (bDay) {
      dayEvents[bDay].push({
        service_name: s.service_name,
        plan_name: s.plan_name,
        price: s.price,
        cycle_months: s.cycle_months
      });
      monthCalendarChargeSum += Number(s.price);
    }
  }

  const prevDate = new Date(year, month1 - 2, 1);
  const nextDate = new Date(year, month1, 1);
  const prevYm = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
  const nextYm = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}`;

  res.render('calendar', {
    year,
    month1,
    ym: `${year}-${String(month1).padStart(2, '0')}`,
    prevYm,
    nextYm,
    totalDays,
    firstDow,
    dayEvents,
    monthEquivalentSum,
    monthCalendarChargeSum
  });
});

module.exports = router;
