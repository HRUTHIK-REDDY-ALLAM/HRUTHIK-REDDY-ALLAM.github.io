/*
  Draws the "Problem solving" section from the numbers in leetcode-data.js:
  the contest rating line, the difficulty split, the topic bars, the table,
  and every number in the text that is marked data-lc.
*/
(function () {
  'use strict';

  var data = window.LEETCODE;
  var host = document.querySelector('[data-rating-chart]');
  if (!data || !host) return;

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var KNIGHT = new Date(2026, 4, 6);        // the day LeetCode awarded the badge

  var contests = data.contests.map(function (c) {
    var d = c[0].split('-').map(Number);
    return { date: new Date(d[0], d[1] - 1, d[2]), name: c[1], rating: c[2], rank: c[3], solved: c[4] };
  });
  var first = contests[0];
  var last = contests[contests.length - 1];
  var peak = contests.reduce(function (best, c) { return c.rating > best.rating ? c : best; });

  function longDate(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function comma(n) { return n.toLocaleString('en-US'); }

  function el(name, attributes, parent, text) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.keys(attributes).forEach(function (k) { node.setAttribute(k, attributes[k]); });
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }

  /* ---------- Numbers in the text ---------- */

  var numbers = {
    solved: data.solved.easy + data.solved.medium + data.solved.hard,
    contests: data.contestCount,
    first: Math.round(first.rating),
    peak: Math.round(peak.rating),
    now: Math.round(last.rating),
    months: Math.round((peak.date - first.date) / (30.44 * 24 * 3600 * 1000)),
    top: data.topPercent.toFixed(1) + '%',
    people: comma(data.ratedPeople),
    asOf: data.asOf
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-lc]'), function (node) {
    node.textContent = numbers[node.dataset.lc];
  });

  /* ---------- The line ---------- */

  // The scale fits the data: a line every 200 points, a label every quarter (or less often)
  var ratings = contests.map(function (c) { return c.rating; });
  var low = Math.floor((Math.min.apply(null, ratings) - 40) / 200) * 200;
  var high = Math.ceil((peak.rating + 40) / 200) * 200;
  var ticks = [];
  for (var q = new Date(first.date.getFullYear(), Math.floor(first.date.getMonth() / 3) * 3 + 3, 1); q < last.date; q = new Date(q.getFullYear(), q.getMonth() + 3, 1)) ticks.push(q);
  while (ticks.length > 6) ticks = ticks.filter(function (t, i) { return i % 2 === 0; });

  var drawn = !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reading = -1;
  var x, y, cross, dot, tip, clip, notes, width, height;

  function draw() {
    width = Math.max(280, host.clientWidth);
    var narrow = width < 520;
    height = narrow ? 250 : 330;
    var edge = { top: 14, right: 26, bottom: 30, left: 48 };
    var from = first.date.getTime(), to = last.date.getTime();
    x = function (d) { return edge.left + (d.getTime() - from) / (to - from) * (width - edge.left - edge.right); };
    y = function (r) { return edge.top + (high - r) / (high - low) * (height - edge.top - edge.bottom); };

    host.textContent = '';
    var svg = el('svg', { viewBox: '0 0 ' + width + ' ' + height, height: height, 'aria-hidden': 'true' }, host);

    for (var r = low; r <= high; r += 200) {
      el('line', { class: 'c-grid', x1: edge.left, x2: width - 4, y1: y(r), y2: y(r) }, svg);
      el('text', { class: 'c-axis', x: edge.left - 10, y: y(r) + 4, 'text-anchor': 'end' }, svg, r);
    }
    ticks.forEach(function (t, i) {
      el('text', { class: 'c-axis', x: x(t), y: height - 8, 'text-anchor': 'middle' }, svg,
        MONTHS[t.getMonth()] + (i === 0 || t.getMonth() === 0 ? ' ' + t.getFullYear() : ''));
    });

    // The line and its wash are revealed from the left, once
    clip = el('rect', { x: 0, y: 0, width: drawn ? width : 0, height: height }, el('clipPath', { id: 'chart-reveal' }, el('defs', {}, svg)));
    var plot = el('g', { 'clip-path': 'url(#chart-reveal)' }, svg);
    var d = contests.map(function (c, i) { return (i ? 'L' : 'M') + x(c.date).toFixed(1) + ' ' + y(c.rating).toFixed(1); }).join('');
    el('path', { class: 'c-wash', d: d + 'V' + y(low) + 'H' + x(first.date) + 'Z' }, plot);
    el('path', { class: 'c-line', d: d }, plot);

    notes = el('g', { style: 'opacity:' + (drawn ? 1 : 0) + ';transition:opacity .4s' }, svg);
    var onLine = valueAt(KNIGHT);
    var knightY = y(onLine - (narrow ? 410 : 340));
    el('line', { class: 'c-lead', x1: x(KNIGHT), x2: x(KNIGHT), y1: y(onLine) + 8, y2: knightY - 14 }, notes);
    el('text', { class: 'c-note-2', x: x(KNIGHT) + (narrow ? 26 : 30), y: knightY, 'text-anchor': 'end' }, notes, 'Knight badge, 6 May');
    el('circle', { class: 'c-dot', cx: x(first.date), cy: y(first.rating), r: 5 }, notes);
    el('text', { class: 'c-note', x: x(first.date) + 2, y: y(first.rating) - 14 }, notes, Math.round(first.rating));
    el('circle', { class: 'c-dot', cx: x(peak.date), cy: y(peak.rating), r: 5 }, notes);
    el('text', { class: 'c-note', x: x(peak.date) + 6, y: y(peak.rating) - 14, 'text-anchor': 'end' }, notes, Math.round(peak.rating) + ' peak');

    var hover = el('g', { class: 'c-hover' }, svg);
    cross = el('line', { class: 'c-cross', y1: edge.top, y2: height - edge.bottom }, hover);
    dot = el('circle', { class: 'c-dot', r: 5.5 }, hover);

    tip = document.createElement('div');
    tip.className = 'chart-tip';
    host.appendChild(tip);
    if (reading >= 0) read(reading);
  }

  // The rating on a day between two contests, so the badge marker touches the line
  function valueAt(day) {
    for (var i = 1; i < contests.length; i++) {
      if (contests[i].date >= day) {
        var a = contests[i - 1], b = contests[i];
        return a.rating + (b.rating - a.rating) * (day - a.date) / (b.date - a.date);
      }
    }
    return last.rating;
  }

  function reveal() {
    if (drawn) return;
    drawn = true;
    var start = null;
    requestAnimationFrame(function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / 1500);
      clip.setAttribute('width', width * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
      else notes.style.opacity = 1;
    });
  }

  /* ---------- Reading one contest, by pointer or by arrow keys ---------- */

  function read(index) {
    reading = index;
    var c = contests[index], cx = x(c.date), cy = y(c.rating);
    cross.setAttribute('x1', cx);
    cross.setAttribute('x2', cx);
    dot.setAttribute('cx', cx);
    dot.setAttribute('cy', cy);
    tip.textContent = '';
    var strong = document.createElement('b');
    strong.textContent = Math.round(c.rating);
    tip.appendChild(strong);
    [c.name + ', ' + longDate(c.date), 'Rank ' + comma(c.rank) + ', solved ' + c.solved + ' of 4'].forEach(function (line) {
      var row = document.createElement('div');
      row.textContent = line;
      tip.appendChild(row);
    });
    host.classList.add('is-reading');
    var left = cx + 16;
    if (left + tip.offsetWidth > width) left = cx - 16 - tip.offsetWidth;
    tip.style.transform = 'translate(' + Math.max(0, left) + 'px,' + Math.max(0, Math.min(cy - 20, height - 120)) + 'px)';
  }

  function letGo() {
    reading = -1;
    host.classList.remove('is-reading');
  }

  host.addEventListener('pointermove', function (e) {
    var at = e.clientX - host.getBoundingClientRect().left, best = 0;
    contests.forEach(function (c, i) {
      if (Math.abs(x(c.date) - at) < Math.abs(x(contests[best].date) - at)) best = i;
    });
    tip.removeAttribute('aria-live');
    read(best);
  });
  host.addEventListener('pointerleave', letGo);
  host.addEventListener('blur', letGo);
  host.addEventListener('keydown', function (e) {
    var move = { ArrowLeft: -1, ArrowRight: 1, Home: -999, End: 999 }[e.key];
    if (e.key === 'Escape') { letGo(); return; }
    if (!move) return;
    e.preventDefault();
    tip.setAttribute('aria-live', 'polite');
    var start = reading < 0 ? (move < 0 ? contests.length : -1) : reading;
    read(Math.max(0, Math.min(contests.length - 1, start + move)));
  });

  draw();
  var knownWidth = host.clientWidth;
  new ResizeObserver(function () {
    if (host.clientWidth === knownWidth) return;
    knownWidth = host.clientWidth;
    draw();
  }).observe(host);

  if (!drawn) {
    var watch = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { watch.disconnect(); reveal(); }
    }, { threshold: 0.4 });
    watch.observe(host);
  }

  /* ---------- The same numbers as a table ---------- */

  var rows = document.querySelector('[data-rating-rows]');
  contests.slice().reverse().forEach(function (c) {
    var tr = document.createElement('tr');
    [longDate(c.date), c.name, Math.round(c.rating), comma(c.rank), c.solved + ' of 4'].forEach(function (value) {
      var td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(td);
    });
    rows.appendChild(tr);
  });

  /* ---------- Easy, medium, hard ---------- */

  var split = document.querySelector('[data-split]');
  var levels = [['Easy', data.solved.easy, '--ramp-1'], ['Medium', data.solved.medium, '--ramp-2'], ['Hard', data.solved.hard, '--ramp-3']];
  var bar = document.createElement('div');
  var key = document.createElement('ul');
  bar.className = 'split-bar';
  bar.setAttribute('aria-hidden', 'true');
  key.className = 'split-key';
  levels.forEach(function (level) {
    var part = document.createElement('span');
    part.style.flexGrow = level[1];
    part.style.background = 'var(' + level[2] + ')';
    bar.appendChild(part);
    var item = document.createElement('li'), swatch = document.createElement('i'), count = document.createElement('b');
    swatch.style.background = 'var(' + level[2] + ')';
    count.textContent = level[1];
    item.appendChild(swatch);
    item.appendChild(document.createTextNode(level[0] + ' '));
    item.appendChild(count);
    key.appendChild(item);
  });
  split.appendChild(bar);
  split.appendChild(key);

  /* ---------- Topics ---------- */

  var list = document.querySelector('[data-topics]');
  var most = data.topics[0][1];
  data.topics.forEach(function (topic) {
    var item = document.createElement('li');
    var name = document.createElement('span'), track = document.createElement('span');
    var fill = document.createElement('i'), count = document.createElement('span');
    name.className = 't-name';
    name.textContent = topic[0];
    track.className = 't-bar';
    fill.style.width = 'calc((100% - 38px) * ' + (topic[1] / most).toFixed(3) + ')';
    count.textContent = topic[1];
    track.appendChild(fill);
    track.appendChild(count);
    item.appendChild(name);
    item.appendChild(track);
    list.appendChild(item);
  });
})();
