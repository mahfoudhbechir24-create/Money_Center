/* Money Command Center — calculation engine.
 * Pure functions only: nothing here reads or writes storage.
 * Every total is derived from the raw transactions each time, so editing or
 * deleting a transaction automatically changes every figure.
 *
 * Transaction types and how they move money:
 *   income      +amount into `account`                       (counts as income)
 *   expense     -amount from `account`                       (counts as spending)
 *   transfer    `account` -> `toAccount`                     (neither income nor spending)
 *   savings     `account` -> `toAccount`, tagged to a goal   (a savings contribution, not income)
 *   withdrawal  `account` (savings) -> `toAccount`           (reduces net saved, not spending)
 *   mauritania  -amount USD from `account`, MRU preserved    (sent abroad, tracked separately)
 */
(function (root) {
  'use strict';

  var TYPES = ['income', 'expense', 'transfer', 'savings', 'withdrawal', 'mauritania', 'adjust'];
  var DAY = 86400000;

  function num(v) {
    var n = typeof v === 'number' ? v : parseFloat(v);
    return isFinite(n) ? n : 0;
  }
  // Round to cents so floating point never leaks into displayed totals.
  function r2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  // Dates are stored as 'YYYY-MM-DD' strings and handled in UTC so a
  // timezone change can never move a transaction to another day or week.
  function toUTC(d) {
    var p = String(d).split('-');
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }
  function fromUTC(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function addDays(d, n) { return fromUTC(toUTC(d) + n * DAY); }
  function daysBetween(a, b) { return Math.round((toUTC(b) - toUTC(a)) / DAY); }
  function isDate(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)) && !isNaN(toUTC(d)); }

  // Week start day: 0 = Sunday … 5 = Friday (payday) … 6 = Saturday. Default Monday.
  function normWS(w) { var n = parseInt(w, 10); return n >= 0 && n <= 6 ? n : 1; }
  // Keeps a transaction when it is on/before `asOf` and on/after `from` (either may be empty).
  function inRange(t, from, asOf) { return isDate(t.date) && (!from || t.date >= from) && (!asOf || t.date <= asOf); }
  // Start of the week containing `d`.
  function weekOf(d, weekStart) {
    var ws = normWS(weekStart);
    var dow = new Date(toUTC(d)).getUTCDay();
    var back = (dow - ws + 7) % 7;
    return addDays(d, -back);
  }
  function monthOf(d) { return String(d).slice(0, 7); }
  function prevMonth(m) {
    var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1;
    if (mo === 0) { y -= 1; mo = 12; }
    return y + '-' + String(mo).padStart(2, '0');
  }
  function nextMonth(m) {
    var y = +m.slice(0, 4), mo = +m.slice(5, 7) + 1;
    if (mo === 13) { y += 1; mo = 1; }
    return y + '-' + String(mo).padStart(2, '0');
  }

  function byId(list) {
    var m = {};
    (list || []).forEach(function (x) { m[x.id] = x; });
    return m;
  }

  /* Normalise a raw transaction (from the database or an import). */
  function clean(t) {
    var o = Object.assign({}, t);
    o.type = TYPES.indexOf(o.type) >= 0 ? o.type : 'expense';
    o.amount = r2(Math.abs(num(o.amount)));
    o.mru = o.mru == null || o.mru === '' ? null : r2(num(o.mru));
    o.fxRate = o.fxRate == null || o.fxRate === '' ? null : num(o.fxRate);
    o.hours = o.hours == null || o.hours === '' ? null : num(o.hours);
    o.rate = o.rate == null || o.rate === '' ? null : num(o.rate);
    return o;
  }

  /* Balance of every account = opening balance + all movements. */
  function balances(state, asOf) {
    var bal = {};
    (state.accounts || []).forEach(function (a) { bal[a.id] = num(a.opening); });
    function add(id, v) { if (!id) return; bal[id] = (bal[id] || 0) + v; }
    (state.txns || []).forEach(function (raw) {
      var t = clean(raw), a = t.amount;
      if (asOf && isDate(t.date) && t.date > asOf) return; // not happened yet
      switch (t.type) {
        case 'income': add(t.account, a); break;
        // `prior` = paid from money saved before Money Center: recorded, but not taken from any balance.
        case 'expense': if (!t.prior) add(t.account, -a); break;
        // Money sent home goes into the Mauritania savings account: it moves between
        // accounts, so the total stays the same and savings grows.
        case 'mauritania': if (!t.prior) add(t.account, -a); add(t.toAccount || 'mr', a); break;
        // `adjust` sets an account to its real amount: a signed correction in USD, not income or spending.
        case 'adjust': add(t.account, num(t.delta)); break;
        case 'savings':
          // `assign` = money already in savings, set aside for a goal: no money moves.
          if (t.assign) break;
          // Money saved before Money Center already existed: it lands in savings
          // without being taken out of another account.
          if (!t.prior) add(t.account, -a);
          add(t.toAccount, a); break;
        case 'transfer': case 'withdrawal':
          add(t.account, -a); add(t.toAccount, a); break;
      }
    });
    // Loans: lending from your pay takes the money out of spending; anything paid back
    // returns to savings (MRU loans to Mauritania savings, dollar loans to Savings).
    // What is still owed is counted as savings in totals().
    loans(state.loans, asOf || '9999-12-31').rows.forEach(function (r) {
      if (asOf && isDate(r.date) && r.date > asOf) return;
      if (r.fromPay) add('chk', -r.amountUSD);
      if (r.fromSedad) add(r.fromAcct || 'mr', -r.amountUSD);
      var back = r.backTo || (r.currency === 'MRU' ? 'mr' : 'sav');
      r.payments.forEach(function (p) {
        if (asOf && isDate(p.date) && p.date > asOf) return;
        add(back, r.fxRate > 0 ? num(p.amount) / r.fxRate : 0);
      });
    });
    Object.keys(bal).forEach(function (k) { bal[k] = r2(bal[k]); });
    return bal;
  }

  function isSavingsAcct(acct) { return !!acct && acct.kind === 'savings'; }

  /* Headline totals for the dashboard. */
  function totals(state, asOf) {
    var bal = balances(state, asOf), accts = byId(state.accounts);
    var o = {
      totalMoney: 0, savingsBalance: 0, availableCash: 0,
      income: 0, saved: 0, contributions: 0, withdrawals: 0, savedPrior: 0, openingSavings: 0,
      spent: 0, weddingSpent: 0, weddingUSA: 0, weddingMauritania: 0,
      otherSpent: 0, mauritaniaUSD: 0, mauritaniaMRU: 0
    };
    Object.keys(bal).forEach(function (id) {
      o.totalMoney += bal[id];
      if (isSavingsAcct(accts[id])) o.savingsBalance += bal[id];
      else o.availableCash += bal[id];
    });
    (state.accounts || []).forEach(function (a) { if (isSavingsAcct(a)) o.openingSavings += num(a.opening); });
    // Money friends still owe you counts as savings.
    o.owed = loans(state.loans, asOf || '9999-12-31').totals.owedUSD;
    o.totalMoney += o.owed; o.savingsBalance += o.owed;
    (state.txns || []).forEach(function (raw) {
      var t = clean(raw), a = t.amount;
      if (asOf && isDate(t.date) && t.date > asOf) return;
      if (t.type === 'income') o.income += a;
      else if (t.type === 'savings' && !t.assign) { o.contributions += a; if (t.prior) o.savedPrior += a; }
      else if (t.type === 'withdrawal') o.withdrawals += a;
      else if (t.type === 'expense') {
        o.spent += a;
        if (t.weddingCat) {
          o.weddingSpent += a;
          if (t.paidIn === 'mauritania') o.weddingMauritania += a; else o.weddingUSA += a;
        } else o.otherSpent += a;
      } else if (t.type === 'mauritania') {
        o.mauritaniaUSD += a;
        o.mauritaniaMRU += num(t.mru);
        if (t.weddingCat) { o.weddingSpent += a; o.weddingMauritania += a; }
      }
    });
    o.saved = o.contributions - o.withdrawals;
    o.savedSince = o.saved - o.savedPrior;          // saved from pay since you started
    o.savedBefore = o.savedPrior + o.openingSavings; // money you had already saved
    Object.keys(o).forEach(function (k) { o[k] = r2(o[k]); });
    return o;
  }

  /* Per-week rows from the first week with data through the current week. */
  /* Savings flagged `prior` (money saved before Money Center) and anything before
   * `startDate` stay out of the weekly and monthly numbers. */
  function weekly(state, today, weekStart, target, countMauritania, startDate) {
    var ws = normWS(weekStart);
    var rows = {};
    var txns = (state.txns || []).map(clean).filter(function (t) { return inRange(t, startDate) && !t.prior && !t.assign; });
    var first = isDate(startDate) ? weekOf(startDate, ws) : null;
    txns.forEach(function (t) {
      var w = weekOf(t.date, ws);
      if (!first || w < first) first = w;
      var r = rows[w] || (rows[w] = { week: w, income: 0, expenses: 0, saved: 0, mauritania: 0, txns: [] });
      r.txns.push(t);
      if (t.type === 'income') r.income += t.amount;
      else if (t.type === 'expense') r.expenses += t.amount;
      else if (t.type === 'savings') r.saved += t.amount;
      else if (t.type === 'withdrawal') r.saved -= t.amount;
      else if (t.type === 'mauritania') r.mauritania += t.amount;
    });
    // Lending from your pay counts as saving that week.
    loans(state.loans, today).rows.forEach(function (l) {
      if (!l.fromPay || !isDate(l.date) || (isDate(startDate) && l.date < startDate)) return;
      var w = weekOf(l.date, ws);
      if (!first || w < first) first = w;
      var r = rows[w] || (rows[w] = { week: w, income: 0, expenses: 0, saved: 0, mauritania: 0, txns: [] });
      r.saved += l.amountUSD;
    });
    var cur = weekOf(today, ws);
    var out = [];
    if (!first) first = cur;
    for (var w = first; w <= cur; w = addDays(w, 7)) {
      var r = rows[w] || { week: w, income: 0, expenses: 0, saved: 0, mauritania: 0, txns: [] };
      var actual = r.saved + (countMauritania ? r.mauritania : 0);
      out.push({
        week: w, end: addDays(w, 6), current: w === cur, txns: r.txns,
        income: r2(r.income), expenses: r2(r.expenses), saved: r2(r.saved), mauritania: r2(r.mauritania),
        remaining: r2(r.income - r.expenses - r.saved - r.mauritania),
        target: r2(num(target)), actual: r2(actual), diff: r2(actual - num(target)),
        status: num(target) <= 0 ? 'NO TARGET' : (actual >= num(target) ? 'ABOVE TARGET' : 'BELOW TARGET')
      });
    }
    // future-dated rows (rare) are kept too
    Object.keys(rows).forEach(function (k) {
      if (k > cur) {
        var r = rows[k], actual = r.saved + (countMauritania ? r.mauritania : 0);
        out.push({ week: k, end: addDays(k, 6), current: false, future: true, txns: r.txns,
          income: r2(r.income), expenses: r2(r.expenses), saved: r2(r.saved), mauritania: r2(r.mauritania),
          remaining: r2(r.income - r.expenses - r.saved - r.mauritania), target: r2(num(target)),
          actual: r2(actual), diff: r2(actual - num(target)),
          status: num(target) <= 0 ? 'NO TARGET' : (actual >= num(target) ? 'ABOVE TARGET' : 'BELOW TARGET') });
      }
    });
    return out.sort(function (a, b) { return a.week < b.week ? 1 : -1; }); // newest first
  }

  /* Per-month rows with change versus the previous month. */
  function monthly(state, today, startDate) {
    var rows = {};
    var txns = (state.txns || []).map(clean).filter(function (t) { return inRange(t, startDate) && !t.prior && !t.assign; });
    var first = null;
    txns.forEach(function (t) {
      var m = monthOf(t.date);
      if (!first || m < first) first = m;
      var r = rows[m] || (rows[m] = { month: m, income: 0, expenses: 0, saved: 0, mauritania: 0, wedding: 0 });
      if (t.type === 'income') r.income += t.amount;
      else if (t.type === 'expense') { r.expenses += t.amount; if (t.weddingCat) r.wedding += t.amount; }
      else if (t.type === 'savings') r.saved += t.amount;
      else if (t.type === 'withdrawal') r.saved -= t.amount;
      else if (t.type === 'mauritania') { r.mauritania += t.amount; if (t.weddingCat) r.wedding += t.amount; }
    });
    var cur = monthOf(today);
    if (!first) first = cur;
    var last = cur;
    Object.keys(rows).forEach(function (k) { if (k > last) last = k; });
    var out = [], prev = null;
    for (var m = first; m <= last; m = nextMonth(m)) {
      var r = rows[m] || { month: m, income: 0, expenses: 0, saved: 0, mauritania: 0, wedding: 0 };
      // Net change = how much your total money (all accounts) grew or shrank.
      var row = {
        month: m, current: m === cur,
        income: r2(r.income), expenses: r2(r.expenses), saved: r2(r.saved),
        mauritania: r2(r.mauritania), wedding: r2(r.wedding),
        net: r2(r.income - r.expenses)
      };
      row.change = prev ? {
        income: r2(row.income - prev.income), expenses: r2(row.expenses - prev.expenses),
        saved: r2(row.saved - prev.saved), mauritania: r2(row.mauritania - prev.mauritania),
        wedding: r2(row.wedding - prev.wedding), net: r2(row.net - prev.net)
      } : null;
      out.push(row);
      prev = row;
    }
    return out.reverse(); // newest first
  }

  /* Income statistics. */
  function incomeStats(state, today, weekStart, startDate) {
    var ws = normWS(weekStart);
    var year = today.slice(0, 4), wk = weekOf(today, ws), mo = monthOf(today);
    var o = { thisWeek: 0, thisMonth: 0, ytd: 0, allTime: 0, count: 0, avgWeekly: 0, avgMonthly: 0, hours: 0, firstThisYear: null };
    (state.txns || []).map(clean).forEach(function (t) {
      if (t.type !== 'income' || !isDate(t.date)) return;
      o.allTime += t.amount; o.count++;
      if (t.date.slice(0, 4) === year && t.date <= today) {
        o.ytd += t.amount;
        if (t.hours) o.hours += t.hours;
        if (!o.firstThisYear || t.date < o.firstThisYear) o.firstThisYear = t.date;
        if (!startDate || t.date >= startDate) { o.sinceStart = (o.sinceStart || 0) + t.amount; if (!o.firstCounted || t.date < o.firstCounted) o.firstCounted = t.date; }
      }
      if (weekOf(t.date, ws) === wk) o.thisWeek += t.amount;
      if (monthOf(t.date) === mo) o.thisMonth += t.amount;
    });
    if (o.firstCounted) {
      // Averages count every week/month from your first paycheck this year (on or after
      // your Money Center start date) to now, including weeks with no pay.
      var weeks = Math.floor(daysBetween(weekOf(o.firstCounted, ws), wk) / 7) + 1;
      var months = (+mo.slice(5, 7)) - (+o.firstCounted.slice(5, 7)) + 1;
      o.weeksCounted = weeks; o.monthsCounted = months;
      o.avgWeekly = o.sinceStart / weeks;
      o.avgMonthly = o.sinceStart / months;
    }
    ['thisWeek', 'thisMonth', 'ytd', 'allTime', 'avgWeekly', 'avgMonthly', 'hours'].forEach(function (k) { o[k] = r2(o[k]); });
    return o;
  }

  /* Progress toward one goal.
   *  saved       = contributions - withdrawals - goal purchases paid out of a savings account
   *  used        = goal purchases (USA expenses + Mauritania transfers tagged to this goal)
   *  progress    = saved + used
   * A purchase paid from savings moves money from "saved" to "used", so it is never
   * counted twice. A purchase paid from checking adds to "used" only. */
  function goalProgress(goal, state, today) {
    if (Array.isArray(goal.parts) && goal.parts.length) return combinedProgress(goal, state, today);
    return singleProgress(goal, state, today);
  }

  /* A goal that is the total of other goals (e.g. Final savings = Wedding + Business + Car).
   * Its progress is always the sum of its parts, so it updates by itself. */
  function combinedProgress(goal, state, today) {
    var all = byId(state.goals);
    var parts = goal.parts.map(function (id) { return all[id]; })
      .filter(function (g) { return g && g.id !== goal.id && !(Array.isArray(g.parts) && g.parts.length); });
    var agg = { saved: 0, transferred: 0, spentUSA: 0, used: 0, progress: 0, savedBefore: 0, weeklyRate: 0, first: null, partsTarget: 0 };
    var rows = parts.map(function (g) {
      var p = singleProgress(g, state, today);
      ['saved', 'transferred', 'spentUSA', 'used', 'progress', 'savedBefore', 'weeklyRate'].forEach(function (k) { agg[k] += p[k]; });
      if (p.first && (!agg.first || p.first < agg.first)) agg.first = p.first;
      agg.partsTarget += p.target;
      return { id: g.id, name: g.name, target: p.target, progress: p.progress, pct: p.pct, remaining: p.remaining };
    });
    var own = singleProgress(Object.assign({}, goal, { target: 0 }), state, today); // anything tagged to the total itself
    ['saved', 'transferred', 'spentUSA', 'used', 'progress', 'savedBefore', 'weeklyRate'].forEach(function (k) { agg[k] += own[k]; });
    var target = num(goal.target) > 0 ? num(goal.target) : agg.partsTarget;
    var res = finishGoal(goal, target, agg, today);
    res.parts = rows; res.partsTarget = r2(agg.partsTarget); res.unassigned = r2(target - agg.partsTarget);
    return res;
  }

  function finishGoal(goal, target, a, today) {
    var remaining = Math.max(0, target - a.progress);
    var res = {
      target: r2(target), saved: r2(a.saved), transferred: r2(a.transferred), spentUSA: r2(a.spentUSA),
      used: r2(a.used), progress: r2(a.progress), remaining: r2(remaining),
      pct: target > 0 ? Math.min(100, Math.max(0, a.progress / target * 100)) : 0,
      done: target > 0 && a.progress >= target, first: a.first, savedBefore: r2(a.savedBefore), weeklyRate: r2(a.weeklyRate)
    };
    res.eta = forecastDate(remaining, res.weeklyRate, today);
    if (goal.deadline && isDate(goal.deadline)) {
      var daysLeft = daysBetween(today, goal.deadline);
      res.daysLeft = daysLeft;
      res.requiredWeekly = remaining > 0 ? r2(remaining / (Math.max(daysLeft, 1) / 7)) : 0;
      res.requiredMonthly = remaining > 0 ? r2(remaining / (Math.max(daysLeft, 1) / (365.25 / 12))) : 0;
      res.onTrack = remaining <= 0 ? true : (res.eta ? res.eta <= goal.deadline : false);
    }
    return res;
  }

  function singleProgress(goal, state, today) {
    var accts = byId(state.accounts);
    var o = { contributions: 0, withdrawals: 0, transferred: 0, spentUSA: 0, fromSavings: 0, prior: 0, first: null };
    (state.txns || []).map(clean).forEach(function (t) {
      if (t.goalId !== goal.id || !isDate(t.date) || t.date > today) return;
      if (!t.prior && (!o.first || t.date < o.first)) o.first = t.date;
      if (t.type === 'savings') { o.contributions += t.amount; if (t.prior) o.prior += t.amount; }
      else if (t.type === 'withdrawal') o.withdrawals += t.amount;
      else if (t.type === 'expense' || t.type === 'mauritania') {
        if (t.type === 'mauritania') o.transferred += t.amount; else o.spentUSA += t.amount;
        if (isSavingsAcct(accts[t.account])) o.fromSavings += t.amount;
      }
    });
    var target = num(goal.target);
    var saved = o.contributions - o.withdrawals - o.fromSavings;
    var used = o.transferred + o.spentUSA;
    var progress = saved + used;
    var remaining = Math.max(0, target - progress);
    var res = {
      target: r2(target), saved: r2(saved), transferred: r2(o.transferred), spentUSA: r2(o.spentUSA),
      used: r2(used), progress: r2(progress), remaining: r2(remaining),
      pct: target > 0 ? Math.min(100, Math.max(0, progress / target * 100)) : 0,
      done: target > 0 && progress >= target, first: o.first, savedBefore: r2(o.prior)
    };
    // Your pace: progress per week since your first entry, not counting money saved before.
    var paced = progress - o.prior;
    if (o.first && paced > 0) {
      var weeks = Math.max(1, (daysBetween(o.first, today) + 1) / 7);
      res.weeklyRate = r2(paced / weeks);
    } else res.weeklyRate = 0;
    res.eta = forecastDate(remaining, res.weeklyRate, today);
    if (goal.deadline && isDate(goal.deadline)) {
      var daysLeft = daysBetween(today, goal.deadline);
      res.daysLeft = daysLeft;
      var wl = Math.max(daysLeft, 1) / 7;
      res.requiredWeekly = remaining > 0 ? r2(remaining / wl) : 0;
      res.requiredMonthly = remaining > 0 ? r2(remaining / (Math.max(daysLeft, 1) / (365.25 / 12))) : 0;
      res.onTrack = remaining <= 0 ? true : (res.eta ? res.eta <= goal.deadline : false);
    }
    return res;
  }

  /* When will `remaining` be covered at `weekly` per week? null = never. */
  function forecastDate(remaining, weekly, today) {
    remaining = num(remaining); weekly = num(weekly);
    if (remaining <= 0) return today;
    if (weekly <= 0) return null;
    var days = Math.ceil(remaining / weekly * 7);
    if (days > 365 * 50) return null;
    return addDays(today, days);
  }

  function scenarios(remaining, today, rates) {
    return rates.map(function (w) {
      var weeks = num(w) > 0 ? Math.ceil(num(remaining) / num(w)) : null;
      return { weekly: r2(num(w)), monthly: r2(num(w) * 52 / 12), weeks: remaining <= 0 ? 0 : weeks, date: forecastDate(remaining, w, today) };
    });
  }

  /* Average weekly net saving over the last `n` complete weeks (plus the
   * current week only if there are no complete weeks yet). */
  function recentWeeklySaving(weeks, n, countMauritania) {
    var done = weeks.filter(function (w) { return !w.current && !w.future; }).slice(0, n || 8);
    if (!done.length) done = weeks.filter(function (w) { return w.current; });
    if (!done.length) return 0;
    var s = 0;
    done.forEach(function (w) { s += w.saved + (countMauritania ? w.mauritania : 0); });
    return r2(s / done.length);
  }

  /* Mauritania transfer summary. Average rate is weighted by dollars sent. */
  function mauritania(state, targetUSD) {
    var o = { count: 0, usd: 0, mru: 0, usdWithMru: 0, list: [] };
    (state.txns || []).map(clean).forEach(function (t) {
      if (t.type !== 'mauritania') return;
      o.count++; o.usd += t.amount;
      if (t.mru) { o.mru += t.mru; o.usdWithMru += t.amount; }
      o.list.push(t);
    });
    o.avgRate = o.usdWithMru > 0 ? Math.round(o.mru / o.usdWithMru * 1000) / 1000 : 0;
    o.usd = r2(o.usd); o.mru = r2(o.mru);
    o.target = r2(num(targetUSD));
    o.remaining = r2(Math.max(0, o.target - o.usd));
    o.pct = o.target > 0 ? Math.min(100, o.usd / o.target * 100) : 0;
    o.list.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    return o;
  }

  /* Wedding budget by category. Counts USA expenses and Mauritania transfers. */
  function wedding(state) {
    var cats = (state.categories || []).filter(function (c) { return c.group === 'wedding' && !c.archived; });
    var rows = {};
    cats.forEach(function (c) { rows[c.id] = { id: c.id, name: c.name, budget: r2(num(c.budget)), spent: 0, usa: 0, mauritania: 0, count: 0 }; });
    var unknown = { id: '_none', name: 'Uncategorised', budget: 0, spent: 0, usa: 0, mauritania: 0, count: 0 };
    (state.txns || []).map(clean).forEach(function (t) {
      if (!t.weddingCat || (t.type !== 'expense' && t.type !== 'mauritania')) return;
      var r = rows[t.weddingCat] || unknown;
      r.spent += t.amount; r.count++;
      if (t.type === 'mauritania' || t.paidIn === 'mauritania') r.mauritania += t.amount; else r.usa += t.amount;
    });
    var list = cats.map(function (c) { return rows[c.id]; });
    if (unknown.count) list.push(unknown);
    var tot = { budget: 0, spent: 0, usa: 0, mauritania: 0 };
    list.forEach(function (r) {
      r.spent = r2(r.spent); r.usa = r2(r.usa); r.mauritania = r2(r.mauritania);
      r.remaining = r2(r.budget - r.spent);
      r.pct = r.budget > 0 ? r.spent / r.budget * 100 : (r.spent > 0 ? 100 : 0);
      r.over = r.budget > 0 && r.spent > r.budget;
      tot.budget += r.budget; tot.spent += r.spent; tot.usa += r.usa; tot.mauritania += r.mauritania;
    });
    Object.keys(tot).forEach(function (k) { tot[k] = r2(tot[k]); });
    tot.remaining = r2(tot.budget - tot.spent);
    tot.pct = tot.budget > 0 ? tot.spent / tot.budget * 100 : 0;
    return { rows: list, total: tot };
  }

  /* Spending by expense category for a date range [from, to]. */
  function spendingByCategory(state, from, to) {
    var cats = byId(state.categories), m = {};
    (state.txns || []).map(clean).forEach(function (t) {
      if (t.type !== 'expense' || !isDate(t.date)) return;
      if (from && t.date < from) return;
      if (to && t.date > to) return;
      var c = cats[t.category], name = c ? c.name : 'Other';
      m[name] = (m[name] || 0) + t.amount;
    });
    return Object.keys(m).map(function (k) { return { name: k, amount: r2(m[k]) }; })
      .sort(function (a, b) { return b.amount - a.amount; });
  }

  /* Check a transaction before saving. Returns a list of problems (empty = ok). */
  function validate(t, accounts) {
    var e = [];
    var ids = byId(accounts);
    if (TYPES.indexOf(t.type) < 0) e.push('Choose a transaction type.');
    if (!isDate(t.date)) e.push('Enter a valid date.');
    if (!(num(t.amount) > 0)) e.push('Enter an amount greater than 0.');
    if (!t.account || !ids[t.account]) e.push(t.type === 'income' ? 'Choose the account the money went into.' : 'Choose the account the money came from.');
    if (['transfer', 'savings', 'withdrawal'].indexOf(t.type) >= 0) {
      if (!t.toAccount || !ids[t.toAccount]) e.push('Choose the account the money went to.');
      else if (t.type === 'transfer' && t.toAccount === t.account) e.push('A transfer needs two different accounts.');
    }
    if (t.type === 'mauritania' && t.mru != null && t.mru !== '' && num(t.mru) < 0) e.push('MRU amount cannot be negative.');
    return e;
  }

  /* CSV export of transactions. */
  function toCSV(state) {
    var accts = byId(state.accounts), cats = byId(state.categories), goals = byId(state.goals);
    var cols = ['date', 'type', 'amount_usd', 'from_account', 'to_account', 'category', 'wedding_category', 'paid_in',
      'goal', 'source', 'hours', 'hourly_rate', 'mru', 'exchange_rate', 'method', 'purpose', 'recipient', 'description', 'notes', 'saved_before_money_center', 'test_data', 'id'];
    function q(v) {
      if (v == null) return '';
      var s = String(v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    var lines = [cols.join(',')];
    (state.txns || []).map(clean).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; })
      .forEach(function (t) {
        var n = function (id, m) { return id && m[id] ? m[id].name : ''; };
        lines.push([t.date, t.type, t.amount.toFixed(2), n(t.account, accts), n(t.toAccount, accts), n(t.category, cats),
          n(t.weddingCat, cats), t.type === 'mauritania' ? 'mauritania' : (t.weddingCat ? (t.paidIn || 'usa') : ''),
          n(t.goalId, goals), t.source, t.hours, t.rate, t.mru, t.fxRate, t.method, t.purpose, t.recipient,
          t.description, t.notes, t.prior ? 'yes' : '', t.isTest ? 'yes' : '', t.id].map(q).join(','));
      });
    return lines.join('\r\n');
  }

  /* Check a JSON backup before restoring it. */
  function checkBackup(obj) {
    var e = [];
    if (!obj || typeof obj !== 'object') return ['This file is not a backup from this app.'];
    if (obj.app !== 'money-command-center') e.push('This file is not a backup from this app.');
    ['accounts', 'categories', 'goals', 'txns'].forEach(function (k) {
      if (!Array.isArray(obj[k])) e.push('The backup is missing its ' + k + ' list.');
    });
    if (!e.length) {
      obj.txns.forEach(function (t, i) {
        if (!t || !t.id) e.push('Transaction #' + (i + 1) + ' has no id.');
        else if (!isDate(t.date)) e.push('Transaction ' + t.id + ' has an invalid date.');
      });
      obj.accounts.concat(obj.categories, obj.goals).forEach(function (x) { if (!x || !x.id) e.push('A record has no id.'); });
    }
    return e.slice(0, 5);
  }

  /* What happened before the Money Center start date, plus savings marked as
   * "saved before Money Center" (any date). */
  function beforeStart(state, startDate) {
    var o = { income: 0, expenses: 0, saved: 0, mauritania: 0, prior: 0, count: 0, first: null };
    (state.txns || []).map(clean).forEach(function (t) {
      if (!isDate(t.date)) return;
      var early = isDate(startDate) && t.date < startDate;
      if (t.type === 'savings' && t.prior) { o.prior += t.amount; o.count++; return; }
      if (!early) return;
      o.count++; if (!o.first || t.date < o.first) o.first = t.date;
      if (t.type === 'income') o.income += t.amount;
      else if (t.type === 'expense') o.expenses += t.amount;
      else if (t.type === 'savings') o.saved += t.amount;
      else if (t.type === 'withdrawal') o.saved -= t.amount;
      else if (t.type === 'mauritania') o.mauritania += t.amount;
    });
    ['income', 'expenses', 'saved', 'mauritania', 'prior'].forEach(function (k) { o[k] = r2(o[k]); });
    return o;
  }

  /* Transactions dated after today: planned, not counted in today's money. */
  function upcoming(state, today) {
    return (state.txns || []).map(clean).filter(function (t) { return isDate(t.date) && t.date > today; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }

  /* Money friends owe you. Each loan keeps its own currency and the exchange rate you
   * used (MRU per $1), plus a list of repayments in the same currency. Loans are a
   * separate list: they do not change your account balances. */
  function loans(list, today) {
    var rows = (list || []).map(function (l) {
      var cur = l.currency === 'MRU' ? 'MRU' : 'USD', fx = cur === 'MRU' ? (num(l.fxRate) > 0 ? num(l.fxRate) : 0) : 1;
      var amount = r2(num(l.amount));
      var pays = (l.payments || []).filter(function (p) { return num(p.amount) > 0; })
        .slice().sort(function (a, b) { return (a.date || '') < (b.date || '') ? -1 : 1; });
      var paid = r2(pays.reduce(function (s, p) { return s + num(p.amount); }, 0));
      var remaining = r2(Math.max(0, amount - paid));
      var status = l.forgiven ? 'forgiven' : remaining <= 0 ? 'paid' : (isDate(l.dueDate) && l.dueDate < today ? 'overdue' : 'open');
      var toUSD = function (v) { return fx > 0 ? r2(v / fx) : 0; };
      return Object.assign({}, l, { currency: cur, fxRate: fx, amount: amount, payments: pays, paid: paid, remaining: remaining,
        status: status, amountUSD: toUSD(amount), paidUSD: toUSD(paid), remainingUSD: status === 'forgiven' ? 0 : toUSD(remaining),
        pct: amount > 0 ? Math.min(100, paid / amount * 100) : 0 });
    });
    var order = { overdue: 0, open: 1, paid: 2, forgiven: 3 };
    rows.sort(function (a, b) { return order[a.status] - order[b.status] || ((b.date || '') < (a.date || '') ? -1 : 1); });
    var t = { owedUSD: 0, owedMRU: 0, owedUSDonly: 0, lentUSD: 0, repaidUSD: 0, open: 0, overdue: 0, fromMauritaniaUSD: 0, people: {} };
    rows.forEach(function (r) {
      t.lentUSD += r.amountUSD; t.repaidUSD += r.paidUSD;
      if (r.status === 'open' || r.status === 'overdue') {
        t.open++; if (r.status === 'overdue') t.overdue++;
        t.owedUSD += r.remainingUSD;
        if (r.currency === 'MRU') t.owedMRU += r.remaining; else t.owedUSDonly += r.remaining;
        if (r.from === 'mauritania') t.fromMauritaniaUSD += r.remainingUSD;
        var k = String(r.person || 'Someone').trim(), key = k.toLowerCase();
        var p = t.people[key] || (t.people[key] = { name: k, owedUSD: 0, count: 0 });
        p.owedUSD += r.remainingUSD; p.count++;
      }
    });
    ['owedUSD', 'owedMRU', 'owedUSDonly', 'lentUSD', 'repaidUSD', 'fromMauritaniaUSD'].forEach(function (k) { t[k] = r2(t[k]); });
    t.people = Object.keys(t.people).map(function (k) { var p = t.people[k]; p.owedUSD = r2(p.owedUSD); return p; })
      .sort(function (a, b) { return b.owedUSD - a.owedUSD; });
    return { rows: rows, totals: t };
  }

  var api = {
    TYPES: TYPES, num: num, r2: r2, toUTC: toUTC, fromUTC: fromUTC, addDays: addDays, daysBetween: daysBetween,
    isDate: isDate, weekOf: weekOf, monthOf: monthOf, prevMonth: prevMonth, nextMonth: nextMonth, byId: byId, clean: clean,
    balances: balances, totals: totals, weekly: weekly, monthly: monthly, incomeStats: incomeStats,
    goalProgress: goalProgress, forecastDate: forecastDate, scenarios: scenarios, recentWeeklySaving: recentWeeklySaving,
    mauritania: mauritania, wedding: wedding, spendingByCategory: spendingByCategory, validate: validate,
    toCSV: toCSV, checkBackup: checkBackup, normWS: normWS, beforeStart: beforeStart, upcoming: upcoming, loans: loans
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : this);
