function daysInMonth(year, month1Based) {
  return new Date(year, month1Based, 0).getDate();
}

function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// 'YYYY-MM-DD' 또는 Date 객체를 UTC 오차 없이 로컬 자정 Date로 변환
function parseLocalDate(dateInput) {
  if (dateInput instanceof Date) {
    return new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  }
  const str = String(dateInput).slice(0, 10);
  const parts = str.split('-');
  if (parts.length === 3) {
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }
  const fallback = new Date(dateInput);
  return new Date(fallback.getFullYear(), fallback.getMonth(), fallback.getDate());
}

function getEffectiveDayInMonth(year, month1Based, billingDay) {
  const maxDay = daysInMonth(year, month1Based);
  return Math.min(Number(billingDay), maxDay);
}

function getNextBillingDate(startDateStr, cycleMonths, billingDay, refDate = new Date()) {
  const start = parseLocalDate(startDateStr);
  const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  const step = Number(cycleMonths) || 1;
  const targetBillingDay = Number(billingDay) || start.getDate();

  for (let i = 0; i < 240; i++) {
    const y = cursor.getFullYear();
    const m = cursor.getMonth() + 1;
    const day = getEffectiveDayInMonth(y, m, targetBillingDay);
    const candidate = new Date(y, m - 1, day);
    if (candidate >= today && candidate >= start) {
      return candidate;
    }
    cursor = new Date(y, cursor.getMonth() + step, 1);
  }
  return today;
}

// start_date부터 오늘(refDate)까지 이미 경과한 모든 결제일 목록 반환
function getDueBillingDatesUntilToday(startDateStr, cycleMonths, billingDay, refDate = new Date()) {
  const start = parseLocalDate(startDateStr);
  const today = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  const step = Number(cycleMonths) || 1;
  const targetBillingDay = Number(billingDay) || start.getDate();
  const dueDates = [];

  for (let i = 0; i < 240; i++) {
    const y = cursor.getFullYear();
    const m = cursor.getMonth() + 1;
    const day = getEffectiveDayInMonth(y, m, targetBillingDay);
    const candidate = new Date(y, m - 1, day);
    if (candidate > today) break;
    if (candidate >= start) {
      dueDates.push(formatDate(candidate));
    }
    cursor = new Date(y, cursor.getMonth() + step, 1);
  }
  return dueDates;
}

function getDaysUntil(targetDate, refDate = new Date()) {
  const t = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  const r = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  return Math.round((t - r) / (1000 * 60 * 60 * 24));
}

function getBillingDayForYearMonth(item, year, month1Based) {
  const start = parseLocalDate(item.start_date);
  const startMonthIndex = start.getFullYear() * 12 + start.getMonth();
  const targetMonthIndex = year * 12 + (month1Based - 1);
  if (targetMonthIndex < startMonthIndex) return null;

  const diff = targetMonthIndex - startMonthIndex;
  const step = Number(item.cycle_months) || 1;
  if (diff % step !== 0) return null;

  return getEffectiveDayInMonth(year, month1Based, item.billing_day || start.getDate());
}

function getMonthlyEquivalentAmount(item, year, month1Based) {
  const start = parseLocalDate(item.start_date);
  const startMonthIndex = start.getFullYear() * 12 + start.getMonth();
  const targetMonthIndex = year * 12 + (month1Based - 1);
  if (targetMonthIndex < startMonthIndex) return 0;

  const step = Number(item.cycle_months) || 1;
  return Math.round(Number(item.price) / step);
}

function findDuplicateWarnings(activeItems, benefitsRows) {
  const warnings = [];
  const activeServiceNames = new Set(activeItems.map((s) => s.service_name));

  for (const item of activeItems) {
    const related = benefitsRows.filter((b) => b.plan_id === item.plan_id);
    for (const b of related) {
      const isChoice = b.note && b.note.includes('택1');
      if (isChoice && item.picked_svc && item.picked_svc !== b.included_service_name) {
        continue;
      }
      if (activeServiceNames.has(b.included_service_name)) {
        warnings.push({
          hostService: item.service_name,
          hostPlan: item.plan_name,
          includedService: b.included_service_name,
          note: b.note || '포함 혜택'
        });
      }
    }
  }
  return warnings;
}

module.exports = {
  daysInMonth,
  formatDate,
  parseLocalDate,
  getEffectiveDayInMonth,
  getNextBillingDate,
  getDueBillingDatesUntilToday,
  getDaysUntil,
  getBillingDayForYearMonth,
  getMonthlyEquivalentAmount,
  findDuplicateWarnings
};