# Awesome LED badge

**[Open the list](https://www.rngtng.com/awesome-ledbadge/)**

Firmware, apps, tools, pixel art and protocol notes for the 44x11 LED name badge, known as Badge Magic, LSLED,
LS32, S1144 or B1144. Many have the CH582M chip, but not all. A section of its own covers similar badges, such as the M1-8.

The links were collected by search and are not tested yet.

## Add a project

Add it to [`site/links.json`](site/links.json) and open a pull request:

- a GitHub repository as `repo`, with a `note` if its own description says too little
- anything else as `title`, `url` and `note`

The recommendations at the top of the page are in [`site/picks.json`](site/picks.json). `link` is the `repo` or `url`
of an entry in the list, `why` says in a few words why to start there, and
`"app": true` links to the website of the project instead of its source.

## Develop

| Command | |
| --- | --- |
| `python3 awesome.py` | Fetch stars, last push and descriptions. Needs the [GitHub CLI](https://cli.github.com), signed in |
| `python3 -m http.server --directory site` | Serve the page on http://localhost:8000 |
| `uvx pytest -q && node --test site/*.test.js` | Run the tests |

Every push to `main` publishes the page, and every Monday it is published again with fresh numbers.
