// The screen: cards, the X-ray sheet, the two rounds, the mixer.
(function () {
  'use strict';
  var C = window.Core;
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rnd = C.seeded(Date.now() % 4294967296);
  var firstLook = 'skipped';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function say(text) { $('say').textContent = ''; setTimeout(function () { $('say').textContent = text; }, 30); }
  function commas(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // ---- the bones, drawn to scale from the card's data ----

  function draw(c) {
    var d = c.data, u = d.unit || '', s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 150 96');
    function add(tag, at, text) {
      var e = document.createElementNS(NS, tag);
      for (var k in at) e.setAttribute(k, at[k]);
      if (text != null) e.textContent = text;
      s.appendChild(e);
      return e;
    }
    function bar(x, y, w, fill, dash) {
      add('rect', { x: x, y: y, width: w, height: 20, rx: 3, fill: fill || 'none', stroke: '#D8F0FA', 'stroke-width': 2, 'stroke-dasharray': dash || 'none' });
    }
    function label(x, y, text, cls, anchor) { add('text', { x: x, y: y, 'text-anchor': anchor || 'middle', 'class': cls || '' }, text); }
    function inside(x, half) { return Math.max(half, Math.min(150 - half, x)); }
    var solid = 'rgba(216,240,250,.38)', w;

    if (c.bone === 'W') {
      w = 140 * d.pct / 100;
      label(75, 16, commas(d.whole) + u);
      bar(5, 24, 140);
      bar(5, 24, w, solid);
      label(5 + w / 2, 41, '?', 'q');
      label(inside(5 + w / 2, 22), 62, d.share || (d.pct + '%'));
      if (d.off) { label(145, 82, d.off + '% off', '', 'end'); add('path', { d: 'M' + (5 + w) + ' 48 L' + 131 + ' 68', stroke: '#D8F0FA', 'stroke-width': 1, fill: 'none' }); }
    } else if (c.bone === 'P') {
      w = 140 * d.pct / 100;
      label(75, 18, '?', 'q');
      bar(5, 26, 140, null, '5 4');
      bar(5, 26, w, solid);
      label(inside(5 + w / 2, 30), 64, commas(d.part) + u);
      label(inside(5 + w / 2, 22), 83, d.pct + '%');
    } else if (c.bone === 'D') {
      var small = (d.total - d.diff) / 2, big = small + d.diff, ws = 116 * small / big;
      label(4 + ws + (116 - ws) / 2 + 2, 13, '+' + commas(d.diff));
      bar(4, 18, ws, solid);
      add('rect', { x: 4 + ws, y: 18, width: 116 - ws, height: 20, fill: '#F2A33A', stroke: '#D8F0FA', 'stroke-width': 2 });
      bar(4, 46, ws, solid);
      label(4 + ws / 2, 63, '?', 'q');
      add('path', { d: 'M127 18 h8 v48 h-8', fill: 'none', stroke: '#D8F0FA', 'stroke-width': 2 });
      label(75, 89, 'total ' + commas(d.total) + u);
    } else {
      w = 140 * d.piece / d.whole;
      label(75, 16, commas(d.whole) + u);
      bar(5, 23, 140);
      for (var i = 0; i < 3; i++) add('rect', { x: 5 + i * w, y: 23, width: w, height: 20, fill: solid, stroke: '#D8F0FA', 'stroke-width': Math.min(2, w / 3) });
      var from = 5 + 3 * w;
      label(from + (145 - from) / 2, 36, '· · ·');
      add('path', { d: 'M5 47 v5 h' + w + ' v-5', fill: 'none', stroke: '#D8F0FA', 'stroke-width': 1.5 });
      label(5, 68, commas(d.piece) + u + ' each', '', 'start');
      label(75, 90, 'how many?', 'q');
    }
    return s;
  }

  function makeCard(c, number, xray) {
    var box = el('div', 'card'), inside = el('div', 'inside'), face = el('button', 'face'), bones = el('div', 'bones'), tag = el('span', 'tag');
    box.dataset.id = c.id;
    face.type = 'button';
    face.setAttribute('aria-pressed', 'false');
    var cloth = document.createElementNS(NS, 'svg'), rect = document.createElementNS(NS, 'rect');
    cloth.setAttribute('class', 'cloth'); cloth.setAttribute('aria-hidden', 'true');
    rect.setAttribute('width', '100%'); rect.setAttribute('height', '100%'); rect.setAttribute('fill', 'url(#c-' + c.story + ')');
    cloth.appendChild(rect);
    face.appendChild(cloth);
    face.appendChild(el('span', 'sr', 'Card ' + number + ', ' + c.story + '. '));
    var words = el('span', 'words', c.text);
    if (c.line) words.insertBefore(el('b', 'no', number + '. '), words.firstChild);
    face.appendChild(words);
    bones.setAttribute('aria-hidden', 'true');
    if (c.line) bones.appendChild(el('p', 'line', number + '. ' + c.line));
    bones.appendChild(el('p', '', C.BONES[c.bone].words));
    bones.appendChild(draw(c));
    inside.appendChild(face); inside.appendChild(bones); inside.appendChild(tag);
    box.appendChild(inside);
    var item = { card: c, box: box, face: face, bones: bones, tag: tag, number: number, peek: false, pair: 0 };
    if (xray) {
      var b = el('button', 'xbtn', 'X-ray');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', 'X-ray card ' + number);
      b.onclick = function () {
        item.peek = !item.peek;
        b.textContent = item.peek ? 'Words' : 'X-ray';
        b.setAttribute('aria-pressed', String(item.peek));
        paint();
        say(item.peek ? 'Card ' + number + ' bones: ' + C.BONES[c.bone].words : 'Card ' + number + ' words are back.');
      };
      box.appendChild(b);
      item.xbtn = b;
    }
    return item;
  }

  // ---- what is under the film ----

  var sheet = $('sheet'), film = $('film'), grip = $('grip'), sweep = $('sweep');
  var GRIP = 56, pos = { x: 0, y: 0 }, parked = true, size = { w: 0, h: 0 }, drag = null;
  var openItems = [], openAll = false, sweeping = false, rounds = {};

  function under(item, f) {
    var r = item.bones.getBoundingClientRect();
    if (!f || f.right <= r.left || f.left >= r.right || f.bottom <= r.top || f.top >= r.bottom) return 'inset(100% 0 0 0)';
    var px = function (v) { return Math.max(0, v).toFixed(1) + 'px'; };
    return 'inset(' + px(f.top - r.top) + ' ' + px(r.right - f.right) + ' ' + px(r.bottom - f.bottom) + ' ' + px(f.left - r.left) + ')';
  }

  function paint() {
    var f = sheet.hidden ? null : film.getBoundingClientRect();
    var sw = sweeping ? sweep.getBoundingClientRect() : null;
    openItems.forEach(function (it) { it.bones.style.clipPath = openAll ? 'inset(0)' : under(it, sw); });
    Object.keys(rounds).forEach(function (k) {
      var R = rounds[k];
      R.items.forEach(function (it) {
        var all = R.done ? R.filmed : it.peek;
        it.bones.style.clipPath = all ? 'inset(0)' : under(it, k === '1' && !R.done ? f : null);
      });
    });
  }

  var queued = false;
  function later() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; showSheet(); paint(); });
  }

  // ---- the sheet ----

  function view() { return { w: document.documentElement.clientWidth, h: window.innerHeight }; }

  function place() {
    var v = view();
    pos.x = Math.max(72 - size.w, Math.min(v.w - 72, pos.x));
    pos.y = parked ? v.h - GRIP : Math.max(0, Math.min(v.h - GRIP, pos.y));
    $('away').hidden = parked;
    sheet.classList.toggle('up', !parked);
    sheet.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';
  }

  function measure() {
    var v = view();
    size.w = Math.min(v.w - 20, 460);
    size.h = Math.round(Math.max(150, Math.min(380, v.h * 0.42)));
    sheet.style.width = size.w + 'px';
    film.style.height = size.h + 'px';
    if (parked) pos.x = (v.w - size.w) / 2;
    place();
  }

  // The sheet is there only while the first eight cards are on the screen.
  function showSheet() {
    var r = $('cards1').getBoundingClientRect(), v = view();
    var want = !!rounds[1] && !rounds[1].done && (!!drag || (r.top < v.h * 0.55 && r.bottom > 120));
    if (want === !sheet.hidden) return;
    sheet.hidden = !want;
    if (want) measure(); else parked = true;
  }

  function park() {
    parked = true;
    pos.x = (view().w - size.w) / 2;
    if (!calm.matches) {
      var end = Date.now() + 300;
      sheet.classList.add('slide');
      (function follow() {
        paint();
        if (Date.now() < end && !drag) requestAnimationFrame(follow); else { sheet.classList.remove('slide'); paint(); }
      })();
    }
    place(); paint();
  }

  // Let go away from the cards, at the edge of the screen or mostly off it: the sheet goes back to its dock.
  function outside(x, y) {
    var c = $('cards1').getBoundingClientRect(), v = view();
    var seen = Math.max(0, Math.min(v.w, pos.x + size.w) - Math.max(0, pos.x)) / size.w;
    return pos.y > v.h - GRIP - 40 || seen < 0.6 || x < 24 || x > v.w - 24 || y < 24 ||
      x < c.left || x > c.right || y < c.top - 60 || y > c.bottom;
  }

  function putAway() { park(); grip.focus({ preventScroll: true }); say('X-ray sheet put away.'); }
  $('away').onclick = putAway;
  // a finger acts on lifting: a tap just after a drag does not always become a click
  $('away').addEventListener('touchend', function (e) { e.preventDefault(); putAway(); }, { passive: false });

  function raise() {
    var v = view(), r = $('cards1').getBoundingClientRect();
    parked = false;
    pos.x = Math.max(10, Math.min(v.w - size.w - 10, r.left + (r.width - size.w) / 2));
    pos.y = Math.max(8, v.h - size.h - GRIP - 16);
    place(); paint();
  }

  function creep() {
    if (!drag) return;
    var h = view().h, step = 0;
    if (drag.py > h - 40 && drag.py - drag.sy > 40) step = 9;
    else if (drag.py < 70 && drag.sy - drag.py > 40) step = -9;
    if (step) { window.scrollBy({ top: step, behavior: 'instant' }); paint(); }
    drag.raf = requestAnimationFrame(creep);
  }

  sheet.addEventListener('pointerdown', function (e) {
    if (drag || e.button > 0 || e.target.closest('#away')) return;
    sheet.classList.remove('slide');
    e.preventDefault();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y, py: e.clientY, moved: false, onGrip: grip.contains(e.target) };
    sheet.setPointerCapture(e.pointerId);
    sheet.classList.add('dragging');
    drag.raf = requestAnimationFrame(creep);
  });

  sheet.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    drag.py = e.clientY;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 7) return;
    drag.moved = true;
    parked = false;
    pos.x = drag.x + dx; pos.y = drag.y + dy;
    place(); paint();
  });

  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    cancelAnimationFrame(d.raf);
    sheet.classList.remove('dragging');
    if (d.moved) {
      if (e.type !== 'pointerup' || outside(e.clientX, e.clientY)) park();
      else { pos.x = Math.max(10, Math.min(view().w - size.w - 10, pos.x)); place(); }  // all of it on the screen, with its button
    } else if (e.type === 'pointerup') {
      if (d.onGrip) { if (parked) raise(); else park(); }
      else {
        // a tap on the film reaches the card under it
        var hit = document.elementsFromPoint(e.clientX, e.clientY).map(function (n) { return n.closest('.face,.xbtn,.btn,summary'); }).filter(Boolean)[0];
        if (hit) hit.click();
      }
    }
    showSheet(); paint();
  }
  sheet.addEventListener('pointerup', drop);
  sheet.addEventListener('pointercancel', drop);

  grip.addEventListener('click', function (e) {
    if (e.detail) return; // pointer taps are handled above
    if (parked) { raise(); say('X-ray sheet raised.'); } else { park(); say('X-ray sheet lowered.'); }
  });
  grip.addEventListener('keydown', function (e) {
    var move = { ArrowUp: [0, -40], ArrowDown: [0, 40], ArrowLeft: [-40, 0], ArrowRight: [40, 0] }[e.key];
    if (e.key === 'Escape') { e.preventDefault(); park(); return; }
    if (!move) return;
    e.preventDefault();
    if (parked) { if (e.key === 'ArrowDown') return; raise(); return; }
    pos.x += move[0]; pos.y += move[1];
    place(); paint();
  });

  window.addEventListener('scroll', later, { passive: true });
  window.addEventListener('resize', function () {
    if (!sheet.hidden) measure();
    later();
  });

  // ---- the opening ----

  var openPick = [];
  var OPEN_SAY = {
    bones: 'You saw the bones. In the second and third you know a part, and the whole is missing. One is about money and one is about a road.',
    clothes: 'Many eyes go to the shirts. They wear the same clothes. Look at the bones: in the second and third you know a part, and the whole is missing.',
    neither: 'Those two have different clothes and different bones. Look at the second and third: in both you know a part, and the whole is missing.'
  };

  function openChosen() {
    var a = openItems[openPick[0]].card, b = openItems[openPick[1]].card;
    firstLook = C.judgePair(a, b);
    var text = OPEN_SAY[firstLook];
    function finish() {
      $('openCards').classList.add('xray');
      sweeping = false; sweep.hidden = true; openAll = true; paint();
      $('openSay').textContent = text;
      $('openAfter').hidden = false;
      $('openFlip').textContent = 'Show the words';
      $('openAfter').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
      say(text + ' Before any sum, ask two things: What do I know? What is missing?');
    }
    if (calm.matches) return finish();
    setTimeout(function () {
      var start = null;
      sweeping = true; sweep.hidden = false;
      $('openCards').classList.add('xray');
      sweep.style.transform = 'translateY(-101%)';
      // no film above the cards' own box, so it does not hide the words over them
      requestAnimationFrame(function step(t) {
        if (start === null) start = t;
        var k = Math.min(1, (t - start) / 1100), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        sweep.style.transform = 'translateY(' + ((e - 1) * 100) + '%)';
        sweep.style.opacity = Math.min(1, k * 4);
        paint();
        if (k < 1) requestAnimationFrame(step); else setTimeout(finish, 120);
      });
    }, 350);
  }

  function buildOpening() {
    var home = $('openCards');
    home.textContent = '';
    home.classList.remove('xray');
    openPick = []; openAll = false; sweeping = false; firstLook = 'skipped';
    $('openAfter').hidden = true; sweep.hidden = true;
    openItems = C.OPENING.map(function (c, i) {
      var it = makeCard(c, i + 1, false);
      it.face.onclick = function () {
        if (openPick.length === 2) return;
        var at = openPick.indexOf(i);
        if (at >= 0) openPick.splice(at, 1); else openPick.push(i);
        it.box.classList.toggle('on', at < 0);
        it.face.setAttribute('aria-pressed', String(at < 0));
        if (openPick.length === 2) openChosen();
      };
      home.appendChild(it.box);
      return it;
    });
    paint();
  }

  $('openFlip').onclick = function () {
    openAll = !openAll;
    this.textContent = openAll ? 'Show the words' : 'Show the bones';
    paint();
  };

  // ---- the two rounds ----

  var MISSES = { W: 'a part', P: 'the whole', D: 'one share', G: 'the number of pieces' };

  function otherPair(k, a, b) {
    var li = el('li', 'wrong'), two = el('div', 'two-up');
    li.appendChild(el('p', '', 'Pair ' + k + ': card ' + a.number + ' is missing ' + MISSES[a.card.bone] + ', card ' + b.number + ' ' + MISSES[b.card.bone] + '.'));
    [a, b].forEach(function (o) {
      var box = el('figure', 'bare');
      box.appendChild(el('figcaption', '', 'Card ' + o.number));
      box.appendChild(draw(o.card));
      two.appendChild(box);
    });
    li.appendChild(two);
    return li;
  }

  function buildRound(n, cards) {
    var home = $('cards' + n), R = { items: [], picked: null, done: false, filmed: false, last: null };
    rounds[n] = R;
    home.textContent = '';
    home.classList.remove('done');
    $('check' + n).hidden = true;
    $('result' + n).hidden = true;
    $('lines' + n).textContent = '';
    var mixed = C.shuffle(cards, rnd);
    R.items = mixed.map(function (c, i) {
      var it = makeCard(c, i + 1, n === 1);
      it.face.onclick = function (e) { tap(n, it, e); };
      home.appendChild(it.box);
      return it;
    });
    var answers = $('answers' + n);
    answers.textContent = '';
    R.items.forEach(function (it) { answers.appendChild(el('li', '', 'Card ' + it.number + ' (' + it.card.story + '): ' + commas(it.card.answer) + C.answerUnit(it.card))); });
    paint();
  }

  function mark(it, on) {
    it.box.classList.toggle('on', on);
    it.face.setAttribute('aria-pressed', String(on));
  }

  function setPair(it, k) {
    it.pair = k;
    it.tag.textContent = k || '';
    mark(it, false);
    it.face.setAttribute('aria-pressed', String(!!k));
    var label = it.face.querySelector('.sr');
    label.textContent = 'Card ' + it.number + ', ' + it.card.story + (k ? ', in pair ' + k : '') + '. ';
  }

  function tap(n, it, e) {
    var R = rounds[n], now = e.timeStamp;
    if (R.done) return;
    if (R.last && R.last.it === it && now - R.last.at < 350) return; // a double tap counts once
    R.last = { it: it, at: now };
    if (it.pair) {
      var k = it.pair;
      R.items.forEach(function (o) { if (o.pair === k) setPair(o, 0); });
      say('Pair ' + k + ' undone.');
    } else if (R.picked === it) {
      mark(it, false); R.picked = null;
    } else if (R.picked) {
      var used = R.items.map(function (o) { return o.pair; }), num = 1;
      while (used.indexOf(num) >= 0) num++;
      setPair(R.picked, num); setPair(it, num);
      say('Pair ' + num + ': cards ' + R.picked.number + ' and ' + it.number + '.');
      R.picked = null;
    } else {
      R.picked = it; mark(it, true);
      say('Card ' + it.number + ' chosen. Choose its partner.');
    }
    var full = R.items.every(function (o) { return o.pair; });
    $('check' + n).hidden = !full;
    if (full) say('Four pairs made. Check my pairs.');
  }

  function score(n) {
    var R = rounds[n], by = { bones: 0, clothes: 0, neither: 0 }, lines = $('lines' + n);
    lines.textContent = '';
    for (var k = 1; k <= 4; k++) {
      var two = R.items.filter(function (o) { return o.pair === k; }), how = C.judgePair(two[0].card, two[1].card);
      by[how]++;
      if (how !== 'bones') lines.appendChild(otherPair(k, two[0], two[1]));
    }
    R.done = true; R.filmed = true; R.by = by;
    $('cards' + n).classList.add('done');
    R.items.forEach(function (o) {
      if (o.xbtn) o.xbtn.hidden = true;
      o.face.setAttribute('aria-disabled', 'true');
      o.face.appendChild(el('span', 'sr', ' Bones: ' + C.BONES[o.card.bone].words));
    });
    $('check' + n).hidden = true;
    $('flip' + n).textContent = 'Show the words';
    var text;
    if (n === 1) {
      var parts = [by.bones + (by.bones === 1 ? ' pair' : ' pairs') + ' by bones'];
      if (by.clothes) parts.push(by.clothes + ' by clothes');
      if (by.neither) parts.push(by.neither + ' by neither');
      text = parts.join(', ') + '.';
      $('locked2').hidden = true; $('body2').hidden = false;
    } else {
      var luck = C.luck(C.ROUND2), ways = C.pairings(C.ROUND2).length;
      text = 'Pairs by bones: ' + by.bones + ' of 4. ' + (by.bones === 4 ?
        'By luck alone, all four happens once in ' + ways + ' tries.' :
        'By luck alone, ' + by.bones + ' of 4 happens ' + luck[by.bones] + ' times in ' + ways + '.');
      $('first2').textContent = { bones: 'At the start you chose the bones.', clothes: 'At the start you chose the clothes.', neither: 'At the start you chose two with different clothes and different bones.', skipped: '' }[firstLook];
      $('copyResult').textContent = 'Copy my result';
    }
    $('score' + n).textContent = text;
    $('result' + n).hidden = false;
    showSheet(); paint();
    $('result' + n).focus({ preventScroll: true });
    $('result' + n).scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    say(text);
  }

  [1, 2].forEach(function (n) {
    $('check' + n).onclick = function () { score(n); };
    $('flip' + n).onclick = function () {
      rounds[n].filmed = !rounds[n].filmed;
      this.textContent = rounds[n].filmed ? 'Show the words' : 'Show the bones';
      paint();
    };
  });
  $('redo1').onclick = function () { buildRound(1, C.ROUND1); showSheet(); $('round1').scrollIntoView(); rounds[1].items[0].face.focus({ preventScroll: true }); };
  $('open2').onclick = function () { $('locked2').hidden = true; $('body2').hidden = false; paint(); rounds[2].items[0].face.focus(); };
  $('again').onclick = function () { buildRound(2, C.ROUND2); $('round2').scrollIntoView(); rounds[2].items[0].face.focus({ preventScroll: true }); };

  // ---- copying ----

  function copy(text, button, back) {
    function done(ok) {
      button.textContent = ok ? 'Copied' : 'Could not copy';
      say(button.textContent);
      setTimeout(function () { button.textContent = back; }, 1800);
    }
    var t = el('textarea'), ok = false;
    t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(t); t.select();
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    t.remove(); button.focus({ preventScroll: true });
    if (ok || !navigator.clipboard) done(ok);
    else navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
  }

  $('copyResult').onclick = function () {
    copy('Same Bones: first look ' + firstLook + ', last round ' + rounds[2].by.bones + ' of 4', this, 'Copy my result');
  };

  // ---- the homework mixer ----

  var rowCount = 0, list = [];

  function addRow(name, from, to) {
    var row = el('div', 'hwrow'), n = ++rowCount;
    [['Exercise', name, 'name', 60], ['From', from, 'from', 7], ['To', to, 'to', 7]].forEach(function (f) {
      var label = el('label', '', f[0]), input = el('input');
      input.name = f[2]; input.value = f[1]; input.maxLength = f[3]; input.autocomplete = 'off';
      if (f[2] !== 'name') input.inputMode = 'numeric';
      label.appendChild(input); row.appendChild(label);
    });
    var x = el('button', 'btn', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'Remove exercise row ' + n);
    x.onclick = function () {
      var next = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      (next ? next.querySelector('input') : $('addRow')).focus();
      say('Row removed.');
    };
    row.appendChild(x);
    $('rows').appendChild(row);
    return row;
  }
  addRow('Exercise 4A', '1', '20'); addRow('Exercise 5B', '1', '15'); addRow('Exercise 6C', '1', '12');
  $('addRow').onclick = function () { addRow('', '', '').querySelector('input').focus(); };

  function mixNow() {
    var rows = Array.prototype.map.call($('rows').children, function (r) {
      var i = r.querySelectorAll('input');
      return { name: i[0].value, from: i[1].value, to: i[2].value };
    });
    var res = C.mix(rows, $('wanted').value, rnd), notes = $('notes'), ol = $('items');
    notes.textContent = '';
    if (res.error) notes.appendChild(el('p', '', res.error));
    res.notes.forEach(function (t) { notes.appendChild(el('p', '', t)); });
    list = res.items;
    ol.textContent = '';
    ol.className = list.length > 14 ? 'long' : '';
    list.forEach(function (q, i) {
      var li = el('li');
      li.appendChild(el('b', '', (i + 1) + '. ' + q.name + ' number ' + q.number));
      ['I know', 'I am looking for', 'The bones'].forEach(function (t) { li.appendChild(el('span', '', t)); });
      ol.appendChild(li);
    });
    $('list').hidden = !list.length;
    document.body.classList.toggle('has-list', !!list.length);
    return list.length;
  }

  $('mixer').onsubmit = function (e) {
    e.preventDefault();
    if (!mixNow()) return;
    $('list').focus({ preventScroll: true });
    $('list').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
    say(list.length + ' questions mixed.');
  };
  $('mixAgain').onclick = function () { if (mixNow()) { say('Mixed again.'); $('mixAgain').focus({ preventScroll: true }); } };
  $('copyList').onclick = function () {
    copy('Homework tonight\n' + list.map(function (q, i) {
      return (i + 1) + '. ' + q.name + ' number ' + q.number + '\n   I know:\n   I am looking for:\n   The bones:';
    }).join('\n'), this, 'Copy');
  };
  $('printList').onclick = function () { document.body.classList.remove('print-cards', 'print-check'); window.print(); };

  // ---- how it was tested ----

  (function () {
    var r = window.RESULTS, ul = $('tested');
    if (!r) return;
    [
      r.checks + ' automatic checks, all passed on ' + r.date + '. Every card answer is worked out again from the data that draws its bones.',
      'All ' + r.pairings + ' ways to pair eight cards were counted. Only ' + r.luck[4] + ' of them gets all four.',
      commas(r.homeworks) + ' made-up homeworks were mixed: ' + r.outside + ' numbers out of range, ' + r.repeats + ' repeats.',
      'Side by side questions from the same exercise: ' + r.sameBlocks + '% before mixing, ' + r.sameMixed + '% after. It cannot be 0 when one exercise is more than half of the list.'
    ].concat(r.screenChecks ? [r.screenChecks + ' checks by clicking, tapping, dragging and typing in a browser, at phone and laptop sizes.'] : [])
      .forEach(function (t) { ul.appendChild(el('li', '', t)); });
  })();

  $('runTests').onclick = function () {
    var out = $('testOut');
    out.textContent = 'Running.';
    setTimeout(function () {
      var r = window.runTests();
      out.textContent = '';
      out.appendChild(el('p', 'score', r.ok ? 'All ' + r.checks + ' checks passed.' : r.failed + ' of ' + r.checks + ' checks failed.'));
      r.lines.forEach(function (t) { out.appendChild(el('p', 'small', t)); });
    }, 50);
  };

  // ---- dress the bones ----

  function bareDraw(bone) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 150 96'); s.setAttribute('aria-hidden', 'true');
    C.bare(bone).forEach(function (p) {
      var e = document.createElementNS(NS, p[0]);
      for (var k in p[1]) e.setAttribute(k, p[1][k]);
      if (p[2] != null) e.textContent = p[2];
      s.appendChild(e);
    });
    return s;
  }

  var bone = C.nextBone('', rnd);
  function step(name) {
    ['dWrite', 'dRead', 'dResult'].forEach(function (id) { $(id).hidden = id !== name; });
  }
  function toDress() { $('dress').scrollIntoView({ block: 'start', behavior: 'instant' }); }
  function newBones() {
    var home = $('dBones');
    home.textContent = '';
    home.appendChild(bareDraw(bone));
    home.appendChild(el('p', '', C.BONES[bone].words));
  }
  function count() { $('count').textContent = $('story').value.length + ' of 240'; }
  $('story').oninput = function () { count(); $('hint').textContent = ''; };

  $('hand').onclick = function () {
    var story = $('story').value.trim();
    if (!story) {
      $('hint').textContent = 'Write a few words first. Think of something you bought, shared or walked to.';
      $('story').focus();
      return;
    }
    $('dStory').textContent = $('dStory2').textContent = story;
    $('story').blur();
    step('dRead'); toDress();
    $('dStory').focus({ preventScroll: true });
  };

  Object.keys(C.BONES).forEach(function (k) {
    var b = el('button', 'choice');
    b.type = 'button'; b.dataset.bone = k;
    b.setAttribute('aria-label', C.BONES[k].words);
    b.appendChild(bareDraw(k));
    b.onclick = function () {
      var res = C.friend(bone, k), two = $('dTwo');
      $('dSay').textContent = res.words;
      two.textContent = '';
      two.className = res.same ? 'one' : '';
      (res.same ? [['Your bones', bone]] : [['The writer sees', bone], ['The friend sees', k]]).forEach(function (f) {
        var box = el('figure', 'bare');
        box.appendChild(el('figcaption', '', f[0]));
        box.appendChild(bareDraw(f[1]));
        box.appendChild(el('p', '', C.BONES[f[1]].words));
        two.appendChild(box);
      });
      step('dResult'); toDress();
      $('dResult').focus({ preventScroll: true });
      say(res.words);
    };
    $('choices').appendChild(b);
  });

  $('change').onclick = function () { step('dWrite'); toDress(); $('story').focus({ preventScroll: true }); };
  $('swap').onclick = function () {
    bone = C.nextBone(bone, rnd);
    $('story').value = ''; $('hint').textContent = ''; count(); newBones();
    step('dWrite'); toDress(); $('story').focus({ preventScroll: true });
    say('New bones: ' + C.BONES[bone].words);
  };
  newBones();

  // ---- cards on paper ----

  (function () {
    var home = $('printCards'), front = C.shuffle(C.ROUND1, C.seeded(12));
    [front, C.backOrder(front, 2)].forEach(function (cards, side) {
      var page = el('div', side ? 'paper back' : 'paper');
      cards.forEach(function (c) {
        var cell = el('div', 'cell');
        if (side) {
          cell.appendChild(el('p', '', C.BONES[c.bone].words));
          cell.appendChild(draw(c));
        } else {
          var item = makeCard(c, 0, false);
          cell.appendChild(item.face.querySelector('.cloth'));
          cell.appendChild(el('p', '', c.text));
        }
        page.appendChild(cell);
      });
      home.appendChild(page);
    });
  })();

  (function () {
    var home = $('printCheck'), cards = C.shuffle(C.PAPER, C.seeded(4));
    var num = function (c) { return cards.indexOf(c) + 1; };
    var one = el('div', 'check-page'), two = el('div', 'check-page'), list = el('ol'), teacher = el('ol');
    one.appendChild(el('h2', '', 'Paper check'));
    one.appendChild(el('p', 'task', "First, don't solve them. Write the four pairs that have the same bones. Same bones means: you know the same kind of thing, and the same kind of thing is missing."));
    cards.forEach(function (c) { list.appendChild(el('li', '', c.text)); });
    one.appendChild(list);
    one.appendChild(el('p', 'answer', 'My pairs:\n____ and ____          ____ and ____\n____ and ____          ____ and ____'));
    one.appendChild(el('p', 'task', 'Now solve all eight on the back of this sheet.'));
    two.appendChild(el('h2', '', 'For the teacher'));
    two.appendChild(el('p', 'task', 'The four pairs by bones:'));
    Object.keys(C.BONES).forEach(function (k) {
      var pair = cards.filter(function (c) { return c.bone === k; });
      teacher.appendChild(el('li', '', num(pair[0]) + ' and ' + num(pair[1]) + '. ' + C.BONES[k].words + ' Answers: ' +
        pair.map(function (c) { return num(c) + ') ' + commas(c.answer) + C.answerUnit(c); }).join(', ') + '.'));
    });
    two.appendChild(teacher);
    two.appendChild(el('p', '', 'Count the right pairs, 0 to 4 (by luck: 0.57 on average), and then the right answers, 0 to 8.'));
    home.appendChild(one); home.appendChild(two);
  })();

  function screenAgain() { document.body.classList.remove('print-cards', 'print-check'); }
  function printOnly(name) { screenAgain(); document.body.classList.add(name); window.print(); }
  $('printPaper').onclick = function () { printOnly('print-check'); };
  document.addEventListener('pointerdown', screenAgain, true);
  document.addEventListener('keydown', screenAgain, true);
  $('printRound').onclick = function () { printOnly('print-cards'); };

  buildOpening();
  buildRound(1, C.ROUND1);
  buildRound(2, C.ROUND2);
  showSheet();
  paint();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
