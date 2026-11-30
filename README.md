---
title: Workshops theme
type: Documentation
---

# Workshops theme

The Jekyll theme of my workshops and chapters. Write a workshop in Markdown in the `README.md` of a GitHub repository, add one line of configuration, and GitHub Pages publishes it as a clean web page: table of contents, code highlighting, info and warning boxes, `git clone` button.

## How it works

- Create your workshop (exercise, dojo, live coding notes...) in a Git repository.
- Write the instructions in **README.md**, using `<h1>`, `<h2>`, `<h3>`... headings to structure the document.
- Point the repository to this theme and publish it on GitHub Pages.

## Installation

Installation is performed using a `_config.yml` file, to be placed at the root of your folder, in which you simply enter
the code below:

```yml
remote_theme: mickaellambert-training/training-theme
```

And that's it! The `training-theme` is now defined for use when you publish your project via Github pages (see
the [deploy](#deploy) section).

You can also download this <a href="./config-sample.yml" download="_config.yml">_config.yml</a> file, already set up with
the configuration variables described below.

## Configuration

Below is a list of variables that can be added to the `_config.yml` file if you wish to customize the display.

| Variable        |  Type  |  Default   | Description                                                                                                                                                            |
|-----------------|:------:|:----------:|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **title**       | string |    none    | Title displayed in the `<header>` section of the page.                                                                                                                 |
| **description** | string |    none    | Text displayed under the `<header>` section title                                                                                                                      |
| **type**        | string | _Workshop_ | Short text displayed under the `<header>` section (logo line).                                                                                                         |
| **main_image**  | string |    none    | Cover image displayed before the main content (indicate an **http** address or the **relative path** of a file from the root of your folder).                          |
| **show_clone**  |  bool  |   false    | Show/hide pre-populated `git clone <address-of-your-repository>` command.                                                                                              |
| **show_toc**    |  bool  |    true    | Show/hide table of contents.                                                                                                                                           |
| **feedback**    |  bool  |    true    | Show/hide the "Feedback" link (opens a new issue on the repository). Set to `false` for private repositories.                                                         |
| **lang**        | string |     en     | Set HTML lang attribute                                                                                                                                                |

<div class="alert-info" markdown="block">
Note that each variable may be rewritten in the yaml front matter of a page.

```yaml
---
title: A special title
description: A special description
---
```

</div>

### Example

```yaml
remote_theme: mickaellambert-training/training-theme

title: Basic workshop
description: Default template with cover image
type: Workshop
main_image: https://cdn.pixabay.com/photo/2020/08/09/14/25/business-5475661_1280.jpg
show_clone: true
```

<a href="./examples/configuration-data" target="_blank">See the rendering</a> of this configuration.

## Templates

Two templates are available.

- **default** (selected by default):  Sections are automatically generated from `<h1>` and `<h2>` headers.
- **tic-tac**: For paired workshops. Sections generated from `<h1>` headers occupy a full width. Sections generated from `<h2>` headers are positioned on a two-column grid, alternating right/left.

### Select
Template selection is also made via the `_config.yml` file using the `layout` key in the `defaults` table, indicating the template name as follows:

```yaml
defaults:
  - scope:
      path: "" # an empty string here means all files in the project, if any
    values:
      layout: tic-tac # the tic-tac template will be used
```

## Styles

A few explanations about the formatting applied to certain HTML elements.

The theme formats all [basic HTML elements that can be generated in markdown](https://daringfireball.net/projects/markdown/basics).  
Since **Jekyll** relies on the [kramdown](https://kramdown.gettalong.org/) library to convert
markdown files into HTML, it is possible to call up CSS classes at the time of input, thanks to the
syntax `{: .class-name-css }`. This code should be placed on the line adjoining the line(s) to be formatted. This is the case for
the _Alert info_ and _Alert warning_ blocks shown below.

### Alert info

Use kramdown syntax `{: .alert-info }`

```markdown
Some text
{: .alert-info }
```

Will create a paragraphe with CSS class `alert-info`  
⬇
{: .text-center }

Some text
{: .alert-info }

### Alert warning

```markdown
Some text…  
Some text…  
{: .alert-warning }
```

Will create a paragraphe with CSS class `alert-warning`  
⬇
{: .text-center }

Some text…  
Some text…  
{: .alert-warning }

### Blockquotes

```markdown
{% raw %}
> Further details [with links](#), `inline code` or block of code
> ```php
> $content = 'block of code'
> ```
{% endraw %}
```

Creates a multi-line `<blockquote>`  
⬇
{: .text-center }
> Further details [with links](#), `inline code` or block of code
> ```php
> $content = 'block of code'
> ```

### Images

Images retain an _inline_ display type.

```markdown
![](https://fakeimg.pl/250x100/)
![](https://fakeimg.pl/350x200/)
![](https://fakeimg.pl/283x100/)
![](https://fakeimg.pl/400x100/)
```

⬇  
{: .text-center }
![](https://fakeimg.pl/250x100/)
![](https://fakeimg.pl/350x200/)
![](https://fakeimg.pl/283x100/)
![](https://fakeimg.pl/400x100/)

The CSS properties `max-width: 100%` and `height: auto;` are applied to them to be responsive.

```markdown
![](https://fakeimg.pl/2500x400/)
```

⬇
{: .text-center }  
![](https://fakeimg.pl/2500x400/)

### Text align
Two css classes are available to modify text alignment. 
- `{: .text-center }` : center alignment
- `{: .text-end }` : right alignment  
  
Useful for modifying image alignment, for example.

```markdown
![](https://fakeimg.pl/400x100/)
{: .text-center }
```
⬇ 
{: .text-center }
![](https://fakeimg.pl/400x100/)
{: .text-center }

### Markdown in HTML tags

By default, when using HTML tags in a page like this:

```markdown
<div>

Hello World !!!

</div>
```

The content `Hello World !!!` is parsed as HTML code for many HTML tags. This means you won't be able to use markdown inside these HTML tags.

You can explicitly activate markdown parsing with `markdown="1"`:

````markdown
<details markdown="1">
<summary>
A solution ?
</summary>

```js
// without markdown="1", this will be parsed as regular HTML text

console.log("Hello World !!!");
```

</details>
````

### Table of content

For the two templates currently available (**default** and **tic-tac**), the table of content is generated from
headings `<h1>`, `<h2>`, `<h3>`, and `<h4>` as long as the semantic hierarchy is respected (don't go directly from a `<h2>` to a `<h4>`, for example).  
The content table can be disabled ([see Configuration](#configuration)). In all cases, it is not displayed in _mobile_ view.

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
| `prerequisites` | `[js-variables]` | Chapter ids, linked in the left rail. |
| `objectives` | list | Left rail. |
| `resources` | `{ title, url, type }` (`doc`, `article`, `video`, `tool`, `course`) | "Pour aller plus loin" box. |
| `validation` | `self` \| `trainer` | `trainer` shows the "Rendre mon chapitre" button. |
| `deliverable` | `repo` \| `url` \| `text` \| `image` \| `file` | Passed to the submission form. |
| `language` | `fr` | |

Site config: `chapter_form_url` is the URL of the submission form (Tally). The button adds `chapter_id`, `deliverable` and `session` (read from `?session=…` in the page URL).

### Components

| Component | Syntax |
|---|---|
| Numbered section | `## Title`; add `{: .no-number}` on the next line to skip the number. |
| Code | Highlighted in the Encre style (Rouge at build time, highlight.js in the browser for code inside components). ` ```js ` … ` ``` ` then `{: file="hello.js" highlight="5"}` (optional; ranges like `2-4,7`). |
| Tabs | Consecutive code blocks, each followed by `{: tab="Label"}`. |
| Terminal | ` ```terminal `: lines starting with `$` are commands, others are output. |
| Image with caption | `![alt](image.png "Caption")` |
| Key sentence | ` ```quote ` with the sentence, then a line `caption: …` |
| Side note (margin) | ` ```note ` ("À savoir") or ` ```fun-fact ` ("Le savais-tu ?") |
| Warning | ` ```warning ` |
| Tip | ` ```tip ` |
| Common mistake | Two code blocks: the first followed by `{: .bad}`, the second by `{: .good}`. The paragraph just before explains the mistake. Shown one under the other, full width. |
| Defined term | A kramdown abbreviation at the end of the chapter: `*[HTML]: HyperText Markup Language`. The first occurrence outside a heading or a link becomes a button that opens the definition in a bubble (click, Enter or Space; Escape closes it); the next ones are plain text. Printed as « term (definition) ». |
| Playground | ` ```playground ` with a line `instructions: …` and the starting code, highlighted as you type. JS runs in a sandboxed iframe. HTML and CSS: add `{: runtime="html"}` or `{: runtime="css"}` for a live preview (a path `images/…` resolves from the chapter's folder). Python and SQL: add `{: runtime="python"}` or `{: runtime="sql"}`; they run in a Web Worker with Pyodide and sql.js, downloaded from jsDelivr on the first click. A line `---` splits the setup code (run first, shown read-only, e.g. the tables of a SQL exercise) from the learner's code. Runs stop after 10 seconds. A full project: a line `repo: owner/name` opens it in StackBlitz. |
| Fill in the code | ` ```fill ` with a line `instructions: …`, a line `lang: css` (or html, js…), then the code. Each blank is `[[answer]]`; several accepted answers: `[[nav a\|nav > a]]`. The learner checks in the page (button or Enter); each blank turns right or wrong, with a score. |
| Hints and solution | ` ```hint ` blocks (consecutive ones are numbered; a lone hint is just "Indice"), then ` ````solution ` (four backticks, so it can hold code). In a long chapter, put each hint in the section it helps with; keep the solution after the mission. |
| Quiz | ` ```quiz `: `?` question, `[x]` right answer, `[ ]` wrong answer, `>` explanation. Several questions in one block. |
| Video | ` ```video ` with `url:`, `title:`, `duration:` (YouTube loads only on click, from youtube-nocookie.com). |
| Mission | ` ```mission ` with `title:`, `context:`, `deliverable:`, `criteria:` then `- ` lines. A progress bar fills as criteria are checked; the submit button comes from the front matter. |
| Chapter cards | ` ```chapters ` with one chapter `id` per line; anything after `#` is a comment (write the title there). Each card shows the book and position, duration, title and hook of the linked chapter, read from a JSON index of the site's chapters that the layout writes. An unknown id shows its comment (or the id) and "Chapitre à venir" (not a link). |
| Brief | ` ```brief ` with `from:`, `message:` (repeatable), `mockup: path \| label` (repeatable), `kit: path \| label`, then `- ` lines for the details. Mockups are cropped thumbnails that open in a new tab. |

Images and downloads: put them in `images/` and `files/` next to the chapter's `index.md` and link them relatively (`images/x.png`, `files/kit.zip`). The layout rewrites these paths to the chapter's folder, since its address (`permalink`) is not its folder.

Inline formatting inside components: `` `code` ``, `**bold**`, `*italic*`, `[link](https://…)` or `[link](images/…)` / `[link](files/…)` (resolved from the chapter's folder).

In an HTML or CSS playground preview, links stay in the preview: an anchor (`#id`) scrolls to its target, any other link only shows where it leads. A form is checked by the browser (required fields, types), then not sent: the preview shows the `name = value` pairs it would send.

## Workshops in the chapter layout

Workshops use the same `chapter` layout as chapters, with `kind: workshop` in the front matter (or as a default for the `workshops` folder in `_config.yml`). The page type sets the accent colour: blue for chapters (learning alone), orange for workshops (practising together), like the session agenda.

What changes with `kind: workshop`:

- header band in the accent colour (dark shade, `--accent-texte`) with the label "Ateliers", kicker "ATELIER" with a wrench icon, table of contents "DANS CET ATELIER";
- the facts show `format` (default "En groupe, guidé") instead of the validation;
- `preview` (an image in the page folder), `preview_alt` and `preview_label` (default "CE QUE VOUS ALLEZ CONSTRUIRE") show the result, or the starting point, right under the opening;
- a `#` heading inside the text is a part (for example one part per day): a band in the text, a sub-heading in the table of contents, and the step numbers restart at 1;
- `prerequisites` lists the chapters to read before (in the rail).

Plain `<details markdown="1">` blocks (step solutions), `{: .alert-info }` and `---` are styled in both kinds of pages.

## Deploy

Deployment on Github Pages is done via the **Settings** > **Pages** tab of a Github repository.  
Select the reference branch (usually _main_) and click on _Save_.
![](images/github-pages.png)  
The page will be accessible a few moments later at `https://<account_name>.github.io/<repository_name>`.

Each update to the _main_ branch will automatically trigger a new deployment to be followed via the **Action** tab.
![](images/github-action.png)
More information on [Github pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow).

## Test locally
To test locally your contents before deploy, you must [install Jekyll](https://jekyllrb.com/docs/installation/#guides) on your laptop.  
When it's done, add this <a href="./sample-gemfile" download="Gemfile">Gemfile</a> file at the root of your folder and run the following command:

```bash
bundle install
```

Finally, launch Jekyll with the command :

```bash
bundle exec jekyll serve --livereload
```

And browse [http://localhost:4000](http://localhost:4000).

Jekyll generates the files (HTML, CSS, JS, etc.) in the `_site` folder, just as _Github Pages_ will do on deployment.  
Remember to add this folder to your `.gitignore` file so as not to include them in your version history.  
```bash
# .gitignore
_site
```

## Demo

Configuration examples and styles with placeholder content.

- <a href="./examples/workshop-default-dev" target="_blank">Basic workshop</a> (with clone button)
- <a href="./examples/configuration-data" target="_blank">Basic workshop</a> (with cover image)
- <a href="./examples/tic-tac-ciber" target="_blank">Pair workshop, tic-tac layout</a> (no table of contents)
- <a href="./examples/tic-tac-design" target="_blank">Pair workshop, tic-tac layout</a> (with table of contents)

## License

MIT. See [LICENSE.txt](./LICENSE.txt).
