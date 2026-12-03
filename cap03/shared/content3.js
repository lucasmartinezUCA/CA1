/* Factor Forge - College Algebra I, Chapter 3 (formative element)
   Loaded after content.js (chapter 1), which supplies the shared utilities.
   Every task shows the expression with empty boxes: the student types only numbers
   (with a minus sign when needed), never exponents. */
(function () {
  'use strict';
  var C = window.RL_CONTENT, U = C.util, M = U.M;
  var base1 = { evaluate: C.evaluate, hint: C.hint, successNote: C.successNote };

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { for (;;) { var v = rnd(a, b); if (v !== 0) return v; } }
  function f(n) { return String(n).replace('-', M); }
  function sgn(n) { return (n < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(n); }          // " + 3" / " − 3"
  function lin(a, k) { return (k && k !== 1 ? k : '') + 'x' + sgn(a); }               // "x + 3", "3x − 5"
  function sq(t) { return t + '<sup>2</sup>'; }
  function cu(t) { return t + '<sup>3</sup>'; }
  /* polynomial from [coef, power] pairs, highest first */
  function poly(terms) {
    var out = '';
    terms.forEach(function (t) {
      var c = t[0], pw = t[1]; if (!c) return;
      var v = pw === 0 ? String(Math.abs(c)) : (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x' + (pw > 1 ? '<sup>' + pw + '</sup>' : '');
      out += out ? (c < 0 ? ' ' + M + ' ' : ' + ') + v : (c < 0 ? M : '') + v;
    });
    return out || '0';
  }
  function sameSet(a, b) { return (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  /* ---------- Tile board ---------- */
  var X = 1.3, G = 0.04, D = 0.14;
  var COLX2 = 0x8f7ce8, COLX = 0x7fd0ff, COL1 = 0xcfaa65, COLW = 0xf5dfa6;
  function cl(v) { return Math.max(0.28, Math.min(1.05, 0.2 * Math.abs(v))); }
  /* factor parts: {k:'x'} or {k:'c', v:number}; a factor (px + q) = p x-parts and one c-part */
  function parts(p, q) { var a = []; for (var i = 0; i < Math.abs(p); i++) a.push({ k: 'x', s: p < 0 ? -1 : 1 }); if (q) a.push({ k: 'c', v: q, s: q < 0 ? -1 : 1 }); return a; }
  function plen(pt) { return pt.k === 'x' ? X : cl(pt.v); }
  function plab(pt) { return pt.k === 'x' ? (pt.s < 0 ? M + 'x' : 'x') : (pt.v < 0 ? M : '+') + Math.abs(pt.v); }
  function cellLab(c, r) {
    var s = c.s * r.s, mag;
    if (c.k === 'x' && r.k === 'x') mag = 'x<sup>2</sup>';
    else if (c.k === 'x' || r.k === 'x') { var n = Math.abs(c.k === 'c' ? c.v : r.v); mag = (n === 1 ? '' : n) + 'x'; }
    else mag = String(Math.abs(c.v * r.v));
    return (s < 0 ? M : '') + mag;
  }
  /* grid of cells for (cols)(rows); returns boxes centred at x = 0, bottom at y = 0 */
  function grid(cols, rows, o) {
    o = o || {};
    var W = cols.reduce(function (t, c) { return t + plen(c) + G; }, -G), H = rows.reduce(function (t, r) { return t + plen(r) + G; }, -G);
    var out = [], x0 = -W / 2 + (o.dx || 0), y = H;
    rows.forEach(function (r, ri) {
      var h = plen(r), x = x0; y -= h;
      cols.forEach(function (c, ci) {
        var w = plen(c), kind = c.k === 'x' && r.k === 'x' ? 2 : (c.k === 'x' || r.k === 'x') ? 1 : 0;
        var b = { p: [x + w / 2, y + h / 2, 0], s: [w, h, D], c: [COL1, COLX, COLX2][kind], neg: c.s * r.s < 0 };
        if (o.labels) b.label = cellLab(c, r);
        if (o.pulse && kind === o.pulse) b.pulse = true;
        if (o.fade && kind === 1) b.fade = true;
        out.push(b);
        if (ri === 0) out.push({ tag: plab(c), p: [x + w / 2, H + 0.16, 0] });
        x += w + G;
      });
      out.push({ tag: plab(r), p: [x0 - 0.22, y + h / 2, 0] });
      y -= G;
    });
    return { boxes: out, w: W + 0.5 + Math.abs(o.dx || 0) * 2, h: H + 0.45 };
  }
  function title(text, h) { return { tag: text, p: [0, h + 0.5, 0], lc: 'u3d-mlabel' }; }

  function task(o) { o.type = 'param'; o.focus = 0; return o; }
  function nums(ids, labels) { return ids.map(function (id, i) { return { id: id, label: labels[i], min: -999, max: 999 }; }); }
  function revealed(st) { return st.done || st.flash === 'ok'; }

  /* ================= Phase 1: special products ================= */
  function prodItem(a, b, kind) {
    var p = a + b, q = a * b, left = kind === 'square' ? '(' + lin(a) + ')<sup>2</sup>' : '(' + lin(a) + ')(' + lin(b) + ')';
    var cols = parts(1, a), rows = parts(1, b), g0 = grid(cols, rows);
    return task({
      skill: 'products', kind: kind, a: a, b: b,
      prompt: 'Expand <b>' + left + '</b>. The board shows it as a rectangle: each piece is one product of a term on top and a term on the side.',
      tpl: left + ' = x<sup>2</sup> + {p}x + {q}',
      params: nums(['p', 'q'], ['Coefficient of x', 'Constant term']),
      cam: { w: g0.w, h: g0.h + 0.6 },
      expr: function (v) { return poly([[1, 2], [v.p, 1], [v.q, 0]]); },
      solution: function () { return { p: p, q: q }; },
      check: function (v) {
        if (v.p === p && v.q === q) return { ok: true };
        if (v.q === q && v.p === 0 && p !== 0) return { ok: false, code: 'nomiddle' };
        if (v.p === q && v.q === p) return { ok: false, code: 'swap' };
        if (v.q === q) return { ok: false, code: 'middle' };
        if (v.p === p) return { ok: false, code: v.q === -q ? 'constsign' : 'const' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'nomiddle') return 'Squaring each term is not enough: the rectangle also has two cross pieces, x · ' + f(a) + ' and ' + f(b) + ' · x. Where are they in your answer?';
          if (code === 'swap') return 'The sum of the constants gives the coefficient of x; their product gives the constant term.';
          if (code === 'middle') return 'Your constant is right. Now add the two cross pieces: x · ' + f(b) + ' and ' + f(a) + ' · x.';
          if (code === 'constsign') return 'Check the sign of the constant: (' + f(a) + ') · (' + f(b) + ').';
          if (code === 'const') return 'Your middle term is right. The constant is the corner piece: ' + f(a) + ' · ' + f(b) + '.';
          return 'Multiply each term on top by each term on the side, then collect like terms.';
        }
        if (level === 2) return 'The glowing cyan pieces are the x-terms: ' + f(a) + 'x and ' + f(b) + 'x' + (a * b < 0 ? ' (a hollow piece is negative)' : '') + '. The gold corner is the constant.';
        return left + ' = ' + poly([[1, 2], [p, 1], [q, 0]]) + '. Middle term: ' + f(a) + ' + ' + (b < 0 ? '(' + f(b) + ')' : b) + ' = ' + f(p) + '; constant: ' + f(a) + ' · ' + (b < 0 ? '(' + f(b) + ')' : b) + ' = ' + f(q) + '.';
      },
      note: function () {
        var extra = kind === 'conj' ? ' The two x-pieces have opposite signs and cancel, so only a difference of squares is left.' : kind === 'square' ? ' The two equal cross pieces make the middle term 2 · ' + f(a) + 'x, which is why (a + b)<sup>2</sup> is not a<sup>2</sup> + b<sup>2</sup>.' : '';
        return left + ' = ' + poly([[1, 2], [p, 1], [q, 0]]) + '.' + extra;
      },
      scene: function (v, ready, st) {
        var g = grid(cols, rows, { labels: revealed(st) || st.hint >= 3, pulse: st.hint >= 2 && !st.done ? 1 : 0, fade: kind === 'conj' && revealed(st) });
        g.boxes.push(title(left, g.h - 0.45));
        return { boxes: g.boxes };
      }
    });
  }
  function cubeItem(a) {
    var p = 3 * a, q = 3 * a * a, r = a * a * a, left = '(x + ' + a + ')<sup>3</sup>', A = cl(a), Xc = 1.2;
    return task({
      skill: 'products', kind: 'cube', a: a,
      prompt: 'Expand <b>' + left + '</b>. The cube of side x + ' + a + ' splits into eight blocks.',
      tpl: left + ' = x<sup>3</sup> + {p}x<sup>2</sup> + {q}x + {r}',
      params: nums(['p', 'q', 'r'], ['Coefficient of x squared', 'Coefficient of x', 'Constant term']),
      cam: { w: (Xc + A) * 2 + 1.6, h: (Xc + A) * 1.6 + 1.2, yaw: 0.6 },
      expr: function (v) { return poly([[1, 3], [v.p, 2], [v.q, 1], [v.r, 0]]); },
      solution: function () { return { p: p, q: q, r: r }; },
      check: function (v) {
        if (v.p === p && v.q === q && v.r === r) return { ok: true };
        if (v.p === a || v.q === a * a) return { ok: false, code: 'three' };
        if (v.r === 3 * a) return { ok: false, code: 'cube' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) return code === 'three' ? 'Count the blocks: there are three slabs of size x · x · ' + a + ' and three rods of size x · ' + a + ' · ' + a + ', not one of each.' : code === 'cube' ? 'The small corner block is ' + a + ' · ' + a + ' · ' + a + ', a cube, not 3 · ' + a + '.' : 'Use (a + b)<sup>3</sup> = a<sup>3</sup> + 3a<sup>2</sup>b + 3ab<sup>2</sup> + b<sup>3</sup> with a = x and b = ' + a + '.';
        if (level === 2) return 'Cyan slabs: 3 · x<sup>2</sup> · ' + a + '. Gold rods: 3 · x · ' + a + '<sup>2</sup>. Corner: ' + a + '<sup>3</sup>.';
        return left + ' = ' + poly([[1, 3], [p, 2], [q, 1], [r, 0]]) + '.';
      },
      note: function () { return left + ' = ' + poly([[1, 3], [p, 2], [q, 1], [r, 0]]) + ': one x<sup>3</sup> block, three slabs, three rods and one small cube.'; },
      scene: function (v, ready, st) {
        var gap = revealed(st) ? 0.32 : 0.07, out = [], lab = revealed(st) || st.hint >= 2;
        var L = [Xc, A];
        [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { [0, 1].forEach(function (k) {
          var n = i + j + k, w = L[i], h = L[j], d = L[k];
          var px = (i ? Xc + gap + A / 2 : Xc / 2) - (Xc + A) / 2, py = j ? Xc + gap + A / 2 : Xc / 2, pz = (k ? -(gap + A / 2) : Xc / 2) - (Xc - A - gap) / 2;
          var b = { solid: true, p: [px, py, pz], s: [w, h, d], c: [COLX2, COLX, COL1, COLW][n], pulse: st.hint >= 2 && !st.done && (n === 1 || n === 2) };
          if (lab && i + j + k <= 3 && (n === 0 || n === 3 || (n === 1 && i) || (n === 2 && i && j))) b.label = ['x<sup>3</sup>', '3 × ' + a + 'x<sup>2</sup>', '3 × ' + a * a + 'x', String(r)][n];
          out.push(b);
        }); }); });
        out.push(title(left, Xc + A + 0.3));
        return { boxes: out, animKey: revealed(st) ? 'cube' + a : null };
      }
    });
  }

  /* ================= Phase 2: common factor, grouping, trinomials ================= */
  function triItem(m, n, kind) {
    var b = m + n, c = m * n, given = poly([[1, 2], [b, 1], [c, 0]]);
    if (kind === 'group') given = 'x<sup>2</sup>' + sgn(m) + 'x' + sgn(n) + 'x' + sgn(c);
    var tgt = { w: X + cl(8) + 0.7, h: X + cl(8) + 0.5 };
    return task({
      skill: 'factor', kind: kind, m: m, n: n,
      prompt: (kind === 'group' ? 'Factor by grouping: <b>' : 'Factor <b>') + given + '</b>. Type the two numbers, with a minus sign when one is negative.',
      tpl: '(x + {m})(x + {n})',
      params: nums(['m', 'n'], ['First number', 'Second number']),
      cam: { w: tgt.w, h: tgt.h + 0.6 },
      expr: function (v) { return '(' + lin(v.m) + ')(' + lin(v.n) + ')'; },
      yours: function (v) { return 'Your rectangle is <b>(' + lin(v.m) + ')(' + lin(v.n) + ')</b>, which expands to <b>' + poly([[1, 2], [v.m + v.n, 1], [v.m * v.n, 0]]) + '</b>'; },
      solution: function () { return { m: m, n: n }; },
      check: function (v) {
        if (sameSet([v.m, v.n], [m, n])) return { ok: true };
        if (sameSet([v.m, v.n], [-m, -n])) return { ok: false, code: 'signs' };
        if (v.m * v.n === c) return { ok: false, code: 'sum' };
        if (v.m + v.n === b) return { ok: false, code: 'product' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'signs') return 'Right numbers, wrong signs. Their sum must be ' + f(b) + ' and their product ' + f(c) + '.';
          if (code === 'sum') return 'Your product is right (' + f(c) + '), but the sum must be ' + f(b) + '. Try another pair with the same product.';
          if (code === 'product') return 'Your sum is right (' + f(b) + '), but the product must be ' + f(c) + '.';
          return kind === 'group' ? 'Group the first two terms and the last two, then factor each group. Which binomial do they share?' : 'Look for two integers whose sum is ' + f(b) + ' and whose product is ' + f(c) + '.';
        }
        if (level === 2) return 'List pairs whose product is ' + f(c) + ' and check each sum. ' + (c < 0 ? 'A negative product means one number is negative.' : b < 0 ? 'A positive product with a negative sum means both are negative.' : '');
        return given + ' = (' + lin(m) + ')(' + lin(n) + '), because ' + f(m) + ' + ' + (n < 0 ? '(' + f(n) + ')' : n) + ' = ' + f(b) + ' and ' + f(m) + ' · ' + (n < 0 ? '(' + f(n) + ')' : n) + ' = ' + f(c) + '.';
      },
      note: function () { return given + ' = (' + lin(m) + ')(' + lin(n) + '). Expanding the factors gives back every piece.'; },
      scene: function (v, ready, st) {
        var boxes = [], h;
        if (ready) { var g = grid(parts(1, v.m), parts(1, v.n), { labels: true }); boxes = g.boxes; h = g.h - 0.45; }
        else { boxes.push({ p: [0, X / 2, 0], s: [X, X, D], c: COLX2, label: 'x<sup>2</sup>' }); h = X; }
        boxes.push(title('Target: ' + poly([[1, 2], [b, 1], [c, 0]]), h));
        return { boxes: boxes };
      }
    });
  }
  function gcfItem(g, p, q) {
    var A = g * p, B = g * q, given = poly([[A, 1], [B, 0]]);
    return task({
      skill: 'factor', kind: 'gcf', g: g, p: p, q: q,
      prompt: 'Factor out the greatest common factor: <b>' + given + '</b>.',
      tpl: '{g}({p}x + {q})',
      params: nums(['g', 'p', 'q'], ['Common factor', 'Coefficient of x', 'Constant']),
      cam: { w: p * X + cl(q) + 1.2, h: g * cl(1) + 1.2 },
      expr: function (v) { return v.g + '(' + poly([[v.p, 1], [v.q, 0]]) + ')'; },
      solution: function () { return { g: g, p: p, q: q }; },
      check: function (v) {
        if (v.g * v.p !== A || v.g * v.q !== B) return { ok: false, code: v.g === g ? 'inside' : 'off' };
        if (v.g === g) return { ok: true };
        return { ok: false, code: 'notgcf' };
      },
      hint: function (code, level) {
        if (level === 1) return code === 'notgcf' ? 'That factorization is correct, but not complete: the parentheses still share a common factor. Use the greatest one.' : code === 'inside' ? 'Your common factor is right. Divide each term by it to see what goes inside the parentheses.' : 'Find the greatest number that divides both ' + A + ' and ' + B + '.';
        if (level === 2) return 'The board stacks ' + g + ' equal rows. Each row is what goes inside the parentheses.';
        return given + ' = ' + g + '(' + poly([[p, 1], [q, 0]]) + '): ' + A + ' ÷ ' + g + ' = ' + p + ' and ' + B + ' ÷ ' + g + ' = ' + q + '.';
      },
      note: function () { return given + ' = ' + g + '(' + poly([[p, 1], [q, 0]]) + '). Distributing ' + g + ' over both terms gives back the original expression.'; },
      scene: function (v, ready, st) {
        var rows = []; for (var i = 0; i < g; i++) rows.push({ k: 'c', v: 1, s: 1 });
        var gr = grid(parts(p, q), rows, { labels: revealed(st) || st.hint >= 2 });
        gr.boxes.push(title(given, gr.h - 0.45));
        return { boxes: gr.boxes };
      }
    });
  }

  /* ================= Phase 3: squares and cubes ================= */
  function dosItem(c, k) {
    k = k || 1;
    var given = (k === 1 ? '' : k * k) + 'x<sup>2</sup> ' + M + ' ' + c * c, Xs = 1.6, L = Math.min(cl(c), 0.45 * Xs);
    var single = k === 1;
    return task({
      skill: 'patterns', kind: 'dos' + (single ? '' : 'k'), c: c, k: k,
      prompt: 'Factor the difference of squares <b>' + given + '</b>.',
      tpl: single ? '(x + {m})(x ' + M + ' {n})' : '({p}x + {m})({q}x ' + M + ' {n})',
      params: single ? nums(['m', 'n'], ['First number', 'Second number']) : nums(['p', 'm', 'q', 'n'], ['First coefficient', 'First number', 'Second coefficient', 'Second number']),
      cam: { w: Xs + L + 0.9, h: Xs + 0.9 },
      expr: function (v) { return single ? '(x + ' + f(v.m) + ')(x ' + M + ' ' + f(v.n) + ')' : '(' + f(v.p) + 'x + ' + f(v.m) + ')(' + f(v.q) + 'x ' + M + ' ' + f(v.n) + ')'; },
      solution: function () { return single ? { m: c, n: c } : { p: k, m: c, q: k, n: c }; },
      check: function (v) {
        var p = single ? 1 : v.p, q = single ? 1 : v.q;
        if (p * q === k * k && v.m * v.n === c * c && p * v.n === q * v.m && v.m > 0) return { ok: true };
        if (v.m === c * c || v.n === c * c) return { ok: false, code: 'square' };
        if (v.m !== v.n) return { ok: false, code: 'mismatch' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) return code === 'square' ? 'Use the quantity that is squared, not the square itself: ' + c * c + ' = ' + c + '<sup>2</sup>.' : code === 'mismatch' ? 'The two factors must be conjugates: the same terms, one with + and one with ' + M + ', so the cross terms cancel.' : 'Write ' + given + ' as (' + (single ? 'x' : k + 'x') + ')<sup>2</sup> ' + M + ' ' + c + '<sup>2</sup>, then use a<sup>2</sup> ' + M + ' b<sup>2</sup> = (a + b)(a ' + M + ' b).';
        if (level === 2) return 'On the board, the top strip slides around to the side: the L-shape becomes a rectangle of width (' + (single ? 'x' : k + 'x') + ' + ' + c + ') and height (' + (single ? 'x' : k + 'x') + ' ' + M + ' ' + c + ').';
        return given + ' = (' + lin(c, k) + ')(' + lin(-c, k) + ').';
      },
      note: function () { return given + ' = (' + lin(c, k) + ')(' + lin(-c, k) + '). A sum of squares such as x<sup>2</sup> + ' + c * c + ' has no such factorization with real numbers.'; },
      scene: function (v, ready, st) {
        var sx = single ? 'x' : k + 'x', moved = revealed(st) || st.hint >= 2, W = Xs + L, ox = -W / 2;
        var out = [];
        out.push({ p: [ox + Xs / 2, (Xs - L) / 2, 0], s: [Xs, Xs - L, D], c: COLX2 });
        var Bpre = { p: [ox + (Xs - L) / 2, Xs - L / 2, 0], r: 0 }, Bpost = { p: [ox + Xs + L / 2 + G, (Xs - L) / 2, 0], r: Math.PI / 2 };
        out.push({ p: moved ? Bpost.p : Bpre.p, r: moved ? Bpost.r : 0, s: [Xs - L, L, D], c: COLX, from: moved ? Bpre : null, pulse: st.hint >= 2 && !st.done });
        if (!moved) out.push({ p: [ox + Xs - L / 2, Xs - L / 2, 0], s: [L, L, D], ghost: true, label: M + c + '<sup>2</sup>', lc: 'rl-tlab' });
        if (moved) { out.push({ tag: sx + ' + ' + c, p: [ox + W / 2, -0.2, 0] }); out.push({ tag: sx + ' ' + M + ' ' + c, p: [ox - 0.3, (Xs - L) / 2, 0] }); }
        else { out.push({ tag: sx, p: [ox + Xs / 2, -0.2, 0] }); out.push({ tag: sx, p: [ox - 0.22, Xs / 2, 0] }); }
        out.push(title(given, Xs));
        return { boxes: out, animKey: moved ? 'dos' + c + k : null };
      }
    });
  }
  function pstItem(a) {
    var given = poly([[1, 2], [2 * a, 1], [a * a, 0]]);
    return task({
      skill: 'patterns', kind: 'pst', a: a,
      prompt: 'Is <b>' + given + '</b> a perfect square trinomial? Write it as the square of a binomial.',
      tpl: '(x + {m})<sup>2</sup>',
      params: nums(['m'], ['Number']),
      cam: { w: X + cl(a) + 0.9, h: X + cl(a) + 1.1 },
      expr: function (v) { return '(' + lin(v.m) + ')<sup>2</sup>'; },
      yours: function (v) { return 'Your square is <b>(' + lin(v.m) + ')<sup>2</sup></b>, which expands to <b>' + poly([[1, 2], [2 * v.m, 1], [v.m * v.m, 0]]) + '</b>'; },
      solution: function () { return { m: a }; },
      check: function (v) {
        if (v.m === a) return { ok: true };
        if (v.m === -a) return { ok: false, code: 'sign' };
        if (v.m === a * a || v.m === -a * a) return { ok: false, code: 'square' };
        if (v.m === 2 * a) return { ok: false, code: 'twice' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) return code === 'sign' ? 'Check the middle term: ' + (a < 0 ? 'a negative middle term means (x ' + M + ' ' + Math.abs(a) + ')' : 'a positive middle term means (x + ' + a + ')') + '.' : code === 'square' ? 'Use the number that is squared: ' + a * a + ' = ' + Math.abs(a) + '<sup>2</sup>.' : code === 'twice' ? 'The middle term is twice the product, so divide it by 2.' : 'Which number squared gives ' + a * a + '? Then check that twice x times that number gives the middle term.';
        if (level === 2) return a * a + ' = ' + Math.abs(a) + '<sup>2</sup> and 2 · x · ' + Math.abs(a) + ' = ' + Math.abs(2 * a) + 'x. Now choose the sign from the middle term.';
        return given + ' = (' + lin(a) + ')<sup>2</sup>, because 2 · x · ' + (a < 0 ? '(' + f(a) + ')' : a) + ' = ' + f(2 * a) + 'x.';
      },
      note: function () { return given + ' = (' + lin(a) + ')<sup>2</sup>. The two equal cross pieces make the middle term.'; },
      scene: function (v, ready, st) {
        var boxes, h;
        if (ready) { var g = grid(parts(1, v.m), parts(1, v.m), { labels: true }); boxes = g.boxes; h = g.h - 0.45; }
        else { boxes = [{ p: [0, X / 2, 0], s: [X, X, D], c: COLX2, label: 'x<sup>2</sup>' }]; h = X; }
        boxes.push(title('Target: ' + given, h));
        return { boxes: boxes };
      }
    });
  }
  function cubeFacItem(b, sum) {
    var given = 'x<sup>3</sup> ' + (sum ? '+' : M) + ' ' + b * b * b, P = sum ? b : -b, Q = sum ? -b : b, Rr = b * b;
    var Xc = 1.3, B = Math.min(cl(b) * 0.9, 0.5 * Xc);
    var right = '(' + lin(P) + ')(' + poly([[1, 2], [Q, 1], [Rr, 0]]) + ')';
    return task({
      skill: 'patterns', kind: sum ? 'csum' : 'cdiff', b: b,
      prompt: 'Factor the ' + (sum ? 'sum' : 'difference') + ' of cubes <b>' + given + '</b>. Type negative numbers with a minus sign.',
      tpl: '(x + {p})(x<sup>2</sup> + {q}x + {r})',
      params: nums(['p', 'q', 'r'], ['Number in the linear factor', 'Coefficient of x', 'Constant']),
      cam: { w: (Xc + B) * 1.6 + 1.4, h: Xc * 1.5 + 1.2, yaw: 0.6 },
      expr: function (v) { return '(' + lin(v.p) + ')(' + poly([[1, 2], [v.q, 1], [v.r, 0]]) + ')'; },
      solution: function () { return { p: P, q: Q, r: Rr }; },
      check: function (v) {
        if (v.p === P && v.q === Q && v.r === Rr) return { ok: true };
        if (v.p === -P) return { ok: false, code: 'psign' };
        if (v.q === -Q && v.r === Rr) return { ok: false, code: 'qsign' };
        if (v.r === -Rr) return { ok: false, code: 'rsign' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'psign') return 'The linear factor keeps the original sign: ' + (sum ? 'a sum gives (x + ' + b + ')' : 'a difference gives (x ' + M + ' ' + b + ')') + '.';
          if (code === 'qsign') return 'The middle term of the quadratic factor takes the opposite sign of the linear factor, so the mixed terms cancel when you expand.';
          if (code === 'rsign') return 'The last term of the quadratic factor is always positive: it is ' + b + '<sup>2</sup>.';
          return 'Write ' + given + ' as x<sup>3</sup> ' + (sum ? '+' : M) + ' ' + b + '<sup>3</sup> and use a<sup>3</sup> ' + (sum ? '+' : M) + ' b<sup>3</sup> = (a ' + (sum ? '+' : M) + ' b)(a<sup>2</sup> ' + (sum ? M : '+') + ' ab + b<sup>2</sup>).';
        }
        if (level === 2) return sum ? 'Signs follow the pattern +, ' + M + ', +.' : 'On the board, the cube minus its corner splits into three slabs, each with thickness (x ' + M + ' ' + b + '). Signs follow the pattern ' + M + ', +, +.';
        return given + ' = ' + right + '.';
      },
      note: function () { return given + ' = ' + right + '. Expanding it, the mixed terms ' + f(Q) + 'x<sup>2</sup> and ' + f(P * Q) + 'x cancel out.'; },
      scene: function (v, ready, st) {
        var out = [], ox = -(Xc + B) / 2, oz = -Xc / 2, rev = revealed(st) || st.hint >= 2;
        if (sum) {
          out.push({ p: [ox + Xc / 2, Xc / 2, oz + Xc / 2], s: [Xc, Xc, Xc], c: COLX2, solid: true, label: 'x<sup>3</sup>' });
          out.push({ tag: '+', p: [ox + Xc + 0.18, Xc / 3, 0], lc: 'rl-tlab big' });
          out.push({ p: [ox + Xc + 0.38 + B / 2, B / 2, oz + Xc - B / 2], s: [B, B, B], c: COL1, solid: true, label: String(b * b * b) });
        } else {
          var e = rev ? 0.3 : 0.015, K = Xc - B;
          out.push({ p: [ox + K / 2, Xc / 2, oz + Xc / 2], s: [K, Xc, Xc], c: COLX2, solid: true, label: rev ? '(x ' + M + ' ' + b + ')x<sup>2</sup>' : null });
          out.push({ p: [ox + K + e + B / 2, K / 2, oz + Xc / 2], s: [B, K, Xc], c: COLX, solid: true, label: rev ? '(x ' + M + ' ' + b + ')' + b + 'x' : null, from: rev ? { p: [ox + K + 0.015 + B / 2, K / 2, oz + Xc / 2] } : null });
          out.push({ p: [ox + K + e + B / 2, K + e + B / 2, oz + K / 2], s: [B, B, K], c: COL1, solid: true, label: rev ? '(x ' + M + ' ' + b + ')' + b * b : null, from: rev ? { p: [ox + K + 0.015 + B / 2, K + 0.015 + B / 2, oz + K / 2] } : null });
          if (!rev) out.push({ p: [ox + K + B / 2, K + B / 2, oz + K + B / 2], s: [B, B, B], ghost: true, label: M + b * b * b, lc: 'rl-tlab' });
        }
        out.push(title(given, Xc + 0.1));
        return { boxes: out, animKey: rev && !sum ? 'cd' + b : null };
      }
    });
  }

  /* ================= Phase 4: choose and solve ================= */
  function solveItem(r1, r2, form, k) {
    var b = -(r1 + r2), c = r1 * r2, eq, fx;
    if (form === 'factored') { eq = '(' + lin(-r1) + ')(' + lin(-r2) + ') = 0'; }
    else if (form === 'std') { eq = poly([[1, 2], [b, 1], [c, 0]]) + ' = 0'; }
    else if (form === 'move') { eq = poly([[1, 2], [b, 1]]) + ' = ' + f(-c); }
    var A = 0, B = 0;
    if (form === 'nonzero') { A = r1 + 1; B = r2 - 1; k = A * B - c; eq = '(' + lin(-A) + ')(' + lin(-B) + ') = ' + f(k); }
    fx = function (x) { return (x - r1) * (x - r2); };
    return task({
      skill: 'solve', kind: form, r1: r1, r2: r2,
      prompt: 'Solve <b>' + eq + '</b> by factoring. Each root appears on the line with a bar showing how far the equation is from balancing there.',
      tpl: 'x = {u} or x = {v}',
      params: nums(['u', 'v'], ['First solution', 'Second solution']),
      expr: function (v) { return 'x = ' + f(v.u) + ' or x = ' + f(v.v); },
      solution: function () { return { u: r1, v: r2 }; },
      check: function (v) {
        if (sameSet([v.u, v.v], [r1, r2])) return { ok: true };
        if (form === 'nonzero' && sameSet([v.u, v.v], [A, B])) return { ok: false, code: 'nonzero' };
        if (sameSet([v.u, v.v], [-r1, -r2])) return { ok: false, code: 'sign' };
        if (v.u === r1 || v.u === r2 || v.v === r1 || v.v === r2) return { ok: false, code: 'one' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) {
          if (code === 'nonzero') return 'The Zero-Product Property only works when the product equals zero. Expand, move ' + f(k) + ' to the left side, and factor again.';
          if (code === 'sign') return 'Check the signs: x ' + M + ' a = 0 gives x = a, so the root has the opposite sign of the number in the factor.';
          if (code === 'one') return 'One root is right. Set the other factor equal to zero.';
          return form === 'move' ? 'First bring every term to one side so the equation equals zero, then factor.' : 'Factor the left side, then set each factor equal to zero.';
        }
        if (level === 2) return 'In standard form the equation is ' + poly([[1, 2], [b, 1], [c, 0]]) + ' = 0. Find two numbers with sum ' + f(b) + ' and product ' + f(c) + '.';
        return poly([[1, 2], [b, 1], [c, 0]]) + ' = (' + lin(-r1) + ')(' + lin(-r2) + ') = 0, so x = ' + f(r1) + ' or x = ' + f(r2) + '.';
      },
      note: function () { return 'x = ' + f(r1) + ' or x = ' + f(r2) + '. Substituting each value makes the equation true, so both bars drop to zero.'; },
      scene: function (v, ready, st) {
        var out = { markers: [], bars: [] };
        if (v.u == null && v.v == null) return out;
        [v.u, v.v].forEach(function (x, i) {
          if (x == null) return;
          var val = fx(x), zero = val === 0;
          out.markers.push({ id: 'r' + i, x: x, col: 'stu', label: 'x = ' + f(x) });
          out.bars.push({ x: x, h: zero ? 0.04 : Math.max(0.15, Math.abs(val) * 0.06), c: zero ? 0x3cb98d : 0xcfaa65, label: st.flash ? (zero ? 'balanced' : 'off by ' + Math.abs(val)) : null });
        });
        return out;
      }
    });
  }
  function restrictItem(c) {
    var given = '(x<sup>2</sup> ' + M + ' ' + c * c + ')/(x ' + M + ' ' + c + ')';
    return task({
      skill: 'solve', kind: 'restrict', c: c,
      prompt: 'Simplify <b>' + given + '</b> and keep the restriction from the original denominator.',
      tpl: given + ' = x + {k}, for x ≠ {e}',
      params: nums(['k', 'e'], ['Number', 'Excluded value']),
      expr: function (v) { return 'x + ' + f(v.k) + ', x ≠ ' + f(v.e); },
      solution: function () { return { k: c, e: c }; },
      check: function (v) {
        if (v.k === c && v.e === c) return { ok: true };
        if (v.e === -c) return { ok: false, code: 'numzero' };
        if (v.k === -c) return { ok: false, code: 'ksign' };
        if (v.e !== c) return { ok: false, code: 'excl' };
        return { ok: false, code: 'off' };
      },
      hint: function (code, level) {
        if (level === 1) return code === 'numzero' ? 'The restriction comes from the denominator, not the numerator: which x makes x ' + M + ' ' + c + ' equal to zero?' : code === 'ksign' ? 'Factor the numerator: x<sup>2</sup> ' + M + ' ' + c * c + ' = (x + ' + c + ')(x ' + M + ' ' + c + '). Which factor is left after canceling?' : code === 'excl' ? 'Canceling does not remove the restriction. Which value made the original denominator zero?' : 'Factor the numerator as a difference of squares, then cancel the common factor.';
        if (level === 2) return '(x + ' + c + ')(x ' + M + ' ' + c + ')/(x ' + M + ' ' + c + '): the factor (x ' + M + ' ' + c + ') cancels, but x = ' + c + ' stays excluded.';
        return given + ' = x + ' + c + ', for x ≠ ' + c + '.';
      },
      note: function () { return given + ' = x + ' + c + ' for every x except ' + c + '. The open ring marks the value the expression can never take as input.'; },
      scene: function (v) { return v.e != null ? { holes: [v.e], markers: [] } : {}; }
    });
  }

  /* ---------- Chapter items and generators ---------- */
  function coprime(p, q) { return gcd(p, q) === 1; }
  var fixed = {
    products: [prodItem(7, 7, 'square'), prodItem(-5, -5, 'square'), prodItem(4, -4, 'conj'), prodItem(8, -6, 'binom'), cubeItem(4)],
    factor: [gcfItem(3, 2, 3), triItem(2, 3, 'group'), triItem(-3, -6, 'tri'), triItem(-4, 3, 'tri')],
    patterns: [dosItem(3), pstItem(4), cubeFacItem(2, true), cubeFacItem(5, false), dosItem(5, 3)],
    solve: [solveItem(-5, 4, 'move'), restrictItem(3), solveItem(1, 4, 'nonzero'), solveItem(2, -6, 'factored')]
  };
  var gen = {
    products: function (kind) {
      var k = kind || pick(['binom', 'square', 'conj', 'binom', 'cube']);
      if (k === 'cube') return cubeItem(rnd(1, 3));
      var a = nz(-6, 6);
      if (k === 'square') return prodItem(a, a, 'square');
      if (k === 'conj') return prodItem(Math.abs(a), -Math.abs(a), 'conj');
      var b; do { b = nz(-6, 6); } while (b === a || b === -a);
      return prodItem(a, b, 'binom');
    },
    factor: function (kind) {
      var k = kind || pick(['tri', 'tri', 'group', 'gcf']);
      if (k === 'gcf') { for (;;) { var p = rnd(1, 3), q = rnd(1, 5), g = rnd(2, 5); if (coprime(p, q)) return gcfItem(g, p, q); } }
      var m = nz(-7, 7), n; do { n = nz(-7, 7); } while (n === -m || Math.abs(m * n) > 36);
      return triItem(m, n, k === 'group' ? 'group' : 'tri');
    },
    patterns: function (kind) {
      var k = kind || pick(['dos', 'pst', 'csum', 'cdiff', 'dosk']);
      if (k === 'dos') return dosItem(rnd(2, 9));
      if (k === 'dosk') return dosItem(pick([1, 2, 3, 5, 7]), pick([2, 3, 4]));
      if (k === 'pst') return pstItem(nz(-9, 9));
      return cubeFacItem(rnd(1, 5), k === 'csum');
    },
    solve: function (kind) {
      var k = kind || pick(['std', 'move', 'factored', 'nonzero', 'restrict']);
      if (k === 'restrict') return restrictItem(rnd(2, 8));
      var r1 = nz(-7, 7), r2; do { r2 = nz(-7, 7); } while (r2 === r1);
      if (k === 'nonzero') { if (-r1 + r2 - 1 === 0) r2 = r2 + 2; if (r2 === r1) r2++; }
      return solveItem(r1, r2, k);
    }
  };

  /* ---------- Hooks into the shared engine ---------- */
  C.evaluate = function (it, ans) { return it.type === 'param' ? it.check(ans) : base1.evaluate(it, ans); };
  C.hint = function (it, code, level, ans) { return it.type === 'param' ? { text: it.hint(code, level, ans), vis: level === 3 ? { reveal: true } : undefined } : base1.hint(it, code, level, ans); };
  C.successNote = function (it) { return it.type === 'param' ? it.note() : base1.successNote(it); };

  C.skills = ['products', 'factor', 'patterns', 'solve'];
  C.storeKey = 'rl-cap03-v1';
  C.skillNames = { products: 'Special products', factor: 'Factoring', patterns: 'Squares and cubes', solve: 'Solving' };
  C.fixed = fixed;
  C.gen = gen;

  var typing = '<p class="u3d-help">Type only numbers in the boxes inside the expression; exponents are already written for you. Use a minus sign for negative numbers (for example −4 or -4). Press Enter or Check answer.</p>';
  var common = typing + '<p class="u3d-help">On the board, x<sup>2</sup> pieces are violet, x pieces are cyan and number pieces are gold. A hollow piece is negative. A wrong answer opens a hint; the third hint shows the solution followed by a similar task.</p><p class="u3d-help">Three correct answers complete the phase. You can then return to the chapter or keep practising.</p>';
  var legend = [['#8f7ce8', 'x² piece'], ['#7fd0ff', 'x piece'], ['#cfaa65', 'Number piece']];
  C.phases = {
    products: { n: 1, skills: ['products'], legend: legend, title: 'Factor Forge: special products', short: 'Special products',
      intro: 'A product of binomials is a rectangle built from pieces. Expand each product by counting what the pieces add up to, and see why the middle term never disappears from a square.',
      takeaway: '(a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup>, (a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup> and (x + a)(x + b) = x<sup>2</sup> + (a + b)x + ab. Each one, read backward, is a factoring pattern.',
      guide: common },
    factor: { n: 3, skills: ['factor'], legend: legend, title: 'Factor Forge: common factors and trinomials', short: 'Factoring',
      intro: 'Factoring runs the forge in reverse: find the sides of the rectangle that the pieces form. Your typed numbers build a rectangle; it is right when it expands to the target.',
      takeaway: 'Take out the greatest common factor first. For x<sup>2</sup> + bx + c, find two numbers whose sum is b and whose product is c; grouping reveals the same shared binomial.',
      guide: common },
    patterns: { n: 2, skills: ['patterns'], legend: legend, title: 'Factor Forge: squares and cubes', short: 'Squares and cubes',
      intro: 'Recognize the special patterns. A square with a corner removed reshapes into a rectangle, and a cube with a corner removed splits into three slabs.',
      takeaway: 'a<sup>2</sup> − b<sup>2</sup> = (a + b)(a − b); a sum of squares does not factor this way. For cubes, the linear factor keeps the sign and the middle term of the quadratic factor takes the opposite sign.',
      guide: common },
    solve: { n: 4, skills: ['solve'], legend: [['var(--rl-stu)', 'Your roots'], ['#cfaa65', 'How far from balanced']], title: 'Factor Forge: solving by factoring', short: 'Solving by factoring',
      intro: 'Factored form shows where an expression equals zero. Solve the equations and watch your roots on the real line: at a true root the bar drops to zero.',
      takeaway: 'Bring every term to one side first: the Zero-Product Property works only when the product equals zero. When you cancel a factor, keep the restriction from the original denominator.',
      guide: typing + '<p class="u3d-help">Your two solutions appear on the real line from Chapter 1. Each one has a bar showing how far the equation is from being true there; a correct root brings it to zero.</p><p class="u3d-help">Three correct answers complete the phase.</p>' },
    challenge: { n: 5, skills: ['products', 'factor', 'patterns', 'solve'], legend: legend, title: 'Factor Forge: final challenge', short: 'Final challenge',
      intro: 'One task from each part of the chapter. The lab starts with the part that needs the most practice.',
      takeaway: 'Expanding and factoring are the same identities read in opposite directions; choose the form that serves the calculation.',
      guide: typing + '<p class="u3d-help">The challenge asks for one right answer in each of the four skills. The chips above the task show which are done. After that, endless mode draws tasks at random from all four.</p>' }
  };
})();
