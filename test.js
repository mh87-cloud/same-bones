// All checks. Run from the page with window.runTests().
(function () {
  'use strict';

  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // Does the card text say the same numbers as the data that draws its bones?
  function textMatches(c) {
    var t = c.text.toLowerCase(), d = c.data, found = (t.match(/\d[\d,]*/g) || []).map(function (s) { return Number(s.replace(/,/g, '')); });
    var want = [], words = { 20: 'one fifth', 25: 'a quarter', 75: 'three quarters' };
    function pct(p, off) {
      if (off) { if (p + off !== 100) return false; want.push(off); return t.indexOf(off + '% less') >= 0; }
      if (t.indexOf(p + '%') >= 0) { want.push(p); return true; }
      if (Math.abs(p - 100 / 3) < 1e-9) return t.indexOf('a third') >= 0;
      return !!words[p] && t.indexOf(words[p]) >= 0;
    }
    if (c.bone === 'W') { want.push(d.whole); if (!pct(d.pct, d.off)) return false; }
    if (c.bone === 'P') { want.push(d.part); if (!pct(d.pct, d.off)) return false; }
    if (c.bone === 'D') { want.push(d.total, d.diff); }
    if (c.bone === 'G') { want.push(d.whole); if (d.piece === 0.5) { if (t.indexOf('half-kilo') < 0) return false; } else want.push(d.piece); }
    return want.slice().sort().join() === found.sort().join();
  }

  window.runTests = function () {
    var C = window.Core, started = Date.now(), lines = [], checks = 0, failed = 0;
    function check(ok, what) { checks++; if (!ok) { failed++; lines.push('FAILED: ' + what); } return ok; }

    var all = C.OPENING.concat(C.ROUND1, C.ROUND2, C.PAPER);
    all.forEach(function (c) {
      check(Math.abs(C.solve(c) - c.answer) < 1e-9, 'answer of card ' + c.id);
      check(textMatches(c), 'numbers in the words of card ' + c.id);
      if (c.bone === 'G') check(!!C.answerUnit(c) && c.text.indexOf(C.answerUnit(c)) > 0, 'what is counted on card ' + c.id);
    });
    lines.push(all.length + ' cards: ' + (all.length - C.PAPER.length) + ' on the screen and ' + C.PAPER.length + ' on the paper check. Each answer worked out from its bone data, each number in the words compared with that data.');

    [['Round 1', C.ROUND1], ['Round 2', C.ROUND2], ['Paper check', C.PAPER]].forEach(function (r) {
      r[1].forEach(function (c) {
        var others = r[1].filter(function (o) { return o !== c; });
        var bones = others.filter(function (o) { return o.bone === c.bone; }), cloth = others.filter(function (o) { return o.story === c.story; });
        check(bones.length === 1, r[0] + ' ' + c.id + ' has one bone partner');
        check(cloth.length === 1 && cloth[0].bone !== c.bone, r[0] + ' ' + c.id + ' has one clothes partner with other bones');
      });
      lines.push(r[0] + ': every card has exactly one partner by bones and one other partner by clothes.');
    });

    var O = C.OPENING;
    check(C.judgePair(O[1], O[2]) === 'bones' && C.judgePair(O[0], O[1]) === 'clothes' && C.judgePair(O[0], O[2]) === 'neither', 'the three opening choices');

    var ways = C.pairings(C.ROUND2).length, luck = C.luck(C.ROUND2), luck1 = C.luck(C.ROUND1);
    check(ways === 105, '105 ways to pair eight cards');
    check(luck.join() === '60,32,12,0,1' && luck1.join() === luck.join(), 'count of right pairs by luck');
    lines.push('All ' + ways + ' ways to pair eight cards counted. Pairs by bones by luck: 0 in ' + luck[0] + ' ways, 1 in ' + luck[1] + ', 2 in ' + luck[2] + ', 3 in ' + luck[3] + ', 4 in ' + luck[4] + '.');

    var kinds = Object.keys(C.BONES), shapes = {};
    kinds.forEach(function (k) {
      var said = C.bare(k).filter(function (p) { return p[0] === 'text'; }).map(function (p) { return p[2]; }).join(' ');
      check(!/\d/.test(said), 'bare bones ' + k + ' have no numbers');
      check(said.indexOf('?') >= 0 && said.indexOf('known') >= 0, 'bare bones ' + k + ' show what is known and what is missing');
      shapes[JSON.stringify(C.bare(k))] = true;
    });
    check(Object.keys(shapes).length === 4, 'the four bare drawings differ');
    kinds.forEach(function (a) {
      kinds.forEach(function (b) { check(C.friend(a, b).same === (a === b), "friend's choice " + a + ' ' + b); });
      var r = C.seeded(7), ok = true, got = {};
      for (var n = 0; n < 200; n++) { var next = C.nextBone(a, r); ok = ok && next !== a && !!C.BONES[next]; got[next] = true; }
      check(ok && Object.keys(got).length === 3, 'swapping roles gives other bones after ' + a);
    });
    lines.push('Story game: bare drawings have no numbers, all 16 pairs of choices give the right message, and swapping roles changes the bones.');

    var front = C.ROUND1.map(function (c) { return c.id; }), back = C.backOrder(front, 2);
    front.forEach(function (id, i) { check(back[Math.floor(i / 2) * 2 + 1 - i % 2] === id, 'card ' + id + ' has its bones behind it'); });
    check(C.backOrder([1, 2, 3], 2).join() === '2,1,,3', 'a half row is mirrored too');
    lines.push('Printed cards: the back of each of the 8 is in the mirrored place.');

    var paper = C.luck(C.PAPER), mean = paper.reduce(function (s, n, k) { return s + n * k; }, 0) / 105;
    check(mean.toFixed(2) === '0.57', 'right pairs by luck on average');
    lines.push('Paper check by luck: ' + mean.toFixed(2) + ' right pairs on average.');

    var rnd = C.seeded(2026), RUNS = 10000, pairs = 0, same = 0, sameBlocks = 0, listsWithSame = 0, unavoidable = 0, questions = 0;
    var outside = 0, repeats = 0, wrongRule = 0, wrongCount = 0;
    for (var run = 0; run < RUNS; run++) {
      var rows = [], k = 1 + Math.floor(rnd() * 6), i;
      for (i = 0; i < k; i++) {
        var from = Math.floor(rnd() * 60), to = from + Math.floor(rnd() * 25);
        if (rnd() < 0.1) rows.push({ name: 'Ex ' + i, from: to, to: from }); else rows.push({ name: 'Ex ' + i, from: from, to: to });
      }
      var total = rows.reduce(function (s, r) { return s + Math.abs(r.to - r.from) + 1; }, 0);
      var wanted = 1 + Math.floor(rnd() * 30), res = C.mix(rows, wanted, rnd), items = res.items, seen = {}, per = {}, biggest = 0, here = 0;
      if (items.length !== Math.min(wanted, total)) wrongCount++;
      questions += items.length;
      items.forEach(function (q, at) {
        var r = rows[Number(q.name)]; // the mixer drops the leading "Ex"
        if (!r || q.number < Math.min(r.from, r.to) || q.number > Math.max(r.from, r.to)) outside++;
        if (seen[q.name + ':' + q.number]) repeats++;
        seen[q.name + ':' + q.number] = true;
        per[q.name] = (per[q.name] || 0) + 1;
        if (at && items[at - 1].name === q.name) here++;
      });
      Object.keys(per).forEach(function (name) { biggest = Math.max(biggest, per[name]); });
      var least = Math.max(0, 2 * biggest - items.length - 1);
      if (here !== least) wrongRule++;
      if (items.length > 1) {
        pairs += items.length - 1; same += here;
        sameBlocks += items.length - Object.keys(per).length; // the same questions, sorted exercise by exercise
      }
      if (here) listsWithSame++;
      if (least) unavoidable++;
    }
    check(outside === 0, 'no number outside its range');
    check(repeats === 0, 'no repeated question');
    check(wrongRule === 0, 'same-exercise neighbours only when unavoidable');
    check(wrongCount === 0, 'list length');
    var mixedShare = Math.round(1000 * same / pairs) / 10, blockShare = Math.round(1000 * sameBlocks / pairs) / 10;
    lines.push('Mixer: ' + commas(RUNS) + ' made-up homeworks, ' + commas(questions) + ' questions. Numbers outside their range: ' + outside + '. Repeats: ' + repeats + '.');
    lines.push('Rule: two neighbours come from the same exercise only when one exercise holds more than half of the list. Lists that broke the rule: ' + wrongRule + '.');
    lines.push('Neighbours from the same exercise: ' + blockShare + '% when the same questions are left exercise by exercise, ' + mixedShare + '% after mixing. It could not be avoided in ' + commas(unavoidable) + ' lists, mostly homeworks with one exercise.');

    [['typed backwards', [{ name: 'A', from: 20, to: 1 }], 5, 5], ['letters', [{ name: 'A', from: 'one', to: 'ten' }], 5, 0],
     ['negative', [{ name: 'A', from: -3, to: 5 }], 5, 0], ['decimal', [{ name: 'A', from: 1.5, to: 5 }], 5, 0],
     ['empty rows', [{ name: '', from: '', to: '' }], 5, 0], ['none wanted', [{ name: 'A', from: 1, to: 9 }], 0, 0],
     ['1,000 wanted', [{ name: 'A', from: 1, to: 9 }, { name: 'B', from: 1, to: 9 }], 1000, 18],
     ['huge range', [{ name: 'A', from: 1, to: 9999999 }], 5, 0], ['same name twice', [{ name: 'A', from: 1, to: 5 }, { name: 'a', from: 3, to: 7 }], 50, 7],
     ['one question', [{ name: '', from: 7, to: '' }], 3, 1]
    ].forEach(function (b) { check(C.mix(b[1], b[2], C.seeded(1)).items.length === b[3], 'bad input: ' + b[0]); });
    lines.push('Bad input tried: backwards, letters, negative, decimal, empty, none wanted, 1,000 wanted, huge range, same name twice, one question.');

    var ms = Date.now() - started;
    return {
      ok: failed === 0, checks: checks, failed: failed, lines: lines, ms: ms,
      numbers: { checks: checks, cards: all.length, pairings: ways, luck: luck, homeworks: RUNS, questions: questions,
        outside: outside, repeats: repeats, brokeRule: wrongRule, sameBlocks: blockShare, sameMixed: mixedShare, unavoidable: unavoidable }
    };
  };
})();
