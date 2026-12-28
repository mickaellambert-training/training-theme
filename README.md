---
title: Training theme
---

# Training theme

The Jekyll theme of my private training site (formation.mickaellambert.fr, Cloudflare Pages behind Cloudflare Access, repository `chapters`). One base stylesheet, `assets/css/style.css`, serves every page; the agenda adds `assets/css/agenda.css`.

## Layouts

| Layout | Used for |
| --- | --- |
| `chapter` | Chapters (`/chapters/<id>/`, blue accent), workshops (`/workshops/<id>/`, `kind: workshop`, orange accent) and projects (`/projects/<project>/<step>/`, `kind: project`, amber accent). |
| `minimal` | Simple pages: the site home page, this documentation. Header band, then the Markdown content in the reading column. |
| `agenda` | A session agenda (`session: <code>` in the front matter, data in the site's `_data/sessions/<code>.yml`): week grid, filter by slot type, "now" line, slot detail in a `<dialog>`, one day at a time on phones. `assets/css/agenda.css`, `assets/js/agenda.js`. Slot types: `cours`, `lecture`, `atelier`, `live`, `fil-rouge`, `evaluation`, `organisation` (opening, set-up, wrap-up: neither teaching nor practice), `pause`. Resources: an optional `resources` list (`kind`, `id` or `url`, `label`, `description`, `soon: true` for a card shown without a link) and `resources_intro`, shown as cards under the grid. Slot detail: see [Agenda slots](#agenda-slots) below. Live coding note: `live_note` (free text, e.g. the room's video system), `live_url` and `live_label` for the join link; without them, a `teams` link gives the Teams sentence and no link gives a neutral one. |

## Installation

In the site's `_config.yml`:

```yml
remote_theme: mickaellambert-training/training-theme
plugins:
  - jekyll-remote-theme
```

## Chapters

The theme has a second layout, `chapter`, for self-paced exercises. A chapter is one Markdown file with `layout: chapter`. A full example using every component: [examples/chapter-catalogue.md](./examples/chapter-catalogue.md).

GitHub Pages does not allow custom Jekyll plugins, so components are written as fenced code blocks and turned into components in the browser by `assets/js/chapter/chapter.js`. On GitHub itself (without the theme) they stay readable as plain code blocks. Options go on a kramdown attribute line right after the block, e.g. `{: file="hello.js"}`, because kramdown only reads one word after the backticks.

### Front matter

| Field | Example | Use |
|---|---|---|
| `id` | `js-functions` | Stable identifier, never changes (used by `prerequisites` and the submission form). |
| `title` | `"Les fonctions, ou l'art de ne plus *te répéter*"` | `*…*` is shown in orange. |
| `hook` | one sentence | Shown under the title. |
| `category`, `tags` | `javascript`, `[fonctions, scope]` | Catalogue and search. |
| `level` | `beginner` \| `intermediate` \| `advanced` | |
| `duration` | `2h` | |
| `book`, `order` | `js-basics`, `6` | "Chapitre 06 / 09", previous and next chapter. |
| `prerequisites` | `[js-variables]` | Chapter ids, linked in the chapter facts ("Avant"), next to the duration and level. |
| `objectives` | list | Left rail, under the table of contents: always visible while reading. |
| `resources` | `{ title, url, type }` (`doc`, `article`, `video`, `tool`, `course`) | "Ressources pour aller plus loin" box at the end of the chapter (links open in a new tab). |
| `validation` | `self` \| `trainer` | `trainer` shows the "Rendre mon chapitre" button. |
| `deliverable` | `repo` \| `url` \| `text` \| `image` \| `file` | Passed to the submission form. |
| `language` | `fr` | |
| `rail` | `collapsed` | The left rail (table of contents, objectives) starts folded above the text on large screens too, and the content takes the full width. For workshops in two columns (duo) or long code. |

Site config: `chapter_form_url` is the URL of the submission form (Tally). The button adds `chapter_id`, `deliverable` and `session` (read from `?session=…` in the page URL).

### Components

| Component | Syntax |
|---|---|
| Numbered section | `## Title`; add `{: .no-number}` on the next line to skip the number. |
| Code | Highlighted in the Encre style (Rouge at build time, highlight.js in the browser for code inside components). ` ```js ` … ` ``` ` then `{: file="hello.js" highlight="5"}` (optional; ranges like `2-4,7`). |
| Tabs | Consecutive code blocks, each followed by `{: tab="Label"}`. |
| Terminal | ` ```terminal `: lines starting with `$` are commands, others are output. The Copier button copies only the commands, without the `$` (a command ending with `\` or `` ` `` keeps its next line); a block with no `$` line is copied whole. Write every shell command with `$`, PowerShell included. A block with no `$` line whose lines start with `>` is a browser console session: titled « Console du navigateur », the `>` lines are the commands (copied without the `>`), the others are results. |
| Duo | Two roles side by side (pair workshops), stacked on phones. Raw HTML with `markdown="1"`: `<div class="ch-duo" markdown="1">`, then two `<div class="ch-duo__col ch-duo__col--a" markdown="1">` (`--b` for the second), each starting with `<p class="ch-duo__role">Tic</p>` and a blank line. Code blocks and hints work inside. Pair with `rail: collapsed`; add `measure: wide` to the front matter to give the text the same width as the duos. |
| OS tabs | Steps that differ by operating system, one system at a time, with free Markdown in each panel (numbered lists, terminal blocks, warnings). Raw HTML with `markdown="1"`: `<div class="ch-os" markdown="1">`, then one `<div class="ch-os__panel" data-os="windows" markdown="1">` per system (`windows`, `mac`, `linux`; several separated by a space, e.g. `data-os="mac linux"`, shown as « Mac et Linux »; `data-label="…"` for another title), each followed by a blank line and closed by `</div>`. The script adds an accessible tab bar (arrows, Home, End). The system is guessed from the browser on the first visit (none on phones and tablets: first tab), then the learner's choice applies to every group of the page and is remembered (localStorage, whole site). A group without a panel for the chosen system keeps its tab. A link to an anchor inside a hidden panel opens that panel. Without JavaScript and in print, every panel shows, under its title. Do not put `##` headings inside (they stay in the table of contents). |
| Panel tabs | The same panels as OS tabs, for any choice (one tab per day, per role, per variant), with free Markdown in each panel. Raw HTML with `markdown="1"`: `<div class="ch-tabs-panels" markdown="1">` (optional `data-label="…"` names the tab bar for screen readers, « Onglets » by default), then one `<div class="ch-tabs-panels__panel" data-label="Lundi" markdown="1">` per tab, each followed by a blank line and closed by `</div>`. `data-label` is the tab title. Optional `data-date="2026-12-14"` (YYYY-MM-DD): the panel whose date is today (learner's local time) opens by default, otherwise the first one. No system detection, no memory, no sync between groups or with the OS tabs: a click only changes its own group. Same guarantees as OS tabs: accessible tab bar (arrows, Home, End), a link to an anchor inside a hidden panel opens that panel, every panel under its title without JavaScript and in print. Do not put `##` headings inside. |
| Image with caption | `![alt](image.png "Caption")` |
| Key sentence | ` ```quote ` with the sentence, then a line `caption: …` |
| Side note (margin) | ` ```note ` ("À savoir") or ` ```fun-fact ` ("Le savais-tu ?"). From 1280 px wide, a note written right after a paragraph or a list moves into the right margin, level with it; after a full-width block (code, playground…) it stays in the text. A note followed by another note or by a block that clears the margin (heading, chapter cards, code, tip…) also stays in the text, so that block does not drop below it and leave a gap. |
| Warning | ` ```warning ` |
| Tip | ` ```tip ` |
| Common mistake | Two code blocks: the first followed by `{: .bad}`, the second by `{: .good}`. The paragraph just before explains the mistake. Shown one under the other, full width. |
| Defined term | A kramdown abbreviation at the end of the chapter: `*[HTML]: HyperText Markup Language`. The first occurrence outside a heading or a link becomes a button that opens the definition in a bubble (click, Enter or Space; Escape closes it); the next ones are plain text. Printed as « term (definition) ». |
| Playground | ` ```playground ` with a line `instructions: …` and the starting code, highlighted as you type. JS runs in a sandboxed iframe, as an async function (top-level `await` works); the console stays open while a timer, a request, a position request or an open WebSocket is pending, 10 seconds at most. `fetch` works with APIs that allow any origin (CORS `*`), not with a file of the site (the iframe has an opaque origin, and the site is behind Cloudflare Access). `localStorage` is replaced by an in-memory store, one per playground (DOM previews included), kept from one run to the next like after a page reload, and emptied by « Réinitialiser ». Playground frames may ask for the user's position (`allow="geolocation"`): the browser shows its own permission prompt for the page. HTML and CSS: add `{: runtime="html"}` or `{: runtime="css"}` for a live preview; DOM exercises: `{: runtime="dom"}`, the exercise's HTML before `---` (read-only), the learner's JavaScript after it, run on the page in the preview (errors shown at the bottom) (a path `images/…` resolves from the chapter's folder). Python and SQL: add `{: runtime="python"}` or `{: runtime="sql"}`; they run in a Web Worker with Pyodide and sql.js, downloaded from jsDelivr on the first click. A line `---` splits the setup code (run first, shown read-only, e.g. the tables of a SQL exercise) from the learner's code. Runs stop after 10 seconds. A full project: a line `repo: owner/name` opens it in StackBlitz. |
| Fill in the code | ` ```fill ` with a line `instructions: …`, a line `lang: css` (or html, js…), then the code. Each blank is `[[answer]]`; several accepted answers: `[[nav a\|nav > a]]`. The learner checks in the page (button or Enter); each blank turns right or wrong, with a score. |
| Hints and solution | ` ```hint ` blocks (consecutive ones are numbered; a lone hint is just "Indice"), then ` ````solution ` (four backticks, so it can hold code). In a long chapter, put each hint in the section it helps with; keep the solution after the mission. |
| Quiz | ` ```quiz `: `?` question, `[x]` right answer, `[ ]` wrong answer, `>` explanation. Several questions in one block: shown one at a time (Précédente / Suivante, progress dots), then a score (first answers) with a button to review the missed questions. Printed: all questions. |
| Video | ` ```video ` with `url:`, `title:`, `duration:` (YouTube loads only on click, from youtube-nocookie.com). |
| Mission | ` ```mission ` with `title:`, `context:`, `deliverable:`, `criteria:` then `- ` lines. A progress bar fills as criteria are checked; the submit button comes from the front matter. Checked criteria are saved in the browser (localStorage, per page) and restored on the next visit. |
| Chapter cards | ` ```chapters ` with one chapter `id` per line; anything after `#` is a comment (write the title there). Each card shows the book and position, duration, title and hook of the linked chapter, read from a JSON index of the site's chapters that the layout writes. An unknown id shows its comment (or the id) and "Chapitre à venir" (not a link). A click opens the chapter in a side panel over the page (`<dialog>`, the chapter loaded with `?embed`: no header, rail or footer); closing it brings the learner back to the same place. Ctrl+click or "Pleine page" opens it in a new tab. |
| Brief | ` ```brief ` with `from:`, `message:` (repeatable), `mockup: path \| label` (repeatable), `kit: path \| label`, then `- ` lines for the details. Mockups are cropped thumbnails that open in a new tab. |

Photos, screenshots and GIFs alone in their paragraph get a photo frame and open full size on click (SVG diagrams stay flat). A screen recording is lighter as an MP4 than as a GIF: write `<figure class="ch-figure ch-figure--photo"><div class="ch-figure__open"><video src="images/x.mp4" autoplay loop muted playsinline aria-label="…"></video></div></figure>`.

Images and downloads: put them in `images/` and `files/` next to the chapter's `index.md` and link them relatively (`images/x.png`, `files/kit.zip`). The layout rewrites these paths to the chapter's folder, since its address (`permalink`) is not its folder.

Inline formatting inside components: `` `code` ``, `**bold**`, `*italic*`, `[link](https://…)` or `[link](images/…)` / `[link](files/…)` (resolved from the chapter's folder).

In an HTML or CSS playground preview, links stay in the preview: an anchor (`#id`) scrolls to its target, any other link only shows where it leads. A form is checked by the browser (required fields, types), then not sent: the preview shows the `name = value` pairs it would send. In a DOM playground, when the learner's script calls `event.preventDefault()`, the preview stays silent: the toast only shows when the form would really be sent.

## Workshops in the chapter layout

Workshops use the same `chapter` layout as chapters, with `kind: workshop` in the front matter (or as a default for the `workshops` folder in `_config.yml`). The page type sets the accent colour: blue for chapters (learning alone), orange for workshops (practising together), like the session agenda.

What changes with `kind: workshop`:

- header band in the accent colour (dark shade, `--accent-texte`) with the label "Ateliers", kicker "ATELIER" with a wrench icon, table of contents "DANS CET ATELIER";
- the facts show `format` (default "En groupe, guidé") instead of the validation;
- `preview` (an image in the page folder), `preview_alt` and `preview_label` (default "CE QUE VOUS ALLEZ CONSTRUIRE") show the result, or the starting point, right under the opening;
- a `#` heading inside the text is a part (for example one part per day): a band in the text, a sub-heading in the table of contents, and the step numbers restart at 1;
- `prerequisites` lists the chapters to read before (in the rail).

Plain `<details markdown="1">` blocks (step solutions), `{: .alert-info }` and `---` are styled in both kinds of pages.

## Projects in the chapter layout

A project is the common thread of a session (for example the 404 Burger page, built from the first HTML tag to the JavaScript). It is not a chapter: a chapter teaches one notion, a project step says what to build and links to the chapters that teach the notions. Learners open only the step of the day, never the whole project at once.

A project is a folder `projects/<project>/` with one page per step, all with `kind: project` (a default for the `projects` folder in `_config.yml`) and the same `project: <project>` key:

- `index.md`, `step: 0`: the overview (brief, mockups, starter kit). Its images and files sit next to it.
- `NN-slug/index.md`, `step: N`: one step, with its own objectives, quiz, mission and solution, like a chapter. Give it an `id` (`<project>-NN`) and a `permalink` (`/projects/<project>/NN-slug/`).

What changes with `kind: project`:

- amber accent (the colour of the "Fil rouge" slot in the agenda), "Projets" in the header, the project title in the breadcrumb;
- the kicker shows `PROJET · ÉTAPE NN / TT` and a progress bar, without the titles of the next steps;
- the rail links back to the overview ("LE PROJET");
- the bottom navigation goes to the previous and the next step only.

In an agenda, link a step with `kind: projet` and the step's `id`: the button reads « Étape N : title ». Add `anchor: <section id>` to any link to open the page at that section (for example `anchor: setup`).

## Agenda slots

A slot of `_data/sessions/<code>.yml` has `start`, `end`, `type`, `title`, then optional fields, shown in the slot detail in this order:

| Field | Label in the detail | Content |
| --- | --- | --- |
| `description` | (none) | What the slot is about, in one or two short sentences. Markdown: inline code, bold, links, short lists. |
| `before` | « Avant de commencer » | What must be ready before starting. Markdown, or a list of Markdown items. |
| `todo` | « Ce que tu fais » | What the learner does. A list of Markdown items (or one Markdown string). |
| `done` | « Tu as fini quand » | The success criterion, set apart in green. Markdown, or a list. |
| `read` | « À lire » | A list of plain texts (sections to read). |
| `optional` | « Si vous avez le temps » | A list of plain texts. |
| `questions` | « Les questions, à répondre dans le chat » | A numbered list of plain texts. |
| `links` | (buttons, then « Pour aller plus loin ») | See below. |

`links` is a list of `{kind, id | url | code, label, anchor, more}`, always opened in a new tab:

- `kind`: `projet` (id of a project page or step, button « Étape N : title »), `atelier` (id), `chapitre` (id), `slides`, `kit`, `video`, `url`, `teams` (url), `menti` (code, with a copy button). `label` replaces the default text, `anchor` opens the page at a section.
- Every link is an action button, the first one in the accent colour, except `chapitre` links: they go to « Pour aller plus loin », a plain list of links under the buttons (chapter title, then its `duration` when the chapter has one), so a chapter does not read as compulsory. In a `lecture` slot, chapters stay buttons: they are the reading itself.
- `more: true` sends any link to « Pour aller plus loin »; `more: false` keeps a chapter as a button (« Lire « title » »).

All the new fields are optional: a slot without them shows as before.

```yml
- start: "11:30"
  end: "12:30"
  type: fil-rouge
  title: "Étape 1 : récupérer les Pokémon"
  description: "Tu remplis `js/data.js` : tu charges les 151 Pokémon et tu les prépares pour l'affichage."
  before: "Ton dépôt créé depuis le dépôt de départ, et cloné."
  todo:
    - "Les fonctions ★ d'abord."
    - "Puis ★★ et ★★★ si tu as le temps."
  done: "`tests.html` affiche au moins 9 sur 12."
  links:
    - { kind: projet, id: pokedex-01, label: "Ouvrir l'étape 1" }
    - { kind: slides, url: /sessions/…/slides/l-essentiel-de-javascript.pdf, label: "Slides du cours" }
    - { kind: chapitre, id: js-fetch }
```

## Lessons view

For a course spread over several months, a session file with `view: lessons` replaces the week grid (`weeks`) with one page for the session and one page per lesson. Without that key, nothing changes. Files: `_includes/agenda/lessons.html` and `lesson*.html`, `assets/css/agenda-lessons.css`, `assets/js/agenda-lessons.js`.

The site must create the lesson pages (`layout: agenda`, `session`, `session_url`, `lesson: YYYY-MM-DD`): the `chapters` repository does it with `_plugins/lesson_pages.rb`, which also redirects the old address of a moved lesson.

| Session key | Content |
| --- | --- |
| `code`, `title`, `hook`, `facts` | As in the week view. The fact labelled « Organisme » shows in the header. |
| `color` | Band colour: `blue` (default), `amber`, `green`, `coral`. |
| `search_hint` | Placeholder of the search field (optional). |
| `modules` | List of `{ id, label }`. The filter shows from two modules. |
| `milestones` | List of `{ date, label }`, plus optional `until` (last day), `time` (« avant 23h59 »), `url`, `modules`. On the date of a lesson, it shows with that lesson; otherwise on its own line in « La suite ». |
| `lessons` | See below, one per day, in date order. |

| Lesson key | Shown as |
| --- | --- |
| `date`, `start`, `end` | Required (`start` and `end` between quotes). |
| `room`, `modules`, `title`, `keywords` | Room, module ids, title (« Séance N » without one), words for the search and the list. |
| `prepare` | « À faire avant de venir », on the session page: a list of Markdown items with boxes kept on the learner's device. Its links are never hidden. |
| `goals` | « Ce que tu sauras faire », until the end of the lesson. |
| `recap` | « Ce qu'il faut retenir », once the lesson is over. |
| `slots` | Same slots as in the week view (see [Agenda slots](#agenda-slots)). `todo` is titled « À toi de jouer »; a link takes an optional `description`, its small line. |
| `moved_from` | Previous date (or a list): shows « Séance déplacée », and the old link still works. |
| `cancelled: true` | Announced as cancelled, without program. |

In the list of slots, each link shows as a small label with its icon (Slides, Fichiers, Chapitre…; for a `url`, write it yourself with `chip: Atelier`), only once the supports are open. An arrow marks the slots that have something to read. The label is not a link: the whole slot is the button.

An empty or missing key shows nothing. Before the day of the lesson, the program is visible, the instructions and links of the slots are hidden, with a message; from midnight that day (Paris time), everything is open for good. The browser does it: **hidden links are still in the source of the page**, so never write an exam subject in advance.

`?now=2027-01-07T14:40` simulates a date on a local server and on a branch preview (`<branch>.<project>.pages.dev`), with a bar to change it. On the page of a lesson, choose a slot, then « Se placer à 11h » in the bar: its start becomes the simulated date. It does nothing in production.

## Deploy

The `chapters` repository is built by Cloudflare Pages (`bundle exec jekyll build`, output `_site`) on every push to `main`; a `draft/<id>` branch gets its own protected preview. A theme change does not rebuild the site: push a commit (even empty) to `chapters`.

## Test locally

Install [Jekyll](https://jekyllrb.com/docs/installation/), add this <a href="./sample-gemfile" download="Gemfile">Gemfile</a> to the site, then:

```bash
bundle install
bundle exec jekyll serve --livereload
```

## Demo

- <a href="./catalogue-components/">Every chapter component</a> (`examples/chapter-catalogue.md`).

## License

MIT. See [LICENSE.txt](./LICENSE.txt).
