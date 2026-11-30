// Agenda de session : navigation entre semaines, « aujourd'hui » et « maintenant », filtre par type,
// détail d'un créneau dans une <dialog>, un jour à la fois sur téléphone. Sans ce script, la page reste lisible.
(() => {
  const root = document.querySelector('.agenda');
  if (!root) return;

  const weeks = [...root.querySelectorAll('.agenda-week')];
  const label = root.querySelector('.agenda-toolbar__label');
  const nav = root.querySelector('.agenda-toolbar__nav');
  const prevBtn = root.querySelector('[data-week-prev]');
  const nextBtn = root.querySelector('[data-week-next]');
  const todayBtn = root.querySelector('[data-today]');
  const dialog = root.querySelector('.agenda-dialog');
  const small = window.matchMedia('(max-width: 760px)');

  // Date et heure locales du visiteur (sessions en France).
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const dayStart = Number(root.dataset.start);
  const dayEnd = Number(root.dataset.end);

  // Aujourd'hui, créneau en cours, ligne « maintenant ».
  let todayWeek = -1;
  weeks.forEach((w, i) => {
    w.querySelectorAll(`.agenda-day[data-date="${today}"]`).forEach((d) => { d.classList.add('is-today'); todayWeek = i; });
    const col = w.querySelector(`.agenda-col[data-date="${today}"]`);
    if (!col) return;
    let placed = false;
    col.querySelectorAll('.agenda-slot').forEach((s) => {
      const a = Number(s.dataset.start), b = Number(s.dataset.end);
      if (nowMin >= a && nowMin < b) { s.classList.add('is-now'); s.setAttribute('aria-label', s.getAttribute('aria-label') + ', en cours'); }
      if (!placed && nowMin >= dayStart && nowMin < dayEnd && (b > nowMin)) {
        const line = document.createElement('div');
        line.className = 'agenda-now';
        line.setAttribute('aria-hidden', 'true');
        line.style.setProperty('--now', nowMin - dayStart);
        s.before(line);
        placed = true;
      }
    });
  });

  // Semaines : une à la fois.
  let current = todayWeek >= 0 ? todayWeek : 0;
  const showWeek = (i) => {
    current = Math.max(0, Math.min(weeks.length - 1, i));
    weeks.forEach((w, j) => w.classList.toggle('is-current', j === current));
    label.textContent = weeks[current].dataset.label;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === weeks.length - 1;
    showDay(defaultDay());
  };
  prevBtn.addEventListener('click', () => showWeek(current - 1));
  nextBtn.addEventListener('click', () => showWeek(current + 1));
  todayBtn.addEventListener('click', () => { showWeek(todayWeek >= 0 ? todayWeek : 0); });

  // Téléphone : un jour à la fois (les en-têtes de jour deviennent des onglets).
  function defaultDay() {
    const w = weeks[current];
    const t = w.querySelector(`.agenda-day[data-date="${today}"]`);
    return (t || w.querySelector('.agenda-day')).dataset.date;
  }
  function showDay(date) {
    const w = weeks[current];
    w.querySelectorAll('.agenda-day').forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.date === date)));
    w.querySelectorAll('.agenda-col').forEach((c) => c.classList.toggle('is-shown', c.dataset.date === date));
  }
  root.addEventListener('click', (e) => {
    const d = e.target.closest('.agenda-day');
    if (d && small.matches) showDay(d.dataset.date);
  });

  // Filtre par type.
  const keys = [...root.querySelectorAll('.agenda-key')];
  const clear = root.querySelector('[data-filter-clear]');
  const applyFilter = (type) => {
    keys.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.filter === type)));
    root.classList.toggle('has-filter', !!type);
    clear.hidden = !type;
    root.querySelectorAll('.agenda-slot').forEach((s) => s.classList.toggle('is-dimmed', !!type && s.dataset.type !== type));
  };
  keys.forEach((k) => k.addEventListener('click', () => applyFilter(k.getAttribute('aria-pressed') === 'true' ? null : k.dataset.filter)));
  clear.addEventListener('click', () => applyFilter(null));

  // Détail d'un créneau.
  const head = dialog.querySelector('.agenda-dialog__head-content');
  const body = dialog.querySelector('.agenda-dialog__body');
  const dPrev = dialog.querySelector('[data-dialog-prev]');
  const dNext = dialog.querySelector('[data-dialog-next]');
  let open = null;
  const slotsOf = (slot) => [...slot.closest('.agenda-week').querySelectorAll('.agenda-slot')];
  const openSlot = (slot) => {
    const tpl = document.getElementById(slot.dataset.slot);
    if (!tpl) return;
    open = slot;
    const frag = tpl.content.cloneNode(true);
    head.replaceChildren(frag.querySelector('.agenda-dialog__kicker'), frag.querySelector('.agenda-dialog__title'));
    body.replaceChildren(frag);
    const headBox = dialog.querySelector('.agenda-dialog__head');
    headBox.className = 'agenda-dialog__head agenda-type--' + slot.dataset.type;
    dialog.classList.toggle('is-now', slot.classList.contains('is-now'));
    dialog.setAttribute('aria-labelledby', slot.dataset.slot + '-title');
    const all = slotsOf(slot), i = all.indexOf(slot);
    dPrev.disabled = i <= 0;
    dNext.disabled = i >= all.length - 1;
    if (!dialog.open) dialog.showModal();
  };
  root.addEventListener('click', (e) => {
    const s = e.target.closest('.agenda-slot');
    if (s) openSlot(s);
  });
  const step = (n) => { if (!open) return; const all = slotsOf(open); const i = all.indexOf(open) + n; if (all[i]) openSlot(all[i]); };
  dPrev.addEventListener('click', () => step(-1));
  dNext.addEventListener('click', () => step(1));
  dialog.querySelector('[data-dialog-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (open) open.focus(); open = null; });

  // Copier un code (Mentimeter) en un clic.
  dialog.addEventListener('click', async (e) => {
    const b = e.target.closest('.agenda-copy');
    if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (err) { return; }
    b.classList.add('is-copied');
    const live = dialog.querySelector('.agenda-dialog__status');
    if (live) live.textContent = 'Code copié';
    setTimeout(() => b.classList.remove('is-copied'), 2000);
  });

  nav.hidden = false;
  root.classList.add('is-ready');
  small.addEventListener('change', () => showDay(defaultDay()));
  showWeek(current);
})();
