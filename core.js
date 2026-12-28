// Cards, bones, pairing and the homework mixer. No page code here.
(function () {
  'use strict';

  var BONES = {
    W: { words: 'You know the whole. A part is missing.', know: 'you know the whole', miss: 'a part is missing' },
    P: { words: 'You know a part. The whole is missing.', know: 'you know a part', miss: 'the whole is missing' },
    D: { words: 'You know the total and the difference. One share is missing.', know: 'you know the total and the difference', miss: 'one share is missing' },
    G: { words: 'You know the whole and the size of one piece. How many pieces?', know: 'you know the whole and the size of one piece', miss: 'the number of pieces is missing' }
  };

  function card(id, story, bone, data, answer, text) {
    return { id: id, story: story, bone: bone, data: data, answer: answer, text: text };
  }

  function withLine(c, line) { c.line = line; return c; }

  // data: W {whole, pct, off?}  P {part, pct}  D {total, diff}  G {whole, piece}
  var OPENING = [
    withLine(card('A', 'shirt', 'W', { whole: 8000, pct: 80, off: 20 }, 6400, 'A shirt costs 8,000 shillings. Today you pay 20% less. What do you pay?'), 'Shirt, today'),
    withLine(card('B', 'shirt', 'P', { part: 8000, pct: 80, off: 20 }, 10000, 'A shirt costs 8,000 shillings today. That is 20% less than yesterday. What did it cost yesterday?'), 'Shirt, yesterday'),
    withLine(card('C', 'road', 'P', { part: 6, pct: 40, unit: ' km' }, 15, 'Kato has walked 6 km. That is 40% of the way. How long is the whole way?'), 'Kato walking')
  ];

  var ROUND1 = [
    card('m1', 'maize', 'W', { whole: 600, pct: 25 }, 150, 'A farmer picks 600 cobs of maize. A quarter of them go bad. How many go bad?'),
    card('m2', 'maize', 'P', { part: 600, pct: 75 }, 800, 'A farmer sells 600 cobs of maize. That is three quarters of what she picked. How many did she pick?'),
    card('s1', 'school', 'P', { part: 240, pct: 60 }, 400, '240 pupils walk to school. That is 60% of all the pupils. How many pupils are there?'),
    card('s2', 'school', 'D', { total: 240, diff: 20 }, 110, 'A school has 240 pupils. There are 20 more girls than boys. How many boys are there?'),
    card('t1', 'tank', 'D', { total: 900, diff: 300, unit: ' L' }, 300, 'Two tanks hold 900 litres together. The big one holds 300 litres more than the small one. How much does the small one hold?'),
    card('t2', 'tank', 'G', { whole: 900, piece: 20, unit: ' L', count: ' jerrycans' }, 45, 'A tank holds 900 litres. How many 20-litre jerrycans can you fill from it?'),
    card('r1', 'road', 'G', { whole: 45, piece: 5, unit: ' km', count: ' days' }, 9, 'A road is 45 km long. Workers repair 5 km a day. How many days do they need?'),
    card('r2', 'road', 'W', { whole: 45, pct: 100 / 3, share: '1/3', unit: ' km' }, 15, 'A road is 45 km long. A third of it is mud. How long is the muddy part?')
  ];

  var ROUND2 = [
    card('b1', 'book', 'P', { part: 90, pct: 30 }, 300, 'Daudi has read 90 pages. That is 30% of the book. How long is the book?'),
    card('b2', 'book', 'D', { total: 90, diff: 10 }, 40, 'Daudi and Esther read 90 pages together. Esther read 10 pages more than Daudi. How many did Daudi read?'),
    card('n1', 'money', 'D', { total: 50000, diff: 8000 }, 21000, 'Two brothers have 50,000 shillings together. One has 8,000 more than the other. How much does the one with less have?'),
    card('n2', 'money', 'G', { whole: 50000, piece: 2500, count: ' tickets' }, 20, 'Amina has 50,000 shillings. A bus ticket costs 2,500. How many tickets can she buy?'),
    card('i1', 'rice', 'G', { whole: 25, piece: 0.5, unit: ' kg', count: ' bags' }, 50, 'A sack holds 25 kg of rice. How many half-kilo bags can you fill from it?'),
    card('i2', 'rice', 'W', { whole: 25, pct: 40, unit: ' kg' }, 10, 'A sack holds 25 kg of rice. 40% of it is sold. How much is sold?'),
    card('p1', 'phone', 'W', { whole: 12, pct: 25, share: '1/4', unit: ' h' }, 3, 'A full battery lasts 12 hours. A quarter of it goes on music. How many hours is that?'),
    card('p2', 'phone', 'P', { part: 12, pct: 75, unit: ' h' }, 16, 'A battery has 12 hours left. That is 75% of a full one. How long does a full one last?')
  ];

  // The paper check: eight cards nobody has seen on the screen.
  var PAPER = [
    card('e1', 'eggs', 'W', { whole: 30, pct: 10 }, 3, 'A tray holds 30 eggs. 10% of them are broken. How many are broken?'),
    card('e2', 'eggs', 'P', { part: 30, pct: 60 }, 50, '30 eggs are sold before noon. That is 60% of all the eggs. How many eggs were there?'),
    card('k1', 'bricks', 'P', { part: 400, pct: 20 }, 2000, 'A builder has laid 400 bricks. That is one fifth of the wall. How many bricks does the whole wall need?'),
    card('k2', 'bricks', 'D', { total: 400, diff: 60 }, 170, 'Two builders lay 400 bricks together. One lays 60 more than the other. How many does the slower one lay?'),
    card('g1', 'sugar', 'D', { total: 36, diff: 8, unit: ' kg' }, 14, 'Two bags hold 36 kg of sugar together. The big bag holds 8 kg more than the small one. How much does the small one hold?'),
    card('g2', 'sugar', 'G', { whole: 36, piece: 3, unit: ' kg', count: ' weeks' }, 12, 'A bag holds 36 kg of sugar. A family uses 3 kg a week. How many weeks does it last?'),
    card('c1', 'cloth', 'G', { whole: 60, piece: 4, unit: ' m', count: ' dresses' }, 15, 'A roll of cloth is 60 metres long. One dress takes 4 metres. How many dresses can you make?'),
    card('c2', 'cloth', 'W', { whole: 60, pct: 75, unit: ' m' }, 45, 'A roll of cloth is 60 metres long. Three quarters of it is sold. How much is sold?')
  ];

  // The answer worked out from the bone data alone.
  function solve(c) {
    var d = c.data;
    if (c.bone === 'W') return Math.round(d.whole * d.pct) / 100;
    if (c.bone === 'P') return Math.round(d.part * 10000 / d.pct) / 100;
    if (c.bone === 'D') return (d.total - d.diff) / 2;
    return d.whole / d.piece;
  }

  // What stands after the answer. 900 litres in jerrycans of 20 litres are 45 jerrycans, not 45 litres.
  function answerUnit(c) { return (c.bone === 'G' ? c.data.count : c.data.unit) || ''; }

  // A repeatable random source, so that a test can be run again.
  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rnd) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1)), x = a[i];
      a[i] = a[j]; a[j] = x;
    }
    return a;
  }

  function judgePair(a, b) {
    if (a.bone === b.bone) return 'bones';
    return a.story === b.story ? 'clothes' : 'neither';
  }

  // Every way to split a list into pairs.
  function pairings(list) {
    if (!list.length) return [[]];
    var out = [], first = list[0];
    for (var i = 1; i < list.length; i++) {
      var rest = list.slice(1, i).concat(list.slice(i + 1));
      pairings(rest).forEach(function (p) { out.push([[first, list[i]]].concat(p)); });
    }
    return out;
  }

  // How many of the pairings give 0, 1, 2, 3, 4 pairs by bones.
  function luck(cards) {
    var counts = [0, 0, 0, 0, 0];
    pairings(cards).forEach(function (p) {
      counts[p.filter(function (x) { return judgePair(x[0], x[1]) === 'bones'; }).length]++;
    });
    return counts;
  }

  // ---- homework mixer ----

  var MAX_NUMBER = 9999, MAX_TONIGHT = 200;

  function whole(v) {
    var s = String(v == null ? '' : v).trim();
    return /^\d{1,7}$/.test(s) ? Number(s) : null;
  }

  function shortName(name) {
    return String(name).trim().replace(/\s+/g, ' ').replace(/^(exercise|ex\.?)\s+/i, '').slice(0, 40);
  }

  // Turns typed rows into exercises, each with the set of numbers it holds. Says what it had to change.
  function readRows(rows) {
    var groups = [], byKey = {}, notes = [];
    rows.forEach(function (r, i) {
      var name = shortName(r.name || ''), a = String(r.from == null ? '' : r.from).trim(), b = String(r.to == null ? '' : r.to).trim();
      var label = 'Row ' + (i + 1);
      if (!name && !a && !b) return;
      if (!a && !b) { notes.push(label + ' has no numbers, so it was left out.'); return; }
      var from = whole(a || b), to = whole(b || a);
      if (from === null || to === null) { notes.push(label + ' needs whole numbers, such as 1 and 20. It was left out.'); return; }
      if (from > MAX_NUMBER || to > MAX_NUMBER) { notes.push(label + ' has a number above ' + MAX_NUMBER + '. It was left out.'); return; }
      if (from > to) { var x = from; from = to; to = x; notes.push(label + ' was typed backwards, so it was read as ' + from + ' to ' + to + '.'); }
      if (!name) name = 'Row ' + (i + 1);
      var key = name.toLowerCase(), g = byKey[key];
      if (!g) { g = byKey[key] = { name: name, has: {}, numbers: [] }; groups.push(g); }
      for (var n = from; n <= to; n++) if (!g.has[n]) { g.has[n] = true; g.numbers.push(n); }
    });
    return { groups: groups, notes: notes, total: groups.reduce(function (s, g) { return s + g.numbers.length; }, 0) };
  }

  // Rule: two neighbours come from different exercises. That is impossible only when one exercise
  // holds more than half of the list (rounded up). Then the fewest possible such neighbours is
  // 2 x biggest - length - 1, and the order below reaches exactly that number.
  function order(counts, rnd) {
    var left = counts.slice(), total = left.reduce(function (s, n) { return s + n; }, 0), out = [], last = -1;
    while (total > 0) {
      var fine = [], half = Math.ceil((total - 1) / 2), i, j, ok;
      for (i = 0; i < left.length; i++) {
        if (i === last || !left[i]) continue;
        ok = left[i] - 1 <= Math.floor((total - 1) / 2);
        for (j = 0; ok && j < left.length; j++) if (j !== i && left[j] > half) ok = false;
        if (ok) fine.push(i);
      }
      var pick;
      if (fine.length) {
        // bigger piles are a little more likely, so the end of the list stays mixed
        var sum = fine.reduce(function (s, k) { return s + left[k]; }, 0), at = rnd() * sum;
        for (j = 0; j < fine.length - 1 && at >= left[fine[j]]; j++) at -= left[fine[j]];
        pick = fine[j];
      } else {
        pick = -1;
        for (i = 0; i < left.length; i++) if (left[i] && i !== last && (pick < 0 || left[i] > left[pick])) pick = i;
        if (pick < 0) pick = last;
      }
      out.push(pick); left[pick]--; total--; last = pick;
    }
    return out;
  }

  function mix(rows, wanted, rnd) {
    var read = readRows(rows), notes = read.notes.slice();
    if (!read.total) return { items: [], notes: notes, error: 'Type at least one exercise with a from number and a to number.' };
    var n = whole(wanted);
    if (n === null || n < 1) return { items: [], notes: notes, error: 'Choose how many to do tonight: 1 or more.' };
    if (n > read.total) { n = read.total; notes.push('There are only ' + read.total + ' questions here.'); }
    if (n > MAX_TONIGHT) { n = MAX_TONIGHT; notes.push('One list holds up to ' + MAX_TONIGHT + ' questions.'); }

    var piles = read.groups.map(function (g) { return { name: g.name, numbers: shuffle(g.numbers, rnd) }; });
    var counts = piles.map(function () { return 0; }), turn = shuffle(piles.map(function (p, i) { return i; }), rnd);
    for (var taken = 0, k = 0; taken < n; k++) {
      var i = turn[k % turn.length];
      if (counts[i] < piles[i].numbers.length) { counts[i]++; taken++; }
    }
    var used = counts.map(function () { return 0; });
    var items = order(counts, rnd).map(function (g) { return { name: piles[g].name, number: piles[g].numbers[used[g]++], group: g }; });
    if (piles.length === 1) notes.push('With one exercise the order is shuffled, but every question is the same kind. Add another exercise to mix kinds.');
    return { items: items, notes: notes, error: '' };
  }

  // ---- dress the bones ----

  // The four bones with no numbers, as a list of shapes: [tag, attributes, words].
  function bare(bone) {
    var line = '#D8F0FA', solid = 'rgba(216,240,250,.38)';
    function bar(x, y, w, fill, dash) {
      return ['rect', { x: x, y: y, width: w, height: 20, rx: 3, fill: fill || 'none', stroke: line, 'stroke-width': 2, 'stroke-dasharray': dash || 'none' }];
    }
    function t(x, y, words, cls, anchor) { return ['text', { x: x, y: y, 'text-anchor': anchor || 'middle', 'class': cls || '' }, words]; }
    function path(d) { return ['path', { d: d, fill: 'none', stroke: line, 'stroke-width': 1.5 }]; }
    if (bone === 'W') return [t(75, 16, 'known'), bar(5, 24, 140), bar(5, 24, 56, solid), t(33, 41, '?', 'q'), t(33, 62, 'known')];
    if (bone === 'P') return [t(75, 18, '?', 'q'), bar(5, 26, 140, null, '5 4'), bar(5, 26, 56, solid), t(33, 64, 'known')];
    if (bone === 'D') return [t(100, 13, 'known'), bar(4, 18, 80, solid), ['rect', { x: 84, y: 18, width: 36, height: 20, fill: '#F2A33A', stroke: line, 'stroke-width': 2 }],
      bar(4, 46, 80, solid), t(44, 63, '?', 'q'), path('M127 18 h8 v48 h-8'), t(75, 89, 'known total')];
    return [t(75, 16, 'known'), bar(5, 23, 140), bar(5, 23, 20, solid), bar(25, 23, 20, solid), bar(45, 23, 20, solid), t(105, 36, '· · ·'),
      path('M5 47 v5 h20 v-5'), t(5, 68, 'known', '', 'start'), t(75, 90, '?', 'q')];
  }

  function friend(mine, theirs) {
    return mine === theirs ?
      { same: true, words: 'You both see the same bones.' } :
      { same: false, words: 'You see different bones. Talk about it: What do we know? What is missing?' };
  }

  // Other bones than the last ones.
  function nextBone(last, rnd) {
    var others = Object.keys(BONES).filter(function (k) { return k !== last; });
    return others[Math.floor(rnd() * others.length)];
  }

  // The order for the back of a printed sheet: each row is mirrored, so a back lands behind its own front.
  function backOrder(list, columns) {
    var out = [];
    for (var i = 0; i < list.length; i += columns) {
      var row = list.slice(i, i + columns);
      while (row.length < columns) row.push(null);
      out = out.concat(row.reverse());
    }
    return out;
  }

  var Core = {
    bare: bare, friend: friend, nextBone: nextBone, backOrder: backOrder,
    BONES: BONES, OPENING: OPENING, ROUND1: ROUND1, ROUND2: ROUND2, PAPER: PAPER,
    answerUnit: answerUnit, solve: solve, seeded: seeded, shuffle: shuffle, judgePair: judgePair, pairings: pairings, luck: luck,
    readRows: readRows, order: order, mix: mix, MAX_NUMBER: MAX_NUMBER, MAX_TONIGHT: MAX_TONIGHT
  };
  if (typeof window !== 'undefined') window.Core = Core;
})();
