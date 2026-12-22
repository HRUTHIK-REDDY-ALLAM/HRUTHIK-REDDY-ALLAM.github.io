/*
  The reasoning behind the interactive case at the top of the page.

  This is a small JavaScript port of the offline pipeline in Detective AI
  (github.com/HRUTHIK-REDDY-ALLAM/Majorproject). It covers the four steps the demo needs:
  propose a suspect, weigh the evidence, fill camera blind spots, and let the critic object.
  The case is "Unauthorized Server Room Access, Case 1" from the project's own benchmark.
  Every person in it is made up.

  There is no page code in this file, so it can be tested on its own.
*/
(function (root) {
  'use strict';

  /* ---------- The building: cameras, and how long it takes to walk between them ---------- */

  // [from, to, seconds, passes through a blind spot]
  var LINKS = [
    ['entrance', 'lobby', 15, false],
    ['lobby', 'elevator', 30, false],
    ['lobby', 'stairwell', 20, true],
    ['elevator', 'hallway', 45, true],
    ['stairwell', 'hallway', 60, true],
    ['hallway', 'server', 20, false],
    ['parking', 'entrance', 60, true],
    ['lobby', 'exit', 45, true],
    ['server', 'hallway', 20, false],
    ['hallway', 'elevator', 45, true],
    ['elevator', 'lobby', 30, false],
    ['lobby', 'entrance', 15, false]
  ];

  /* ---------- The evidence ---------- */

  // John Smith, in the order the cameras saw him. "t" is minutes after 08:00.
  var SIGHTINGS = [
    { cam: 'parking', t: 0, conf: 0.89, text: 'Arrives at the car park' },
    { cam: 'entrance', t: 8, conf: 0.73, text: 'Enters the building' },
    { cam: 'lobby', t: 10, conf: 0.79, text: 'Crosses the lobby' },
    { cam: 'stairwell', t: 47, conf: 0.79, text: 'Takes the stairs, not the elevator' },
    { cam: 'hallway', t: 54, conf: 0.79, text: 'Appears on the second floor' },
    { cam: 'server', t: 57, conf: 0.77, text: 'Enters the server room' },
    { cam: 'server', t: 65, conf: 0.71, text: 'Leaves the server room' },
    { cam: 'hallway', t: 67, conf: 0.81, text: 'Back in the hallway' },
    { cam: 'exit', t: 76, conf: 0.73, text: 'Leaves by the back exit' }
  ];

  var BADGE_TIMES = [57, 65];

  var WITNESSES = {
    guard: { names: 'john', reliability: 0.85 },
    receptionist: { names: 'john', reliability: 0.7 },
    janitor: { names: 'jane', reliability: 0.4 }
  };

  // What a visitor can strike out, in display order.
  var KEYS = ['server_cam', 'badge', 'stair_cam', 'guard', 'receptionist', 'janitor'];

  /* ---------- Small helpers ---------- */

  function round(value, digits) {
    var f = Math.pow(10, digits);
    return Math.round(value * f + 1e-9) / f;
  }

  function sum(list) {
    return list.reduce(function (a, b) { return a + b; }, 0);
  }

  function linkBetween(from, to) {
    for (var i = 0; i < LINKS.length; i++) {
      if (LINKS[i][0] === from && LINKS[i][1] === to) return LINKS[i];
    }
    return null;
  }

  /* ---------- Confidence: balance of evidence, tempered by how much there is ---------- */

  function confidence(weights) {
    if (!weights.length) return 0.2;
    // This case has no contradicting evidence, so the balance is always 1.
    var volume = 1 - 1 / (1 + weights.length * 0.3);
    return round(0.5 + 0.5 * volume, 3);
  }

  /* ---------- Blind spots: every possible route, weighted by how quick each step is ---------- */

  function stepProbability(from, to) {
    var out = LINKS.filter(function (l) { return l[0] === from; });
    var total = sum(out.map(function (l) { return 1 / Math.max(1, l[2]); }));
    return (1 / Math.max(1, linkBetween(from, to)[2])) / total;
  }

  function allRoutes(from, to) {
    var found = [];
    (function walk(path) {
      var here = path[path.length - 1];
      if (path.length > 6) return;
      LINKS.forEach(function (l) {
        if (l[0] !== here || path.indexOf(l[1]) !== -1) return;
        if (l[1] === to) found.push(path.concat(to));
        else if (path.length < 5) walk(path.concat(l[1]));
      });
    })([from]);
    return found;
  }

  function inferRoutes(from, to, gapSeconds) {
    var routes = allRoutes(from, to).map(function (path) {
      var p = 1, time = 0;
      for (var i = 0; i < path.length - 1; i++) {
        p *= stepProbability(path[i], path[i + 1]);
        time += linkBetween(path[i], path[i + 1])[2];
      }
      return { path: path, probability: round(p, 6), time: time };
    });
    var total = sum(routes.map(function (r) { return r.probability; }));
    routes.forEach(function (r) { r.probability = round(r.probability / total, 4); });
    routes.sort(function (a, b) { return b.probability - a.probability; });
    routes = routes.slice(0, 3);

    var feasible = routes.filter(function (r) { return r.time <= gapSeconds * 2; });
    if (!feasible.length) feasible = routes.slice(0, 1);

    var timeFit = Math.min(1, routes[0].time / Math.max(1, gapSeconds));
    return {
      routes: feasible,
      confidence: round(0.6 * feasible[0].probability + 0.4 * timeFit, 3)
    };
  }

  function buildSegments(sightings) {
    var segments = [];
    for (var i = 0; i < sightings.length - 1; i++) {
      var a = sightings[i], b = sightings[i + 1];
      var seg = { from: a.cam, to: b.cam, t0: a.t, t1: b.t };
      var link = linkBetween(a.cam, b.cam);
      if (a.cam === b.cam) {
        seg.kind = 'observed';
        seg.confidence = 0.95;
        seg.routes = [{ path: [a.cam], probability: 1 }];
      } else if (link && !link[3]) {
        seg.kind = 'observed';
        seg.confidence = 0.9;
        seg.routes = [{ path: [a.cam, b.cam], probability: 1 }];
      } else {
        var guess = inferRoutes(a.cam, b.cam, (b.t - a.t) * 60);
        seg.kind = 'inferred';
        seg.confidence = guess.confidence;
        seg.routes = guess.routes;
      }
      segments.push(seg);
    }
    return segments;
  }

  /* ---------- The investigation ---------- */

  function investigate(struck) {
    struck = struck || [];
    var has = function (key) { return struck.indexOf(key) === -1; };

    // 1. What each camera still shows
    var sightings = SIGHTINGS.filter(function (s) {
      if (s.cam === 'server') return has('server_cam');
      if (s.cam === 'stairwell') return has('stair_cam');
      return true;
    });

    // 2. Evidence for each suspect
    var johnHard = [], johnWords = [], janeWords = [];
    if (has('server_cam')) {
      sightings.forEach(function (s) { if (s.cam === 'server') johnHard.push(2 * s.conf); });
    }
    if (has('stair_cam')) johnHard.push(0.8);
    if (has('badge')) BADGE_TIMES.forEach(function () { johnHard.push(2); });
    Object.keys(WITNESSES).forEach(function (key) {
      if (!has(key)) return;
      var w = WITNESSES[key];
      (w.names === 'john' ? johnWords : janeWords).push(w.reliability);
    });

    var john = {
      confidence: confidence(johnHard.concat(johnWords)),
      evidence: johnHard.length + johnWords.length,
      status: 'active', objections: []
    };
    var jane = {
      confidence: confidence(janeWords),
      evidence: janeWords.length,
      status: 'active', objections: []
    };

    // 3. The leading suspect's movements, with gaps filled in
    var segments = john.evidence && john.confidence >= jane.confidence ? buildSegments(sightings) : [];

    // 4. The critic: memory alone never names anyone
    if (!john.evidence) john.status = 'none';
    else if (!johnHard.length) john.status = 'rejected';
    if (!jane.evidence) jane.status = 'none';
    else jane.status = 'rejected';

    // ...and every weak link in the leading theory costs confidence
    var suspect = null, final = 0;
    if (john.status === 'active') {
      segments.forEach(function (s) {
        if (s.kind === 'inferred' && s.confidence < 0.5) {
          john.objections.push({ severity: 'major', type: 'weak-route', segment: s });
        }
      });
      if (has('server_cam') && !has('badge')) {
        john.objections.push({ severity: 'minor', type: 'no-badge' });
      }
      var penalty = sum(john.objections.map(function (o) { return o.severity === 'major' ? 0.07 : 0.03; }));
      suspect = 'john';
      final = round(Math.max(0.05, john.confidence - penalty), 3);
      john.confidence = final;
    }

    return {
      suspect: suspect,
      confidence: final,
      john: john,
      jane: jane,
      sightings: sightings,
      badgeTimes: has('badge') ? BADGE_TIMES.slice() : [],
      segments: segments
    };
  }

  var api = { investigate: investigate, KEYS: KEYS, SIGHTINGS: SIGHTINGS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CaseEngine = api;
})(typeof window !== 'undefined' ? window : this);
