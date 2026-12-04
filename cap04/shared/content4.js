/* Polynomial Works - College Algebra I, Chapter 4 (formative element)
   Loaded after content.js (chapter 1), which supplies the shared utilities.
   Every task shows the expression with empty boxes: the student types only signed whole
   numbers, never exponents. Scenes use the answer as last checked, so the 3D view never
   lets the student find an answer by trial while typing. */
(function () {
  'use strict';
  var C = window.RL_CONTENT, U = C.util, M = U.M;
  var base1 = { evaluate: C.evaluate, hint: C.hint, successNote: C.successNote };

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { for (;;) { var v = rnd(a, b); if (v !== 0) return v; } }
  function f(n) { return String(n).replace('-', M); }
  function par(n) { return n < 0 ? '(' + f(n) + ')' : String(n); }
  function sup(k) { return k > 1 ? '<sup>' + k + '</sup>' : ''; }

  /* ---------- polynomials as coefficient arrays, highest power first ---------- */
  function deg(c) { for (var i = 0; i < c.length; i++) if (c[i] !== 0) return c.length - 1 - i; return -1; }
  function trim(c) { var i = 0; while (i < c.length - 1 && c[i] === 0) i++; return c.slice(i); }
  function pad(c, n) { c = c.slice(); while (c.length < n) c.unshift(0); return c; }
  function add(a, b) { var n = Math.max(a.length, b.length); a = pad(a, n); b = pad(b, n); return a.map(function (v, i) { return v + b[i]; }); }
  function neg(a) { return a.map(function (v) { return -v; }); }
  function mul(a, b) { var r = []; for (var i = 0; i < a.length + b.length - 1; i++) r.push(0); a.forEach(function (x, i) { b.forEach(function (y, j) { r[i + j] += x * y; }); }); return r; }
  function ev(c, x) { return c.reduce(function (t, v) { return t * x + v; }, 0); }
  function eq(a, b) { a = trim(a); b = trim(b); return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }
  function term(c, k, first) {
    if (!c) return '';
    var v = k === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x' + sup(k);
    return first ? (c < 0 ? M : '') + v : (c < 0 ? ' ' + M + ' ' : ' + ') + v;
  }
  function ps(c) { var n = c.length - 1, out = ''; c.forEach(function (v, i) { if (v) { out += term(v, n - i, !out); } }); return out || '0'; }
  /* a polynomial written in a given (possibly scrambled) order of [coef, power] pairs */
  function psPairs(pairs) { var out = ''; pairs.forEach(function (p) { if (p[0]) out += term(p[0], p[1], !out); }); return out; }
  function lin(a) { return 'x ' + (a < 0 ? '+ ' + (-a) : M + ' ' + a); }   // divisor x − a
  /* template slots for a polynomial of degree n: "{p3}x³ + {p2}x² + {p1}x + {p0}" */
  function slots(prefix, n) {
    var out = [];
    for (var k = n; k >= 0; k--) out.push('{' + prefix + k + '}' + (k === 0 ? '' : 'x' + sup(k)));
    return out.join(' + ');
  }
  function slotParams(prefix, n, what) {
    var out = [];
    for (var k = n; k >= 0; k--) out.push({ id: prefix + k, label: what + (k === 0 ? ' constant term' : ' coefficient of x' + (k > 1 ? ' to the ' + k : '')), min: -9999, max: 9999 });
    return out;
  }
  function readSlots(v, prefix, n) { var c = []; for (var k = n; k >= 0; k--) c.push(v[prefix + k]); return c; }
  function fillSlots(o, prefix, c) { var n = c.length - 1; c.forEach(function (x, i) { o[prefix + (n - i)] = x; }); return o; }

  function task(o) { o.type = 'param'; if (o.focus == null) o.focus = 0; return o; }
  function nums(ids, labels) { return ids.map(function (id, i) { return { id: id, label: labels[i], min: -9999, max: 9999 }; }); }
  function shown(v, st) { return st.done ? v : st.checked || null; }   // answer the scene may show
  function solved(st) { return st.done && st.flash === 'ok'; }

  /* ---------- scene pieces ---------- */
  var PCOL = [0xcfaa65, 0x7fd0ff, 0x8f7ce8, 0xe58fd0, 0xf5dfa6, 0xff9e6b, 0xb9adff];
  var OK = 0x3cb98d, STU = 0xb9adff, GOLD = 0xcfaa65;
  var XS = [-3, -2, -1, 0, 1, 2, 3];
  function scaleFor(vals) { var m = 1; vals.forEach(function (v) { if (isFinite(v)) m = Math.max(m, Math.abs(v)); }); return 2.3 / m; }
  /* skyline: one bar per integer, hollow when negative, a flat green tile where the value is 0 */
  function skyline(c, o) {
    o = o || {};
    var k = o.k, bars = [];
    XS.forEach(function (x) {
      if (o.skip === x) return;
      var v = ev(c, x), zero = v === 0;
      bars.push({ x: x + (o.dx || 0), h: zero ? 0.04 : Math.max(0.1, Math.abs(v) * k), neg: v < 0, c: zero ? OK : (o.c || GOLD), w: o.w || 0.22,
        label: o.labels ? f(v) : null });
    });
    return bars;
  }
  function oneBar(x, v, k, c, label, dx) { return { x: x + (dx || 0), w: 0.22, h: v === 0 ? 0.04 : Math.max(0.1, Math.abs(v) * k), neg: v < 0, c: v === 0 ? OK : c, label: label }; }
  var SKYCAM = { side: true, w: 7 * 0.62 + 0.4, h: 2.6 };

  /* coefficient bars on the board: one bar per power, hollow when negative, ghost slot for 0 */
  var BW = 0.5, BU = 0.2, BG = 0.22;
  function coefRow(c, y0, o) {
    o = o || {};
    var n = c.length - 1, out = [], x0 = -((n + 1) * (BW + BG) - BG) / 2;
    c.forEach(function (v, i) {
      var k = n - i, x = x0 + i * (BW + BG) + BW / 2, h = Math.min(1.5, Math.max(0.12, Math.abs(v) * BU));
      if (v === 0) out.push({ p: [x, y0 + 0.08, 0], s: [BW, 0.16, 0.14], ghost: true, label: '0', lc: 'rl-tlab' });
      else out.push({ p: [x, y0 + h / 2, 0], s: [BW, h, 0.14], c: o.c != null ? o.c : PCOL[Math.min(k, 6)], neg: v < 0, label: term(v, k, true), lc: 'rl-tlab', pulse: o.pulse, from: o.from ? { p: [x + o.from[0], y0 + h / 2 + o.from[1], 0] } : null });
      if (o.heads) out.push({ tag: k === 0 ? '1' : 'x' + sup(k), p: [x, y0 - 0.18, 0] });
    });
    if (o.name) out.push({ tag: o.name, p: [x0 - 0.55, y0 + 0.3, 0] });
    return { boxes: out, w: (n + 1) * (BW + BG) + 1.3 };
  }
  function title(text, y) { return { tag: text, p: [0, y, 0], lc: 'u3d-mlabel' }; }

  /* ================= Phase 1: structure and value ================= */
  function stdItem(pairs) {
    var n = Math.max.apply(null, pairs.map(function (p) { return p[1]; })), c = [];
    for (var k = n; k >= 0; k--) { var hit = pairs.filter(function (p) { return p[1] === k; })[0]; c.push(hit ? hit[0] : 0); }
    var given = psPairs(pairs), terms = pairs.filter(function (p) { return p[0]; }).length, firstExp = pairs[0][1];
    var packed = c.filter(function (v) { return v !== 0; });
    return task({
      skill: 'structure', kind: 'std', c: c,
      prompt: 'Write <b>' + given + '</b> in standard form. Every power from the degree down needs a coefficient, so type 0 for a missing term.',
      tpl: 'Degree: {g}<br>' + slots('c', n),
      params: [{ id: 'g', label: 'Degree', min: 0, max: 99 }].concat(slotParams('c', n, '')),
      cam: { w: (n + 1) * (BW + BG) + 1.6, h: 2.6 },
      expr: function (v) { return ps(readSlots(v, 'c', n)) + ' (degree ' + v.g + ')'; },
      solution: function () { return fillSlots({ g: n }, 'c', c); },
      check: function (v) {
        var got = readSlots(v, 'c', n), okC = got.every(function (x, i) { return x === c[i]; });
        if (okC && v.g === n) return { ok: true };
        if (!okC) {
          var gotPacked = got.slice(0, packed.length);
          if (gotPacked.every(function (x, i) { return x === packed[i]; })) return { ok: false, code: 'zero' };
          return { ok: false, code: 'coef' };
        }
        if (v.g === terms) return { ok: false, code: 'count' };
        if (v.g === firstExp) return { ok: false, code: 'first' };
        return { ok: false, code: 'deg' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'zero') return 'A power is missing from the expression. Its coefficient is 0, and it still needs its own place so every other term stays under the right power.';
          if (code === 'count') return 'The degree is not the number of terms. It is the highest exponent whose coefficient is not zero.';
          if (code === 'first') return 'The first exponent written is not always the highest. Look at every term before deciding the degree.';
          if (code === 'deg') return 'The coefficients are right. Now find the highest power with a nonzero coefficient.';
          return 'Sort the terms from the highest power down. Keep each coefficient with its sign.';
        }
        if (level === 2) return 'The board sorts the terms by power. A ghost slot marks a power with coefficient 0.';
        return 'Standard form: ' + ps(c) + '. Degree ' + n + ', because x' + sup(n) + ' is the highest power with a nonzero coefficient.';
      },
      note: function () { return given + ' = ' + ps(c) + ' in standard form; its degree is ' + n + ' and its constant term is ' + f(c[n]) + '.'; },
      scene: function (v, ready, st) {
        var sorted = solved(st) || st.hint >= 2 || st.done, out;
        if (sorted) out = coefRow(c, 0, { heads: true, from: solved(st) ? [0, 0.9] : null }).boxes;
        else {
          out = []; var x0 = -((pairs.length) * (BW + BG) - BG) / 2;
          pairs.forEach(function (p, i) { if (!p[0]) return; var h = Math.min(1.5, Math.max(0.12, Math.abs(p[0]) * BU)); out.push({ p: [x0 + i * (BW + BG) + BW / 2, h / 2, 0], s: [BW, h, 0.14], c: PCOL[Math.min(p[1], 6)], neg: p[0] < 0, label: term(p[0], p[1], true), lc: 'rl-tlab' }); });
        }
        out.push(title(sorted ? 'Standard form' : 'As written', 1.9));
        return { boxes: out, animKey: solved(st) ? 'std' : null };
      }
    });
  }
  function evalItem(c, a) {
    var val = ev(c, a), k = scaleFor(XS.map(function (x) { return ev(c, x); }));
    var square = c.reduce(function (t, v, i) { var p = c.length - 1 - i; return t + v * (p % 2 === 0 && p > 0 && a < 0 ? -Math.pow(-a, p) : Math.pow(a, p)); }, 0);
    var sign = ev(c, -a);
    return task({
      skill: 'structure', kind: 'eval', c: c, a: a,
      prompt: 'Evaluate <b>P(x) = ' + ps(c) + '</b> at x = ' + f(a) + '. Your value rises as a bar at x = ' + f(a) + ' next to the values of P at the other whole numbers.',
      tpl: 'P(' + f(a) + ') = {v}',
      params: nums(['v'], ['Value of P']),
      cam: SKYCAM,
      expr: function (v) { return 'P(' + f(a) + ') = ' + f(v.v); },
      solution: function () { return { v: val }; },
      check: function (v) {
        if (v.v === val) return { ok: true };
        if (a < 0 && v.v === square && square !== val) return { ok: false, code: 'square' };
        if (v.v === sign && sign !== val) return { ok: false, code: 'sign' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'square') return 'Put ' + f(a) + ' in parentheses before raising it to a power: (' + f(a) + ')<sup>2</sup> = ' + a * a + ', not ' + f(-a * a) + '.';
          if (code === 'sign') return 'You evaluated at ' + f(-a) + '. Substitute x = ' + f(a) + ', keeping its sign.';
          return 'Replace every x with (' + f(a) + '), compute each term and add.';
        }
        if (level === 2) {
          var n = c.length - 1, parts = [];
          c.forEach(function (v2, i) { var p = n - i; if (v2) parts.push(f(v2) + (p ? '·' + par(a) + sup(p) : '')); });
          return 'P(' + f(a) + ') = ' + parts.join(' + ').replace(/\+ −/g, M + ' ') + '. Compare your bar with its neighbours.';
        }
        return 'P(' + f(a) + ') = ' + f(val) + '.';
      },
      note: function () { return 'P(' + f(a) + ') = ' + f(val) + (val === 0 ? ', so ' + f(a) + ' is a root of P.' : '.'); },
      scene: function (v, ready, st) {
        var A = shown(v, st), bars = skyline(c, { k: k, skip: a, labels: solved(st) });
        if (A) bars.push(oneBar(a, A.v, k, STU, 'P(' + f(a) + ') = ' + f(A.v)));
        else bars.push({ x: a, h: 0.6, ghost: true, c: 0xffffff, label: 'P(' + f(a) + ') = ?' });
        return { bars: bars };
      }
    });
  }
  function rootKItem(r, kk, cc) {
    /* P(x) = x^3 + k x^2 + cc x + d, chosen so that P(r) = 0 */
    var d = -(r * r * r + kk * r * r + cc * r);
    var shape = function (k) { return [1, k, cc, d]; };
    var givenTxt = 'x<sup>3</sup> + kx<sup>2</sup>' + term(cc, 1, false) + term(d, 0, false);
    var scl = scaleFor(XS.map(function (x) { return ev(shape(kk), x); }));
    return task({
      skill: 'structure', kind: 'rootk', r: r,
      prompt: 'The number ' + f(r) + ' is a root of <b>P(x) = ' + givenTxt + '</b>. Find k.',
      tpl: 'k = {k}',
      params: nums(['k'], ['Value of k']),
      cam: SKYCAM,
      expr: function (v) { return 'k = ' + f(v.k); },
      solution: function () { return { k: kk }; },
      check: function (v) { if (v.k === kk) return { ok: true }; if (v.k === -kk) return { ok: false, code: 'sign' }; return { ok: false, code: 'off' }; },
      hint: function (code, level) {
        if (level === 1) return code === 'sign' ? 'Check the sign when you isolate k.' : 'A root makes the polynomial equal zero. Write P(' + f(r) + ') = 0 and solve for k.';
        if (level === 2) return 'P(' + f(r) + ') = ' + par(r) + '<sup>3</sup> + k' + '·' + par(r) + '<sup>2</sup>' + term(cc, 0, false).replace(String(Math.abs(cc)), Math.abs(cc) + '·' + par(r)) + term(d, 0, false) + ' = 0.';
        return 'P(' + f(r) + ') = ' + f(r * r * r) + ' + ' + r * r + 'k ' + (cc * r + d < 0 ? M + ' ' + Math.abs(cc * r + d) : '+ ' + (cc * r + d)) + ' = 0, so k = ' + f(kk) + '.';
      },
      note: function () { return 'With k = ' + f(kk) + ', P(x) = ' + ps(shape(kk)) + ' and P(' + f(r) + ') = 0: the bar at ' + f(r) + ' disappears.'; },
      scene: function (v, ready, st) {
        var A = shown(v, st);
        if (!A) return { bars: [{ x: r, h: 0.6, ghost: true, c: 0xffffff, label: 'root ' + f(r) }] };
        return { bars: skyline(shape(A.k), { k: scl, labels: true }).map(function (b) { if (Math.abs(b.x - r) < 1e-9) b.label = 'P(' + f(r) + ') = ' + f(ev(shape(A.k), r)); else b.label = null; return b; }) };
      }
    });
  }
  function eqItem(target, offA, offB) {
    /* x^3 + (a + offA)x^2 + target[2] x + (b + offB) = target */
    var aT = target[1] - offA, bT = target[3] - offB;
    var lhs = function (a, b) { return [1, a + offA, target[2], b + offB]; };
    var sAdd = function (o) { return o === 0 ? '' : ' ' + (o < 0 ? M + ' ' + (-o) : '+ ' + o); };
    var left = 'x<sup>3</sup> + (a' + sAdd(offA) + ')x<sup>2</sup>' + term(target[2], 1, false) + ' + (b' + sAdd(offB) + ')';
    var scl = scaleFor(XS.map(function (x) { return ev(target, x); }));
    return task({
      skill: 'structure', kind: 'equal',
      prompt: 'For every x, <b>' + left + ' = ' + ps(target) + '</b>. Find a and b.',
      tpl: 'a = {a}, b = {b}',
      params: nums(['a', 'b'], ['Value of a', 'Value of b']),
      cam: SKYCAM,
      expr: function (v) { return 'a = ' + f(v.a) + ', b = ' + f(v.b); },
      solution: function () { return { a: aT, b: bT }; },
      check: function (v) {
        if (v.a === aT && v.b === bT) return { ok: true };
        if (v.a === target[1] || v.b === target[3]) return { ok: false, code: 'whole' };
        return { ok: false, code: v.a === aT ? 'b' : v.b === bT ? 'a' : 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'whole') return 'Match the whole coefficient, not just the letter: the coefficient of x<sup>2</sup> on the left is a' + sAdd(offA) + '.';
          if (code === 'a') return 'b is right. Match the coefficients of x<sup>2</sup>: a' + sAdd(offA) + ' = ' + f(target[1]) + '.';
          if (code === 'b') return 'a is right. Match the constant terms: b' + sAdd(offB) + ' = ' + f(target[3]) + '.';
          return 'Two polynomials are equal for every x only when the coefficients of each power are equal.';
        }
        if (level === 2) return 'Agreeing at one value of x is not enough. The gold bars are the right side; your bars must match at every x, not just one.';
        return 'a' + sAdd(offA) + ' = ' + f(target[1]) + ' gives a = ' + f(aT) + ', and b' + sAdd(offB) + ' = ' + f(target[3]) + ' gives b = ' + f(bT) + '.';
      },
      note: function () { return 'With a = ' + f(aT) + ' and b = ' + f(bT) + ', both sides are ' + ps(target) + ', so they agree at every x, not just one.'; },
      scene: function (v, ready, st) {
        var A = shown(v, st), bars = skyline(target, { k: scl, dx: -0.17, w: 0.16 });
        if (A) bars = bars.concat(skyline(lhs(A.a, A.b), { k: scl, dx: 0.17, w: 0.16, c: STU }));
        return { bars: bars };
      }
    });
  }

  /* ================= Phase 2: operations and degree ================= */
  function opItem(Pc, Qc, op) {
    var Rc = op === 'sub' ? add(Pc, neg(Qc)) : op === 'add' ? add(Pc, Qc) : mul(Pc, Qc);
    var n = op === 'mul' ? Pc.length + Qc.length - 2 : Math.max(Pc.length, Qc.length) - 1;
    Rc = pad(trim(Rc), n + 1);
    var g = deg(Rc), dp = deg(Pc), dq = deg(Qc);
    var sym = op === 'sub' ? M : op === 'add' ? '+' : '';
    var given = '(' + ps(Pc) + ')' + (sym ? ' ' + sym + ' ' : '') + '(' + ps(Qc) + ')';
    var firstOnly = op === 'sub' ? (function () { var q = pad(Qc, n + 1).slice(); var i = q.findIndex(function (x) { return x !== 0; }); var m = q.map(function (x, j) { return j === i ? -x : x; }); return add(pad(Pc, n + 1), m); })() : null;
    var notAll = op === 'mul' ? (function () {
      var r = []; for (var i = 0; i <= n; i++) r.push(0);
      var pl = Pc.findIndex(function (x) { return x; }), ql = Qc.findIndex(function (x) { return x; });
      r[pl + ql] += Pc[pl] * Qc[ql]; r[n] += Pc[Pc.length - 1] * Qc[Qc.length - 1]; return r;
    })() : null;
    return task({
      skill: 'operations', kind: op + (g < n ? '-drop' : ''),
      prompt: (op === 'mul' ? 'Multiply' : op === 'add' ? 'Add' : 'Subtract') + ': <b>' + given + '</b>. Predict the degree first, then fill in every coefficient (type 0 where a power is missing).',
      tpl: 'Degree: {g}<br>' + slots('r', n),
      params: [{ id: 'g', label: 'Degree of the result', min: 0, max: 99 }].concat(slotParams('r', n, 'Result')),
      cam: op === 'mul' ? { w: 4.8, h: 3.6 } : { w: (n + 1) * (BW + BG) + 1.8, h: 5.6 },
      expr: function (v) { return ps(readSlots(v, 'r', n)) + ' (degree ' + v.g + ')'; },
      solution: function () { return fillSlots({ g: g }, 'r', Rc); },
      check: function (v) {
        var got = readSlots(v, 'r', n), okC = eq(got, Rc) && got.length === Rc.length;
        okC = got.every(function (x, i) { return x === Rc[i]; });
        if (okC && v.g === g) return { ok: true };
        if (!okC) {
          if (firstOnly && got.every(function (x, i) { return x === firstOnly[i]; })) return { ok: false, code: 'firstonly' };
          if (notAll && got.every(function (x, i) { return x === notAll[i]; })) return { ok: false, code: 'notall' };
          return { ok: false, code: 'coef' };
        }
        if (op === 'mul' && v.g === dp * dq) return { ok: false, code: 'muldeg' };
        if (op !== 'mul' && v.g === dp + dq) return { ok: false, code: 'adddeg' };
        if (v.g === Math.max(dp, dq) && g < v.g) return { ok: false, code: 'drop' };
        return { ok: false, code: 'deg' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'firstonly') return 'Subtracting a polynomial changes the sign of every one of its terms, not only the first.';
          if (code === 'notall') return 'Every term of the first factor multiplies every term of the second, not only first by first and last by last.';
          if (code === 'muldeg') return 'For a product, the degrees add: ' + dp + ' + ' + dq + ', not ' + dp + ' × ' + dq + '.';
          if (code === 'adddeg') return 'For a sum or difference, the degrees do not add. The result keeps at most the greater degree.';
          if (code === 'drop') return 'Your coefficients are right. Look at them: the highest power cancelled, so the degree dropped.';
          if (code === 'deg') return 'Your coefficients are right. The degree is the highest power whose coefficient is not zero.';
          return op === 'mul' ? 'Distribute: multiply each term of one factor by each term of the other, then combine like terms.' : 'Combine only like terms: same power of x. Add their coefficients and keep the exponent.';
        }
        if (level === 2) return op === 'mul' ? 'The grid shows every product of one term by another. Cells of the same colour have the same power: add them.' : op === 'sub' ? 'The second row is now ' + M + 'Q: every bar of Q flipped sign. Add each column.' : 'Add each column: the bars in a column share a power of x.';
        return given + ' = ' + ps(Rc) + ', of degree ' + g + '.';
      },
      note: function () {
        var why = op === 'mul' ? 'The degree is ' + dp + ' + ' + dq + ' = ' + g + '.' : g < n ? 'The leading terms cancelled, so the degree dropped to ' + g + '.' : 'The degree is at most the greater of the two degrees.';
        return given + ' = ' + ps(Rc) + '. ' + why;
      },
      scene: function (v, ready, st) {
        var A = shown(v, st), out = [];
        if (op === 'mul') {
          var cols = [], rows = [], np = Pc.length - 1, nq = Qc.length - 1;
          Pc.forEach(function (x, i) { if (x) cols.push([x, np - i]); });
          Qc.forEach(function (x, i) { if (x) rows.push([x, nq - i]); });
          var cw = 0.9, chh = 0.62, W = cols.length * (cw + 0.05), H = rows.length * (chh + 0.05), x0 = -W / 2, lab = st.done || st.hint >= 2;
          rows.forEach(function (r, ri) {
            var y = H - (ri + 1) * (chh + 0.05) + chh / 2;
            cols.forEach(function (cl, ci) {
              var pc = r[0] * cl[0], pw = r[1] + cl[1];
              out.push({ p: [x0 + ci * (cw + 0.05) + cw / 2, y, 0], s: [cw, chh, 0.14], c: PCOL[Math.min(pw, 6)], neg: pc < 0, label: lab ? term(pc, pw, true) : null, lc: 'rl-tlab', pulse: st.hint >= 2 && !st.done });
              if (ri === 0) out.push({ tag: term(cl[0], cl[1], true), p: [x0 + ci * (cw + 0.05) + cw / 2, H + 0.16, 0] });
            });
            out.push({ tag: term(r[0], r[1], true), p: [x0 - 0.35, y, 0] });
          });
          out.push(title(given, H + 0.55));
          if (A) out.push({ tag: 'Your result: ' + ps(readSlots(A, 'r', n)), p: [0, -0.3, 0], lc: 'u3d-mlabel' });
          return { boxes: out };
        }
        var flip = op === 'sub' && (st.hint >= 2 || st.done);
        out = out.concat(coefRow(pad(Pc, n + 1), 3.0, { name: 'P' }).boxes);
        out = out.concat(coefRow(pad(flip ? neg(Qc) : Qc, n + 1), 1.5, { name: flip ? M + 'Q' : 'Q', pulse: st.hint >= 2 && !st.done }).boxes);
        if (A) out = out.concat(coefRow(readSlots(A, 'r', n), 0, { name: 'Result', heads: true, c: solved(st) ? OK : STU }).boxes);
        else out = out.concat(coefRow(pad([0], n + 1).map(function () { return 0; }), 0, { name: 'Result', heads: true }).boxes);
        out.push(title(given, 4.75));
        return { boxes: out };
      }
    });
  }

  /* ================= Phase 3: division ================= */
  function longItem(Qc, a, r) {
    var D = [1, -a], P = add(mul(D, Qc), [r]), n = Qc.length - 1;
    var wrongA = add(mul([1, a], Qc), [r]);
    return task({
      skill: 'division', kind: 'long',
      prompt: 'Divide <b>' + ps(P) + '</b> by <b>' + lin(a) + '</b>. Write the result as dividend = divisor × quotient + remainder.',
      tpl: ps(P) + ' = (' + lin(a) + ')(' + slots('q', n) + ') + {r}',
      params: slotParams('q', n, 'Quotient').concat([{ id: 'r', label: 'Remainder', min: -9999, max: 9999 }]),
      cam: { w: 5.2, h: 2.8 },
      expr: function (v) { return '(' + lin(a) + ')(' + ps(readSlots(v, 'q', n)) + ')' + term(v.r, 0, false); },
      yours: function (v) { var q = readSlots(v, 'q', n); return 'Your quotient is <b>' + ps(q) + '</b> with remainder <b>' + f(v.r) + '</b>; divisor × quotient + remainder = <b>' + ps(add(mul(D, q), [v.r])) + '</b>'; },
      solution: function () { var o = fillSlots({}, 'q', Qc); o.r = r; return o; },
      check: function (v) {
        var q = readSlots(v, 'q', n), back = add(mul(D, q), [v.r]);
        if (eq(back, P) && q.every(function (x, i) { return x === Qc[i]; })) return { ok: true };
        if (eq(add(mul([1, a], q), [v.r]), P)) return { ok: false, code: 'asign' };
        if (q[0] === Qc[0] && !eq(back, P)) return { ok: false, code: 'later' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        var hasZero = P.slice(1).some(function (x) { return x === 0; });
        if (level === 1) {
          if (code === 'asign') return 'Your division works for x ' + (a < 0 ? M : '+') + ' ' + Math.abs(a) + ', not for ' + lin(a) + '. Subtracting a product changes every sign in it.';
          if (code === 'later') return 'Your first quotient term is right. Keep going: multiply, subtract and bring down until the remainder has degree less than the divisor.' + (hasZero ? ' Write the missing power with a 0 coefficient so the columns line up.' : '');
          return 'Divide the leading term of the dividend by x to get the first quotient term, then multiply, subtract and repeat.' + (hasZero ? ' Use a 0 coefficient for the missing power.' : '');
        }
        if (level === 2) return 'First quotient term: ' + term(P[0], P.length - 1, true) + ' ÷ x = ' + term(Qc[0], n, true) + '. Check your answer with the identity: (' + lin(a) + ') × quotient + remainder must give back the dividend.';
        return ps(P) + ' = (' + lin(a) + ')(' + ps(Qc) + ')' + term(r, 0, false) + '. Quotient ' + ps(Qc) + ', remainder ' + f(r) + '.';
      },
      note: function () { return ps(P) + ' = (' + lin(a) + ')(' + ps(Qc) + ')' + (r ? term(r, 0, false) : ' + 0') + '. ' + (r === 0 ? 'The division is exact, so ' + lin(a) + ' is a factor.' : 'The remainder ' + f(r) + ' has degree 0, less than the degree of the divisor.'); },
      scene: function (v, ready, st) {
        var A = shown(v, st), out = [], q = A ? readSlots(A, 'q', n) : Qc.map(function () { return null; });
        var cols = q.map(function (x, i) { return [x, n - i]; }), rows = [[1, 1], [-a, 0]];
        var cw = 0.95, chh = 0.62, W = cols.length * (cw + 0.05), H = 2 * (chh + 0.05), x0 = -W / 2 - 0.4;
        rows.forEach(function (rw, ri) {
          var y = H - (ri + 1) * (chh + 0.05) + chh / 2;
          cols.forEach(function (cl, ci) {
            var x = x0 + ci * (cw + 0.05) + cw / 2;
            if (cl[0] == null) out.push({ p: [x, y, 0], s: [cw, chh, 0.14], ghost: true, label: '?', lc: 'rl-tlab' });
            else { var pc = rw[0] * cl[0], pw = rw[1] + cl[1]; out.push({ p: [x, y, 0], s: [cw, chh, 0.14], c: PCOL[Math.min(pw, 6)], neg: pc < 0, label: pc ? term(pc, pw, true) : '0', lc: 'rl-tlab' }); }
            if (ri === 0) out.push({ tag: cl[0] == null ? '?' : term(cl[0], cl[1], true) || '0', p: [x, H + 0.16, 0] });
          });
          out.push({ tag: rw[1] ? 'x' : f(-a === 0 ? 0 : -a), p: [x0 - 0.3, y, 0] });
        });
        var rv = A ? A.r : null;
        out.push({ p: [x0 + W + 0.55, 0.36, 0], s: [0.6, 0.6, 0.14], c: rv == null ? 0xffffff : rv === 0 ? OK : GOLD, ghost: rv == null || rv === 0, neg: rv < 0, label: rv == null ? 'R ?' : 'R = ' + f(rv), lc: 'rl-tlab' });
        out.push(title('Target: ' + ps(P), H + 0.6));
        return { boxes: out };
      }
    });
  }
  function synthItem(P, a) {
    var n = P.length - 1, b = [], acc = 0;
    P.forEach(function (x, i) { acc = i === 0 ? x : x + acc * a; b.push(acc); });
    var Qc = b.slice(0, n), rem = b[n];
    var hasZero = P.some(function (x) { return x === 0; });
    var noZ = P.filter(function (x) { return x !== 0; }), bz = [], az = 0;
    noZ.forEach(function (x, i) { az = i === 0 ? x : x + az * a; bz.push(az); });
    var given = ps(P), divisor = lin(a);
    var ids = []; for (var i = 0; i < n; i++) ids.push('b' + i);
    var tpl = 'a = {a}<br>Bottom row: ' + ids.map(function (id) { return '{' + id + '}'; }).join(' ') + ' | remainder {r}';
    return task({
      skill: 'division', kind: 'synth' + (hasZero ? '0' : ''),
      prompt: 'Use synthetic division to divide <b>' + given + '</b> by <b>' + divisor + '</b>. Type the value of a, then the bottom row: the quotient coefficients and the remainder.',
      tpl: tpl,
      params: [{ id: 'a', label: 'Value of a', min: -99, max: 99 }].concat(ids.map(function (id, i) { return { id: id, label: 'Quotient coefficient ' + (i + 1), min: -9999, max: 9999 }; })).concat([{ id: 'r', label: 'Remainder', min: -9999, max: 9999 }]),
      cam: { w: (n + 2) * 0.9 + 1.4, h: 3.0 },
      expr: function (v) { return 'a = ' + f(v.a) + '; ' + ids.map(function (id) { return f(v[id]); }).join(', ') + ' | ' + f(v.r); },
      yours: function (v) { var q = ids.map(function (id) { return v[id]; }); return 'With a = <b>' + f(v.a) + '</b>, your quotient is <b>' + ps(q) + '</b> and your remainder is <b>' + f(v.r) + '</b>'; },
      solution: function () { var o = { a: a, r: rem }; ids.forEach(function (id, i) { o[id] = Qc[i]; }); return o; },
      check: function (v) {
        var q = ids.map(function (id) { return v[id]; });
        if (v.a === a && v.r === rem && q.every(function (x, i) { return x === Qc[i]; })) return { ok: true };
        if (v.a === -a && a !== 0) return { ok: false, code: 'asign' };
        if (v.a !== a) return { ok: false, code: 'a' };
        if (hasZero && q.slice(0, bz.length - 1).every(function (x, i) { return x === bz[i]; }) && !q.every(function (x, i) { return x === Qc[i]; })) return { ok: false, code: 'zero' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'asign') return 'For a divisor x ' + (a < 0 ? '+ ' + (-a) : M + ' ' + a) + ', a is the value that makes it zero: a = ' + f(a) + '.';
          if (code === 'a') return 'a is the number that makes the divisor ' + divisor + ' equal to zero.';
          if (code === 'zero') return 'The dividend has a missing power. Write a 0 in its place in the top row, or every later number lands in the wrong column.';
          return 'Bring down the first coefficient. Then repeat: multiply the last bottom number by a, write it under the next coefficient, add.';
        }
        if (level === 2) return 'Top row: ' + P.map(f).join('  ') + '. First step: bring down ' + f(P[0]) + '; then ' + f(P[0]) + ' × ' + par(a) + ' = ' + f(P[0] * a) + ', and ' + f(P[1]) + ' + ' + par(P[0] * a) + ' = ' + f(b[1]) + '.';
        return 'Bottom row: ' + Qc.map(f).join(', ') + ' and remainder ' + f(rem) + '. So ' + given + ' = (' + divisor + ')(' + ps(Qc) + ')' + (rem ? term(rem, 0, false) : '') + '.';
      },
      note: function () { return 'Quotient ' + ps(Qc) + ', remainder ' + f(rem) + '. ' + (rem === 0 ? divisor + ' is a factor of ' + given + '.' : 'The remainder equals P(' + f(a) + ') = ' + f(rem) + '.'); },
      scene: function (v, ready, st) {
        var A = shown(v, st), out = [], cw = 0.78, gap = 0.12, x0 = -((n + 1) * (cw + gap)) / 2 + 0.3;
        var aShown = A ? A.a : null, bottom = A ? ids.map(function (id) { return A[id]; }).concat([A.r]) : null;
        out.push({ p: [x0 - 0.75, 1.75, 0], s: [0.6, 0.5, 0.14], c: aShown == null ? 0xffffff : aShown === a ? OK : GOLD, ghost: aShown == null, label: 'a = ' + (aShown == null ? '?' : f(aShown)), lc: 'rl-tlab' });
        P.forEach(function (x, i) {
          var X = x0 + i * (cw + gap) + cw / 2;
          out.push({ p: [X, 1.75, 0], s: [cw, 0.5, 0.14], c: PCOL[Math.min(n - i, 6)], ghost: x === 0, neg: x < 0, label: f(x), lc: 'rl-tlab', pulse: x === 0 && st.hint >= 1 && !st.done });
          if (i > 0) {
            var mid = bottom && aShown != null && bottom[i - 1] != null ? bottom[i - 1] * aShown : null;
            out.push({ p: [X, 1.05, 0], s: [cw, 0.42, 0.1], c: 0xffffff, ghost: true, label: mid == null ? '' : f(mid), lc: 'rl-tlab' });
          }
          var bv = bottom ? bottom[i] : null, isR = i === n;
          out.push({ p: [X + (isR ? 0.12 : 0), 0.32, 0], s: [cw, 0.5, 0.14], c: bv == null ? 0xffffff : solved(st) ? (isR && bv === 0 ? OK : STU) : STU, ghost: bv == null, neg: bv < 0, label: bv == null ? '?' : f(bv), lc: 'rl-tlab' });
        });
        out.push({ tag: '|', p: [x0 + n * (cw + gap) - gap / 2 + 0.06, 0.32, 0], lc: 'rl-tlab big' });
        out.push(title(given + ' ÷ (' + divisor + ')', 2.45));
        return { boxes: out };
      }
    });
  }

  /* ================= Phase 4: Remainder and Factor Theorems ================= */
  function remItem(P, a) {
    var val = ev(P, a), k = scaleFor(XS.map(function (x) { return ev(P, x); }));
    var qLast = (function () { var acc = 0, b = []; P.forEach(function (x, i) { acc = i === 0 ? x : x + acc * a; b.push(acc); }); return b[b.length - 2]; })();
    return task({
      skill: 'theorems', kind: 'rem',
      prompt: 'Find the remainder when <b>P(x) = ' + ps(P) + '</b> is divided by <b>' + lin(a) + '</b>, without dividing.',
      tpl: 'Remainder = {r}',
      params: nums(['r'], ['Remainder']),
      cam: SKYCAM, focus: 0,
      expr: function (v) { return 'remainder ' + f(v.r); },
      solution: function () { return { r: val }; },
      check: function (v) {
        if (v.r === val) return { ok: true };
        if (v.r === ev(P, -a) && val !== ev(P, -a)) return { ok: false, code: 'asign' };
        if (v.r === qLast) return { ok: false, code: 'quot' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'asign') return 'You evaluated at ' + f(-a) + '. For the divisor ' + lin(a) + ', the Remainder Theorem uses P(' + f(a) + ').';
          if (code === 'quot') return 'That is a quotient coefficient, not the remainder. The remainder is the last number of the division, and it equals P(' + f(a) + ').';
          return 'Remainder Theorem: the remainder of P(x) ÷ (x ' + M + ' a) is P(a). Which a does ' + lin(a) + ' give?';
        }
        if (level === 2) return 'Compute P(' + f(a) + '). On the line, the remainder is the height of the bar at x = ' + f(a) + '.';
        return 'The remainder is P(' + f(a) + ') = ' + f(val) + '.';
      },
      note: function () { return 'The remainder is P(' + f(a) + ') = ' + f(val) + (val === 0 ? ', so ' + lin(a) + ' is a factor of P.' : ', so ' + lin(a) + ' is not a factor of P.'); },
      scene: function (v, ready, st) {
        var A = shown(v, st), bars = skyline(P, { k: k, skip: a, labels: solved(st) });
        if (A) bars.push(oneBar(a, A.r, k, STU, 'remainder ' + f(A.r)));
        else bars.push({ x: a, h: 0.6, ghost: true, c: 0xffffff, label: 'x = ' + f(a) });
        return { bars: bars };
      }
    });
  }
  function factorItem(P, a) {
    var val = ev(P, a), k = scaleFor(XS.map(function (x) { return ev(P, x); }));
    return task({
      skill: 'theorems', kind: 'factor',
      prompt: 'Is <b>' + lin(a) + '</b> a factor of <b>P(x) = ' + ps(P) + '</b>? Type the x that makes the divisor zero and the value of P there.',
      tpl: 'x = {x}, P(x) = {v}',
      params: nums(['x', 'v'], ['Value of x', 'Value of P']),
      cam: SKYCAM,
      expr: function (v) { return 'x = ' + f(v.x) + ', P = ' + f(v.v); },
      solution: function () { return { x: a, v: val }; },
      check: function (v) {
        if (v.x === a && v.v === val) return { ok: true };
        if (v.x === -a && a !== 0) return { ok: false, code: 'asign' };
        if (v.x === a) return { ok: false, code: 'val' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'asign') return 'Solve ' + lin(a) + ' = 0: the x that makes it zero has the opposite sign of the number written in the factor.';
          if (code === 'val') return 'Your x is right. Now substitute it into P carefully, keeping the sign.';
          return 'Factor Theorem: x ' + M + ' a is a factor exactly when P(a) = 0.';
        }
        if (level === 2) return lin(a) + ' = 0 when x = ' + f(a) + '. On the line, a factor shows up as a bar that vanishes at that x.';
        return 'x = ' + f(a) + ' and P(' + f(a) + ') = ' + f(val) + '.';
      },
      note: function () { return 'P(' + f(a) + ') = ' + f(val) + (val === 0 ? ', so ' + lin(a) + ' is a factor: ' + f(a) + ' is a root and the division is exact.' : ', not zero, so ' + lin(a) + ' is not a factor of P.'); },
      scene: function (v, ready, st) {
        var A = shown(v, st), bars = skyline(P, { k: k, skip: A ? A.x : null, labels: solved(st) });
        if (A && XS.indexOf(A.x) < 0) bars.push(oneBar(A.x, A.v, k, STU, 'P(' + f(A.x) + ') = ' + f(A.v)));
        else if (A) bars.push(oneBar(A.x, A.v, k, STU, 'P(' + f(A.x) + ') = ' + f(A.v)));
        return { bars: A ? bars : [] };
      }
    });
  }
  function progItem(r1, r2, r3) {
    var P = mul(mul([1, -r1], [1, -r2]), [1, -r3]), k = scaleFor(XS.map(function (x) { return ev(P, x); }));
    var m = -r2, nn = -r3;
    var sameSet = function (u, w) { return (u[0] === w[0] && u[1] === w[1]) || (u[0] === w[1] && u[1] === w[0]); };
    return task({
      skill: 'theorems', kind: 'prog',
      prompt: 'The number ' + f(r1) + ' is a root of <b>P(x) = ' + ps(P) + '</b>. Divide by ' + lin(r1) + ' and factor the quotient to finish factoring P.',
      tpl: 'P(x) = (' + lin(r1) + ')(x + {m})(x + {n})',
      params: nums(['m', 'n'], ['First number', 'Second number']),
      cam: SKYCAM,
      expr: function (v) { return '(' + lin(r1) + ')(x + ' + f(v.m) + ')(x + ' + f(v.n) + ')'; },
      solution: function () { return { m: m, n: nn }; },
      check: function (v) {
        if (sameSet([v.m, v.n], [m, nn])) return { ok: true };
        if (sameSet([v.m, v.n], [r2, r3])) return { ok: false, code: 'roots' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        var Q = mul([1, -r2], [1, -r3]);
        if (level === 1) {
          if (code === 'roots') return 'Those are the roots. A root r gives the factor x ' + M + ' r, so the number in the factor has the opposite sign.';
          return 'Divide P by ' + lin(r1) + ' with synthetic division. The quotient is a quadratic you can factor as in Chapter 3.';
        }
        if (level === 2) return 'The quotient is ' + ps(Q) + '. The bars on the line vanish at every root of P.';
        return 'P(x) = (' + lin(r1) + ')(' + ps(Q) + ') = (' + lin(r1) + ')(' + lin(r2) + ')(' + lin(r3) + ').';
      },
      note: function () { return 'P(x) = (' + lin(r1) + ')(' + lin(r2) + ')(' + lin(r3) + '). Each root gives a linear factor and lowers the degree by one.'; },
      scene: function (v, ready, st) {
        var show = st.done || st.hint >= 2;
        var bars = show ? skyline(P, { k: k, labels: solved(st) }) : [{ x: r1, h: 0.04, c: OK, label: 'root ' + f(r1) }];
        return { bars: bars };
      }
    });
  }

  /* ---------- Chapter items and generators ---------- */
  var fixed = {
    structure: [stdItem([[5, 2], [-3, 4], [7, 0]]), evalItem([1, 0, -3, 2], -2), rootKItem(2, -1, -4), eqItem([1, 4, 5, -3], -2, 1)],
    operations: [opItem([3, -2, 5], [1, 4, -1], 'sub'), opItem([3, 0, 2, -1], [-3, 1, 0, 4], 'add'), opItem([1, 2, -1], [1, -3], 'mul'), opItem([2, -1], [2, 1], 'mul')],
    division: [longItem([2, 1], 3, 4), synthItem([1, 0, -7, 6], -3), longItem([1, 0, -2], -1, 0), synthItem([2, -3, 0, 5], 2)],
    theorems: [remItem([1, -2, 0, 4], 3), factorItem([1, 2, -5, -6], -3), progItem(1, 2, -3), factorItem([1, 0, -4, 3], 2)]
  };
  function rpoly(n, lo, hi) { var c = [nz(1, 3)]; for (var i = 1; i <= n; i++) c.push(rnd(lo, hi)); return c; }
  var gen = {
    structure: function (kind) {
      var kk = kind || pick(['std', 'eval', 'eval', 'rootk', 'equal']);
      if (kk === 'std') {
        var n = rnd(3, 5), pairs = [[nz(-9, 9), n]], miss = rnd(1, n - 1);
        for (var p = n - 1; p >= 0; p--) if (p !== miss && Math.random() < 0.75) pairs.push([nz(-9, 9), p]);
        for (var i = pairs.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pairs[i]; pairs[i] = pairs[j]; pairs[j] = t; }
        if (pairs[0][1] === n && pairs.length > 1) { var t2 = pairs[0]; pairs[0] = pairs[1]; pairs[1] = t2; }
        return stdItem(pairs);
      }
      if (kk === 'eval') { var c = [nz(-2, 2), rnd(-4, 4), rnd(-5, 5), rnd(-6, 6)]; return evalItem(c, pick([-3, -2, -1, 2, 3])); }
      if (kk === 'rootk') { var r = pick([-2, -1, 1, 2]), k0 = nz(-4, 4), cc = rnd(-6, 6); return rootKItem(r, k0, cc); }
      var tg = [1, rnd(-5, 5), nz(-6, 6), rnd(-8, 8)];
      return eqItem(tg, nz(-4, 4), nz(-4, 4));
    },
    operations: function (kind) {
      var kk = kind || pick(['sub', 'add', 'mul', 'add-drop', 'sub', 'mul']);
      if (kk === 'mul' || kk.indexOf('mul') === 0) return opItem([nz(1, 3), rnd(-4, 4), nz(-5, 5)], [1, nz(-5, 5)], 'mul');
      if (kk === 'add-drop' || kk === 'sub-drop') { var a = nz(-5, 5); return opItem([a, rnd(-4, 4), rnd(-5, 5), nz(-6, 6)], [kk === 'add-drop' ? -a : a, nz(-4, 4), rnd(-5, 5), rnd(-6, 6)], kk === 'add-drop' ? 'add' : 'sub'); }
      return opItem([nz(1, 5), rnd(-6, 6), nz(-7, 7)], [nz(1, 5), nz(-6, 6), rnd(-7, 7)], kk);
    },
    division: function (kind) {
      var kk = kind || pick(['long', 'synth', 'synth0']);
      if (kk === 'long') return longItem(Math.random() < 0.5 ? [nz(1, 3), rnd(-5, 5)] : [1, rnd(-4, 4), rnd(-5, 5)], nz(-4, 4), rnd(-6, 6));
      var a = nz(-3, 3), P = [nz(1, 3), rnd(-5, 5), rnd(-6, 6), rnd(-8, 8)];
      if (kk === 'synth0') P[pick([1, 2])] = 0;
      return synthItem(P, a);
    },
    theorems: function (kind) {
      var kk = kind || pick(['rem', 'factor', 'prog']);
      if (kk === 'rem') return remItem([1, rnd(-4, 4), rnd(-5, 5), rnd(-6, 6)], pick([-2, -1, 1, 2, 3]));
      if (kk === 'factor') {
        var a = pick([-3, -2, -1, 1, 2, 3]), Q = [1, rnd(-3, 3), rnd(-4, 4)];
        var P = Math.random() < 0.6 ? mul([1, -a], Q) : add(mul([1, -a], Q), [nz(-4, 4)]);
        return factorItem(P, a);
      }
      var rs = [-3, -2, -1, 1, 2, 3].sort(function () { return Math.random() - 0.5; });
      return progItem(rs[0], rs[1], rs[2]);
    }
  };

  /* ---------- Hooks into the shared engine ---------- */
  C.evaluate = function (it, ans) { return it.type === 'param' ? it.check(ans) : base1.evaluate(it, ans); };
  C.hint = function (it, code, level, ans) { return it.type === 'param' ? { text: it.hint(code, level, ans), vis: level === 3 ? { reveal: true } : undefined } : base1.hint(it, code, level, ans); };
  C.successNote = function (it) { return it.type === 'param' ? it.note() : base1.successNote(it); };

  C.skills = ['structure', 'operations', 'division', 'theorems'];
  C.storeKey = 'rl-cap04-v1';
  C.skillNames = { structure: 'Structure and value', operations: 'Operations', division: 'Division', theorems: 'Theorems' };
  C.fixed = fixed;
  C.gen = gen;

  var typing = '<p class="u3d-help">Type only whole numbers in the boxes inside the expression; exponents are already written for you. Use a minus sign for negative numbers (−4 or -4) and 0 for a missing term. Press Enter or Check answer.</p>';
  var after = '<p class="u3d-help">The 3D view updates only after you check, so it shows the consequences of your answer. A wrong answer opens a hint; the third hint shows the solution followed by a similar task. Three correct answers complete the phase.</p>';
  var legendPow = [['#cfaa65', 'Constant'], ['#7fd0ff', 'x'], ['#8f7ce8', 'x²'], ['#e58fd0', 'x³']];
  var legendSky = [['#cfaa65', 'P at each whole number'], ['var(--rl-stu)', 'Your value'], ['#3cb98d', 'Zero']];
  C.phases = {
    structure: { n: 1, skills: ['structure'], legend: legendSky, title: 'Polynomial Works: structure and value', short: 'Structure and value',
      intro: 'Read a polynomial by its structure: standard form, degree and coefficients. Then evaluate it: the bars along the line show P at each whole number, hollow when negative and flat where P is zero.',
      takeaway: 'The degree is the highest power with a nonzero coefficient. P(a) comes from substitution with a in parentheses, a is a root when P(a) = 0, and two polynomials are equal only when every coefficient matches.',
      guide: typing + '<p class="u3d-help">On the line, gold bars show the value of P at each whole number; a hollow bar is negative and a flat green tile is a zero. On the board, bars stand for coefficients, coloured by power.</p>' + after },
    operations: { n: 2, skills: ['operations'], legend: legendPow, title: 'Polynomial Works: operations and degree', short: 'Operations',
      intro: 'Add, subtract and multiply polynomials. Predict the degree of each result before you fill in the coefficients, then watch the coefficient bars combine.',
      takeaway: 'Only like terms combine. Subtracting changes the sign of every term of the second polynomial. For nonzero factors, deg(pq) = deg p + deg q; a sum keeps at most the greater degree and drops when the leading terms cancel.',
      guide: typing + after },
    division: { n: 3, skills: ['division'], legend: legendPow, title: 'Polynomial Works: division', short: 'Division',
      intro: 'Divide polynomials by long division and by synthetic division. Every answer must satisfy dividend = divisor × quotient + remainder.',
      takeaway: 'Write a 0 for every missing power before dividing. Stop when the remainder has a lower degree than the divisor. In synthetic division by x − a, use the a that makes the divisor zero (for x + 3, a = −3).',
      guide: typing + '<p class="u3d-help">The long-division grid multiplies your quotient by the divisor; it is right when the cells plus the remainder rebuild the dividend. The synthetic-division board shows the top row, the products and your bottom row.</p>' + after },
    theorems: { n: 4, skills: ['theorems'], legend: legendSky, title: 'Polynomial Works: Remainder and Factor Theorems', short: 'Remainder and Factor Theorems',
      intro: 'Evaluate instead of dividing. The remainder of P(x) ÷ (x − a) is P(a), the height of the bar at a; when it is zero, x − a is a factor.',
      takeaway: 'A root a, a factor x − a and an exact division by x − a are one fact seen three ways. Each linear factor you find lowers the degree, so a cubic factors one root at a time.',
      guide: typing + after },
    challenge: { n: 5, skills: ['structure', 'operations', 'division', 'theorems'], legend: legendSky, title: 'Polynomial Works: final challenge', short: 'Final challenge',
      intro: 'One task from each part of the chapter. The lab starts with the part that needs the most practice.',
      takeaway: 'Structure, operations, division and the two theorems describe the same objects: polynomials and the points where they vanish.',
      guide: typing + '<p class="u3d-help">The challenge asks for one right answer in each of the four skills. The chips above the task show which are done. After that, endless mode draws tasks at random from all four.</p>' }
  };
})();
