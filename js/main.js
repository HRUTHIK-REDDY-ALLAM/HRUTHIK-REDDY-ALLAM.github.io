/*
  Everything on the page that reacts: theme, navigation, the stacked project files,
  the case study window, the "Jump to" box, skills, and copying the email address.
*/
(function () {
  'use strict';

  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var one = function (selector, from) { return (from || document).querySelector(selector); };
  var all = function (selector, from) { return Array.prototype.slice.call((from || document).querySelectorAll(selector)); };

  /* ============================== Page transitions ============================== */

  var running = null;         // the transition on screen now, if any

  // Makes a change with a page transition. If the browser skips the effect, the change still happens.
  function withTransition(change, after) {
    var transition = document.startViewTransition(change);
    var done = function () {
      if (running === transition) running = null;
      after();
    };
    running = transition;
    transition.ready.catch(function () {});
    transition.finished.then(done, done);
  }

  // Browsers ignore clicks while a transition plays. This ends it at once and passes the click on.
  addEventListener('click', function (e) {
    if (!running || e.target !== root) return;
    running.finished.then(function () {
      var under = document.elementFromPoint(e.clientX, e.clientY);
      var control = under && under.closest('a, button, label');
      if (control) control.click();
    });
    running.skipTransition();
  }, true);

  /* ============================== Theme ============================== */

  var themeButtons = all('[data-theme-toggle]');      // one in the navigation, one in the phone menu

  function applyTheme(name) {
    root.dataset.theme = name;
    one('meta[name="theme-color"]').content = name === 'light' ? '#f5f2ec' : '#0a0a0b';
    themeButtons.forEach(function (button) {
      var label = name === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
      if (button.classList.contains('icon-btn')) button.setAttribute('aria-label', label); else button.textContent = label;
    });
    try { localStorage.setItem('theme', name); } catch (e) { /* private window: the choice lasts until reload */ }
  }

  // The new theme opens out from the button, where the browser supports it
  function toggleTheme() {
    var next = root.dataset.theme === 'light' ? 'dark' : 'light';
    if (!document.startViewTransition || still.matches || document.querySelector('dialog[open]')) { applyTheme(next); return; }
    var box = themeButtons[0].getBoundingClientRect();
    var x = box.left + box.width / 2, y = box.top + box.height / 2;
    root.style.setProperty('--x', x + 'px');
    root.style.setProperty('--y', y + 'px');
    root.style.setProperty('--r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    root.classList.add('theme-wipe');
    withTransition(function () { applyTheme(next); }, function () { root.classList.remove('theme-wipe'); });
  }

  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  themeButtons.forEach(function (button) { button.addEventListener('click', toggleTheme); });

  /* ============================== Navigation ============================== */

  var nav = one('.nav');
  var links = one('.nav-links');
  var linkList = all('a', links);
  var sections = linkList.map(function (a) { return one(a.getAttribute('href')); });
  var pill = document.createElement('span');
  pill.className = 'nav-pill';
  links.insertBefore(pill, links.firstChild);

  function markSection() {
    var line = innerHeight * 0.4, here = -1;
    sections.forEach(function (s, i) { if (s.getBoundingClientRect().top <= line) here = i; });
    linkList.forEach(function (a, i) {
      a.classList.toggle('is-here', i === here);
      if (i === here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    pill.style.opacity = here < 0 ? 0 : 1;
    if (here >= 0) {
      pill.style.width = linkList[here].offsetWidth + 'px';
      pill.style.transform = 'translateX(' + linkList[here].offsetLeft + 'px)';
    }
  }

  var menu = one('#menu');
  var menuButton = one('.menu-btn');
  menuButton.addEventListener('click', function () {
    menu.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
  });
  menu.addEventListener('close', function () { menuButton.setAttribute('aria-expanded', 'false'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a, [data-close]')) menu.close(); });

  /* ============================== Stacked project files ============================== */

  var fileBox = one('.files');
  var files = all('.file', fileBox);

  // The tabs line up by themselves, so a new project needs no extra numbers
  fileBox.style.setProperty('--count', files.length);
  files.forEach(function (file, i) { file.style.setProperty('--i', i); });

  function isStacked() { return getComputedStyle(files[0]).position === 'sticky'; }

  function markFiles() {
    if (!isStacked()) return;
    var pin = parseFloat(getComputedStyle(files[0]).top), front = 0;
    files.forEach(function (f, i) {
      if (f.getBoundingClientRect().top <= pin + f.offsetHeight * 0.45) front = i;
    });
    files.forEach(function (f, i) { f.classList.toggle('is-behind', i !== front); });
  }

  function goToFile(index, instantly) {
    var file = files[index];
    var behavior = instantly || still.matches ? 'auto' : 'smooth';
    if (!isStacked()) { file.scrollIntoView({ behavior: behavior }); return; }
    var style = getComputedStyle(fileBox);
    var top = fileBox.getBoundingClientRect().top + scrollY + parseFloat(style.paddingTop)
      + index * (file.offsetHeight + parseFloat(style.rowGap));
    window.scrollTo({ top: top - parseFloat(getComputedStyle(file).top), behavior: behavior });
  }

  files.forEach(function (file, i) {
    one('.file-tab', file).addEventListener('click', function (e) {
      e.preventDefault();
      goToFile(i);
    });
    // Tabbing with the keyboard into a covered file brings that file to the front
    file.addEventListener('focusin', function (e) {
      if (e.target.classList.contains('file-tab') || !e.target.matches(':focus-visible')) return;
      if (isStacked() && file.classList.contains('is-behind')) goToFile(i, true);
    });
  });

  /* ============================== Scrolling ============================== */

  var progress = one('.progress');
  var ticker = one('.ticker');
  var tickerRow = one('.ticker-row');
  var queued = false;

  function onScroll() {
    queued = false;
    var max = root.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    nav.classList.toggle('is-scrolled', scrollY > 24);
    markSection();
    markFiles();
    var box = ticker.getBoundingClientRect();
    if (!still.matches && box.top < innerHeight && box.bottom > 0) {
      tickerRow.style.transform = 'translate3d(' + (-(innerHeight - box.top) * 0.55).toFixed(1) + 'px,0,0)';
    }
  }
  function queueScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(onScroll);
  }
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueScroll);
  onScroll();

  // Section titles rise into place the first time they are seen
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        seen.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    all('.rise').forEach(function (title) { seen.observe(title); });
  } else {
    all('.rise').forEach(function (title) { title.classList.add('is-in'); });
  }

  /* ============================== Case studies ============================== */
  // Each case study has its own address, such as #/varsha, so it can be shared and Back closes it.

  var reader = one('#reader');
  var readerBody = one('[data-reader-body]');
  var readerCount = one('[data-reader-count]');
  var slugs = files.map(function (f) { return f.dataset.case; }).filter(function (s) { return one('#case-' + s); });
  var openSlug = null;
  var cameFromPage = false;
  readerBody.tabIndex = -1;

  function slugInAddress() {
    var match = /^#\/([a-z-]+)$/.exec(location.hash);
    return match && slugs.indexOf(match[1]) !== -1 ? match[1] : null;
  }

  function onScreen(node) {
    var b = node.getBoundingClientRect();
    return b.width > 0 && b.bottom > 80 && b.top < innerHeight - 80;
  }

  function fillReader(slug) {
    openSlug = slug;
    readerBody.textContent = '';
    readerBody.appendChild(one('#case-' + slug).content.cloneNode(true));
    readerCount.textContent = 'Project ' + (slugs.indexOf(slug) + 1) + ' of ' + slugs.length;
    if (!reader.open) reader.showModal();
    readerBody.scrollTop = 0;
    readerBody.focus({ preventScroll: true });
  }

  // The screenshot on the page grows into the one in the window (and shrinks back on close)
  function morph(shot, change, target) {
    shot.style.viewTransitionName = 'shot';
    var landed = null;
    withTransition(function () {
      shot.style.viewTransitionName = '';
      change();
      landed = target();
      if (landed) landed.style.viewTransitionName = 'shot';
    }, function () {
      if (landed) landed.style.viewTransitionName = '';
    });
  }

  function cardShot(slug) {
    var file = one('.file[data-case="' + slug + '"]'), shot = one('.shot-main', file);
    return onScreen(shot) && !(isStacked() && file.classList.contains('is-behind')) ? shot : null;
  }

  function openReader(slug) {
    var shot = !reader.open && cardShot(slug);
    var canMorph = document.startViewTransition && !still.matches && shot;
    reader.classList.toggle('is-morph', !!canMorph);
    if (canMorph) morph(shot, function () { fillReader(slug); }, function () { return one('[data-hero]', readerBody); });
    else fillReader(slug);
  }

  function shutReader() {
    var hero = one('[data-hero]', readerBody), slug = openSlug;
    openSlug = null;
    var shut = function () { reader.close(); readerBody.textContent = ''; };
    if (document.startViewTransition && !still.matches && hero && onScreen(hero) && cardShot(slug)) {
      morph(hero, shut, function () { return cardShot(slug); });
    } else {
      shut();
    }
  }

  function syncReader() {
    var slug = slugInAddress();
    if (slug && slug !== openSlug) openReader(slug);
    else if (!slug && reader.open) {
      shutReader();
      var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (target && target.id === 'case') target.scrollIntoView();
    }
  }

  function leaveReader() {
    if (cameFromPage) { history.back(); return; }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    syncReader();
  }

  addEventListener('hashchange', syncReader);
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href^="#/"]');
    if (link && !reader.open) cameFromPage = true;
  });
  reader.addEventListener('cancel', function (e) { e.preventDefault(); leaveReader(); });
  reader.addEventListener('click', function (e) {
    if (e.target === reader || e.target.closest('[data-close]')) leaveReader();
  });
  one('[data-reader-next]').addEventListener('click', function () {
    location.replace('#/' + slugs[(slugs.indexOf(openSlug) + 1) % slugs.length]);
  });

  /* ============================== Small messages, and copying the email ============================== */

  var toast = one('[data-toast]');
  var toastTimer = 0;

  function say(message) {
    toast.textContent = message;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 2200);
  }

  function copyByHand(text) {
    var field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(field);
    field.select();
    var done = false;
    try { done = document.execCommand('copy'); } catch (e) { /* handled below */ }
    field.remove();
    return done;
  }

  function copyEmail() {
    var button = one('[data-copy]'), text = button.dataset.copy, icon = one('use', button);
    var good = function () {
      say('Email copied');
      icon.setAttribute('href', '#i-check');
      setTimeout(function () { icon.setAttribute('href', '#i-copy'); }, 2200);
    };
    var fallback = function () { if (copyByHand(text)) good(); else say('Copying is blocked here. The address is ' + text); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(good, fallback);
    else fallback();
  }
  one('[data-copy]').addEventListener('click', copyEmail);

  /* ============================== Jump to (Ctrl K) ============================== */

  var palette = one('#palette');
  var search = one('[data-palette-input]');
  var results = one('[data-palette-list]');
  var picked = 0;
  var shown = [];

  function goTo(address) { return function () { location.hash = address; }; }
  function visit(address) { return function () { window.open(address, '_blank', 'noopener'); }; }

  var places = linkList.map(function (a) { return { name: a.textContent, hint: 'Section', run: goTo(a.getAttribute('href')) }; })
    .concat(slugs.map(function (slug) {
      var name = one('.file[data-case="' + slug + '"] h3').textContent;
      return { name: name, hint: 'Case study', run: function () { cameFromPage = true; location.hash = '#/' + slug; } };
    }))
    .concat([
      { name: 'Copy email address', hint: 'Action', run: copyEmail },
      { name: 'Switch light and dark', hint: 'Action', run: function () { setTimeout(toggleTheme, 30); } }
    ])
    .concat(all('.elsewhere a').map(function (a) { return { name: a.textContent, hint: 'Opens in a new tab', run: visit(a.href) }; }));

  function listPlaces() {
    var words = search.value.trim().toLowerCase().split(/\s+/);
    shown = places.filter(function (p) {
      var text = (p.name + ' ' + p.hint).toLowerCase();
      return words.every(function (w) { return text.indexOf(w) !== -1; });
    });
    picked = 0;
    results.textContent = '';
    if (!shown.length) {
      var none = document.createElement('li');
      none.className = 'none';
      none.textContent = 'Nothing matches. Try “projects”, “email” or “résumé”.';
      results.appendChild(none);
    }
    shown.forEach(function (p, i) {
      var item = document.createElement('li'), hint = document.createElement('span');
      item.id = 'place-' + i;
      item.setAttribute('role', 'option');
      item.textContent = p.name;
      hint.textContent = p.hint;
      item.appendChild(hint);
      item.addEventListener('pointermove', function () { if (picked !== i) { picked = i; markPicked(); } });
      item.addEventListener('click', function () { choose(i); });
      results.appendChild(item);
    });
    markPicked();
  }

  function markPicked() {
    all('[role="option"]', results).forEach(function (item, i) {
      item.setAttribute('aria-selected', i === picked);
      if (i === picked) item.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    });
    search.setAttribute('aria-activedescendant', shown.length ? 'place-' + picked : '');
  }

  function choose(i) {
    if (!shown[i]) return;
    palette.close();
    shown[i].run();
  }

  function openPalette() {
    if (menu.open) menu.close();
    if (palette.open) { palette.close(); return; }
    search.value = '';
    listPlaces();
    palette.showModal();
    search.focus();
  }

  search.addEventListener('input', listPlaces);
  search.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!shown.length) return;
      picked = (picked + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length;
      markPicked();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(picked);
    }
  });
  palette.addEventListener('click', function (e) { if (e.target === palette) palette.close(); });
  one('[data-open-palette]').addEventListener('click', openPalette);
  addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openPalette();
    }
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform)) one('.jump kbd').textContent = '⌘ K';

  /* ============================== Skills ============================== */

  var skills = one('[data-skills]');
  var readout = one('[data-skill-readout]');
  var projectButtons = all('[data-project]', skills);
  var skillButtons = all('[data-in]', skills);
  var held = null;            // the button someone clicked, if any
  var idleText = 'LangGraph, for example, runs in Detective AI and VittSetu.';

  var projectName = {};
  projectButtons.forEach(function (b) { projectName[b.dataset.project] = b.textContent; });

  function usedIn(button) { return button.dataset.in ? button.dataset.in.split(' ') : []; }

  function inWords(names) {
    if (names.length < 2) return names.join('');
    if (names.length === projectButtons.length) return 'all five projects';
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  skillButtons.forEach(function (button) {
    var used = usedIn(button), dots = document.createElement('span');
    button.setAttribute('aria-pressed', 'false');
    if (!used.length) return;
    dots.className = 'dots';
    dots.setAttribute('aria-hidden', 'true');
    used.forEach(function () { dots.appendChild(document.createElement('i')); });
    button.appendChild(dots);
  });

  function showLinks(button) {
    var lit = [], text = idleText;
    if (button && button.dataset.project) {
      lit = skillButtons.filter(function (s) { return usedIn(s).indexOf(button.dataset.project) !== -1; });
      text = projectName[button.dataset.project] + ' uses ' + lit.length + ' of these skills.';
      lit = lit.concat(button);
    } else if (button) {
      var used = usedIn(button);
      lit = projectButtons.filter(function (p) { return used.indexOf(p.dataset.project) !== -1; }).concat(button);
      text = button.firstChild.textContent + (used.length
        ? ': used in ' + inWords(used.map(function (u) { return projectName[u]; })) + '.'
        : ': on my résumé, not tied to one of these five projects.');
    }
    skills.classList.toggle('is-picking', !!button);
    projectButtons.concat(skillButtons).forEach(function (b) {
      b.classList.toggle('is-lit', lit.indexOf(b) !== -1);
      b.setAttribute('aria-pressed', b === held);
    });
    readout.textContent = text;
  }

  projectButtons.concat(skillButtons).forEach(function (button) {
    button.addEventListener('click', function () {
      held = held === button ? null : button;
      showLinks(held);
    });
    button.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showLinks(button); });
    button.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') showLinks(held); });
  });
  showLinks(null);

  /* ============================== Start ============================== */

  if (slugInAddress()) syncReader();

  // Everything is drawn and running. Without this mark, index.html switches to the plain version of the page.
  if (one('[data-map] svg') && one('[data-rating-chart] svg')) root.classList.add('ready');
})();
