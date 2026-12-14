// Composants des chapitres : transforme les blocs ```nom rendus par kramdown en composants.
// Syntaxe de référence : section « Les chapitres » du Design System et README du thème.
// GitHub Pages n'autorise pas de plugin Jekyll personnalisé : tout se fait ici, côté navigateur.

const main = document.querySelector('.chapter-content');
// Dossier du chapitre (son adresse, permalink, n'est pas son dossier) : pour les chemins images/ et files/ des composants.
const chapterDir = main?.dataset.chapterDir || '';
const asset = (path) => (/^(images|files)\//.test(path) ? chapterDir + path : path);

// Coloration syntaxique du code que Rouge n'a pas colorié (solutions, indices, composants).
// highlight.js est chargé depuis jsDelivr ; s'il ne charge pas, le code reste lisible, sans couleurs.
let hljs = null;
try { hljs = (await import('https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.9.0/es/highlight.min.js')).default; } catch { hljs = null; }
const HLJS_ALIASES = { html: 'xml', vue: 'xml', svg: 'xml', sh: 'bash', shell: 'bash', zsh: 'bash', js: 'javascript', ts: 'typescript', py: 'python', yml: 'yaml' };
const colorize = (code, lang) => {
  const language = HLJS_ALIASES[lang] || lang;
  if (!hljs || !language || !hljs.getLanguage(language)) return null;
  try { return hljs.highlight(code, { language, ignoreIllegals: true }).value; } catch { return null; }
};

// Découpe du HTML colorié en lignes, en refermant et rouvrant les <span> qui traversent un saut de ligne.
const splitHtmlLines = (html) => {
  const lines = []; let open = []; let current = '';
  for (const part of html.split(/(<span[^>]*>|<\/span>|\n)/)) {
    if (!part) continue;
    if (part === '\n') { lines.push(current + '</span>'.repeat(open.length)); current = open.join(''); }
    else if (part.startsWith('<span')) { open.push(part); current += part; }
    else if (part === '</span>') { open.pop(); current += part; }
    else current += part;
  }
  lines.push(current + '</span>'.repeat(open.length));
  return lines;
};

// ---------- Outils ----------

const ICONS = {
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  warning: '<path d="M12 9v4M12 17h.01"/><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  terminal: '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  bug: '<path d="M12 20v-9"/><path d="M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z"/><path d="M14.12 3.88 16 2"/><path d="M21 21a4 4 0 0 0-3.81-4"/><path d="M21 5a4 4 0 0 1-3.55 3.97"/><path d="M22 13h-4"/><path d="M3 21a4 4 0 0 1 3.81-4"/><path d="M3 5a4 4 0 0 0 3.55 3.97"/><path d="M6 13H2"/><path d="m8 2 1.88 1.88"/><path d="M9 7.13V6a3 3 0 1 1 6 0v1.13"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  checks: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
};
const icon = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24">${ICONS[name]}</svg>`;

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Markdown en ligne minimal pour le texte des composants : `code`, **gras**, *italique*, [lien](url).
const inline = (text) => {
  const codes = [];
  let s = escapeHtml(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
       .replace(/\*([^*]+)\*/g, '<em>$1</em>')
       .replace(/\[([^\]]+)\]\(((?:https?:\/\/|images\/|files\/|\/|\.\.\/|#)[^)\s]*)\)/g, (_, label, href) => `<a href="${/^(images|files)\//.test(href) ? asset(href) : href}">${label}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
};

// Paragraphes et blocs de code imbriqués (```lang ... ```) dans le texte d'un composant.
const blockText = (text) => {
  const out = [];
  const parts = text.split(/^```(\w*)\s*$/m);
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      // parts[i] : langage de la ligne d'ouverture ; parts[i + 1] : le code ; parts[i + 2] : la ligne de fermeture (sautée).
      const code = parts[i + 1] ?? '';
      out.push(codeBox(code.replace(/^\n/, '').replace(/\n$/, ''), { lang: parts[i] }));
      i += 2;
    } else {
      parts[i].split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
        .forEach((p) => out.push(`<p>${inline(p).replace(/\n/g, '<br>')}</p>`));
    }
  }
  return out.join('');
};

// Lignes « clé: valeur » d'un bloc (seulement pour les clés attendues) ; toutes les autres lignes forment le corps.
const fields = (text, keys) => {
  const data = {}; const body = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^([a-z][\w-]*):\s?(.*)$/);
    if (m && keys.includes(m[1])) data[m[1]] = m[2].trim();
    else body.push(line);
  }
  return { data, body: body.join('\n').trim() };
};

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// Un bloc de code au style Encre, avec numéros de ligne, ligne surlignée et nom de fichier.
function codeBox(code, { lang = '', file = '', highlight = '', html = null, terminal = false } = {}) {
  // Un bloc ```terminal dans des onglets ou dans une paire .bad/.good arrive avec lang = 'terminal'.
  if (lang === 'terminal') { terminal = true; html = null; }
  const hl = new Set(String(highlight).split(',').flatMap((r) => {
    const [a, b] = r.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, k) => a + k) : [a];
  }));
  const colored = html ?? (terminal ? null : colorize(code, lang));
  const lines = colored ? splitHtmlLines(colored) : escapeHtml(code).split('\n');
  // Rouge's json lexer ends with a whitespace token: drop trailing blank lines.
  while (lines.length > 1 && !lines[lines.length - 1].replace(/<[^>]*>/g, '').trim()) lines.pop();
  // Terminal : les commandes commencent par $. Sans aucune ligne $, des lignes > sont des essais dans la console du navigateur.
  const rawLines = code.split('\n');
  const isConsole = terminal && !rawLines.some((r) => r.startsWith('$')) && rawLines.some((r) => r.startsWith('>'));
  const prompt = isConsole ? '>' : '$';
  const body = lines.map((l, i) => {
    if (terminal) {
      const raw = rawLines[i] ?? '';
      const cls = raw.startsWith(prompt) ? 'prompt-line' : 'output';
      // The prompt (and its space) cannot be selected: copying one line by hand gives only the command.
      const inner = raw.startsWith(prompt) ? `<span class="prompt" aria-hidden="true">${escapeHtml(prompt)} </span>${escapeHtml(raw.slice(1).replace(/^ /, ''))}` : escapeHtml(raw);
      return `<span class="line ${cls}">${inner}</span>`;
    }
    return `<span class="line${hl.has(i + 1) ? ' is-hl' : ''}" data-n="${i + 1}">${l || ' '}</span>`;
  }).join('');
  const title = terminal ? (isConsole ? 'Console du navigateur' : 'Terminal') : (file || lang);
  return `<div class="ch-code${terminal ? ' ch-code--terminal' : ''}" data-lang="${escapeHtml(lang)}">
    <div class="ch-code__bar"><span>${escapeHtml(title)}</span><button type="button" class="ch-copy">Copier</button></div>
    <pre><code>${body}</code></pre></div>`;
}

// Tous les blocs ```xxx rendus par kramdown, sous deux formes :
// - langage connu de Rouge : <div class="language-xxx highlighter-rouge">…</div> (attributs {: …} sur le div) ;
// - langage inconnu (quote, note, quiz…) : <pre><code class="language-xxx">…</code></pre> (attributs sur le pre).
const BLOCK = 'div[class*="language-"], pre:has(> code[class*="language-"])';
const blocks = () => [...main.querySelectorAll(BLOCK)]
  .filter((d) => !d.closest('.ch-code, .ch-play, .ch-hints') && !(d.tagName === 'PRE' && d.closest('div[class*="language-"]')));
const langOf = (b) => ((b.className + ' ' + (b.querySelector('code')?.className || '')).match(/language-([\w-]+)/) || [])[1] || '';
const isBlock = (e) => !!e && e.matches(BLOCK) && !e.closest('.ch-code');
const rawOf = (div) => (div.querySelector('code')?.textContent ?? '').replace(/\n$/, '');
const htmlOf = (div) => (div.querySelector('code')?.innerHTML ?? '').replace(/\n$/, '');

// ---------- Composants ----------

const handlers = {
  // Cartes vers d'autres chapitres : un id par ligne, tout ce qui suit # est un commentaire (le titre, pour s'y retrouver).
  chapters(div) {
    let index = {};
    try { index = JSON.parse(document.getElementById('chapter-index')?.textContent || '{}'); } catch { index = {}; }
    const notes = {};
    const ids = rawOf(div).split('\n').map((l) => {
      const [id, ...note] = l.split('#');
      if (id.trim()) notes[id.trim()] = note.join('#').trim();
      return id.trim();
    }).filter(Boolean);
    const total = (book) => Object.values(index).filter((c) => c.book === book).length;
    const items = ids.map((id) => {
      const c = index[id];
      if (!c) return `<li class="is-missing"><div class="ch-chapters__card"><span class="ch-chapters__icon">${icon('book')}</span>
        <span class="ch-chapters__body"><span class="ch-chapters__title">${escapeHtml(notes[id] || id)}</span><span class="ch-chapters__cta">Bientôt disponible</span></span></div></li>`;
      const book = c.book ? `<span>${escapeHtml(String(c.book).replace(/-/g, ' '))}${c.order ? ` · ${String(c.order).padStart(2, '0')} / ${String(total(c.book)).padStart(2, '0')}` : ''}</span>` : '';
      const duration = c.duration ? `<span>${icon('clock')}${escapeHtml(String(c.duration))}</span>` : '';
      return `<li><a class="ch-chapters__card" href="${escapeHtml(c.url)}"><span class="ch-chapters__icon">${icon('book')}</span>
        <span class="ch-chapters__body">
          ${book || duration ? `<span class="ch-chapters__meta">${book}${duration}</span>` : ''}
          <span class="ch-chapters__title">${inline(String(c.title || id))}</span>
          ${c.hook ? `<span class="ch-chapters__hook">${inline(String(c.hook))}</span>` : ''}
          <span class="ch-chapters__cta">Lire le chapitre ${icon('arrow')}</span>
        </span></a></li>`;
    }).join('');
    return `<nav class="ch-chapters" aria-label="Chapitres pour t'aider"><p class="ch-label">${icon('book')}POUR T'AIDER</p><ul>${items}</ul></nav>`;
  },

  // Le brief client : qui écrit, son message, les maquettes, les précisions et le kit à télécharger.
  // Syntaxe : from:, message:, mockup: chemin | légende (répété), kit: chemin | libellé, puis les précisions en lignes « - ».
  brief(div) {
    const raw = rawOf(div);
    const get = (key) => raw.split('\n').filter((l) => l.startsWith(key + ':')).map((l) => l.slice(key.length + 1).trim());
    const [from] = get('from'); const message = get('message').join('\n\n'); const [kit] = get('kit');
    const mockups = get('mockup').map((m) => { const [path, label] = m.split('|').map((x) => x.trim()); return { path: asset(path), label: label || '' }; });
    const specs = raw.split('\n').filter((l) => /^- /.test(l)).map((l) => l.slice(2));
    const [kitPath, kitLabel] = (kit || '').split('|').map((x) => x.trim());
    return `<section class="ch-brief" aria-label="Le brief client">
      <header class="ch-brief__head"><p class="ch-label">${icon('mail')}LE BRIEF</p>${from ? `<p class="ch-brief__from">De la part de <strong>${inline(from)}</strong></p>` : ''}</header>
      ${message ? `<blockquote class="ch-brief__message">${message.split('\n\n').map((p) => `<p>${inline(p)}</p>`).join('')}</blockquote>` : ''}
      ${mockups.length ? `<div class="ch-brief__mockups">${mockups.map((m) => `<figure><a href="${escapeHtml(m.path)}" target="_blank" rel="noopener"><img src="${escapeHtml(m.path)}" alt="Maquette ${escapeHtml(m.label.toLowerCase())}" loading="lazy"></a>
        <figcaption>${escapeHtml(m.label)} · <a href="${escapeHtml(m.path)}" target="_blank" rel="noopener">ouvrir en grand<span class="visually-hidden"> (nouvel onglet)</span></a></figcaption></figure>`).join('')}</div>` : ''}
      ${specs.length ? `<div class="ch-brief__specs"><p class="ch-brief__subtitle">Les précisions de l'équipe design</p><ul>${specs.map((x) => `<li>${inline(x)}</li>`).join('')}</ul></div>` : ''}
      ${kitPath ? `<a class="ch-brief__kit" href="${escapeHtml(asset(kitPath))}" download>${icon('download')}${escapeHtml(kitLabel || 'Télécharger le kit')}</a>` : ''}
    </section>`;
  },
  quote(div) {
    const { data, body } = fields(rawOf(div), ['caption']);
    return `<figure class="ch-quote"><blockquote>${inline(body)}</blockquote>${data.caption ? `<figcaption>${inline(data.caption)}</figcaption>` : ''}</figure>`;
  },
  note: (div) => `<aside class="ch-side" aria-label="À savoir"><p class="ch-label">${icon('info')}À SAVOIR</p>${blockText(rawOf(div))}</aside>`,
  'fun-fact': (div) => `<aside class="ch-side ch-side--fun" aria-label="Le savais-tu ?"><p class="ch-label">${icon('sparkles')}LE SAVAIS-TU ?</p>${blockText(rawOf(div))}</aside>`,
  warning: (div) => `<aside class="ch-warning" aria-label="Attention"><span class="ch-tab">${icon('warning')}ATTENTION</span>${blockText(rawOf(div))}</aside>`,
  tip: (div) => `<aside class="ch-tip" aria-label="Astuce"><span class="ch-tip__icon">${icon('bulb')}</span><div><p class="ch-label">ASTUCE</p>${blockText(rawOf(div))}</div></aside>`,
  terminal: (div) => codeBox(rawOf(div), { terminal: true }),
  video(div) {
    const { data } = fields(rawOf(div), ['url', 'title', 'duration']);
    const yt = (data.url || '').match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    const title = escapeHtml(data.title || 'Vidéo');
    return `<figure class="ch-video" data-video="${yt ? yt[1] : ''}" data-url="${escapeHtml(data.url || '')}">
      <div class="ch-video__frame">
        <button type="button" class="ch-video__play" aria-label="Lire la vidéo : ${title}">${icon('play')}</button>
        <span class="ch-video__title">${title}</span>${data.duration ? `<span class="ch-video__duration">${escapeHtml(data.duration)}</span>` : ''}
      </div>
      <figcaption><a href="${escapeHtml(data.url || '#')}">Voir la vidéo sur son site</a></figcaption></figure>`;
  },
  mission(div) {
    const text = rawOf(div);
    const { data } = fields(text, ['title', 'context', 'deliverable']);
    const criteria = [...text.matchAll(/^\s*-\s+(.+)$/gm)].map((m) => m[1]);
    const validation = main.dataset.validation;
    const formUrl = main.dataset.formUrl;
    const session = new URLSearchParams(location.search).get(main.dataset.sessionParam || 'session') || '';
    const submitUrl = formUrl ? `${formUrl}?chapter_id=${encodeURIComponent(main.dataset.chapterId || '')}&deliverable=${encodeURIComponent(main.dataset.deliverable || '')}&session=${encodeURIComponent(session)}` : '#';
    return `<section class="ch-mission" id="ta-mission" aria-labelledby="mission-title">
      <div class="ch-mission__head" id="mission-understand"><p class="ch-label">${icon('target')}TA MISSION</p>
        <h2 id="mission-title" class="no-number">${inline(data.title || 'Ta mission')}</h2>${data.context ? `<p>${inline(data.context)}</p>` : ''}</div>
      ${criteria.length ? `<div class="ch-mission__progress"><div class="ch-progress" role="progressbar" aria-label="Critères validés" aria-valuemin="0" aria-valuemax="${criteria.length}" aria-valuenow="0"><span></span></div>
        <p class="ch-progress__text" aria-live="polite">0 critère validé sur ${criteria.length}</p></div>` : ''}
      <div class="ch-mission__body">
        ${data.deliverable ? `<div id="mission-code"><h3>Ce que tu dois produire</h3><p>${inline(data.deliverable)}</p></div>` : ''}
        ${criteria.length ? `<div id="mission-check"><h3>Critères de validation</h3><ul class="ch-mission__criteria">${criteria.map((c) => `<li><label><input type="checkbox"><span>${inline(c)}</span></label></li>`).join('')}</ul></div>` : ''}
        ${validation === 'trainer' ? `<div class="ch-mission__submit" id="mission-submit"><p>Tout est coché ? Dépose ton travail, ton formateur le corrigera.</p>
          <a class="ch-btn ch-btn--submit" href="${submitUrl}" target="_blank" rel="noopener">Rendre mon chapitre${icon('arrow')}</a></div>` : ''}
      </div></section>`;
  },
  // Code à trous : ```fill, une ligne instructions:, une ligne lang: (css, html, js...), puis le code.
  // Chaque trou s'écrit [[réponse]] ; plusieurs réponses acceptées : [[réponse|autre]].
  fill(div) {
    const { data, body } = fields(rawOf(div), ['instructions', 'lang']);
    const answers = [];
    const code = body.replace(/\[\[(.+?)\]\]/g, (_, a) => { answers.push(a.split('|').map((x) => x.trim())); return `ZZFILL${answers.length - 1}ZZ`; });
    const lang = data.lang || '';
    let html = colorize(code, lang) ?? escapeHtml(code);
    html = html.replace(/ZZFILL(\d+)ZZ/g, (_, i) => {
      const ok = answers[i]; const width = Math.max(3, ...ok.map((x) => x.length)) + 1;
      return `<span class="ch-fill__slot"><input type="text" spellcheck="false" autocomplete="off" autocapitalize="off" style="width:${width}ch" data-answers="${escapeHtml(JSON.stringify(ok))}" aria-label="Trou ${Number(i) + 1} sur ${answers.length}"><span class="ch-fill__mark" aria-hidden="true"></span></span>`;
    });
    return `<section class="ch-fill" aria-label="Code à trous">
      <div class="ch-fill__head"><p class="ch-label">${icon('pencil')}COMPLÈTE LE CODE</p><span>${inline(data.instructions || '')}</span></div>
      ${lang ? `<div class="ch-code__bar ch-fill__bar"><span>${escapeHtml(lang)}</span></div>` : ''}
      <pre class="ch-fill__code"><code>${html}</code></pre>
      <div class="ch-fill__actions">
        <button type="button" class="ch-btn ch-btn--dark" data-fill-check>${icon('check')}Vérifier</button>
        <button type="button" class="ch-btn ch-btn--ghost" data-fill-show>Voir la solution</button>
        <button type="button" class="ch-btn ch-btn--ghost" data-fill-reset>Recommencer</button>
        <p class="ch-fill__status" role="status" aria-live="polite"></p>
      </div>
    </section>`;
  },
  quiz(div) {
    const text = rawOf(div);
    const qs = []; let cur = null;
    for (const line of text.split('\n')) {
      const t = line.trim(); if (!t) continue;
      if (t.startsWith('?')) { cur = { q: t.slice(1).trim(), a: [], explain: '' }; qs.push(cur); }
      else if (cur && /^\[(x| )\]/i.test(t)) cur.a.push({ ok: /^\[x\]/i.test(t), text: t.slice(3).trim() });
      else if (cur && t.startsWith('>')) cur.explain += (cur.explain ? ' ' : '') + t.slice(1).trim();
    }
    const uid = Math.random().toString(36).slice(2, 8);
    return `<section class="ch-quiz" aria-label="Vérifie tes acquis">${qs.map((q, i) => `
      <fieldset data-explain="${escapeHtml(q.explain)}"><p class="ch-label">${icon('help')}VÉRIFIE TES ACQUIS · <span class="ch-quiz__count">${i + 1} / ${qs.length}</span></p>
        <legend>${inline(q.q)}</legend>
        ${q.a.map((a) => `<label data-ok="${a.ok}"><input type="radio" name="ch-${uid}-${i}"><span>${inline(a.text)}</span></label>`).join('')}
        <p class="ch-explain" aria-live="polite"></p></fieldset>`).join('')}</section>`;
  },
};

// Bac à sable : JavaScript dans une iframe isolée, Python (Pyodide) et SQL (sql.js) dans un worker.
// Syntaxe : ```playground, puis {: runtime="python"} ou {: runtime="sql"} si ce n'est pas du JS ; une ligne repo: ouvre un projet StackBlitz.
// Une ligne --- sépare le code de départ (exécuté avant, affiché en lecture seule) du code de l'apprenant.
const RUNTIMES = ['js', 'python', 'sql'];
// Neutral wording: chapters say « tu », workshops say « vous ».
const SETUP_LABEL = { js: 'Code déjà prêt', python: 'Code déjà prêt', sql: 'La base de départ', html: 'Le CSS déjà prêt', css: 'Le HTML de l\'exercice', dom: 'Le HTML de l\'exercice' };
// HTML et CSS : pas d'exécution, un aperçu qui se met à jour pendant la frappe.
// DOM ({: runtime="dom"}) : le HTML de l'exercice avant ---, le JavaScript de l'apprenant après ; l'aperçu exécute le script sur la page.
const PREVIEWS = ['html', 'css', 'dom'];
const SETUP_LANG = { html: 'css', css: 'html', dom: 'html' };
function playground(div) {
  const { data, body } = fields(rawOf(div), ['instructions', 'repo']);
  const lang = data.repo ? 'stackblitz' : (div.getAttribute('runtime') || 'js');
  if (lang === 'stackblitz') {
    const repo = (data.repo || '').replace(/^https?:\/\/github\.com\//, '');
    return `<section class="ch-play" aria-label="Projet à ouvrir"><div class="ch-play__head"><p class="ch-label">${icon('terminal')}À TOI DE JOUER</p><span>${inline(data.instructions || '')}</span></div>
      <div class="ch-play__actions"><a class="ch-btn ch-btn--dark" href="https://stackblitz.com/github/${escapeHtml(repo)}" target="_blank" rel="noopener">Ouvrir le projet dans StackBlitz</a></div></section>`;
  }
  const runnable = RUNTIMES.includes(lang);
  const parts = body.split(/^---$/m);
  const setup = parts.length > 1 ? parts[0].trim() : '';
  const code = parts.length > 1 ? parts.slice(1).join('---').trim() : body;
  if (PREVIEWS.includes(lang)) {
    return `<section class="ch-play ch-play--preview" data-lang="${lang}" aria-label="Bac à sable">
    <div class="ch-play__head"><p class="ch-label">${icon('terminal')}À TOI DE JOUER</p><span>${inline(data.instructions || '')}</span></div>
    ${setup ? `<details class="ch-play__setup"><summary>${icon('chevron')}<span>${SETUP_LABEL[lang]}</span></summary><pre class="ch-play__hl-static"><code>${colorize(setup, SETUP_LANG[lang] || lang) ?? escapeHtml(setup)}</code></pre></details>` : ''}
    <div class="ch-play__body">
      <div class="ch-play__editor"><pre class="ch-play__hl" aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code ${lang === 'dom' ? 'JavaScript' : lang.toUpperCase()} à modifier">${escapeHtml(code)}</textarea></div>
      <div class="ch-play__preview"><span class="ch-label">APERÇU</span><iframe sandbox="allow-scripts allow-forms" allow="geolocation" title="Aperçu du résultat" loading="lazy"></iframe></div>
    </div>
    <div class="ch-play__actions"><span>${lang === 'dom' ? 'Ton script s\'exécute sur la page à chaque modification.' : 'L\'aperçu se met à jour pendant que tu tapes.'}</span><button type="button" class="ch-btn ch-btn--ghost" data-reset>Réinitialiser</button></div>
  </section>`;
  }
  return `<section class="ch-play" data-lang="${lang}" aria-label="Bac à sable">
    <div class="ch-play__head"><p class="ch-label">${icon('terminal')}À TOI DE JOUER</p><span>${inline(data.instructions || '')}</span></div>
    ${setup ? `<details class="ch-play__setup"><summary>${icon('chevron')}<span>${SETUP_LABEL[lang] || SETUP_LABEL.js}</span></summary><pre class="ch-play__hl-static"><code>${colorize(setup, lang === 'html' ? 'css' : lang === 'css' ? 'html' : lang) ?? escapeHtml(setup)}</code></pre></details>` : ''}
    <div class="ch-play__body">
      <div class="ch-play__editor"><pre class="ch-play__hl" aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code à modifier">${escapeHtml(code)}</textarea></div>
      <div class="ch-play__console" role="log" aria-live="polite" aria-label="Console"><span class="ch-label">CONSOLE</span></div>
    </div>
    <div class="ch-play__actions">${runnable
      ? `<button type="button" class="ch-btn ch-btn--dark" data-run>${icon('play')}Exécuter</button><button type="button" class="ch-btn ch-btn--ghost" data-reset>Réinitialiser</button>`
      : `<span>Exécution ${escapeHtml(lang)} dans le navigateur : bientôt disponible.</span>`}</div>
  </section>`;
}

// ---------- Onglets par système (Windows, Mac, Linux) ----------
// Le système choisi vaut pour tous les groupes de la page et reste mémorisé (localStorage) ; à la première visite,
// il est deviné d'après le navigateur. Un téléphone ou une tablette ne devine rien : le premier onglet s'affiche.
const OS_KEY = 'ml-chapters:os';
const OS_LABELS = { windows: 'Windows', mac: 'Mac', linux: 'Linux' };
let currentOs = '';
// La date du jour en heure locale, au format des attributs data-date (AAAA-MM-JJ).
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const osList = (value) => (value || '').toLowerCase().split(/\s+/).filter(Boolean);
function osLabel(panel) {
  if (panel.dataset.label) return panel.dataset.label;
  const names = osList(panel.dataset.os).map((os) => OS_LABELS[os] || os);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names.at(-1)}` : names[0] || 'Autre';
}
function detectOs() {
  const ua = `${navigator.userAgentData?.platform || ''} ${navigator.platform || ''} ${navigator.userAgent || ''}`;
  if (/android|iphone|ipad|ipod|cros/i.test(ua) || navigator.userAgentData?.mobile) return '';
  if (/windows|win32|win64/i.test(ua)) return 'windows';
  if (/mac/i.test(ua)) return 'mac';
  if (/linux|x11/i.test(ua)) return 'linux';
  return '';
}
function preferredOs() {
  let saved = '';
  try { saved = localStorage.getItem(OS_KEY) || ''; } catch { saved = ''; }
  return saved || detectOs();
}
// Affiche le système os dans chaque groupe qui a un panneau pour lui ; un groupe qui n'en a pas garde son panneau
// (ou montre le premier). Le groupe cliqué (only) prend l'onglet cliqué (onlyTab), même s'il couvre plusieurs systèmes.
function showOs(os, only, onlyTab) {
  currentOs = os || currentOs;
  for (const group of document.querySelectorAll('.ch-os.is-ready')) {
    const tabs = [...group.querySelectorAll(':scope > .ch-os__tabs > [role="tab"]')];
    const pick = (group === only && onlyTab) || tabs.find((t) => osList(t.dataset.os).includes(os))
      || tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    for (const t of tabs) {
      const on = t === pick;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
  }
}
// Un lien vers une ancre cachée dans un panneau (#…) ouvre d'abord ce panneau (onglets par système ou génériques).
function revealTarget() {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  const panel = target?.closest('.ch-os__panel[hidden], .ch-tabs-panels__panel[hidden]');
  if (!panel) return;
  const tab = document.getElementById(panel.getAttribute('aria-labelledby'));
  if (panel.classList.contains('ch-tabs-panels__panel')) selectPanelTab(tab);
  else {
    const oses = osList(tab.dataset.os);
    showOs(oses.includes(currentOs) ? currentOs : oses[0], panel.closest('.ch-os'), tab);
  }
  target.scrollIntoView();
}
window.addEventListener('hashchange', revealTarget);

// ---------- Transformation ----------

if (main) {
  // Erreur fréquente : un bloc {: .bad} suivi d'un bloc {: .good}.
  for (const bad of blocks().filter((b) => b.classList.contains('bad'))) {
    const good = isBlock(bad.nextElementSibling) && bad.nextElementSibling.classList.contains('good') ? bad.nextElementSibling : null;
    const lang = langOf(bad);
    const wrap = el(`<div class="ch-mistake"></div>`);
    wrap.innerHTML = `<div><div class="ch-mistake__head ch-mistake__head--bad">${icon('x')}Ne fais pas</div>${codeBox(rawOf(bad), { lang, html: htmlOf(bad) })}</div>`
      + (good ? `<div><div class="ch-mistake__head ch-mistake__head--good">${icon('check')}Fais plutôt</div>${codeBox(rawOf(good), { lang, html: htmlOf(good) })}</div>` : '');
    const label = el(`<p class="ch-label" style="color:var(--erreur-texte)">${icon('bug')}ERREUR FRÉQUENTE</p>`);
    const intro = bad.previousElementSibling;
    (intro && intro.tagName === 'P' ? intro : bad).before(label);
    bad.before(wrap); bad.remove(); good?.remove();
  }

  // Onglets : blocs de code successifs portant un attribut tab="…".
  for (const first of blocks().filter((b) => b.hasAttribute('tab'))) {
    if (!first.isConnected || first.previousElementSibling?.hasAttribute('tab')) continue;
    const group = [first]; let n = first.nextElementSibling;
    while (n && n.hasAttribute('tab')) { group.push(n); n = n.nextElementSibling; }
    const uid = Math.random().toString(36).slice(2, 8);
    const tabs = el(`<div class="ch-tabs"><div role="tablist" aria-label="Variantes"></div></div>`);
    group.forEach((d, i) => {
      const id = `tab-${uid}-${i}`;
      tabs.firstElementChild.insertAdjacentHTML('beforeend', `<button role="tab" id="${id}" aria-controls="${id}-p" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${escapeHtml(d.getAttribute('tab'))}</button>`);
      tabs.insertAdjacentHTML('beforeend', `<div role="tabpanel" id="${id}-p" aria-labelledby="${id}"${i ? ' hidden' : ''}>${codeBox(rawOf(d), { lang: langOf(d), file: d.getAttribute('file') || '', html: htmlOf(d) })}</div>`);
    });
    first.before(tabs); group.forEach((d) => d.remove());
  }

  // Onglets à panneaux, deux variantes qui partagent la même construction (Markdown libre dans chaque panneau ;
  // sans JavaScript et à l'impression, tous les panneaux s'affichent, chacun avec son titre) :
  // - par système : <div class="ch-os" markdown="1">, puis un <div class="ch-os__panel" data-os="windows" markdown="1">
  //   par système (windows, mac, linux ; plusieurs séparés par une espace : data-os="mac linux") ;
  // - génériques : <div class="ch-tabs-panels" markdown="1">, puis un <div class="ch-tabs-panels__panel" data-label="Lundi"
  //   markdown="1"> par onglet ; data-date="AAAA-MM-JJ" (facultatif) ouvre d'office le panneau du jour, sinon le premier.
  const panelGroups = [
    { group: '.ch-os', prefix: 'os', label: osLabel, aria: () => 'Ton système' },
    { group: '.ch-tabs-panels', prefix: 'tp', label: (p, i) => p.dataset.label || `Onglet ${i + 1}`, aria: (g) => g.dataset.label || 'Onglets' },
  ];
  for (const kind of panelGroups) {
    const base = kind.group.slice(1);
    for (const group of main.querySelectorAll(kind.group)) {
      const panels = [...group.children].filter((p) => p.classList.contains(`${base}__panel`));
      if (!panels.length) continue;
      const uid = Math.random().toString(36).slice(2, 8);
      const list = el(`<div class="${base}__tabs" role="tablist" aria-label="${escapeHtml(kind.aria(group))}"></div>`);
      panels.forEach((p, i) => {
        const id = `${kind.prefix}-${uid}-${i}`;
        const label = kind.label(p, i);
        const os = p.dataset.os ? ` data-os="${escapeHtml(p.dataset.os)}"` : '';
        list.insertAdjacentHTML('beforeend', `<button type="button" role="tab" id="${id}" aria-controls="${id}-p" aria-selected="false" tabindex="-1"${os}>${escapeHtml(label)}</button>`);
        Object.assign(p, { id: `${id}-p`, hidden: true });
        p.dataset.label = label;
        p.setAttribute('role', 'tabpanel');
        p.setAttribute('aria-labelledby', id);
      });
      group.prepend(list);
      group.classList.add('is-ready');
      if (kind.prefix === 'tp') {
        const today = localDate();
        const pick = panels.find((p) => p.dataset.date === today) || panels[0];
        selectPanelTab(document.getElementById(pick.getAttribute('aria-labelledby')), false);
      }
    }
  }
  if (main.querySelector('.ch-os.is-ready')) showOs(preferredOs());
  if (main.querySelector('.ch-os.is-ready, .ch-tabs-panels.is-ready')) revealTarget();

  // Indices et solution successifs : regroupés dans une même liste de dépliants.
  for (const div of blocks()) {
    const lang = langOf(div);
    if (lang !== 'hint' && lang !== 'solution') continue;
    if (!div.isConnected) continue;
    let group = div.previousElementSibling?.classList.contains('ch-hints') ? div.previousElementSibling : null;
    if (!group) { group = el('<div class="ch-hints"></div>'); div.before(group); }
    const count = group.querySelectorAll('details:not(.ch-solution)').length + 1;
    const summary = lang === 'hint' ? `<b>Indice ${count}</b>` : '<b>Voir la solution</b>';
    group.insertAdjacentHTML('beforeend', `<details${lang === 'solution' ? ' class="ch-solution"' : ''}><summary>${icon('chevron')}<span>${summary}</span></summary><div>${blockText(rawOf(div))}</div></details>`);
    div.remove();
  }

  // Un indice seul (dans une section) n'a pas de numéro.
  main.querySelectorAll('.ch-hints').forEach((g) => {
    const hints = g.querySelectorAll('details:not(.ch-solution)');
    if (hints.length === 1) hints[0].querySelector('summary b').textContent = 'Indice';
  });

  // Les autres blocs.
  for (const div of blocks()) {
    const lang = langOf(div);
    let html = null;
    if (handlers[lang]) html = handlers[lang](div);
    else if (lang === 'playground') html = playground(div);
    else html = codeBox(rawOf(div), { lang, file: div.getAttribute('file') || '', highlight: div.getAttribute('highlight') || '', html: htmlOf(div) });
    div.replaceWith(el(html));
  }

  // Images seules dans leur paragraphe : figure cliquable (ouvre en grand). Les photos, captures et GIF
  // prennent un cadre de photo ; les schémas SVG restent à plat, ils font partie de la page.
  // Avec un titre (![alt](src "titre")), la légende affiche le titre.
  for (const img of main.querySelectorAll('p > img:only-child')) {
    const src = img.getAttribute('src');
    const isPhoto = !/\.svg(\?|$)/i.test(src);
    const link = `<a href="${escapeHtml(src)}" target="_blank" rel="noopener">ouvrir en grand<span class="visually-hidden"> (nouvel onglet)</span></a>`;
    const caption = img.title ? `<figcaption>${escapeHtml(img.title)} · ${link}</figcaption>` : '';
    const fig = el(`<figure class="ch-figure${isPhoto ? ' ch-figure--photo' : ''}"><a href="${escapeHtml(src)}" target="_blank" rel="noopener" class="ch-figure__open"${img.title ? ' tabindex="-1"' : ''}></a>${caption}</figure>`);
    img.parentElement.replaceWith(fig); fig.querySelector('.ch-figure__open').append(img); img.removeAttribute('title');
  }

  // Notes en marge (grand écran) : une note « À savoir » ou « Le savais-tu ? » qui suit un paragraphe ou une liste
  // remonte juste avant lui, pour flotter dans la marge à sa hauteur (CSS, min-width: 1280px). Une note qui suit
  // un bloc pleine largeur (code, bac à sable…) reste dans le texte : la marge y est occupée.
  // Une note suivie d'une autre note ou d'un bloc qui passe sous la marge (titre, liste de chapitres, code…)
  // reste aussi dans le texte : sinon ce bloc descend sous la note et laisse un grand vide dans la colonne.
  if (window.matchMedia('(min-width: 1280px)').matches) {
    const clearing = 'h1, h2, .ch-side, .ch-code, .ch-fill, .ch-mistake, .ch-tabs, .ch-os, .ch-tabs-panels, .ch-play, .ch-brief, .ch-chapters, .ch-mission, .ch-hints, .ch-quiz, figure, table, .ch-warning, .ch-tip, .chapter-resources';
    for (const note of main.querySelectorAll(':scope > .ch-side')) {
      const prev = note.previousElementSibling;
      const next = note.nextElementSibling;
      if (next && next.matches(clearing)) continue;
      if (prev && ['P', 'UL', 'OL'].includes(prev.tagName)) { prev.before(note); note.classList.add('is-margin'); }
    }
  }

  // Sommaire : titres h2 (la mission en dernier, en orange).
  const toc = document.querySelector('[data-toc]');
  if (toc) {
    let n = 0;
    // Un h1 dans le texte est une partie (ateliers) : il s'affiche comme intertitre du sommaire et la numérotation repart à 1.
    for (const h of main.querySelectorAll(':scope > h1, h2')) {
      if (!h.id) h.id = h.textContent.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');
      if (h.tagName === 'H1') { n = 0; toc.insertAdjacentHTML('beforeend', `<li class="chapter-toc__part">${escapeHtml(h.textContent.trim())}</li>`); continue; }
      const isMission = !!h.closest('.ch-mission');
      const numbered = !h.classList.contains('no-number') && !isMission;
      if (numbered) n++;
      toc.insertAdjacentHTML('beforeend', `<li><a href="#${h.id}"${isMission ? ' class="is-mission"' : ''}>${numbered ? `${n}. ` : ''}${escapeHtml(isMission ? 'Ta mission' : h.textContent.trim())}</a></li>`);
    }
    const links = [...toc.querySelectorAll('a')];
    const heads = [...main.querySelectorAll('h2')];
    let ticking = false;
    // Section en cours : la dernière dont le titre est passé sous le haut de l'écran (140 px de marge).
    // Après un clic dans le sommaire, la section cliquée reste active jusqu'au prochain défilement de l'utilisateur.
    let clicked = null;
    const marker = el('<li class="chapter-toc__marker" aria-hidden="true"></li>');
    toc.append(marker);
    // Le navigateur encode les accents de l'ancre (#v%C3%A9rifie…) alors que kramdown les garde dans l'id du titre (vérifie…) : on compare décodé.
    const target = (a) => decodeURIComponent(a.hash.slice(1));
    const mark = (id) => links.forEach((a) => {
      const on = target(a) === id;
      a.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) { marker.style.transform = `translateY(${a.parentElement.offsetTop}px)`; marker.style.height = `${a.offsetHeight}px`; marker.classList.add('is-visible'); }
    });
    const update = () => {
      ticking = false;
      if (clicked) return;
      let current = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top <= 140) current = h;
      if (current) mark(current.id);
    };
    toc.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return;
      clicked = target(a); mark(clicked);
    });
    ['wheel', 'touchmove', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { clicked = null; }, { passive: true }));
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
}

// ---------- Interactions ----------

document.addEventListener('click', (e) => {
  const copy = e.target.closest('.ch-copy');
  if (copy) {
    const box = copy.closest('.ch-code');
    const lines = [...box.querySelectorAll('.line')];
    // Terminal : seulement les commandes (lignes « $ », ou « > » dans un bloc console), sans le prompt ni les lignes de résultat.
    // Une commande qui finit par \ (ou ` en PowerShell) garde sa ligne suivante.
    const cmds = [];
    if (box.classList.contains('ch-code--terminal')) {
      lines.forEach((l, i) => {
        const prev = cmds.length && cmds[cmds.length - 1].i === i - 1 && /[\\`]\s*$/.test(cmds[cmds.length - 1].text);
        if (l.classList.contains('prompt-line')) cmds.push({ i, text: l.textContent.replace(/^[$>]\s?/, '') });
        else if (prev) cmds.push({ i, text: l.textContent });
      });
    }
    const text = cmds.length
      ? cmds.map((c) => c.text).join('\n')
      : lines.map((l) => l.textContent.replace(/^\$/, '').trim() === '' ? '' : l.textContent).join('\n');
    navigator.clipboard?.writeText(text); copy.textContent = 'Copié !'; copy.classList.add('is-copied'); setTimeout(() => { copy.textContent = 'Copier'; copy.classList.remove('is-copied'); }, 2000);
  }
  const play = e.target.closest('.ch-video__play');
  if (play) {
    const fig = play.closest('.ch-video');
    if (fig.dataset.video) play.parentElement.insertAdjacentHTML('beforeend', `<iframe src="https://www.youtube-nocookie.com/embed/${fig.dataset.video}?autoplay=1" title="${escapeHtml(play.getAttribute('aria-label'))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`);
    else window.open(fig.dataset.url, '_blank', 'noopener');
  }
  const run = e.target.closest('[data-run]');
  if (run) { const p = run.closest('.ch-play'); if (p.dataset.lang === 'js') runJs(p); else runInWorker(p); }
  const reset = e.target.closest('[data-reset]');
  if (reset) { const p = reset.closest('.ch-play'); p._store = {}; p.querySelector('textarea').value = p.querySelector('textarea').defaultValue; paintEditor(p); if (p.classList.contains('ch-play--preview')) renderPreview(p); else clearConsole(p); }
  const tab = e.target.closest('[role="tab"]');
  if (tab) selectTab(tab);
});

document.addEventListener('keydown', (e) => {
  const tab = e.target.closest?.('[role="tab"]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const tabs = [...tab.parentElement.children];
  const i = tabs.indexOf(tab);
  const next = { ArrowRight: tabs[(i + 1) % tabs.length], ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], Home: tabs[0], End: tabs.at(-1) }[e.key];
  selectTab(next); next.focus();
});

// Onglets par système : un clic choisit le système pour tous les groupes de la page, sans faire sauter la lecture
// (les groupes au-dessus changent de hauteur : on garde l'onglet cliqué à la même place à l'écran).
function selectOsTab(tab) {
  const wanted = osList(tab.dataset.os);
  const os = wanted.includes(currentOs) ? currentOs : wanted[0];
  if (!os) return;
  const top = tab.getBoundingClientRect().top;
  showOs(os, tab.closest('.ch-os'), tab);
  window.scrollBy({ top: tab.getBoundingClientRect().top - top, behavior: 'instant' });
  try { localStorage.setItem(OS_KEY, os); } catch { /* stockage indisponible : le choix vaut pour la page */ }
}

// Onglets génériques : un clic n'ouvre que son groupe, sans mémoire ni synchronisation ; même garde de défilement.
function selectPanelTab(tab, keepPlace = true) {
  const top = tab.getBoundingClientRect().top;
  for (const t of tab.parentElement.children) {
    const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  }
  if (keepPlace) window.scrollBy({ top: tab.getBoundingClientRect().top - top, behavior: 'instant' });
}

function selectTab(tab) {
  if (tab.parentElement.classList.contains('ch-os__tabs')) { selectOsTab(tab); return; }
  if (tab.parentElement.classList.contains('ch-tabs-panels__tabs')) { selectPanelTab(tab); return; }
  const list = tab.parentElement;
  for (const t of list.children) {
    const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  }
}

// Mission : cocher un critère fait avancer la barre de progression.
// Les cases cochées sont gardées dans le navigateur (localStorage), par page : l'apprenant qui part
// lire un chapitre ou ferme l'onglet retrouve sa progression en revenant.
const missionBoxes = (mission) => [...mission.querySelectorAll('.ch-mission__criteria input')];
const missionKey = (mission) => `ml-chapters:mission:${main?.dataset.chapterId || location.pathname}:${[...document.querySelectorAll('.ch-mission')].indexOf(mission)}`;
function missionProgress(mission) {
  const boxes = missionBoxes(mission);
  const done = boxes.filter((b) => b.checked).length;
  const bar = mission.querySelector('.ch-progress');
  if (!bar) return;
  bar.setAttribute('aria-valuenow', done);
  bar.querySelector('span').style.width = `${(done / boxes.length) * 100}%`;
  bar.classList.toggle('is-done', done === boxes.length);
  mission.querySelector('.ch-progress__text').textContent = done === boxes.length
    ? `Tous les critères sont validés${mission.querySelector('.ch-mission__submit') ? ' : tu peux rendre ton chapitre' : ', bravo'} !`
    : `${done} critère${done > 1 ? 's' : ''} validé${done > 1 ? 's' : ''} sur ${boxes.length}`;
}
document.querySelectorAll('.ch-mission').forEach((mission) => {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(missionKey(mission)) || 'null'); } catch { saved = null; }
  const boxes = missionBoxes(mission);
  // Si les critères ont changé depuis (nombre différent), on repart de zéro plutôt que de cocher les mauvaises cases.
  if (Array.isArray(saved) && saved.length === boxes.length) {
    boxes.forEach((b, i) => { b.checked = !!saved[i]; });
    missionProgress(mission);
  }
});
document.addEventListener('change', (e) => {
  const box = e.target.closest('.ch-mission__criteria input');
  if (!box) return;
  const mission = box.closest('.ch-mission');
  missionProgress(mission);
  try { localStorage.setItem(missionKey(mission), JSON.stringify(missionBoxes(mission).map((b) => b.checked))); } catch { /* stockage indisponible : la progression vit le temps de la page */ }
  const li = box.closest('li');
  if (box.checked) { li.classList.remove('is-pop'); void li.offsetWidth; li.classList.add('is-pop'); }
});

// ---------- Pour t'aider : le chapitre s'ouvre à côté ----------
// Un clic sur une carte ```chapters ouvre le chapitre dans un panneau, par-dessus la page : on ne quitte pas
// l'étape en cours, et la fermer ramène exactement au même endroit. Le chapitre est chargé dans une iframe
// avec ?embed (sans bandeau ni rail) : ses bacs à sable, quiz et définitions marchent tels quels.
// Ctrl+clic, clic molette ou « Pleine page » : le lien normal, dans un nouvel onglet.
const EMBEDDED = new URLSearchParams(location.search).has('embed');
// Dans le panneau, un lien vers un autre site s'ouvre dans un nouvel onglet : beaucoup de sites (MDN…) refusent d'être affichés dans une iframe.
if (EMBEDDED) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (a && !a.target && new URL(a.href, location.href).origin !== location.origin) a.target = '_blank';
  });
}
if (!EMBEDDED && typeof HTMLDialogElement === 'function') {
  let drawer = null;
  const withParams = (href, embed) => {
    const url = new URL(href, location.href);
    const session = new URLSearchParams(location.search).get(main?.dataset.sessionParam || 'session');
    if (session) url.searchParams.set('session', session);
    if (embed) url.searchParams.set('embed', '1');
    return url.href;
  };
  const build = () => {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="ch-drawer" aria-labelledby="ch-drawer-title">
      <div class="ch-drawer__bar">
        <span class="ch-drawer__icon">${icon('book')}</span>
        <div class="ch-drawer__head"><p class="ch-label">POUR T'AIDER</p><p class="ch-drawer__title" id="ch-drawer-title"></p></div>
        <a class="ch-drawer__full" href="#" target="_blank" rel="noopener">Pleine page${icon('external')}<span class="visually-hidden"> (nouvel onglet)</span></a>
        <button type="button" class="ch-drawer__close" data-drawer-close>${icon('x')}<span>Revenir à l'étape</span></button>
      </div>
      <div class="ch-drawer__frame"><p class="ch-drawer__loading">Chargement du chapitre…</p><iframe title=""></iframe></div>
    </dialog>`);
    drawer = document.body.lastElementChild;
    drawer.addEventListener('click', (e) => {
      // Clic sur le fond assombri (hors du panneau) ou sur « Revenir » : on ferme.
      if (e.target === drawer || e.target.closest('[data-drawer-close]')) drawer.close();
    });
    // Le panneau ne remplace pas une étape de projet par un chapitre : le libellé dit d'où l'on vient.
    if (!document.body.classList.contains('is-project')) drawer.querySelector('[data-drawer-close] span').textContent = 'Revenir';
  };
  const open = (card) => {
    if (!drawer) build();
    const title = card.querySelector('.ch-chapters__title')?.textContent.trim() || '';
    const frame = drawer.querySelector('iframe');
    const src = withParams(card.href, true);
    drawer.querySelector('.ch-drawer__title').textContent = title;
    drawer.querySelector('.ch-drawer__full').href = withParams(card.href, false);
    frame.title = `Chapitre : ${title}`;
    // Même chapitre qu'avant : on garde l'iframe telle quelle, l'apprenant retrouve l'endroit où il en était.
    if (frame.dataset.src !== src) { frame.dataset.src = src; frame.src = src; }
    drawer.showModal();
    drawer.querySelector('[data-drawer-close]').focus();
  };
  document.addEventListener('click', (e) => {
    const card = e.target.closest('a.ch-chapters__card');
    if (!card || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(card);
  });
}

document.addEventListener('change', (e) => {
  const radio = e.target.closest('.ch-quiz input[type="radio"]');
  if (!radio) return;
  const fs = radio.closest('fieldset');
  fs.querySelectorAll('label').forEach((l) => { l.classList.remove('is-right', 'is-wrong'); l.querySelector('.ch-verdict')?.remove(); });
  const label = radio.closest('label'); const ok = label.dataset.ok === 'true';
  label.classList.add(ok ? 'is-right' : 'is-wrong', 'is-answered');
  // Bonne réponse : une simple coche (le texte reste pour les lecteurs d'écran), pour laisser la place à la réponse.
  label.insertAdjacentHTML('beforeend', ok
    ? `<b class="ch-verdict ch-verdict--ok">${icon('check')}<span class="visually-hidden">Bonne réponse</span></b>`
    : '<b class="ch-verdict">Pas tout à fait</b>');
  fs.querySelector('.ch-explain').innerHTML = ok ? inline(fs.dataset.explain || '') : 'Relis la partie concernée et réessaie.';
  // Le score retient la première réponse ; on peut ensuite réessayer autant qu'on veut.
  if (!fs.dataset.first) fs.dataset.first = ok ? 'right' : 'wrong';
  const quiz = fs.closest('.ch-quiz');
  if (quiz.classList.contains('is-stepper')) quizRender(quiz, false);
});

// ---------- Quiz : une question à la fois ----------
// Toutes les questions sont dans la page (impression, sans JavaScript) ; ici on n'en montre qu'une,
// avec Précédente / Suivante, puis un score (premières réponses) et la possibilité de revoir les questions ratées.
const quizSets = (quiz) => [...quiz.querySelectorAll('fieldset')];
function quizRender(quiz, focus) {
  const sets = quizSets(quiz);
  const order = quiz._order; const pos = quiz._pos;
  const current = sets[order[pos]];
  sets.forEach((fs) => fs.classList.toggle('is-off', fs !== current));
  current.querySelector('.ch-quiz__count').textContent = `${pos + 1} / ${order.length}`;
  const last = pos === order.length - 1;
  const answered = !!current.dataset.first;
  quiz.querySelector('[data-quiz-prev]').hidden = pos === 0;
  quiz.querySelector('[data-quiz-next]').innerHTML = last
    ? `Voir mon score${icon('arrow')}`
    : `${answered ? 'Question suivante' : 'Passer cette question'}${icon('arrow')}`;
  quiz.querySelectorAll('.ch-quiz__dots span').forEach((dot, i) => {
    const fs = sets[order[i]];
    dot.className = [i === pos ? 'is-current' : '', fs?.dataset.first ? `is-${fs.dataset.first}` : ''].join(' ').trim();
  });
  if (focus) {
    current.focus({ preventScroll: true });
    if (quiz.getBoundingClientRect().top < 0) quiz.scrollIntoView({ block: 'start' });
  }
}
function quizResult(quiz) {
  const sets = quizSets(quiz);
  const right = sets.filter((fs) => fs.dataset.first === 'right').length;
  const missed = sets.filter((fs) => fs.dataset.first !== 'right').length;
  const message = right === sets.length ? 'Tout juste du premier coup, bravo !'
    : right >= sets.length / 2 ? 'Pas mal ! Revois les questions ratées pour fixer les notions.'
    : 'Relis les parties concernées, puis revois les questions ratées : c\'est en cherchant qu\'on retient.';
  sets.forEach((fs) => fs.classList.add('is-off'));
  quiz.querySelector('.ch-quiz__nav').hidden = true;
  const box = quiz.querySelector('.ch-quiz__result');
  box.innerHTML = `<p class="ch-label">${icon('checks')}TON SCORE</p>
    <p class="ch-quiz__score"><strong>${right}</strong> / ${sets.length}</p>
    <p class="ch-quiz__message">${message}</p>
    <div class="ch-quiz__actions">
      ${missed ? `<button type="button" class="ch-btn ch-btn--dark" data-quiz-review>${icon('rotate')}Revoir ${missed > 1 ? `les ${missed} questions ratées` : 'la question ratée'}</button>` : ''}
      <button type="button" class="ch-btn ch-btn--ghost" data-quiz-restart>Tout recommencer</button>
    </div>`;
  box.hidden = false;
  box.focus({ preventScroll: true });
}
const quizClear = (fs) => {
  fs.querySelectorAll('input').forEach((i) => { i.checked = false; });
  fs.querySelectorAll('label').forEach((l) => { l.classList.remove('is-right', 'is-wrong', 'is-answered'); l.querySelector('.ch-verdict')?.remove(); });
  fs.querySelector('.ch-explain').innerHTML = '';
};
function quizStart(quiz, order) {
  quiz._order = order; quiz._pos = 0;
  quiz.querySelector('.ch-quiz__result').hidden = true;
  quiz.querySelector('.ch-quiz__nav').hidden = false;
  quiz.querySelector('.ch-quiz__dots').innerHTML = order.map(() => '<span></span>').join('');
}
document.querySelectorAll('.ch-quiz').forEach((quiz) => {
  const sets = quizSets(quiz);
  if (sets.length < 2) return;
  quiz.classList.add('is-stepper');
  sets.forEach((fs) => { fs.tabIndex = -1; });
  quiz.insertAdjacentHTML('beforeend', `<div class="ch-quiz__nav">
      <button type="button" class="ch-btn ch-btn--ghost" data-quiz-prev>${icon('chevron-left')}Précédente</button>
      <span class="ch-quiz__dots" aria-hidden="true"></span>
      <button type="button" class="ch-btn ch-btn--dark" data-quiz-next></button>
    </div>
    <div class="ch-quiz__result" tabindex="-1" role="status" hidden></div>`);
  quizStart(quiz, sets.map((_, i) => i));
  quizRender(quiz, false);
});
document.addEventListener('click', (e) => {
  const quiz = e.target.closest('.ch-quiz.is-stepper'); if (!quiz) return;
  if (e.target.closest('[data-quiz-prev]')) { quiz._pos = Math.max(0, quiz._pos - 1); quizRender(quiz, true); }
  else if (e.target.closest('[data-quiz-next]')) {
    if (quiz._pos === quiz._order.length - 1) quizResult(quiz);
    else { quiz._pos += 1; quizRender(quiz, true); }
  } else if (e.target.closest('[data-quiz-review]')) {
    const sets = quizSets(quiz);
    const missed = sets.map((fs, i) => (fs.dataset.first === 'right' ? -1 : i)).filter((i) => i >= 0);
    // Une nouvelle chance : la réponse de la révision compte, comme si c'était la première.
    missed.forEach((i) => { quizClear(sets[i]); delete sets[i].dataset.first; });
    quizStart(quiz, missed); quizRender(quiz, true);
  } else if (e.target.closest('[data-quiz-restart]')) {
    const sets = quizSets(quiz);
    sets.forEach((fs) => { quizClear(fs); delete fs.dataset.first; });
    quizStart(quiz, sets.map((_, i) => i)); quizRender(quiz, true);
  }
});

const clearConsole = (p) => p.querySelectorAll('.ch-play__console > :not(.ch-label)').forEach((n) => n.remove());

// Exécute le JavaScript dans une iframe isolée (sandbox), sans accès à la page.
// localStorage dans un bac à sable : l'iframe isolée n'y a pas droit (origine opaque), on le remplace par un stockage
// en mémoire, propre à chaque bac à sable. Il survit d'une exécution à l'autre, comme après un rechargement de page,
// et « Réinitialiser » le vide. Les données remontent à la page par postMessage.
const storeOf = (p) => {
  if (!p.dataset.store) p.dataset.store = Math.random().toString(36).slice(2);
  p._store ??= {};
  return p._store;
};
const storageShim = (channel, store) => `<script>(() => {
  const data = ${JSON.stringify(store).replace(/</g, '\\u003c')};
  const sync = () => parent.postMessage({ storage: ${JSON.stringify(channel)}, data }, '*');
  const has = (k) => Object.prototype.hasOwnProperty.call(data, k);
  const storage = {
    getItem: (k) => (has(String(k)) ? data[String(k)] : null),
    setItem: (k, v) => { data[String(k)] = String(v); sync(); },
    removeItem: (k) => { delete data[String(k)]; sync(); },
    clear: () => { Object.keys(data).forEach((k) => delete data[k]); sync(); },
    key: (i) => Object.keys(data)[i] ?? null,
    get length() { return Object.keys(data).length; },
  };
  try { Object.defineProperty(window, 'localStorage', { value: storage, configurable: true }); } catch (e) {}
})();<\/script>`;
window.addEventListener('message', (ev) => {
  const channel = ev.data?.storage; if (!channel || ev.data.id) return;
  const p = [...document.querySelectorAll('.ch-play[data-store]')].find((n) => n.dataset.store === channel);
  const frame = p?.querySelector('.ch-play__preview iframe');
  if (frame && ev.source === frame.contentWindow) p._store = ev.data.data;
});

// JavaScript : le code s'exécute dans une iframe isolée, comme une fonction async (await permis).
// La console reste ouverte tant qu'il reste un minuteur ou une requête en cours, au plus 10 secondes.
function runJs(p) {
  clearConsole(p);
  p._stopRun?.();
  const out = p.querySelector('.ch-play__console');
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts'); frame.setAttribute('allow', 'geolocation'); frame.hidden = true;
  const id = Math.random().toString(36).slice(2);
  let limit = null;
  const stop = (message) => {
    window.removeEventListener('message', listener); clearTimeout(limit); frame.remove(); p._stopRun = null;
    if (message) out.insertAdjacentHTML('beforeend', `<span class="err">${escapeHtml(message)}</span>`);
  };
  const listener = (ev) => {
    if (ev.source !== frame.contentWindow) return;
    if (ev.data?.storage === id) { p._store = ev.data.data; return; }
    if (ev.data?.id !== id) return;
    if (ev.data.done) { stop(); return; }
    out.insertAdjacentHTML('beforeend', `<span class="${ev.data.error ? 'err' : 'out'}">${escapeHtml(ev.data.text)}</span>`);
  };
  window.addEventListener('message', listener);
  p._stopRun = stop;
  limit = setTimeout(() => stop('Arrêté au bout de 10 secondes : un minuteur qui tourne encore, ou une requête trop longue ?'), 10000);
  const code = JSON.stringify(`${setupOf(p)}\n${p.querySelector('textarea').value}`);
  frame.srcdoc = `${storageShim(id, storeOf(p))}<script>
    const ID = ${JSON.stringify(id)};
    const send = (text, error) => parent.postMessage({ id: ID, text, error }, '*');
    const fmt = (v) => typeof v === 'string' ? v : (() => { try { return JSON.stringify(v); } catch { return String(v); } })();
    console.log = console.info = console.table = (...a) => send(a.map(fmt).join(' '));
    console.error = console.warn = (...a) => send(a.map(fmt).join(' '), true);
    const errorText = (e) => (e && e.name ? e.name + ' : ' + e.message : String(e));
    // Le travail en attente : minuteurs et requêtes. L'exécution est finie quand il n'en reste plus.
    const st = setTimeout, ct = clearTimeout, si = setInterval, ci = clearInterval, nativeFetch = fetch;
    const live = new Set(); let busy = 0; let mainDone = false; let idle = null;
    const settle = () => { ct(idle); if (mainDone && !live.size && !busy) idle = st(() => parent.postMessage({ id: ID, done: true }, '*'), 50); };
    window.setTimeout = (fn, ms, ...a) => { const t = st(() => { live.delete(t); try { fn(...a); } finally { settle(); } }, ms); live.add(t); return t; };
    window.clearTimeout = (t) => { live.delete(t); ct(t); settle(); };
    window.setInterval = (fn, ms, ...a) => { const t = si(fn, ms, ...a); live.add(t); return t; };
    window.clearInterval = (t) => { live.delete(t); ci(t); settle(); };
    const track = (promise) => { busy++; return promise.finally(() => { busy--; st(settle, 0); }); };
    window.fetch = (...a) => track(nativeFetch(...a));
    // An open WebSocket is pending work until it closes (the 10 s limit still applies).
    if (window.WebSocket) {
      const NativeSocket = WebSocket;
      window.WebSocket = class extends NativeSocket {
        constructor(...a) { super(...a); busy++; let open = true; const end = () => { if (open) { open = false; busy--; st(settle, 0); } }; this.addEventListener('close', end); this.addEventListener('error', end); }
      };
    }
    // Geolocation answers later too: wait for it like a request.
    if (navigator.geolocation) {
      const geo = navigator.geolocation, nativeGet = geo.getCurrentPosition.bind(geo);
      geo.getCurrentPosition = (ok, ko, options) => { busy++; const done = (fn) => (v) => { busy--; try { fn && fn(v); } finally { st(settle, 0); } }; nativeGet(done(ok), done(ko), options); };
    }
    for (const m of ['json', 'text', 'blob']) { const native = Response.prototype[m]; Response.prototype[m] = function () { return track(native.call(this)); }; }
    window.addEventListener('error', (e) => { e.preventDefault(); send(e.error ? errorText(e.error) : e.message, true); });
    window.addEventListener('unhandledrejection', (e) => { e.preventDefault(); send(errorText(e.reason), true); settle(); });
    const AsyncFunction = (async () => {}).constructor;
    (async () => {
      try { await new AsyncFunction(${code})(); } catch (e) { send(errorText(e), true); }
      mainDone = true; settle();
    })();
  <\/script>`;
  document.body.append(frame);
}

// Coloration pendant la frappe : la zone de texte est transparente, posée sur un bloc coloré qui la suit.
const paintEditor = (p) => {
  const area = p.querySelector('.ch-play__editor textarea'); const layer = p.querySelector('.ch-play__hl code');
  if (!area || !layer) return;
  const text = area.value.endsWith('\n') ? `${area.value} ` : area.value;
  layer.innerHTML = colorize(text, p.dataset.lang === 'dom' ? 'js' : p.dataset.lang) ?? escapeHtml(text);
  area.style.height = 'auto'; area.style.height = `${area.scrollHeight}px`;
  layer.parentElement.scrollTop = area.scrollTop; layer.parentElement.scrollLeft = area.scrollLeft;
};
document.querySelectorAll('.ch-play').forEach((p) => {
  const area = p.querySelector('.ch-play__editor textarea'); if (!area) return;
  paintEditor(p);
  area.addEventListener('input', () => paintEditor(p));
  area.addEventListener('scroll', () => { const pre = p.querySelector('.ch-play__hl'); pre.scrollTop = area.scrollTop; pre.scrollLeft = area.scrollLeft; });
});

const setupOf = (p) => p.querySelector('.ch-play__setup code')?.textContent ?? '';

// Dans l'aperçu, un lien ne quitte pas la page : une ancre défile jusqu'à sa cible, un autre lien affiche où il mène.
// Un formulaire ne part pas non plus : après la validation du navigateur, l'aperçu affiche les données qu'il enverrait.
// (Sans script, une ancre ne marche pas dans une iframe srcdoc isolée, et un lien externe chargerait le site dans l'aperçu.)
// window.scrollTo plutôt que scrollIntoView, qui ferait aussi défiler la page du chapitre.
const PREVIEW_LINKS = `<script>document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]'); if (!a) return; e.preventDefault();
  const href = a.getAttribute('href');
  if (href.startsWith('#')) { const t = href === '#' ? document.body : document.getElementById(decodeURIComponent(href.slice(1))); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' }); return; }
  document.querySelector('.ch-link-toast')?.remove();
  const n = document.createElement('div'); n.className = 'ch-link-toast';
  n.textContent = 'Ce lien mène vers « ' + href + ' ». Dans l’aperçu, les liens ne quittent pas la page.';
  n.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;padding:8px 12px;border-radius:6px;background:#1F2A44;color:#fff;font:14px/1.4 system-ui,sans-serif';
  document.body.append(n); setTimeout(() => n.remove(), 3000);
});
document.addEventListener('submit', (e) => {
  // Le script de l'apprenant a déjà bloqué l'envoi (preventDefault) : rien à signaler.
  if (e.defaultPrevented) return;
  e.preventDefault();
  const pairs = [...new FormData(e.target)].map(([k, v]) => k + ' = ' + (v instanceof File ? v.name : v));
  document.querySelector('.ch-link-toast')?.remove();
  const n = document.createElement('div'); n.className = 'ch-link-toast';
  n.textContent = pairs.length ? 'Le formulaire enverrait : ' + pairs.join(' ; ') : 'Le formulaire n\u2019enverrait rien : donne un attribut name à chaque champ.';
  n.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;padding:8px 12px;border-radius:6px;background:#1F2A44;color:#fff;font:14px/1.4 system-ui,sans-serif';
  document.body.append(n); setTimeout(() => n.remove(), 6000);
});<\/script>`;

// Aperçu HTML ou CSS : le code (et le code préparé) dans une iframe isolée, sans script.
// <base> : un chemin images/… écrit par l'apprenant pointe vers le dossier du chapitre.
const renderPreview = (p) => {
  const frame = p.querySelector('.ch-play__preview iframe'); if (!frame) return;
  const code = p.querySelector('textarea').value; const setup = setupOf(p);
  const dom = p.dataset.lang === 'dom';
  const [html, css] = p.dataset.lang === 'css' ? [setup, code] : dom ? [setup, ''] : [code, setup];
  // DOM : le script de l'apprenant s'exécute après le HTML ; une erreur s'affiche en bas de l'aperçu.
  const script = dom ? `<script>const showError = (m) => { const b = document.createElement('p'); b.textContent = 'Erreur : ' + m; b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;margin:0;padding:8px 12px;background:#4A2533;color:#F5B5B5;font:14px/1.4 ui-monospace,monospace'; document.body.append(b); }; window.addEventListener('error', (e) => showError(e.message)); window.addEventListener('unhandledrejection', (e) => showError(e.reason && e.reason.message ? e.reason.message : String(e.reason)));<\/script><script>${code.replace(/<\/script/gi, '<\\/script')}<\/script>` : '';
  frame.srcdoc = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><base href="${new URL(chapterDir || './', location.href).href}"><style>body{font-family:system-ui,sans-serif;margin:16px;line-height:1.5}img{max-width:100%}</style><style>${css}</style>${dom ? (storeOf(p), storageShim(p.dataset.store, p._store)) : ''}</head><body>${html}${script}${PREVIEW_LINKS}</body></html>`;
};
document.querySelectorAll('.ch-play--preview').forEach((p) => {
  renderPreview(p);
  let timer = null;
  p.querySelector('textarea').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => renderPreview(p), p.dataset.lang === 'dom' ? 800 : 300); });
});
const print = (p, cls, text) => p.querySelector('.ch-play__console').insertAdjacentHTML('beforeend', `<span class="${cls}">${escapeHtml(text)}</span>`);

// Python et SQL : un worker par langage, créé au premier clic et gardé pour la page.
// Le moteur se télécharge une seule fois (le navigateur le garde ensuite en cache).
const WORKERS = {
  python: { file: 'python.js', type: 'module', loading: 'Chargement de Python, une seule fois (environ 10 Mo)…' },
  sql: { file: 'sql.js', type: 'classic', loading: 'Chargement de SQLite, une seule fois…' },
};
const running = {};
const TIME_LIMIT = 10000;

function workerFor(lang) {
  const conf = WORKERS[lang];
  if (!conf.worker) {
    const url = new URL(`./workers/${conf.file}`, import.meta.url);
    url.search = new URL(import.meta.url).search;
    conf.worker = new Worker(url, { type: conf.type });
    conf.ready = false;
    conf.worker.onmessage = ({ data }) => running[lang]?.(data);
    conf.worker.onerror = () => {
      conf.worker.terminate(); conf.worker = null;
      running[lang]?.({ type: 'err', text: `Impossible de charger le moteur ${lang}. Vérifie ta connexion, puis réessaie.` });
      running[lang]?.({ type: 'done' });
    };
  }
  return conf;
}

function runInWorker(p) {
  const lang = p.dataset.lang;
  const button = p.querySelector('[data-run]');
  clearConsole(p);
  const conf = workerFor(lang);
  if (!conf.ready) print(p, 'info', conf.loading);
  button.disabled = true;
  const id = Math.random().toString(36).slice(2);
  let timer = null;
  const stop = () => { clearTimeout(timer); delete running[lang]; button.disabled = false; };
  const startTimer = () => {
    timer = setTimeout(() => {
      conf.worker.terminate(); conf.worker = null;
      print(p, 'err', `Arrêté au bout de ${TIME_LIMIT / 1000} secondes : une boucle qui ne se termine jamais ?`);
      stop();
    }, TIME_LIMIT);
  };
  running[lang] = (data) => {
    if (data.id && data.id !== id) return;
    if (data.type === 'ready') { if (!conf.ready) { conf.ready = true; p.querySelector('.ch-play__console .info')?.remove(); } startTimer(); }
    else if (data.type === 'out' || data.type === 'err') print(p, data.type, data.text);
    else if (data.type === 'table') p.querySelector('.ch-play__console').insertAdjacentHTML('beforeend', tableHtml(data));
    else if (data.type === 'done') stop();
  };
  conf.worker.postMessage({ id, setup: setupOf(p), code: p.querySelector('textarea').value });
}

const tableHtml = ({ columns, rows }) => `<div class="ch-play__table"><table>
  <thead><tr>${columns.map((c) => `<th scope="col">${escapeHtml(String(c))}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${r.map((v) => `<td>${v === null ? '<i>NULL</i>' : escapeHtml(String(v))}</td>`).join('')}</tr>`).join('')}</tbody>
</table><span class="ch-label">${rows.length} ligne(s)</span></div>`;

// Impression : ouvrir indices et solution, puis les refermer.
let openedForPrint = [];
window.addEventListener('beforeprint', () => { openedForPrint = [...document.querySelectorAll('details:not([open])')]; openedForPrint.forEach((d) => { d.open = true; }); });
window.addEventListener('afterprint', () => openedForPrint.forEach((d) => { d.open = false; }));

// Terme défini : abréviation kramdown (*[terme]: définition, en fin de chapitre), rendue en <abbr title>.
// La première apparition hors titre, lien ou composant devient un bouton qui ouvre une bulle ; les suivantes redeviennent du texte.
if (main) {
  const defined = new Set();
  main.querySelectorAll('abbr[title]').forEach((a) => {
    const term = a.textContent.trim();
    if (defined.has(term) || a.closest('h1, h2, h3, h4, h5, h6, a, summary, button, figcaption')) { a.replaceWith(document.createTextNode(a.textContent)); return; }
    defined.add(term);
    const id = `ch-def-${defined.size}`;
    a.replaceWith(el(`<span class="ch-def"><button type="button" class="ch-def__term" aria-expanded="false" aria-controls="${id}">${escapeHtml(a.textContent)}</button><span class="ch-def__pop" id="${id}" hidden><b>${escapeHtml(term)}</b> ${escapeHtml(a.title)}</span><span class="ch-def__print"> (${escapeHtml(a.title)})</span></span>`));
  });
}
const toggleDef = (button, open) => {
  const pop = document.getElementById(button.getAttribute('aria-controls'));
  button.setAttribute('aria-expanded', String(open)); pop.hidden = !open; pop.style.left = ''; pop.style.removeProperty('--arrow');
  if (!open) return;
  const right = pop.getBoundingClientRect().right; const max = document.documentElement.clientWidth - 16;
  if (right > max) { pop.style.left = `${max - right}px`; pop.style.setProperty('--arrow', `${14 + right - max}px`); }
};
const closeDefs = (except) => document.querySelectorAll('.ch-def__term[aria-expanded="true"]').forEach((b) => { if (b !== except) toggleDef(b, false); });
document.addEventListener('click', (e) => {
  const button = e.target.closest('.ch-def__term');
  if (!button) { if (!e.target.closest('.ch-def__pop')) closeDefs(); return; }
  closeDefs(button); toggleDef(button, button.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const open = document.querySelector('.ch-def__term[aria-expanded="true"]');
  if (open) { toggleDef(open, false); open.focus(); }
});


// Code à trous : vérifier, montrer la solution, recommencer.
// Les espaces autour de , > + ~ ne comptent pas : « h1 , h2 » vaut « h1, h2 ».
const normalize = (v) => v.trim().replace(/\s*([,>+~])\s*/g, '$1').replace(/\s+/g, ' ');
const fillMark = (input, state) => {
  const slot = input.closest('.ch-fill__slot');
  slot.classList.remove('is-right', 'is-wrong', 'is-shown');
  input.removeAttribute('aria-invalid');
  slot.querySelector('.ch-fill__mark').innerHTML = '';
  if (!state) return;
  slot.classList.add(`is-${state}`);
  if (state === 'wrong') input.setAttribute('aria-invalid', 'true');
  if (state !== 'shown') slot.querySelector('.ch-fill__mark').innerHTML = icon(state === 'right' ? 'check' : 'x');
};
const fillCheck = (box) => {
  const inputs = [...box.querySelectorAll('.ch-fill__slot input')];
  let right = 0;
  inputs.forEach((input) => {
    const ok = JSON.parse(input.dataset.answers).map(normalize).includes(normalize(input.value));
    if (ok) right += 1;
    fillMark(input, input.value.trim() ? (ok ? 'right' : 'wrong') : 'wrong');
  });
  const status = box.querySelector('.ch-fill__status');
  status.textContent = right === inputs.length ? 'Tout est juste, bravo !' : `${right} sur ${inputs.length} : corrige les cases marquées d'une croix.`;
  box.classList.toggle('is-done', right === inputs.length);
  if (right === inputs.length) { box.classList.remove('is-pop'); void box.offsetWidth; box.classList.add('is-pop'); }
};
document.addEventListener('click', (e) => {
  const box = e.target.closest('.ch-fill'); if (!box) return;
  if (e.target.closest('[data-fill-check]')) fillCheck(box);
  if (e.target.closest('[data-fill-show]')) {
    box.querySelectorAll('.ch-fill__slot input').forEach((input) => { input.value = JSON.parse(input.dataset.answers)[0]; fillMark(input, 'shown'); });
    box.querySelector('.ch-fill__status').textContent = 'Voici la solution. Clique sur « Recommencer » pour t’entraîner sans regarder.';
  }
  if (e.target.closest('[data-fill-reset]')) {
    box.querySelectorAll('.ch-fill__slot input').forEach((input) => { input.value = ''; fillMark(input, null); });
    box.querySelector('.ch-fill__status').textContent = '';
    box.classList.remove('is-done');
    box.querySelector('.ch-fill__slot input')?.focus();
  }
});
document.addEventListener('keydown', (e) => {
  const input = e.target.closest?.('.ch-fill__slot input');
  if (input && e.key === 'Enter') { e.preventDefault(); fillCheck(input.closest('.ch-fill')); }
});
document.addEventListener('input', (e) => {
  const input = e.target.closest?.('.ch-fill__slot input');
  if (input) fillMark(input, null);
});

// ---------- Rail repliable sur petit écran ----------
// Ouvert sur grand écran (colonne de gauche), fermé sur téléphone pour lire tout de suite ; un lien du sommaire le referme.
{
  const fold = document.querySelector('.rail-fold');
  if (fold) {
    const small = window.matchMedia('(max-width: 940px)');
    // rail: collapsed (fiche) : replié par défaut aussi sur grand écran, pour laisser la largeur au contenu.
    const collapsed = document.body.classList.contains('rail-collapsed');
    const sync = () => { fold.open = !small.matches && !collapsed; };
    sync();
    small.addEventListener('change', sync);
    fold.addEventListener('click', (e) => { if ((small.matches || collapsed) && e.target.closest('.chapter-toc__list a')) fold.open = false; });
    window.addEventListener('beforeprint', () => { fold.open = true; });
  }
}
