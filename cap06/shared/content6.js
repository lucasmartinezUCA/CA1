/* Launch Pad - College Algebra I, Chapter 6 (light formative element: three short entries, two tasks each)
   Loaded after content.js (chapter 1). The student types only numbers in the boxes of the work. */
(function () {
  'use strict';
  var C = window.RL_CONTENT, U = C.util, M = U.M;
  var base1 = { evaluate: C.evaluate, hint: C.hint, successNote: C.successNote };

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { for (;;) { var v = rnd(a, b); if (v !== 0) return v; } }
  function f(n) { return String(n).replace('-', M); }
  function sgn(n) { return n < 0 ? ' ' + M + ' ' + (-n) : ' + ' + n; }
  function quad(a, b, c, v) { v = v || 'x'; var out = (a === 1 ? '' : a === -1 ? M : a) + v + '<sup>2</sup>'; if (b) out += (b < 0 ? ' ' + M + ' ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + v; if (c) out += sgn(c); return out; }
  function task(o) { o.type = 'param'; o.focus = 0; return o; }
  function nums(ids, labels) { return ids.map(function (id, i) { return { id: id, label: labels[i], min: -9999, max: 9999 }; }); }
  function shown(v, st) { return st.done ? v : st.checked || null; }
  function solved(st) { return st.done && st.flash === 'ok'; }
  var uid = 0;

  /* ================= 1. Complete the square ================= */
  function squareTask(b, c, pre) {
    var h = b / 2, k = h * h, r = -c + k, key = 'q' + (uid++);
    var eq = quad(1, b, c) + ' = 0';
    return task({
      skill: 'square', kind: 'sq',
      prompt: (pre ? pre + ' ' : '') + 'Solve <b>' + eq + '</b> by completing the square.',
      tpl: quad(1, b, 0) + ' = ' + f(-c) + '<br>Add {k} to both sides: (x + {h})<sup>2</sup> = {r}',
      params: nums(['k', 'h', 'r'], ['Number added to both sides', 'Number inside the square', 'Right side']),
      cam: { w: 4.2, h: 3.4 },
      noLive: true,
      expr: function (v) { return '(x + ' + f(v.h) + ')² = ' + f(v.r); },
      yours: function (v) { return 'You added <b>' + f(v.k) + '</b> and wrote <b>(x ' + (v.h < 0 ? M + ' ' + (-v.h) : '+ ' + v.h) + ')<sup>2</sup> = ' + f(v.r) + '</b>'; },
      solution: function () { return { k: k, h: h, r: r }; },
      check: function (v) {
        if (v.k === k && v.h === h && v.r === r) return { ok: true };
        if (v.k !== k && (v.k === Math.abs(h) || v.k === h)) return { ok: false, code: 'half' };
        if (v.k === b * b) return { ok: false, code: 'whole' };
        if (v.k !== k) return { ok: false, code: 'k' };
        if (v.h === -h) return { ok: false, code: 'hsign' };
        if (v.h !== h) return { ok: false, code: 'h' };
        if (v.r === -c) return { ok: false, code: 'oneside' };
        return { ok: false, code: 'r' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'half') return 'Take half of the coefficient of x, then square it: (' + f(b) + '/2)<sup>2</sup>.';
          if (code === 'whole') return 'Use half of ' + f(b) + ', not the whole coefficient.';
          if (code === 'k') return 'The missing corner is (half of ' + f(b) + ')<sup>2</sup>.';
          if (code === 'hsign') return 'The number inside the square is half of the coefficient of x, with its sign: ' + f(b) + '/2.';
          if (code === 'h') return 'The side of the square is x plus half of ' + f(b) + '.';
          if (code === 'oneside') return 'You added ' + k + ' on the left only. Add it to the right side too: ' + f(-c) + ' + ' + k + '.';
          return 'Recompute the right side: ' + f(-c) + ' + ' + k + '.';
        }
        if (level === 2) return 'The board shows x<sup>2</sup> and two strips of ' + f(h) + 'x. The corner that closes the square has area ' + f(h) + ' × ' + f(h) + '.';
        return 'Add ' + k + ': (x ' + (h < 0 ? M + ' ' + (-h) : '+ ' + h) + ')<sup>2</sup> = ' + f(r) + '.';
      },
      note: function () {
        var s = r >= 0 ? Math.sqrt(r) : null, roots = r < 0 ? 'No real roots, because a square cannot be negative.' : (Number.isInteger(s) ? 'x = ' + f(-h + s) + (s ? ' or x = ' + f(-h - s) : ' (repeated root)') + '.' : 'x = ' + f(-h) + ' ± √' + r + '.');
        return 'So ' + roots;
      },
      scene: function (v, ready, st) {
        var A = shown(v, st), X = 1.5, u = Math.min(0.2, 0.7 / Math.max(1, Math.abs(h))), H = Math.abs(h) * u, out = [], neg = h < 0;
        var x0 = -(X + H) / 2, y0 = 0.1;
        out.push({ p: [x0 + X / 2, y0 + X / 2, 0], s: [X, X, 0.14], c: 0x8f7ce8, label: 'x<sup>2</sup>', lc: 'rl-tlab' });
        out.push({ p: [x0 + X + H / 2 + 0.03, y0 + X / 2, 0], s: [H, X, 0.14], c: 0x7fd0ff, neg: neg, label: f(h) + 'x', lc: 'rl-tlab' });
        out.push({ p: [x0 + X / 2, y0 + X + H / 2 + 0.03, 0], s: [X, H, 0.14], c: 0x7fd0ff, neg: neg, label: f(h) + 'x', lc: 'rl-tlab' });
        var cx = x0 + X + H / 2 + 0.03, cy = y0 + X + H / 2 + 0.03;
        if (!A) out.push({ p: [cx, cy, 0], s: [H, H, 0.14], ghost: true, label: '?', lc: 'rl-tlab' });
        else {
          var side = A.k > 0 ? Math.sqrt(A.k) * u : 0.02, fits = A.k === k;
          out.push({ p: [x0 + X + 0.03 + side / 2, y0 + X + 0.03 + side / 2, 0.02], s: [side, side, 0.16], c: fits ? 0xcfaa65 : 0xe0625a, solid: true, label: f(A.k), lc: 'rl-tlab', from: fits ? { p: [cx + 0.9, cy + 0.9, 0.02] } : null });
          if (!fits) out.push({ p: [cx, cy, -0.01], s: [H, H, 0.12], ghost: true });
        }
        out.push({ tag: 'x', p: [x0 + X / 2, y0 - 0.16, 0] }); out.push({ tag: f(h), p: [x0 + X + H / 2 + 0.03, y0 - 0.16, 0] });
        out.push({ tag: A && A.k === k ? '(x ' + (h < 0 ? M + ' ' + (-h) : '+ ' + h) + ')<sup>2</sup>' : quad(1, b, 0) + ' + ?', p: [0, y0 + X + H + 0.45, 0], lc: 'u3d-mlabel' });
        return { boxes: out, animKey: A && A.k === k ? key : null };
      }
    });
  }

  /* ================= 2. Will it reach the height? (discriminant) ================= */
  var CASES = ['Twice', 'Once, at the top', 'Never'];
  function heightTask(v, h0, H) {
    var c = h0 - H, D = v * v + 20 * c, cs = D > 0 ? 0 : D === 0 ? 1 : 2, key = 'h' + (uid++);
    var eq = quad(-5, v, c, 't') + ' = 0';
    return task({
      doneDelay: Math.round((v + Math.sqrt(v * v + 20 * h0)) / 10 / 1.25 * 1000) + 1500,
      skill: 'height', kind: cs === 0 ? 'two' : cs === 1 ? 'one' : 'none',
      prompt: 'h(t) = ' + quad(-5, v, h0, 't') + ' (m, s). Does the ball reach the laser at ' + H + ' m? Use Δ of <b style="white-space:nowrap">' + eq + '</b>.',
      tpl: 'Δ = b<sup>2</sup> ' + M + ' 4ac = {d}',
      params: nums(['d'], ['Discriminant']).concat([{ id: 'c', label: 'The ball reaches the laser', opts: CASES, init: null }]),
      cam: { w: 4.4, h: 3.0 },
      noLive: true,
      expr: function (x) { return 'Δ = ' + f(x.d); },
      yours: function (x) { return 'You found <b>Δ = ' + f(x.d) + '</b> and chose <b>' + CASES[x.c].toLowerCase() + '</b>'; },
      solution: function () { return { d: D, c: cs }; },
      check: function (x) {
        if (x.c == null) return { invalid: 'Choose how many times the ball reaches the laser.' };
        if (x.d === D && x.c === cs) return { ok: true };
        if (x.d === v * v - 20 * c && x.d !== D) return { ok: false, code: 'sign' };
        if (x.d === v * v + 20 * h0 && x.d !== D) return { ok: false, code: 'moveH' };
        if (x.d !== D) return { ok: false, code: 'd' };
        return { ok: false, code: 'case' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'sign') return 'Here a = ' + M + '5, so ' + M + '4ac = ' + M + '4(' + M + '5)(' + f(c) + '). Two negatives make a positive.';
          if (code === 'moveH') return 'Set h(t) equal to ' + H + ' and move ' + H + ' to the left first: the constant term becomes ' + h0 + ' ' + M + ' ' + H + ' = ' + f(c) + '.';
          if (code === 'case') return 'Your Δ is right. Positive: two real roots. Zero: one repeated root. Negative: no real roots.';
          return 'Use a = ' + M + '5, b = ' + v + ', c = ' + f(c) + ' in b<sup>2</sup> ' + M + ' 4ac.';
        }
        if (level === 2) return 'Δ = ' + v + '<sup>2</sup> ' + M + ' 4(' + M + '5)(' + f(c) + ') = ' + v * v + (20 * c < 0 ? ' ' + M + ' ' + (-20 * c) : ' + ' + 20 * c) + '.';
        return 'Δ = ' + f(D) + ': ' + ['twice, going up and coming down', 'once, exactly at the top', 'never'][cs] + '.';
      },
      note: function () { return 'Δ ' + (D > 0 ? '> 0: two crossings.' : D === 0 ? '= 0: one touch, at the top.' : '< 0: never; the top is ' + (h0 + v * v / 20) + ' m.') + ' Watch the launch.'; },
      scene: function (x, ready, st) {
        return { launch: { v: v, h0: h0, H: H, key: key, run: st.done ? 'r' : null, label: 'h(t) = ' + quad(-5, v, h0, 't') } };
      }
    });
  }

  /* ================= 3. When does it land? (roots in context) ================= */
  function landTask(r1, r2) {
    /* h(t) = -5(t - r1)(t - r2), r1 > 0 > r2 */
    var v = 5 * (r1 + r2), h0 = -5 * r1 * r2, key = 'l' + (uid++);
    return task({
      doneDelay: Math.round(r1 / 1.25 * 1000) + 1500,
      skill: 'land', kind: 'land',
      prompt: 'h(t) = ' + quad(-5, v, h0, 't') + ' (m, s). Solve <b>h(t) = 0</b> and pick the root that answers the question.',
      tpl: 'Roots: t = {u} or t = {w}<br>It lands after {t} seconds',
      params: nums(['u', 'w', 't'], ['First root', 'Second root', 'Landing time']),
      cam: { w: 4.4, h: 3.0 },
      noLive: true,
      expr: function (x) { return 't = ' + f(x.u) + ' or ' + f(x.w) + '; ' + f(x.t) + ' s'; },
      yours: function (x) { return 'Your roots are <b>' + f(x.u) + '</b> and <b>' + f(x.w) + '</b>, and you chose <b>' + f(x.t) + ' s</b>'; },
      solution: function () { return { u: r1, w: r2, t: r1 }; },
      check: function (x) {
        var roots = (x.u === r1 && x.w === r2) || (x.u === r2 && x.w === r1);
        if (roots && x.t === r1) return { ok: true };
        if (!roots && ((x.u === -r1 && x.w === -r2) || (x.u === -r2 && x.w === -r1))) return { ok: false, code: 'signs' };
        if (!roots) return { ok: false, code: 'roots' };
        if (x.t === r2) return { ok: false, code: 'neg' };
        return { ok: false, code: 't' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'neg') return 't = ' + f(r2) + ' solves the equation, but it is before the launch. Use a time after t = 0.';
          if (code === 'signs') return 'Check the signs: from (t ' + M + ' a)(t ' + M + ' b) = 0 the roots are a and b.';
          if (code === 't') return 'Your roots are right. The landing time is the root that makes sense after the launch.';
          return 'Divide every term by ' + M + '5 first, then factor the trinomial.';
        }
        if (level === 2) return 'Dividing by ' + M + '5: ' + quad(1, -(r1 + r2), r1 * r2, 't') + ' = 0. Find two numbers with sum ' + f(r1 + r2) + ' and product ' + f(r1 * r2) + '.';
        return '(t ' + M + ' ' + r1 + ')(t + ' + (-r2) + ') = 0: t = ' + r1 + ' or t = ' + f(r2) + '. It lands after ' + r1 + ' s.';
      },
      note: function () { return 't = ' + f(r2) + ' also solves it, but it is before the launch (ghost ball).'; },
      scene: function (x, ready, st) {
        return { launch: { v: v, h0: h0, key: key, ghost: st.done ? r2 : null, run: st.done ? 'r' : null, label: 'h(t) = ' + quad(-5, v, h0, 't') } };
      }
    });
  }

  var fixed = {
    square: [squareTask(6, 2), squareTask(4, -5, 'After dividing 2x<sup>2</sup> + 8x ' + M + ' 10 = 0 by 2:')],
    height: [heightTask(20, 25, 40), heightTask(20, 25, 50)],
    land: [landTask(3, -1), landTask(4, -1)]
  };
  var gen = {
    square: function () { var b = nz(-6, 6) * 2, c = rnd(-12, 8); return squareTask(b, c); },
    height: function (kind) {
      var k = kind || pick(['two', 'one', 'none']), v = pick([10, 20, 30]), h0 = pick([0, 5, 10, 15, 20, 25]), apex = h0 + v * v / 20;
      if (k === 'two' && v === 10) v = pick([20, 30]), apex = h0 + v * v / 20;
      var H = k === 'one' ? apex : k === 'two' ? apex - pick([5, 10, 15]) : apex + pick([5, 10, 20]);
      return heightTask(v, h0, H);
    },
    land: function () { var r2 = -rnd(1, 3), r1 = rnd(-r2 + 1, 6); return landTask(r1, r2); }
  };

  C.evaluate = function (it, ans) { return it.type === 'param' ? it.check(ans) : base1.evaluate(it, ans); };
  C.hint = function (it, code, level, ans) { return it.type === 'param' ? { text: it.hint(code, level, ans), vis: level === 3 ? { reveal: true } : undefined } : base1.hint(it, code, level, ans); };
  C.successNote = function (it) { return it.type === 'param' ? it.note() : base1.successNote(it); };

  C.skills = ['square', 'height', 'land'];
  C.storeKey = 'rl-cap06-v1';
  C.skillNames = { square: 'Completing the square', height: 'Discriminant', land: 'Roots in context' };
  C.fixed = fixed;
  C.gen = gen;

  var help = '<p class="u3d-help">Type only numbers in the boxes; letters and exponents are already written. Use a minus sign for negative numbers. Two correct answers complete this short lab.</p>';
  C.phases = {
    square: { n: 1, label: 'Short lab 1 of 3', goal: 2, skills: ['square'], legend: [['#8f7ce8', 'x²'], ['#7fd0ff', 'x strips'], ['#cfaa65', 'Corner']],
      title: 'Launch Pad: complete the square', short: 'Complete the square',
      intro: 'x<sup>2</sup> + bx is a square with two strips. Find the corner that closes it.',
      takeaway: 'Add (b/2)<sup>2</sup> to both sides to turn x<sup>2</sup> + bx into the perfect square (x + b/2)<sup>2</sup>.',
      doneNote: 'Adding (b/2)<sup>2</sup> to both sides closes the square: x<sup>2</sup> + bx + (b/2)<sup>2</sup> = (x + b/2)<sup>2</sup>.',
      guide: help },
    height: { n: 2, label: 'Short lab 2 of 3', goal: 2, skills: ['height'], legend: [['#f5dfa6', 'Ball'], ['#ff5fa2', 'Laser']],
      title: 'Launch Pad: will it reach the height?', short: 'Will it reach the height?',
      intro: 'Predict with the discriminant, then launch: two crossings, one touch or none.',
      takeaway: 'The sign of Δ tells how many real roots there are before you compute them.',
      doneNote: 'Δ > 0: it crosses the height twice.<br>Δ = 0: it touches it once, at the top.<br>Δ < 0: it never gets there.',
      guide: help },
    land: { n: 3, label: 'Short lab 3 of 3', goal: 2, skills: ['land'], legend: [['#f5dfa6', 'Ball'], ['#ffffff', 'Negative root']],
      title: 'Launch Pad: when does it land?', short: 'When does it land?',
      intro: 'Solve h(t) = 0 and keep only the root that makes sense.',
      takeaway: 'A root can solve the equation and still be impossible in the situation.',
      doneNote: 'Both roots solve the equation, but only a time after the launch answers the question.',
      guide: help }
  };
})();
