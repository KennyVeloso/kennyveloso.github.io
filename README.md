# Kenny Veloso’s portfolio

[Open the portfolio](https://kennyveloso.github.io/) to watch Adaptive Zero gameplay, see MotionLab’s spinning-kick review, and explore the Dota 2 match dashboard.

## Editing the site

Each project has its own file in [content/experiences](content/experiences). Edit a project’s description, dates, tools, or preview there. [content/background.json](content/background.json) holds education and skills. The introduction and contact links are in [templates/index.html](templates/index.html). Video clips, posters, fonts, and styles are in [public](public).

Changes committed to `main` build and publish through GitHub Actions. To preview locally, run `node build.mjs`, then `python -m http.server --directory dist 8000` and open `http://localhost:8000`.
