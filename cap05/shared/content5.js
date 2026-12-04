/* Balance Point - College Algebra I, Chapter 5 (formative element)
   Loaded after content.js (chapter 1). Every task shows the work with empty boxes; the student types
   only signed numbers. The balance always tests an equation at a value of x: it is level exactly
   when both sides are equal there. Scenes change only after Check answer. */
(function () {
  'use strict';
  var C = window.RL_CONTENT, U = C.util, M = U.M;
  var base1 = { evaluate: C.evaluate, hint: C.hint, successNote: C.successNote };

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { for (;;) { var v = rnd(a, b); if (v !== 0) return v; } }
  function f(n) { if (Math.abs(n - Math.round(n)) > 1e-9) { var r = fracOf(n); return (n < 0 ? M : '') + Math.abs(r[0]) + '/' + r[1]; } return String(Math.round(n)).replace('-', M); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function fracOf(v) { for (var d = 1; d <= 60; d++) { var n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) return [n, d]; } return [v, 1]; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function fr(n, d) { return '<span class="rl-fr"><span>' + n + '</span><span>' + d + '</span></span>'; }

  /* ---------- sides of an equation: lists of terms {c, v, den} with v = 'x', 'y', ... or '1' ---------- */
  function T1(c, v, den) { return { c: c, v: v || '1', den: den || 1 }; }
  function tval(t, env) { return t.c * (t.v === '1' ? 1 : env[t.v]) / t.den; }
  function sval(side, env) { return side.reduce(function (s, t) { return s + tval(t, env); }, 0); }
  function tHtml(t, first) {
    var a = Math.abs(t.c), sign = t.c < 0 ? (first ? M : ' ' + M + ' ') : (first ? '' : ' + '), body;
    if (t.v === '1') body = t.den > 1 ? fr(a, t.den) : String(a);
    else body = t.den > 1 ? fr((a === 1 ? '' : a) + t.v, t.den) : (a === 1 ? '' : a) + t.v;
    return sign + body;
  }
  function tPlain(t) { var a = Math.abs(t.c); var b = t.v === '1' ? String(a) + (t.den > 1 ? '/' + t.den : '') : (a === 1 ? '' : a) + t.v + (t.den > 1 ? '/' + t.den : ''); return (t.c < 0 ? M : '') + b; }
  function side(s) { var out = ''; s.forEach(function (t, i) { if (t.c) out += tHtml(t, !out); }); return out || '0'; }
  function eqn(l, r) { return side(l) + ' = ' + side(r); }
  /* balance items for one pan: positive values sit in the pan, negative values are balloons pulling up */
  function items(s, env) {
    return s.filter(function (t) { return t.c; }).map(function (t) {
      var v = tval(t, env), isVar = t.v !== '1';
      if (v < 0 || (v === 0 && t.c < 0)) return { t: 'b', label: tPlain(t) };
      return isVar ? { t: 'x', n: t.den === 1 && Number.isInteger(t.c) ? t.c : 1, unit: t.v, label: tPlain(t) } : { t: 'w', label: tPlain(t) };
    });
  }
  function balance(l, r, env, caption, scale, key) {
    return { left: items(l, env), right: items(r, env), vL: sval(l, env), vR: sval(r, env), caption: caption, scale: scale, key: key };
  }
  function scaleOf(eqs, env) { var m = 1; eqs.forEach(function (e) { [e[0], e[1]].forEach(function (s0) { s0.forEach(function (t) { m = Math.max(m, Math.abs(tval(t, env))); }); m = Math.max(m, Math.abs(sval(s0, env))); }); }); return m; }

  function task(o) { o.type = 'param'; o.focus = 0; if (!o.cam) o.cam = { w: 4.2, h: 3.6 }; return o; }
  function nums(ids, labels) { return ids.map(function (id, i) { return { id: id, label: labels[i], min: -99999, max: 99999 }; }); }
  function shown(v, st) { return st.done ? v : st.checked || null; }
  function solved(st) { return st.done && st.flash === 'ok'; }
  function kk(n) { return n < 0 ? '(' + f(n) + ')' : f(n); }
  var uid = 0;

  /* a step task: original equation, one transformed equation typed by the student, then x */
  function stepScene(o) {
    /* o: orig [L,R], xt, step(v) -> [L,R] or null, xs(v) -> student's x, scale */
    return function (v, ready, st) {
      var A = shown(v, st), env = { x: o.xt };
      if (!A) return { balance: balance(o.orig[0], o.orig[1], env, o.label + ' holds at the solution', o.scale, o.key + 'pre') };
      var stp = o.step(A);
      if (stp && !near(sval(stp[0], env), sval(stp[1], env))) return { balance: balance(stp[0], stp[1], env, 'Your step, tested at the solution', o.scale, o.key + 'step') };
      var xs = o.xs(A), env2 = { x: xs };
      return { balance: balance(o.orig[0], o.orig[1], env2, 'Check: x = ' + f(xs) + (solved(st) ? ' balances' : ''), o.scale, o.key + 'chk') };
    };
  }

  /* ================= Phase 1: properties of equality ================= */
  function oneStep(a, b, c) {
    var xt = (c - b) / a, L = [T1(a, 'x'), T1(b)], R = [T1(c)], k = -b, r = c - b, key = 'o' + (uid++);
    return task({
      skill: 'equality', kind: 'one',
      prompt: 'Solve <b>' + eqn(L, R) + '</b>. Apply each operation to both sides. To subtract, add a negative number.',
      tpl: eqn(L, R) + '<br>Add {k} to both sides: {a}x = {r}<br>Divide both sides: x = {x}',
      params: nums(['k', 'a', 'r', 'x'], ['Number added to both sides', 'Coefficient of x', 'Right side', 'Solution']),
      expr: function (v) { return v.a + 'x = ' + f(v.r) + ', x = ' + f(v.x); },
      yours: function (v) { return 'You added <b>' + f(v.k) + '</b> to get <b>' + f(v.a) + 'x = ' + f(v.r) + '</b>, then <b>x = ' + f(v.x) + '</b>'; },
      solution: function () { return { k: k, a: a, r: r, x: xt }; },
      check: function (v) {
        if (v.k === k && v.a === a && v.r === r && near(v.x, xt)) return { ok: true };
        if (v.k === -k && v.k !== 0) return { ok: false, code: 'ksign' };
        if (v.k === k && v.a === a && v.r === c) return { ok: false, code: 'oneside' };
        if (v.k === k && v.a === a && v.r !== r) return { ok: false, code: 'arith' };
        if (v.a !== a) return { ok: false, code: 'coef' };
        if (near(v.x, r * a)) return { ok: false, code: 'mul' };
        if (near(v.x, r - a)) return { ok: false, code: 'sub' };
        return { ok: false, code: 'x' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'oneside') return 'You added ' + f(k) + ' to the left side only. The balance tips: the same quantity must be added to both sides, so the right side becomes ' + c + ' + ' + kk(k) + '.';
          if (code === 'ksign') return 'Choose the number that cancels ' + f(b) + ': add its opposite, ' + f(k) + '.';
          if (code === 'arith') return 'The operation is right. Recompute the right side: ' + c + ' + ' + kk(k) + '.';
          if (code === 'coef') return 'Adding a number to both sides does not change the coefficient of x.';
          if (code === 'mul') return 'To undo multiplication by ' + a + ', divide both sides by ' + a + '; do not multiply.';
          if (code === 'sub') return 'The ' + a + ' in ' + a + 'x multiplies x. Undo it by dividing, not subtracting.';
          return 'Divide both sides of ' + a + 'x = ' + f(r) + ' by ' + a + '.';
        }
        if (level === 2) return eqn(L, R) + ' → ' + a + 'x ' + (b < 0 ? M + ' ' + (-b) : '+ ' + b) + ' + ' + kk(k) + ' = ' + c + ' + ' + kk(k) + ' → ' + a + 'x = ' + f(r) + '.';
        return 'Add ' + f(k) + ' to both sides: ' + a + 'x = ' + f(r) + '. Divide both sides by ' + a + ': x = ' + f(xt) + '. Check: ' + a + ' · ' + kk(xt) + ' ' + (b < 0 ? M + ' ' + (-b) : '+ ' + b) + ' = ' + f(c) + '.';
      },
      note: function () { return 'x = ' + f(xt) + '. Check: ' + a + ' · ' + kk(xt) + (b < 0 ? ' ' + M + ' ' + (-b) : ' + ' + b) + ' = ' + f(c) + ', so the balance is level.'; },
      scene: stepScene({ orig: [L, R], xt: xt, key: key, label: eqn(L, R).replace(/<[^>]+>/g, ''), scale: scaleOf([[L, R], [[T1(a, 'x')], [T1(r)]], [[T1(a, 'x')], [T1(c)]]], { x: xt }),
        step: function (A) { return [[T1(A.a, 'x')], [T1(A.r)]]; }, xs: function (A) { return A.x; } })
    });
  }
  function twoSides(a, b, c, d) {
    var xt = (d - b) / (a - c), L = [T1(a, 'x'), T1(b)], R = [T1(c, 'x'), T1(d)], key = 't' + (uid++);
    var A0 = a - c, R0 = d - b;
    return task({
      skill: 'equality', kind: 'two',
      prompt: 'Solve <b>' + eqn(L, R) + '</b>. Collect the x terms on the left and the numbers on the right, using the same operations on both sides.',
      tpl: eqn(L, R) + '<br>Collect terms: {a}x = {r}<br>Divide both sides: x = {x}',
      params: nums(['a', 'r', 'x'], ['Coefficient of x', 'Right side', 'Solution']),
      expr: function (v) { return v.a + 'x = ' + f(v.r) + ', x = ' + f(v.x); },
      yours: function (v) { return 'Your reduced equation is <b>' + f(v.a) + 'x = ' + f(v.r) + '</b> and <b>x = ' + f(v.x) + '</b>'; },
      solution: function () { return { a: A0, r: R0, x: xt }; },
      check: function (v) {
        var equiv = v.a !== 0 && near(v.a * xt, v.r);
        if (equiv && Math.abs(v.a) === Math.abs(A0) && near(v.x, xt)) return { ok: true };
        if (v.a === a + c || v.r === d + b) return { ok: false, code: 'move' };
        if (!equiv) return { ok: false, code: 'step' };
        return { ok: false, code: 'x' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'move') return 'A term does not just "move to the other side". To remove ' + f(c) + 'x from the right, subtract ' + f(c) + 'x from both sides; to remove ' + f(b) + ' from the left, add ' + f(-b) + ' to both sides.';
          if (code === 'step') return 'Your reduced equation is not equivalent to the original: the balance tips at the solution. Apply each operation to both sides.';
          return 'Your reduced equation is right. Divide both sides by the coefficient of x.';
        }
        if (level === 2) return 'Subtract ' + f(c) + 'x from both sides: ' + f(A0) + 'x ' + (b < 0 ? M + ' ' + (-b) : '+ ' + b) + ' = ' + f(d) + '. Then add ' + f(-b) + ' to both sides.';
        return eqn(L, R) + ' → ' + f(A0) + 'x = ' + f(R0) + ' → x = ' + f(xt) + '.';
      },
      note: function () { return 'x = ' + f(xt) + '. Both sides equal ' + f(a * xt + b) + ' at the solution.'; },
      scene: stepScene({ orig: [L, R], xt: xt, key: key, label: eqn(L, R).replace(/<[^>]+>/g, ''), scale: scaleOf([[L, R]], { x: xt }),
        step: function (A) { return [[T1(A.a, 'x')], [T1(A.r)]]; }, xs: function (A) { return A.x; } })
    });
  }

  /* ================= Phase 2: fractions and parentheses ================= */
  function fracEq(n1, p, b0, n2, q, e0) {
    var L = [T1(n1, 'x', p), T1(b0)], R = [T1(n2, 'x', q), T1(e0)], key = 'f' + (uid++);
    var xt = (e0 - b0) * p * q / (n1 * q - n2 * p), m0 = p * q / gcd(p, q);
    var hasE = e0 !== 0;
    return task({
      skill: 'solving', kind: 'frac',
      prompt: 'Solve <b>' + eqn(L, R) + '</b>. First multiply every term on both sides by a common multiple of the denominators.',
      tpl: eqn(L, R) + '<br>Multiply every term by {m}: {a}x + {b} = {c}x' + (hasE ? ' + {d}' : '') + '<br>x = {x}',
      params: nums(['m', 'a', 'b', 'c'].concat(hasE ? ['d'] : []).concat(['x']), ['Common multiple', 'Left coefficient of x', 'Left number', 'Right coefficient of x'].concat(hasE ? ['Right number'] : []).concat(['Solution'])),
      expr: function (v) { return v.a + 'x + ' + f(v.b) + ' = ' + v.c + 'x' + (hasE ? ' + ' + f(v.d) : '') + ', x = ' + f(v.x); },
      yours: function (v) { return 'Multiplying by <b>' + v.m + '</b> you wrote <b>' + f(v.a) + 'x + ' + f(v.b) + ' = ' + f(v.c) + 'x' + (hasE ? ' + ' + f(v.d) : '') + '</b>, and <b>x = ' + f(v.x) + '</b>'; },
      solution: function () { var o = { m: m0, a: m0 * n1 / p, b: m0 * b0, c: m0 * n2 / q, x: xt }; if (hasE) o.d = m0 * e0; return o; },
      check: function (v) {
        var d = hasE ? v.d : 0, m = v.m;
        var good = m !== 0 && near(v.a, m * n1 / p) && near(v.b, m * b0) && near(v.c, m * n2 / q) && near(d, m * e0);
        if (good && near(v.x, xt)) return { ok: true };
        if (m !== 0 && near(v.a, m * n1 / p) && near(v.c, m * n2 / q) && (v.b === b0 || (hasE && d === e0))) return { ok: false, code: 'partial' };
        if (m === 0 || !Number.isInteger(m * n1 / p) || !Number.isInteger(m * n2 / q)) return { ok: false, code: 'mult' };
        if (!good) return { ok: false, code: 'step' };
        return { ok: false, code: 'x' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'partial') return 'Every term must be multiplied, including the numbers without a denominator: ' + f(b0) + ' becomes ' + f(m0 * b0) + ' when you multiply by ' + m0 + '. The balance tips because only part of one side was scaled.';
          if (code === 'mult') return 'Choose a number that both ' + p + ' and ' + q + ' divide, such as ' + m0 + ', so every denominator disappears.';
          if (code === 'step') return 'Multiply each term by your number: the coefficient of x in ' + tPlain(L[0]) + ' becomes (' + n1 + '/' + p + ') · m.';
          return 'Your equation without fractions is right. Collect the x terms on one side and solve.';
        }
        if (level === 2) return 'With ' + m0 + ': ' + m0 + ' · ' + tPlain(L[0]) + ' = ' + f(m0 * n1 / p) + 'x, ' + m0 + ' · ' + f(b0) + ' = ' + f(m0 * b0) + ', ' + m0 + ' · ' + tPlain(R[0]) + ' = ' + f(m0 * n2 / q) + 'x' + (hasE ? ', ' + m0 + ' · ' + f(e0) + ' = ' + f(m0 * e0) : '') + '.';
        return 'Multiply by ' + m0 + ': ' + f(m0 * n1 / p) + 'x + ' + f(m0 * b0) + ' = ' + f(m0 * n2 / q) + 'x' + (hasE ? ' + ' + f(m0 * e0) : '') + ', so x = ' + f(xt) + '.';
      },
      note: function () { return 'x = ' + f(xt) + '. Both sides of the original equation equal ' + f(sval(L, { x: xt })) + '.'; },
      scene: stepScene({ orig: [L, R], xt: xt, key: key, label: 'The equation', scale: scaleOf([[L, R], [[T1(m0 * n1 / p, 'x'), T1(m0 * b0)], [T1(m0 * n2 / q, 'x'), T1(m0 * e0)]]], { x: xt }),
        step: function (A) { return [[T1(A.a, 'x'), T1(A.b)], [T1(A.c, 'x'), T1(hasE ? A.d : 0)]]; }, xs: function (A) { return A.x; } })
    });
  }
  function parenEq(k, h, c, d) {
    var L = [T1(k, 'x'), T1(-k * h)], R = [T1(c, 'x'), T1(d)], key = 'p' + (uid++);
    var shown0 = k + '(x ' + (h < 0 ? '+ ' + (-h) : M + ' ' + h) + ') = ' + side(R);
    var xt = (d + k * h) / (k - c), fx = fracOf(xt);
    return task({
      skill: 'solving', kind: 'paren',
      prompt: 'Solve <b>' + shown0 + '</b>. Distribute first; give x as a fraction p/q (use q = 1 for a whole number).',
      tpl: shown0 + '<br>Distribute: {a}x + {b} = ' + side(R) + '<br>x = {p}/{q}',
      params: nums(['a', 'b', 'p', 'q'], ['Coefficient of x', 'Constant', 'Numerator', 'Denominator']),
      expr: function (v) { return v.a + 'x + ' + f(v.b) + ', x = ' + f(v.p) + '/' + f(v.q); },
      yours: function (v) { return 'You distributed to <b>' + f(v.a) + 'x + ' + f(v.b) + '</b> and found <b>x = ' + f(v.p) + '/' + f(v.q) + '</b>'; },
      solution: function () { return { a: k, b: -k * h, p: fx[0], q: fx[1] }; },
      check: function (v) {
        if (v.q === 0) return { invalid: 'The denominator cannot be 0.' };
        var dist = v.a === k && v.b === -k * h;
        if (dist && near(v.p / v.q, xt)) return { ok: true };
        if (v.a === k && v.b === -h) return { ok: false, code: 'partial' };
        if (v.a === k && v.b === k * h) return { ok: false, code: 'sign' };
        if (!dist) return { ok: false, code: 'dist' };
        return { ok: false, code: 'x' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'partial') return 'Distribute ' + k + ' to both terms in the parentheses: ' + k + ' · ' + kk(-h) + ' as well as ' + k + ' · x.';
          if (code === 'sign') return 'Check the sign: ' + k + ' · ' + kk(-h) + ' = ' + f(-k * h) + '.';
          if (code === 'dist') return 'Multiply each term inside the parentheses by ' + k + '.';
          return 'Your distribution is right. Subtract ' + f(c) + 'x from both sides, then isolate x.';
        }
        if (level === 2) return k + 'x ' + (k * h > 0 ? M + ' ' + k * h : '+ ' + (-k * h)) + ' = ' + side(R) + ' → ' + f(k - c) + 'x = ' + f(d + k * h) + '.';
        return 'x = ' + f(d + k * h) + '/' + f(k - c) + ' = ' + f(xt) + '.';
      },
      note: function () { return 'x = ' + f(xt) + '. Check: both sides equal ' + f(sval(L, { x: xt })) + '.'; },
      scene: stepScene({ orig: [L, R], xt: xt, key: key, label: 'The equation', scale: scaleOf([[L, R]], { x: xt }),
        step: function (A) { return [[T1(A.a, 'x'), T1(A.b)], R]; }, xs: function (A) { return A.q ? A.p / A.q : 0; } })
    });
  }

  /* ================= Phase 3: literal equations ================= */
  function solveFor(A, B, Cc, target) {
    var other = target === 'y' ? 'x' : 'y', cT = target === 'y' ? B : A, cO = target === 'y' ? A : B;
    var L = [T1(A, 'x'), T1(B, 'y')], R = [T1(Cc)], key = 'l' + (uid++), sample = 2;
    return task({
      skill: 'literal', kind: 'for' + target,
      prompt: 'Solve <b>' + eqn(L, R) + '</b> for ' + target + '. The balance tests your formula with ' + other + ' = ' + sample + '.',
      tpl: target + ' = ' + fr('{p} ' + M + ' {q}' + other, '{r}'),
      params: nums(['p', 'q', 'r'], ['Number in the numerator', 'Coefficient of ' + other, 'Denominator']),
      expr: function (v) { return target + ' = (' + f(v.p) + ' ' + M + ' ' + f(v.q) + other + ')/' + f(v.r); },
      solution: function () { return { p: Cc, q: cO, r: cT }; },
      check: function (v) {
        if (v.r === 0) return { invalid: 'The denominator cannot be 0.' };
        if (near(v.p / v.r, Cc / cT) && near(v.q / v.r, cO / cT)) return { ok: true };
        if (near(v.p / v.r, Cc / cT) && near(v.q / v.r, -cO / cT)) return { ok: false, code: 'sign' };
        if (v.r === cO) return { ok: false, code: 'coef' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'sign') return 'Subtract ' + cO + other + ' from both sides; the template already shows the minus sign, so type ' + cO + '.';
          if (code === 'coef') return 'Divide by the coefficient of ' + target + ', the variable you are isolating, not of ' + other + '.';
          return 'Treat ' + other + ' as a known number. Subtract its term from both sides, then divide by the coefficient of ' + target + '.';
        }
        if (level === 2) return cT + target + ' = ' + Cc + ' ' + M + ' ' + cO + other + '. Now divide both sides by ' + cT + '.';
        return target + ' = (' + Cc + ' ' + M + ' ' + cO + other + ')/' + cT + '.';
      },
      note: function () { return target + ' = (' + Cc + ' ' + M + ' ' + cO + other + ')/' + cT + '. Isolating the other variable would give a different expression.'; },
      scene: function (v, ready, st) {
        var Ash = shown(v, st), env = {}; env[other] = sample;
        if (!Ash || !Ash.r) { env[target] = (Cc - cO * sample) / cT; return { balance: balance(L, R, env, 'The formula holds for every solution', Cc, key + 'pre') }; }
        env[target] = (Ash.p - Ash.q * sample) / Ash.r;
        return { balance: balance(L, R, env, 'Test: ' + other + ' = ' + sample + ', your ' + target + ' = ' + f(env[target]), Cc, key + 'chk') };
      }
    });
  }
  function perimTask(P, a0) {
    var key = 'r' + (uid++);
    return task({
      skill: 'literal', kind: 'perim',
      prompt: 'The perimeter of a rectangle with sides a and b is <b>P = 2a + 2b</b>. Express b in terms of P and a. The rope below tests your formula with P = ' + P + ' and a = ' + a0 + '.',
      tpl: 'b = ' + fr('P ' + M + ' {k}a', '{d}'),
      params: nums(['k', 'd'], ['Coefficient of a', 'Denominator']),
      cam: { w: 4.6, h: 3.2 },
      expr: function (v) { return 'b = (P ' + M + ' ' + f(v.k) + 'a)/' + f(v.d); },
      solution: function () { return { k: 2, d: 2 }; },
      check: function (v) {
        if (v.d === 0) return { invalid: 'The denominator cannot be 0.' };
        if (v.k === 2 && v.d === 2) return { ok: true };
        if (v.k === 2 && v.d === 1) return { ok: false, code: 'half' };
        if (v.k === 1) return { ok: false, code: 'twoa' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'half') return 'After subtracting 2a you have 2b = P ' + M + ' 2a. Divide both sides by 2 to get b.';
          if (code === 'twoa') return 'The perimeter contains a twice. Subtract 2a, not a.';
          return 'Subtract 2a from both sides, then divide both sides by 2.';
        }
        if (level === 2) return '2b = P ' + M + ' 2a. On the rope, the last side must return exactly to the corner.';
        return 'b = (P ' + M + ' 2a)/2.';
      },
      note: function () { return 'b = (P ' + M + ' 2a)/2. With P = ' + P + ' and a = ' + a0 + ', b = ' + (P - 2 * a0) / 2 + ', and the rope closes the rectangle.'; },
      scene: function (v, ready, st) {
        var Ash = shown(v, st), b = Ash && Ash.d ? (P - Ash.k * a0) / Ash.d : null;
        var s = 0.22, out = [], W = a0 * s, rope = P * s;
        var H = b == null ? null : b * s, x0 = -W / 2, y0 = 0.15, th = 0.05;
        var col = 0xf5dfa6, okc = solved(st) ? 0x3cb98d : 0xb9adff;
        function seg(x1, y1, x2, y2, c) { var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy); if (len < 1e-6) return; out.push({ p: [(x1 + x2) / 2, (y1 + y2) / 2, 0], s: [len, th, th], r: Math.atan2(dy, dx), c: c, solid: true }); }
        if (H == null) { seg(x0, y0, x0 + W, y0, col); out.push({ tag: 'a = ' + a0, p: [0, y0 - 0.22, 0] }); out.push({ tag: 'rope length P = ' + P, p: [0, y0 + 1.4, 0], lc: 'u3d-mlabel' }); return { boxes: out, cam: { w: 4.6, h: 3.2 } }; }
        /* the rope of length P runs a, b, a, then whatever is left for the last side */
        var hh = Math.max(0, Math.min(H, rope / 2));
        seg(x0, y0, x0 + W, y0, col); seg(x0 + W, y0, x0 + W, y0 + hh, okc); seg(x0 + W, y0 + hh, x0, y0 + hh, col);
        var left = rope - 2 * W - hh, endY = y0 + hh - left;
        seg(x0, y0 + hh, x0, endY, okc);
        var closes = near(endY, y0);
        out.push({ p: [x0, endY, 0], s: [0.1, 0.1, 0.1], c: closes ? 0x3cb98d : 0xe0625a, solid: true, label: closes ? 'closed' : (endY > y0 ? 'gap' : 'too long'), lc: 'rl-tlab' });
        out.push({ tag: 'a = ' + a0, p: [0, y0 - 0.22, 0] }); out.push({ tag: 'b = ' + f(b), p: [x0 + W + 0.45, y0 + hh / 2, 0] });
        out.push({ tag: 'rope length P = ' + P, p: [0, Math.max(y0 + hh, y0) + 0.55, 0], lc: 'u3d-mlabel' });
        return { boxes: out };
      }
    });
  }
  var FORMULAS = [
    { f: 'F = ma', for: 'a', opts: ['F/m', 'm/F', 'F ' + M + ' m', 'Fm'], ok: 0, env: { F: 12, m: 3 }, L: function (e) { return e.F; }, R: function (e, x) { return e.m * x; }, vals: [function (e) { return e.F / e.m; }, function (e) { return e.m / e.F; }, function (e) { return e.F - e.m; }, function (e) { return e.F * e.m; }], test: 'F = 12, m = 3' },
    { f: 'F = ma', for: 'm', opts: ['a/F', 'F/a', 'F ' + M + ' a', 'Fa'], ok: 1, env: { F: 12, a: 4 }, L: function (e) { return e.F; }, R: function (e, x) { return x * e.a; }, vals: [function (e) { return e.a / e.F; }, function (e) { return e.F / e.a; }, function (e) { return e.F - e.a; }, function (e) { return e.F * e.a; }], test: 'F = 12, a = 4' },
    { f: 'y = mx + b', for: 'x', opts: ['(y ' + M + ' b)/m', 'y/m ' + M + ' b', '(y + b)/m', 'm(y ' + M + ' b)'], ok: 0, env: { y: 11, m: 2, b: 3 }, L: function (e) { return e.y; }, R: function (e, x) { return e.m * x + e.b; }, vals: [function (e) { return (e.y - e.b) / e.m; }, function (e) { return e.y / e.m - e.b; }, function (e) { return (e.y + e.b) / e.m; }, function (e) { return e.m * (e.y - e.b); }], test: 'y = 11, m = 2, b = 3' },
    { f: 'd = rt', for: 't', opts: ['d/r', 'r/d', 'd ' + M + ' r', 'dr'], ok: 0, env: { d: 150, r: 50 }, L: function (e) { return e.d; }, R: function (e, x) { return e.r * x; }, vals: [function (e) { return e.d / e.r; }, function (e) { return e.r / e.d; }, function (e) { return e.d - e.r; }, function (e) { return e.d * e.r; }], test: 'd = 150, r = 50' },
    { f: 'ax + b = c', for: 'x', opts: ['(c ' + M + ' b)/a', 'c/a ' + M + ' b', '(c + b)/a', 'a(c ' + M + ' b)'], ok: 0, env: { a: 3, b: 4, c: 19 }, L: function (e, x) { return e.a * x + e.b; }, R: function (e) { return e.c; }, vals: [function (e) { return (e.c - e.b) / e.a; }, function (e) { return e.c / e.a - e.b; }, function (e) { return (e.c + e.b) / e.a; }, function (e) { return e.a * (e.c - e.b); }], test: 'a = 3, b = 4, c = 19' }
  ];
  function choiceTask(F) {
    var key = 'c' + (uid++), init = F.ok === 0 ? 1 : 0;
    return task({
      skill: 'literal', kind: 'choice',
      prompt: 'Solve <b>' + F.f + '</b> for <b>' + F.for + '</b>. The balance tests your choice with ' + F.test + '.',
      params: [{ id: 'o', label: F.for + ' =', opts: F.opts.map(function (s) { return F.for + ' = ' + s; }), init: init }],
      expr: function (v) { return F.for + ' = ' + F.opts[v.o]; },
      solution: function () { return { o: F.ok }; },
      check: function (v) { return v.o === F.ok ? { ok: true } : { ok: false, code: 'off' }; },
      hint: function (code, level) {
        if (level === 1) return 'Undo each operation on ' + F.for + ' in reverse order, applying it to both sides of the formula.';
        if (level === 2) return 'Test your choice with the numbers: ' + F.test + '. Does the formula still hold?';
        return F.for + ' = ' + F.opts[F.ok] + '.';
      },
      note: function () { return F.for + ' = ' + F.opts[F.ok] + '. With ' + F.test + ' both sides of ' + F.f + ' agree.'; },
      scene: function (v, ready, st) {
        var Ash = shown(v, st), x = F.vals[Ash ? Ash.o : F.ok](F.env), l = F.L(F.env, x), r = F.R(F.env, x);
        var sides = F.f.split(' = ');
        var mk = function (lab, val) { return val >= 0 ? { t: lab.indexOf(F.for) >= 0 ? 'x' : 'w', n: 1, unit: lab, label: lab + ' = ' + f(val) } : { t: 'b', label: lab + ' = ' + f(val) }; };
        return { balance: { left: [mk(sides[0], l)], right: [mk(sides[1], r)], vL: l, vR: r, scale: Math.max(Math.abs(F.L(F.env, F.vals[F.ok](F.env))), 1), key: key + (Ash ? 'c' + Ash.o : 'pre'),
          caption: Ash ? 'Test: ' + F.test + ', ' + F.for + ' = ' + f(x) : F.f + ' with ' + F.test } };
      }
    });
  }
  function restrictTask() {
    var key = 'k' + (uid++), env = { v: 2, u: 3 }, Ks = 15;
    return task({
      skill: 'literal', kind: 'restrict',
      prompt: 'Solve <b>K = 3u + uv</b> for u, and give the value of v for which the result is not defined.',
      tpl: 'u = ' + fr('K', '{p} + v') + ', provided v ≠ {q}',
      params: nums(['p', 'q'], ['Number in the denominator', 'Excluded value of v']),
      expr: function (v) { return 'u = K/(' + f(v.p) + ' + v), v ≠ ' + f(v.q); },
      solution: function () { return { p: 3, q: -3 }; },
      check: function (v) {
        if (v.p === 3 && v.q === -3) return { ok: true };
        if (v.p === 3 && v.q === 0) return { ok: false, code: 'zero' };
        if (v.p === 3 && v.q === 3) return { ok: false, code: 'sign' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'zero') return 'The restriction comes from the whole denominator 3 + v, not from v alone. Which v makes 3 + v equal to 0?';
          if (code === 'sign') return 'Solve 3 + v = 0 carefully.';
          return 'Both terms on the right contain u. Factor it out: K = u(3 + v).';
        }
        if (level === 2) return 'K = u(3 + v). Divide both sides by (3 + v), which is allowed only when 3 + v ≠ 0.';
        return 'u = K/(3 + v), provided v ≠ ' + M + '3.';
      },
      note: function () { return 'u = K/(3 + v) for v ≠ ' + M + '3. Dividing by an expression is allowed only when it is not zero.'; },
      scene: function (v, ready, st) {
        var Ash = shown(v, st), u = Ash && Ash.p + env.v ? Ks / (Ash.p + env.v) : env.u;
        return { balance: { left: [{ t: 'w', label: 'K = 15' }], right: [{ t: 'x', n: 1, unit: '3u', label: '3u' }, { t: 'x', n: 1, unit: 'uv', label: 'uv' }], vL: Ks, vR: 3 * u + u * env.v, scale: Ks, key: key + (Ash ? 'c' + Ash.p : 'pre'),
          caption: Ash ? 'Test: K = 15, v = 2, your u = ' + f(u) : 'K = 3u + uv with K = 15, v = 2' } };
      }
    });
  }
  function bill() {
    var key = 'b' + (uid++), env = { C: 67, F: 19, r: 8 }, t = (67 - 19) / 8 - 2;
    return task({
      skill: 'literal', kind: 'bill',
      prompt: 'A testing service charges <b>C = F + r(t + 2)</b>. Solve for t, the billable hours.',
      tpl: 't = ' + fr('C ' + M + ' F', 'r') + ' ' + M + ' {s}',
      params: nums(['s'], ['Number subtracted']),
      expr: function (v) { return 't = (C ' + M + ' F)/r ' + M + ' ' + f(v.s); },
      solution: function () { return { s: 2 }; },
      check: function (v) { if (v.s === 2) return { ok: true }; if (v.s === -2) return { ok: false, code: 'sign' }; return { ok: false, code: 'off' }; },
      hint: function (code, level) {
        if (level === 1) return code === 'sign' ? 'Undo "+ 2" inside the parentheses by subtracting 2 from both sides.' : 'Subtract F from both sides, divide both sides by r, then undo the + 2.';
        if (level === 2) return 'C ' + M + ' F = r(t + 2), so (C ' + M + ' F)/r = t + 2.';
        return 't = (C ' + M + ' F)/r ' + M + ' 2.';
      },
      note: function () { return 't = (C ' + M + ' F)/r ' + M + ' 2. With C = 67, F = 19 and r = 8, t = ' + t + ' billable hours.'; },
      scene: function (v, ready, st) {
        var Ash = shown(v, st), tt = Ash ? (67 - 19) / 8 - Ash.s : t, rhs = 19 + 8 * (tt + 2);
        return { balance: { left: [{ t: 'w', label: 'C = 67' }], right: [{ t: 'w', label: 'F = 19' }, rhs - 19 >= 0 ? { t: 'x', n: 1, unit: 'r(t+2)', label: 'r(t + 2)' } : { t: 'b', label: 'r(t + 2)' }], vL: 67, vR: rhs, scale: 67, key: key + (Ash ? 'c' + Ash.s : 'pre'),
          caption: Ash ? 'Test: C = 67, F = 19, r = 8, your t = ' + f(tt) : 'C = F + r(t + 2)' } };
      }
    });
  }

  /* ================= Phase 4: modeling ================= */
  var PROBLEMS = {
    ages: function (k, n, S) {
      var x = (S - 2 * n) / (k + 1);
      return { text: 'Alex is ' + (k === 2 ? 'twice' : k === 3 ? 'three times' : k + ' times') + ' Jordan’s age. In ' + n + ' years, the sum of their ages will be ' + S + '. Let x be Jordan’s current age.',
        a: k + 1, b: 2 * n, c: S, x: x, ask: 'Alex is', unit: 'years old', y: k * x, why: 'x + ' + n + ' + ' + k + 'x + ' + n + ' = ' + S, quantity: 'Alex’s age is ' + k + 'x, not x.' };
    },
    rental: function (F0, r, T) {
      var x = (T - F0) / r;
      return { text: 'A bike rental costs $' + F0 + ' plus $' + r + ' per hour. A customer paid $' + T + '. Let x be the number of hours.',
        a: r, b: F0, c: T, x: x, ask: 'The bike was rented for', unit: 'hours', y: x, why: r + 'x + ' + F0 + ' = ' + T, quantity: 'The question asks for the hours, which is x.' };
    },
    rect: function (dd, P) {
      var x = (P - 2 * dd) / 4;
      return { text: 'A rectangle’s length is ' + dd + ' cm more than its width, and its perimeter is ' + P + ' cm. Let x be the width.',
        a: 4, b: 2 * dd, c: P, x: x, ask: 'The length is', unit: 'cm', y: x + dd, why: '2x + 2(x + ' + dd + ') = ' + P, quantity: 'The length is x + ' + dd + ', not x.' };
    },
    consec: function (S) {
      var x = (S - 3) / 3;
      return { text: 'The sum of three consecutive integers is ' + S + '. Let x be the smallest.',
        a: 3, b: 3, c: S, x: x, ask: 'The largest integer is', unit: '', y: x + 2, why: 'x + (x + 1) + (x + 2) = ' + S, quantity: 'The largest of the three is x + 2.' };
    },
    savings: function (s0, r, T) {
      var x = (T - s0) / r;
      return { text: 'Maya has $' + s0 + ' saved and adds $' + r + ' each week. Let x be the number of weeks until she has $' + T + '.',
        a: r, b: s0, c: T, x: x, ask: 'It takes', unit: 'weeks', y: x, why: r + 'x + ' + s0 + ' = ' + T, quantity: 'The question asks for the number of weeks, x.' };
    }
  };
  function modelTask(pb, kind) {
    var key = 'm' + (uid++), L = [T1(pb.a, 'x'), T1(pb.b)], R = [T1(pb.c)];
    return task({
      skill: 'modeling', kind: kind,
      prompt: pb.text + ' Combine like terms in your model, solve it and answer the question with its unit.',
      tpl: 'Model: {a}x + {b} = {c}<br>Solve: x = {x}<br>' + pb.ask + ' {y} ' + pb.unit,
      params: nums(['a', 'b', 'c', 'x', 'y'], ['Coefficient of x', 'Constant on the left', 'Right side', 'Solution', 'Answer']),
      expr: function (v) { return v.a + 'x + ' + f(v.b) + ' = ' + f(v.c) + '; x = ' + f(v.x) + '; ' + f(v.y) + ' ' + pb.unit; },
      yours: function (v) { return 'Your model is <b>' + f(v.a) + 'x + ' + f(v.b) + ' = ' + f(v.c) + '</b>, with x = <b>' + f(v.x) + '</b> and answer <b>' + f(v.y) + ' ' + pb.unit + '</b>'; },
      solution: function () { return { a: pb.a, b: pb.b, c: pb.c, x: pb.x, y: pb.y }; },
      check: function (v) {
        var model = v.a === pb.a && v.c - v.b === pb.c - pb.b;
        if (model && near(v.x, pb.x) && near(v.y, pb.y)) return { ok: true };
        if (!model) return { ok: false, code: v.a !== pb.a ? 'coef' : 'const' };
        if (!near(v.x, pb.x)) return { ok: false, code: 'x' };
        if (near(v.y, pb.x) && !near(pb.y, pb.x)) return { ok: false, code: 'quantity' };
        return { ok: false, code: 'y' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'coef') return 'Write every quantity in terms of x, then add the x terms. How many x’s appear in total?';
          if (code === 'const') return 'Check the numbers in your model: add all the constants that appear on the left.';
          if (code === 'x') return 'Your model is right. Solve it with the same operation on both sides.';
          if (code === 'quantity') return 'x = ' + f(pb.x) + ' is right, but the question asks for something else. ' + pb.quantity;
          return 'Use x to compute the quantity the question asks for.';
        }
        if (level === 2) return 'Before combining: ' + pb.why + '.';
        return 'Model: ' + pb.a + 'x + ' + pb.b + ' = ' + pb.c + ', so x = ' + f(pb.x) + '. ' + pb.ask + ' ' + f(pb.y) + ' ' + pb.unit + '.';
      },
      note: function () { return pb.ask + ' ' + f(pb.y) + ' ' + pb.unit + '. The value fits the situation: ' + pb.why.replace(/x/g, '(' + f(pb.x) + ')') + '.'; },
      scene: stepScene({ orig: [L, R], xt: pb.x, key: key, label: 'The model', scale: scaleOf([[L, R]], { x: pb.x }),
        step: function (A) { return [[T1(A.a, 'x'), T1(A.b)], [T1(A.c)]]; }, xs: function (A) { return A.x; } })
    });
  }

  /* ---------- Chapter items and generators ---------- */
  var fixed = {
    equality: [oneStep(3, -9, 15), twoSides(5, -7, 2, 8), twoSides(7, -5, 3, 19), twoSides(6, -4, 2, 8)],
    solving: [fracEq(2, 3, 4, 1, 2, 0), parenEq(4, 1, 2, 5), fracEq(1, 3, 2, 1, 2, 0), parenEq(3, -2, 1, 10)],
    literal: [solveFor(3, 2, 12, 'y'), perimTask(20, 4), choiceTask(FORMULAS[0]), solveFor(3, 2, 12, 'x'), bill(), restrictTask()],
    modeling: [modelTask(PROBLEMS.ages(2, 5, 43), 'ages'), modelTask(PROBLEMS.rental(12, 7, 47), 'rental'), modelTask(PROBLEMS.rect(4, 44), 'rect'), modelTask(PROBLEMS.consec(72), 'consec')]
  };
  var gen = {
    equality: function (kind) {
      var k = kind || pick(['one', 'two', 'two']);
      for (;;) {
        var x = nz(-9, 12), a = rnd(2, 9);
        if (k === 'one') { var b = nz(-20, 20); return oneStep(a, b, a * x + b); }
        var c = rnd(1, 8); if (c === a) continue; var b2 = nz(-15, 15), d = (a - c) * x + b2; if (d === 0) continue;
        return twoSides(a, b2, c, d);
      }
    },
    solving: function (kind) {
      var k = kind || pick(['frac', 'paren']);
      if (k === 'frac') {
        for (;;) {
          var p = pick([2, 3, 4, 5]), q = pick([2, 3, 4, 6]); if (p === q) continue;
          var n1 = rnd(1, 3), n2 = rnd(1, 3), m = p * q / gcd(p, q), A = m * n1 / p, Cc = m * n2 / q; if (A === Cc || gcd(n1, p) > 1 || gcd(n2, q) > 1) continue;
          var x = nz(-6, 6) * m / gcd(m, Math.abs(A - Cc)), b0 = rnd(-6, 6), e0 = ((A - Cc) * x) / m + b0;
          if (!Number.isInteger(e0) || Math.abs(e0) > 40 || !Number.isInteger(x) || Math.abs(x) > 60) continue;
          return fracEq(n1, p, b0, n2, q, e0);
        }
      }
      for (;;) { var kq = rnd(2, 6), h = nz(-6, 6), c = rnd(1, 5); if (c === kq) continue; var d = nz(-12, 12); if (Math.abs((d + kq * h) / (kq - c)) > 30) continue; return parenEq(kq, h, c, d); }
    },
    literal: function (kind) {
      var k = kind || pick(['fory', 'forx', 'choice', 'perim', 'choice']);
      if (k === 'choice') return choiceTask(pick(FORMULAS));
      if (k === 'perim') { var a0 = rnd(2, 6); return perimTask(2 * a0 + 2 * rnd(2, 6), a0); }
      if (k === 'bill') return bill();
      if (k === 'restrict') return restrictTask();
      var A = rnd(2, 7), B = rnd(2, 7); if (A === B) B++;
      return solveFor(A, B, A * B * rnd(1, 3), k === 'forx' ? 'x' : 'y');
    },
    modeling: function (kind) {
      var k = kind || pick(['ages', 'rental', 'rect', 'consec', 'savings']);
      if (k === 'ages') { var kq = rnd(2, 4), n = rnd(2, 9), x = rnd(5, 20); return modelTask(PROBLEMS.ages(kq, n, (kq + 1) * x + 2 * n), k); }
      if (k === 'rental') { var r = rnd(4, 15), F0 = rnd(5, 25), h = rnd(2, 9); return modelTask(PROBLEMS.rental(F0, r, F0 + r * h), k); }
      if (k === 'rect') { var dd = rnd(2, 9), w = rnd(3, 15); return modelTask(PROBLEMS.rect(dd, 4 * w + 2 * dd), k); }
      if (k === 'consec') { var s = rnd(-5, 40); return modelTask(PROBLEMS.consec(3 * s + 3), k); }
      var rr = rnd(5, 25), s0 = rnd(10, 80), wk = rnd(3, 15); return modelTask(PROBLEMS.savings(s0, rr, s0 + rr * wk), k);
    }
  };

  /* ---------- Hooks into the shared engine ---------- */
  C.evaluate = function (it, ans) { return it.type === 'param' ? it.check(ans) : base1.evaluate(it, ans); };
  C.hint = function (it, code, level, ans) { return it.type === 'param' ? { text: it.hint(code, level, ans), vis: level === 3 ? { reveal: true } : undefined } : base1.hint(it, code, level, ans); };
  C.successNote = function (it) { return it.type === 'param' ? it.note() : base1.successNote(it); };

  C.skills = ['equality', 'solving', 'literal', 'modeling'];
  C.storeKey = 'rl-cap05-v1';
  C.skillNames = { equality: 'Properties of equality', solving: 'Fractions and parentheses', literal: 'Literal equations', modeling: 'Modeling' };
  C.fixed = fixed;
  C.gen = gen;

  var typing = '<p class="u3d-help">Type only numbers in the boxes inside the work; letters and exponents are already written. Use a minus sign for negative numbers (−4 or -4); to subtract, add a negative number. Press Enter or Check answer.</p>';
  var bal = '<p class="u3d-help">The balance compares the two sides of an equation at a value of x. Violet boxes hold variable terms, gold weights hold numbers, and balloons are negative values that pull their pan up. It stays level only when both sides are equal; the needle and the dial show how far it tips.</p><p class="u3d-help">The balance moves only after you check. A wrong answer opens a hint; the third hint shows the solution followed by a similar task. Three correct answers complete the phase.</p>';
  var legend = [['#8f7ce8', 'Variable term'], ['#cfaa65', 'Number'], ['#7fd0ff', 'Negative value (balloon)']];
  C.phases = {
    equality: { n: 1, skills: ['equality'], legend: legend, title: 'Balance Point: properties of equality', short: 'Properties of equality',
      intro: 'An equation is a balance that is level at its solution. Keep it level: whatever you add, subtract, multiply or divide must happen on both sides.',
      takeaway: 'Adding or subtracting the same quantity on both sides, or multiplying or dividing both sides by the same nonzero quantity, gives an equivalent equation. A term never just moves to the other side.',
      guide: typing + bal },
    solving: { n: 2, skills: ['solving'], legend: legend, title: 'Balance Point: fractions and parentheses', short: 'Fractions and parentheses',
      intro: 'Clear denominators by multiplying every term by a common multiple, and remove parentheses with the distributive property. Each step must keep the balance level.',
      takeaway: 'Multiply every term, including the ones without a denominator. Distribute to every term inside the parentheses. Then collect terms and verify the solution in the original equation.',
      guide: typing + bal },
    literal: { n: 3, skills: ['literal'], legend: legend, title: 'Balance Point: literal equations', short: 'Literal equations',
      intro: 'Isolate one letter in terms of the others. The balance and the rope test your formula with sample numbers: a correct formula keeps them level and closed.',
      takeaway: 'Treat the other letters as known numbers and use the same properties of equality. The expression depends on the variable you isolate, and you may divide only by quantities that are not zero.',
      guide: typing + '<p class="u3d-help">Some formulas have no numbers to type; choose the correct form instead.</p>' + bal },
    modeling: { n: 4, skills: ['modeling'], legend: legend, title: 'Balance Point: modeling', short: 'Modeling',
      intro: 'Translate a situation into an equation, solve it and answer the question that was asked, with its unit.',
      takeaway: 'Name the unknown, write the relationship, solve, then check that the answer fits the situation and answers the actual question.',
      guide: typing + bal },
    challenge: { n: 5, skills: ['equality', 'solving', 'literal', 'modeling'], legend: legend, title: 'Balance Point: final challenge', short: 'Final challenge',
      intro: 'One task from each part of the chapter. The lab starts with the part that needs the most practice.',
      takeaway: 'Every method in this chapter rests on the same idea: keep both sides equal while you transform the equation.',
      guide: typing + '<p class="u3d-help">The challenge asks for one right answer in each of the four skills. The chips above the task show which are done. After that, endless mode draws tasks at random from all four.</p>' }
  };
})();
