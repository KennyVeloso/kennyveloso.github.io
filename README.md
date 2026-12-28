# Kenny Veloso’s portfolio

[Watch the combat reel](https://kennyveloso.github.io/#combat-reel), [browse the animation clips](https://kennyveloso.github.io/#adaptive-zero-gallery), [see how I review moves in MotionLab](https://kennyveloso.github.io/#motionlab-gallery), or [explore the Dota 2 analysis](https://kennyveloso.github.io/#data-analysis).

## Editing the site

Each project has its own file in [content/experiences](content/experiences). Edit a project’s description, dates, tools, or preview there. [content/background.json](content/background.json) holds education and skills. The introduction and contact links are in [templates/index.html](templates/index.html). Video clips, posters, fonts, and styles are in [public](public).

Changes committed to `main` build and publish through GitHub Actions. To preview locally, run `node build.mjs`, then `python -m http.server --directory dist 8000` and open `http://localhost:8000`.

## Updating the previews

The homepage and project section both use the official game URL in [adaptive-zero.json](content/experiences/adaptive-zero.json). The portfolio hosts its own copies of the previews. Changes in MotionLab or on the game website stay separate until you publish updated files here. The combat reel is an independent video and needs its own export when the featured moves change.

1. Put a clip and its poster in [public/assets/previews](public/assets/previews) with the same name, such as `axe-kick.mp4` and `axe-kick.webp`. Use lowercase letters, numbers and hyphens. Use a JPG for an interface screenshot.
2. In [adaptive-zero.json](content/experiences/adaptive-zero.json), edit `reel` for the homepage or `preview` for the featured project clip. To add another clip, copy an entry in `gallery.items`. Set `video` to the name without the extension, then update the title, duration and caption. Array order controls display order.
3. In [motionlab.json](content/experiences/motionlab.json), add screenshots to `gallery.items`. Set `image` to the JPG name without the extension. Describe the screen in `alt` and explain the review step in `caption`. Use `related` to link the matching video name or leave it out for an image alone.
4. Run `node build.mjs` to check the media references. Preview the result in `dist` before publishing. Only files under `public` and the generated HTML go on the site.
