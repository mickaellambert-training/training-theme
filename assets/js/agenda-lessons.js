// Lessons view of the agenda (courses spread over several months): the page is complete in the HTML, this script compares
// the date and time in Paris and shows what must be shown. Supports are hidden before the day of the lesson, never after.
// This hides them from view, it does not protect them: they are in the source of the page.
(() => {
  const home = document.querySelector('[data-lessons-home]');
  const lesson = document.querySelector('[data-lesson-page]');
  const root = home || lesson;
  if (!root) return;

  // ---------------------------------------------------------------- Date and time in Paris, whatever the visitor's time zone
  // ?now=2027-01-07T14:40 simulates a date, only on a local server or on a branch preview (<branch>.<project>.pages.dev), never in production.
  const canSimulate = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /^[^.]+\.[^.]+\.pages\.dev$/.test(location.hostname);
  const asked = new URLSearchParams(location.search).get('now') || '';
  let simulated = canSimulate && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(asked) ? asked : null;
  const paris = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const readClock = () => {
    if (simulated) return { date: simulated.slice(0, 10), min: Number(simulated.slice(11, 13)) * 60 + Number(simulated.slice(14, 16)) };
    const p = Object.fromEntries(paris.formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
  };
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

  // before: a later day. today: the day itself, until the end time. after: over.
  const statusOf = (date, end, now) => {
    if (date > now.date) return 'before';
    if (date < now.date || now.min >= end) return 'after';
    return 'today';
  };
  const show = (el, visible) => { if (el) el.hidden = !visible; };
  // Runs render now, then again when what it depends on changes (a new slot, midnight…). The page can stay open all day.
  let refresh = () => {}; // preview only: renders again after the simulated date changed in place
  let onSlotShown = () => {}; // preview only: the date bar follows the slot shown
  const keepUpToDate = (keyOf, render) => {
    let last = null;
    const tick = () => { const now = readClock(); const key = keyOf(now); if (key !== last) { last = key; render(now); } };
    refresh = tick;
    tick();
    if (simulated) return;
    setInterval(tick, 20000);
    document.addEventListener('visibilitychange', tick);
  };

  if (canSimulate) addDateBar();
  if (home) startHome();
  if (lesson) startLesson();

  // ---------------------------------------------------------------- Session page
  function startHome() {
    const heroes = [...home.querySelectorAll('[data-hero]')];
    const past = home.querySelector('[data-past]');
    const pastList = home.querySelector('[data-past-list]');
    const pastRows = [...pastList.querySelectorAll('[data-lesson]')].reverse(); // latest first
    pastList.append(...pastRows);
    const next = home.querySelector('[data-next]');
    const nextList = home.querySelector('[data-next-list]');
    const dateOf = (li) => li.dataset.lesson || li.dataset.milestone;
    const nextRows = [...nextList.children].sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
    nextList.append(...nextRows);
    const field = home.querySelector('[data-search-field]');
    const chips = [...home.querySelectorAll('[data-module]')];
    const more = home.querySelector('[data-more]');
    const status = home.querySelector('[data-search-status]');
    const SHORT_LIST = 5;
    let module = '', expanded = false, now = readClock();

    const plain = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    [...pastRows, ...nextRows].forEach((r) => { r.searchText = plain(r.dataset.search); });
    const rowStatus = (r) => statusOf(r.dataset.lesson, Number(r.dataset.to), now);
    const heroOf = (date) => heroes.find((h) => h.dataset.hero === date);

    function renderHero() {
      const row = nextRows.find((r) => r.dataset.lesson && !('cancelled' in r.dataset) && rowStatus(r) !== 'after');
      const date = row ? row.dataset.lesson : 'none';
      heroes.forEach((h) => show(h, h.dataset.hero === date));
      const hero = heroOf(date);
      if (!row) {
        show(hero.querySelector('[data-hook]'), false);
        show(hero.querySelector('[data-over]'), true);
        return date;
      }
      const days = daysBetween(now.date, date);
      const started = days === 0 && now.min >= Number(row.dataset.from);
      hero.querySelector('[data-when]').textContent = started ? "Aujourd'hui, on y est"
        : days === 0 ? `Aujourd'hui, à ${hero.dataset.startLabel}`
        : days === 1 ? 'Prochaine séance, demain' : `Prochaine séance, dans ${days} jours`;
      const cta = hero.querySelector('[data-cta]'); // none when the lesson has no program yet
      if (cta) cta.textContent = days === 0 ? 'Suivre la séance' : 'Voir le programme';
      const moment = days === 0 && [...hero.querySelectorAll('[data-moment]')].find((m) => now.min >= Number(m.dataset.from) && now.min < Number(m.dataset.to));
      show(hero.querySelector('[data-now]'), !!moment);
      if (moment) hero.querySelector('[data-now-title]').textContent = moment.textContent;
      return date;
    }

    function render() {
      const heroDate = renderHero();
      const words = plain(field.value).split(/\s+/).filter(Boolean);
      const filtering = words.length > 0 || module !== '';
      const matches = (r) => (!module || r.dataset.modules.split(' ').includes(module)) && words.every((w) => r.searchText.includes(w));

      const pastShown = pastRows.filter((r) => { const v = rowStatus(r) === 'after' && matches(r); show(r, v); return v; });
      // While filtering, the next lesson is listed too: the search must find it.
      const coming = nextRows.filter((r) => {
        const upcoming = r.dataset.milestone ? statusOf(r.dataset.last, Number(r.dataset.to), now) !== 'after' : rowStatus(r) !== 'after';
        return upcoming && matches(r) && (filtering || r.dataset.lesson !== heroDate);
      });
      const listed = filtering || expanded ? coming : coming.slice(0, SHORT_LIST);
      nextRows.forEach((r) => show(r, listed.includes(r)));

      home.querySelector('[data-past-title]').textContent = filtering ? "Trouvé dans ce qu'on a fait" : "Ce qu'on a déjà fait";
      home.querySelector('[data-next-title]').textContent = 'La suite';
      show(past, pastShown.length > 0 || filtering);
      const empty = home.querySelector('[data-past-empty]');
      show(empty, filtering && pastShown.length === 0);
      empty.textContent = coming.length ? "Pas encore vu en cours, mais c'est prévu : regarde dans « La suite »." : 'Rien trouvé avec ces mots. Essaie un mot plus court.';
      show(next, coming.length > 0 || filtering);
      show(home.querySelector('[data-next-none]'), filtering && coming.length === 0);
      show(more, !filtering && coming.length > SHORT_LIST);
      const lessonsLeft = coming.filter((r) => r.dataset.lesson).length;
      more.textContent = expanded ? 'Réduire la liste' : `Voir toute la suite (${lessonsLeft} séance${lessonsLeft > 1 ? 's' : ''})`;
      more.setAttribute('aria-expanded', String(expanded));
      const count = pastShown.length + coming.length;
      status.textContent = filtering ? `${count} résultat${count > 1 ? 's' : ''}` : '';
    }

    field.addEventListener('input', render);
    chips.forEach((c) => c.addEventListener('click', () => {
      module = c.dataset.module === module ? '' : c.dataset.module;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.module === module)));
      render();
    }));
    more.addEventListener('click', () => { expanded = !expanded; render(); });
    show(home.querySelector('[data-tools]'), true);
    startTodos();
    keepUpToDate((n) => `${n.date} ${n.min}`, (n) => { now = n; render(); });

    // The boxes stay on this device. A box is remembered by its text: a reworded task shows unticked again.
    function startTodos() {
      heroes.forEach((h) => {
        const boxes = [...h.querySelectorAll('[data-todo]')];
        const key = `agenda:${home.dataset.session}:${h.dataset.hero}`;
        let done = [];
        try { done = JSON.parse(localStorage.getItem(key)) || []; } catch (e) { /* storage unavailable: the boxes work until the page closes */ }
        boxes.forEach((b) => {
          b.checked = done.includes(b.dataset.todo);
          b.addEventListener('change', () => {
            try { localStorage.setItem(key, JSON.stringify(boxes.filter((x) => x.checked).map((x) => x.dataset.todo))); } catch (e) { /* idem */ }
          });
        });
      });
    }
  }

  // ---------------------------------------------------------------- Page of a lesson
  function startLesson() {
    if ('cancelled' in lesson.dataset) return;
    const sections = lesson.querySelector('[data-sections]');
    const goals = lesson.querySelector('[data-goals]');
    const slots = [...lesson.querySelectorAll('[data-slot]')];
    const panel = lesson.querySelector('[data-panel]');
    const sheet = lesson.querySelector('[data-sheet]');
    const sheetBody = lesson.querySelector('[data-sheet-body]');
    const small = window.matchMedia('(max-width: 760px)');
    let current = -1;   // index of the slot shown
    let chosen = false; // the learner picked a slot: the clock no longer changes it

    const nowIndex = (now) => (statusOf(lesson.dataset.lessonPage, Number(lesson.dataset.to), now) === 'today'
      ? slots.findIndex((s) => now.min >= Number(s.dataset.from) && now.min < Number(s.dataset.to)) : -1);
    const detailOf = (slot) => {
      const copy = slot.parentElement.querySelector('[data-detail]').cloneNode(true);
      copy.removeAttribute('data-detail');
      return copy;
    };

    function fill() {
      const slot = slots[current];
      if (!slot) return;
      slots.forEach((s, i) => (small.matches ? s.removeAttribute('aria-pressed') : s.setAttribute('aria-pressed', String(i === current))));
      const head = document.createElement('p');
      head.className = `lesson-panel__head agenda-type--${slot.dataset.type}`;
      head.textContent = slot.dataset.label;
      panel.replaceChildren(head, detailOf(slot));
      lesson.querySelector('[data-sheet-head]').className = `lesson-sheet__head agenda-type--${slot.dataset.type}`;
      lesson.querySelector('[data-sheet-label]').textContent = `${slot.dataset.label}, ${slot.dataset.duration}`;
      const detail = detailOf(slot);
      detail.querySelector('h3').id = 'lesson-sheet-title';
      sheetBody.replaceChildren(detail);
      sheetBody.scrollTop = 0;
      lesson.querySelector('[data-sheet-prev]').disabled = current === 0;
      lesson.querySelector('[data-sheet-next]').disabled = current === slots.length - 1;
      onSlotShown(slot);
    }
    function pick(i) {
      if (!slots[i]) return;
      current = i;
      chosen = true;
      fill();
      if (small.matches) { if (!sheet.open) sheet.showModal(); }
      else lesson.querySelector('[data-slot-status]').textContent = `Détail affiché : ${slots[i].querySelector('.lesson-slot__title').textContent}`;
    }
    slots.forEach((s, i) => s.addEventListener('click', () => pick(i)));

    lesson.querySelector('[data-sheet-close]').addEventListener('click', () => sheet.close());
    lesson.querySelector('[data-sheet-prev]').addEventListener('click', () => pick(current - 1));
    lesson.querySelector('[data-sheet-next]').addEventListener('click', () => pick(current + 1));
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
    sheet.addEventListener('close', () => { if (slots[current]) slots[current].focus(); });
    small.addEventListener('change', () => { if (sheet.open) sheet.close(); show(panel, !small.matches && slots.length > 0); fill(); });

    function render(now) {
      const status = statusOf(lesson.dataset.lessonPage, Number(lesson.dataset.to), now);
      const open = lesson.dataset.lessonPage <= now.date; // the whole day, corrections included, then forever
      lesson.dataset.status = status;
      show(goals, status !== 'after');
      show(lesson.querySelector('[data-recap]'), status === 'after');
      // On the day the program comes first. The element moves in the page, so the keyboard and screen readers follow the same order.
      if (goals) { if (status === 'today') sections.append(goals); else sections.prepend(goals); }
      show(lesson.querySelector('[data-supports]'), open);
      show(lesson.querySelector('[data-supports-notice]'), !open);
      lesson.querySelectorAll('[data-open-only]').forEach((el) => show(el, open));
      lesson.querySelectorAll('[data-locked]').forEach((el) => show(el, !open));
      if (!slots.length) return;

      const hint = lesson.querySelector('[data-hint]');
      const withSupports = !!lesson.querySelector('[data-supports]');
      hint.textContent = status === 'after' ? `Clique sur un moment pour retrouver ce qu'on y a fait${withSupports ? ' et ses supports' : ''}.`
        : status === 'today' && withSupports ? 'Clique sur un moment pour ouvrir ses supports.' : "Clique sur un moment pour voir ce qu'on y fait.";
      show(hint, true);
      const live = nowIndex(now);
      slots.forEach((s, i) => { s.classList.toggle('is-now', i === live); show(s.querySelector('[data-now-badge]'), i === live); });
      if (!chosen) {
        // The current slot, or the one coming next today; otherwise the first real one (not the welcome nor the break).
        const coming = status === 'today' ? slots.findIndex((s) => now.min < Number(s.dataset.to)) : -1;
        const first = slots.findIndex((s) => !['organisation', 'pause'].includes(s.dataset.type));
        current = live >= 0 ? live : coming >= 0 ? coming : Math.max(first, 0);
      }
      if (!sheet.open) fill();
    }
    show(panel, !small.matches && slots.length > 0);
    lesson.classList.add('is-ready');
    keepUpToDate((n) => `${n.date} ${statusOf(lesson.dataset.lessonPage, Number(lesson.dataset.to), n)} ${nowIndex(n)}`, render);
  }

  // ---------------------------------------------------------------- Preview only: choose the simulated date, kept from page to page
  function addDateBar() {
    const bar = document.createElement('form');
    bar.className = 'lessons-preview';
    bar.innerHTML = '<label>Aperçu, date simulée <input type="datetime-local" name="now" required></label><button>Voir</button><button type="button" hidden></button><a>Maintenant</a>';
    const goToSlot = bar.querySelector('[type="button"]');
    bar.querySelector('a').href = location.pathname;
    document.body.append(bar);

    const showDate = () => {
      bar.querySelector('input').value = simulated || '';
      if (!simulated) return;
      document.querySelectorAll('a[href]').forEach((a) => {
        if (!a.closest('.lessons-preview') && a.origin === location.origin && a.pathname.startsWith(root.dataset.home) && !a.hash) a.search = `?now=${simulated}`;
      });
    };
    showDate();
    if (!lesson) return;

    // The slot shown becomes the simulated moment, in place: no date to type, and the page does not jump back to the top.
    let slotDate = '';
    onSlotShown = (slot) => {
      const from = Number(slot.dataset.from);
      const two = (n) => String(n).padStart(2, '0');
      slotDate = `${lesson.dataset.lessonPage}T${two(Math.floor(from / 60))}:${two(from % 60)}`;
      goToSlot.textContent = `Se placer à ${Math.floor(from / 60)}h${from % 60 ? two(from % 60) : ''}`;
      show(goToSlot, slotDate !== simulated);
    };
    goToSlot.addEventListener('click', () => {
      simulated = slotDate;
      history.replaceState(null, '', `?now=${simulated}`);
      showDate();
      refresh();
      show(goToSlot, false);
      bar.querySelector('input').focus({ preventScroll: true });
    });
  }
})();
