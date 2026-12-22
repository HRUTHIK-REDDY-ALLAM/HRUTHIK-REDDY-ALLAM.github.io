/*
  The interactive case at the top of the page: draws the building, plays John's route,
  and re-runs the investigation whenever a piece of evidence is struck out.
  The reasoning itself is in case-engine.js.
*/
(function () {
  'use strict';

  var panel = document.getElementById('case');
  var engine = window.CaseEngine;
  if (!panel || !engine) return;

  var $ = function (selector) { return panel.querySelector(selector); };
  var map = $('[data-map]');
  var scrub = $('[data-scrub]');
  var playButton = $('[data-play]');
  var playIcon = playButton.querySelector('use');
  var hardButton = $('[data-hard]');
  var boxes = Array.prototype.slice.call(panel.querySelectorAll('[data-key]'));
  var stillness = window.matchMedia('(prefers-reduced-motion: reduce)');

  var HARD = ['server_cam', 'badge', 'stair_cam'];
  var HOP_MS = 600;           // time to play one step of the route

  var result = engine.investigate([]);
  var position = result.segments.length;   // 0 is the first sighting, 1 the second, and so on
  var frame = 0;
  var geo = null;             // where everything sits, in pixels
  var parts = {};             // the drawn pieces that change

  /* ============================== Drawing ============================== */

  function el(name, attributes, parent) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.keys(attributes || {}).forEach(function (k) { node.setAttribute(k, attributes[k]); });
    if (parent) parent.appendChild(node);
    return node;
  }

  // The camera layout comes from the benchmark. x runs -10 to 30, and there are two floors.
  function measure(width) {
    var narrow = width < 430;
    var height = Math.round(Math.max(192, Math.min(216, width * 0.44)));
    var left = narrow ? 26 : 34, right = narrow ? 38 : 52;
    var x = function (units) { return left + (units + 10) / 40 * (width - left - right); };
    var ground = height - 26, roof = 24, slab = roof + (ground - roof) * 0.48;
    return {
      w: width, h: height, x: x, narrow: narrow, ground: ground, slab: slab, roof: roof,
      low: ground - 15, high: slab - 15,          // the height people walk at, on each floor
      stairFoot: x(12.2), stairTop: x(17.8), wallLeft: x(-3.4), wallUpper: x(14), wallRight: width - 7
    };
  }

  // Where each camera's view meets the floor
  function spot(cam) {
    var g = geo;
    return {
      parking: [g.x(-10), g.low], entrance: [g.x(0), g.low], lobby: [g.x(10), g.low],
      elevator: [g.x(20), g.low], exit: [g.x(30), g.low],
      stairwell: [g.x(15), (g.low + g.high) / 2],
      hallway: [g.x(20), g.high], server: [g.x(30), g.high]
    }[cam];
  }

  // The line someone walks between two neighbouring cameras. "back" is the trip out, drawn lower.
  function walkLine(from, to, back) {
    var g = geo, d = back ? 7 : 0, a = spot(from), b = spot(to);
    var pair = from + '>' + to;
    if (pair === 'lobby>stairwell') return [a, [g.stairFoot, g.low], b];
    if (pair === 'stairwell>hallway') return [a, [g.stairTop, g.high], b];
    if (pair === 'lobby>exit') return [[a[0], a[1] + 10], [b[0], b[1] + 10]];
    return [[a[0], a[1] + d], [b[0], b[1] + d]];
  }

  function routeLine(path, back) {
    var points = [];
    for (var i = 0; i < path.length - 1; i++) {
      points = points.concat(walkLine(path[i], path[i + 1], back));
    }
    return points.length ? points : [spot(path[0]), spot(path[0])];
  }

  function toPath(points) {
    return points.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
  }

  // The first part of a line, and the point it reaches
  function partOf(points, share) {
    var lengths = [], total = 0, i;
    for (i = 1; i < points.length; i++) {
      var step = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      lengths.push(step);
      total += step;
    }
    var left = total * Math.max(0, Math.min(1, share)), out = [points[0]];
    for (i = 0; i < lengths.length; i++) {
      if (left >= lengths[i]) { out.push(points[i + 1]); left -= lengths[i]; continue; }
      var f = lengths[i] ? left / lengths[i] : 0;
      out.push([
        points[i][0] + (points[i + 1][0] - points[i][0]) * f,
        points[i][1] + (points[i + 1][1] - points[i][1]) * f
      ]);
      break;
    }
    return { points: out, end: out[out.length - 1] };
  }

  function drawBuilding() {
    var width = Math.max(280, map.clientWidth);
    geo = measure(width);
    var g = geo, x = g.x;
    map.textContent = '';
    var svg = el('svg', { viewBox: '0 0 ' + g.w + ' ' + g.h, height: g.h, role: 'img', 'aria-label': 'A cross-section of the building with eight cameras and the route John Smith took.' }, map);

    // Rooms, walls and floors
    el('path', { class: 'm-room', d: 'M' + g.wallLeft + ' ' + g.ground + 'V' + g.slab + 'H' + g.wallUpper + 'V' + g.roof + 'H' + g.wallRight + 'V' + g.ground + 'Z' }, svg);
    var cones = el('g', {}, svg);
    el('path', { class: 'm-wall', d: 'M' + g.wallLeft + ' ' + g.ground + 'V' + g.slab + 'H' + g.wallUpper + 'V' + g.roof + 'H' + g.wallRight + 'V' + g.ground + 'M' + (g.stairTop + 4) + ' ' + g.slab + 'H' + g.wallRight }, svg);
    el('path', { class: 'm-wall', d: 'M2 ' + g.ground + 'H' + (g.w - 2) }, svg);

    // Stairs and elevator
    var steps = 8, d = 'M' + g.stairFoot + ' ' + g.ground;
    for (var i = 0; i < steps; i++) {
      d += 'v' + (-(g.ground - g.slab) / steps) + 'h' + ((g.stairTop - g.stairFoot) / steps);
    }
    el('path', { class: 'm-thin', d: d }, svg);
    var liftX = x(20), half = g.narrow ? 10 : 13;
    el('path', { class: 'm-thin', d: 'M' + (liftX - half) + ' ' + g.ground + 'V' + g.slab + 'M' + (liftX + half) + ' ' + g.ground + 'V' + g.slab + 'M' + (x(25.4)) + ' ' + g.roof + 'v' + (g.slab - g.roof) * 0.42 }, svg);

    // Cameras, each with the area it can see
    parts.cams = {};
    var ceilings = { parking: g.slab + 14, entrance: g.slab, lobby: g.slab, elevator: g.slab, exit: g.slab, hallway: g.roof, server: g.roof };
    var floors = { hallway: g.slab, server: g.slab };
    ['parking', 'entrance', 'lobby', 'elevator', 'stairwell', 'exit', 'hallway', 'server'].forEach(function (cam) {
      var p = spot(cam), onStairs = cam === 'stairwell';
      var top = onStairs ? p[1] - 34 : ceilings[cam] + 7;
      var bottom = onStairs ? p[1] + 15 : (floors[cam] || g.ground);
      var spread = onStairs ? 15 : (g.narrow ? 16 : 23);
      var group = el('g', {}, cones);
      el('path', { class: 'm-cone', d: 'M' + p[0] + ' ' + top + 'L' + (p[0] - spread) + ' ' + bottom + 'H' + (p[0] + spread) + 'Z' }, group);
      if (cam === 'parking') el('path', { class: 'm-thin', d: 'M' + (p[0] - 17) + ' ' + g.ground + 'V' + top + 'H' + p[0] }, group);
      el('circle', { class: 'm-cam', cx: p[0], cy: top, r: 3 }, group);
      el('path', { class: 'm-strike', d: 'M' + (p[0] - 6) + ' ' + (top - 5) + 'l12 11' }, group);
      parts.cams[cam] = group;
    });

    // Names
    parts.labels = {};
    var under = g.ground + 18, above = g.roof - 10;
    [['parking', 'Car park', x(-10), under], ['entrance', 'Entrance', x(0), under], ['lobby', 'Lobby', x(10), under],
      ['elevator', 'Elevator', x(20), under], ['exit', 'Back exit', x(30), under],
      ['hallway', 'Hallway', x(20), above], ['server', 'Server room', x(30), above]].forEach(function (l) {
      parts.labels[l[0]] = el('text', { class: 'm-label', x: l[2], y: l[3], 'text-anchor': 'middle' }, svg);
      parts.labels[l[0]].textContent = l[1];
    });

    // The badge reader at the server room door
    parts.badge = el('g', { class: 'm-badge', transform: 'translate(' + (x(25.4) - 5) + ' ' + (g.slab - 25) + ')' }, svg);
    el('rect', { width: 10, height: 14, rx: 2 }, parts.badge);
    el('path', { d: 'M3 10h4M3 7.5h4' }, parts.badge);

    parts.routes = el('g', {}, svg);
    parts.halo = el('circle', { class: 'm-dot-halo', r: 11 }, svg);
    parts.dot = el('circle', { class: 'm-dot', r: 6 }, svg);
    parts.svg = svg;
    drawRoutes();
  }

  function drawRoutes() {
    parts.routes.textContent = '';
    parts.lines = result.segments.map(function (segment, index) {
      var back = segment.t0 >= 65;
      return segment.routes.map(function (route, rank) {
        var points = routeLine(route.path, back);
        var guess = segment.kind === 'inferred';
        var strength = segment.routes.length > 1 ? 0.35 + 0.65 * route.probability : 1;
        el('path', { class: 'm-route m-ghost' + (guess ? ' is-guess' : ''), d: toPath(points) }, parts.routes);
        var line = el('path', { class: 'm-route' + (guess ? ' is-guess' : ''), opacity: strength }, parts.routes);
        var odds = null;
        if (segment.routes.length > 1) {
          var by = rank === 0 ? [geo.x(13.3), (geo.low + geo.high) / 2 - 12, 'end'] : [geo.x(20) + (geo.narrow ? 14 : 18), (geo.low + geo.high) / 2 + 4, 'start'];
          odds = el('text', { class: 'm-odds', x: by[0], y: by[1], 'text-anchor': by[2] }, parts.routes);
          odds.textContent = Math.round(route.probability * 100) + '%';
        }
        return { line: line, points: points, odds: odds, index: index };
      });
    });
    parts.svg.parentNode.classList.toggle('no-suspect', !result.suspect);
    parts.cams.server.classList.toggle('is-struck', struck().indexOf('server_cam') !== -1);
    parts.cams.stairwell.classList.toggle('is-struck', struck().indexOf('stair_cam') !== -1);
    parts.badge.classList.toggle('is-off', !result.badgeTimes.length);
    show(Math.min(position, result.segments.length));
  }

  /* ============================== Time ============================== */

  function clock(minutes) {
    var total = 8 * 60 + Math.round(minutes);
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    return two(Math.floor(total / 60)) + ':' + two(total % 60);
  }

  var BETWEEN = {
    'parking>entrance': 'Out of sight, walking in from the car park',
    'lobby>stairwell': 'Out of sight, on the way to the stairs',
    'stairwell>hallway': 'Out of sight, on the stairs',
    'hallway>exit': 'Out of sight, likely by elevator and lobby',
    'entrance>lobby': 'On camera all the way',
    'hallway>server': 'On camera all the way',
    'server>hallway': 'On camera all the way',
    'server>server': 'Inside the server room',
    'hallway>hallway': 'Seen twice by the hallway camera'
  };

  function describe(at) {
    var segments = result.segments, sightings = result.sightings;
    var i = Math.min(Math.floor(at + 0.0001), segments.length), rest = at - i;
    if (rest < 0.04 || i === segments.length) return { t: sightings[i].t, text: sightings[i].text, cam: sightings[i].cam };
    var s = segments[i], text = BETWEEN[s.from + '>' + s.to];
    if (s.routes.length > 1) {
      text = 'Out of sight: stairs ' + Math.round(s.routes[0].probability * 100) + '%, elevator ' + Math.round(s.routes[1].probability * 100) + '%';
    }
    return { t: s.t0 + (s.t1 - s.t0) * rest, text: text || 'Out of sight', cam: s.from === s.to ? s.from : null };
  }

  // Draw the route up to a moment in time
  function show(at) {
    position = at;
    var count = result.segments.length;
    var i = Math.min(Math.floor(at + 0.0001), count), rest = at - i;
    var tip = null;
    scrub.disabled = playButton.disabled = !count;
    parts.lines.forEach(function (routes, index) {
      var share = index < i ? 1 : index === i ? rest : 0;
      routes.forEach(function (r, rank) {
        var piece = partOf(r.points, share);
        r.line.setAttribute('d', share > 0 ? toPath(piece.points) : '');
        if (r.odds) r.odds.style.opacity = share > 0.5 ? 1 : 0;
        if (rank === 0 && share > 0) tip = piece.end;
      });
    });
    if (!count) {
      // No route to draw: nothing links John to the scene any more
      parts.dot.style.display = parts.halo.style.display = 'none';
      write('', 'No route to follow without a lead');
      light(null);
      setScrub(0);
      return;
    }
    if (!tip) tip = parts.lines[0][0].points[0];
    parts.dot.style.display = parts.halo.style.display = '';
    [parts.dot, parts.halo].forEach(function (c) { c.setAttribute('cx', tip[0]); c.setAttribute('cy', tip[1]); });
    var now = describe(at);
    write(clock(now.t), now.text);
    light(now.cam);
    setScrub(at / count);
  }

  function write(time, text) {
    $('[data-clock]').textContent = time;
    $('[data-event]').textContent = text;
    scrub.setAttribute('aria-valuetext', (time ? time + ', ' : '') + text);
  }

  function light(cam) {
    Object.keys(parts.cams).forEach(function (key) {
      var on = key === cam;
      parts.cams[key].querySelector('.m-cone').classList.toggle('is-on', on);
      parts.cams[key].querySelector('.m-cam').classList.toggle('is-on', on);
      if (parts.labels[key]) parts.labels[key].classList.toggle('is-on', on);
    });
  }

  function setScrub(share) {
    scrub.value = Math.round(share * 1000);
    scrub.style.setProperty('--at', (share * 100).toFixed(1) + '%');
  }

  /* ============================== Playback ============================== */

  function setPlayLabel(state) {
    playIcon.setAttribute('href', state === 'playing' ? '#i-pause' : state === 'end' ? '#i-replay' : '#i-play');
    playButton.setAttribute('aria-label', state === 'playing' ? 'Pause' : state === 'end' ? 'Play John’s route again' : 'Play John’s route');
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    setPlayLabel(position >= result.segments.length ? 'end' : 'paused');
  }

  function play(from, pace) {
    var end = result.segments.length;
    if (!end) return;
    if (stillness.matches) { show(end); stop(); return; }
    cancelAnimationFrame(frame);
    setPlayLabel('playing');
    var last = null, at = from;
    frame = requestAnimationFrame(function tick(now) {
      if (last !== null) at = Math.min(end, at + (now - last) / (pace || HOP_MS));
      last = now;
      // Ease each step a little, so the dot settles at every camera
      var whole = Math.floor(at), f = at - whole;
      show(at >= end ? end : whole + f * f * (3 - 2 * f));
      if (at < end) frame = requestAnimationFrame(tick);
      else stop();
    });
  }

  playButton.addEventListener('click', function () {
    if (frame) { stop(); return; }
    play(position >= result.segments.length ? 0 : position);
  });

  scrub.addEventListener('input', function () {
    if (frame) stop();
    show(scrub.value / 1000 * result.segments.length);
    setPlayLabel(position >= result.segments.length ? 'end' : 'paused');
  });

  /* ============================== Evidence and verdict ============================== */

  function struck() {
    return boxes.filter(function (b) { return !b.checked; }).map(function (b) { return b.dataset.key; });
  }

  function criticSays() {
    var john = result.john, jane = result.jane;
    var types = john.objections.map(function (o) { return o.type; });
    var weak = types.indexOf('weak-route') !== -1, badge = types.indexOf('no-badge') !== -1;
    if (!result.suspect) {
      if (john.status === 'rejected') return 'Only witness memory is left. Without a camera or a badge record, the critic refuses to name anyone.';
      if (jane.status === 'rejected') return 'All that is left is the janitor’s memory, and it points to Jane Doe. The critic throws it out, so no one is named.';
      return 'There is no evidence left, so no one is named.';
    }
    if (weak && badge) return 'The critic takes 10 points off. John’s way upstairs is now a guess, and no badge record explains how he got in.';
    if (weak) return 'The critic takes 7 points off. Without the stairwell camera, John’s way upstairs is a guess: 79% stairs, 21% elevator.';
    if (badge) return 'The critic takes 3 points off. The camera sees John inside, but no badge record explains how he got in.';
    if (jane.status === 'rejected') return 'Jane Doe is rejected. Only the janitor names her, and no camera or badge puts her at the scene.';
    return 'No objections. Every step of the case against John has evidence behind it.';
  }

  function drawSuspect(who, data, named) {
    var row = panel.querySelector('[data-who="' + who + '"]');
    var none = data.status === 'none';
    row.querySelector('.suspect-bar i').style.setProperty('--v', none ? 0 : data.confidence);
    row.querySelector('.suspect-pct').textContent = none ? '–' : Math.round(data.confidence * 100) + '%';
    row.querySelector('.suspect-tag').textContent = named ? 'Suspect' : none ? 'No case' : 'Rejected';
    row.classList.toggle('is-named', named);
    row.classList.toggle('is-out', !named);
  }

  function drawVerdict() {
    drawSuspect('john', result.john, result.suspect === 'john');
    drawSuspect('jane', result.jane, false);
    $('[data-critic]').textContent = criticSays();
    var gone = struck();
    hardButton.textContent = gone.length ? 'Restore all' : 'Strike the hard evidence';
  }

  // Compare two routes, to know from which step the drawing has to change
  function firstChange(before, after) {
    var key = function (s) { return s ? s.from + s.to + s.routes.length : ''; };
    for (var i = 0; i < Math.max(before.length, after.length); i++) {
      if (key(before[i]) !== key(after[i])) return i;
    }
    return -1;
  }

  function update() {
    var before = result.segments;
    result = engine.investigate(struck());
    drawVerdict();
    var from = firstChange(before, result.segments);
    var wasAtEnd = position >= before.length;
    if (frame) stop();
    if (from === -1 && wasAtEnd) position = result.segments.length;
    if (from !== -1) position = Math.min(from, result.segments.length);
    drawRoutes();
    if (from !== -1 && result.segments.length) play(position, 240);
    else setPlayLabel(position >= result.segments.length ? 'end' : 'paused');
  }

  boxes.forEach(function (box) { box.addEventListener('change', update); });

  hardButton.addEventListener('click', function () {
    var restore = struck().length > 0;
    boxes.forEach(function (box) {
      box.checked = restore ? true : HARD.indexOf(box.dataset.key) === -1;
    });
    update();
  });

  /* ============================== Start ============================== */

  boxes.forEach(function (box) { box.checked = true; });   // some browsers remember ticks after a reload
  drawBuilding();
  drawVerdict();
  setPlayLabel('end');

  var knownWidth = map.clientWidth;
  new ResizeObserver(function () {
    if (map.clientWidth === knownWidth) return;
    knownWidth = map.clientWidth;
    drawBuilding();
  }).observe(map);

  // Play the route once, the first time the panel is in view
  if (!stillness.matches && 'IntersectionObserver' in window) {
    show(0);
    setPlayLabel('paused');
    var once = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      once.disconnect();
      setTimeout(function () { if (!frame && position === 0) play(0); }, 900);
    }, { threshold: 0.35 });
    once.observe(map);
  }
})();
