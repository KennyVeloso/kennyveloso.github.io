import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const file = (name) => new URL(name, import.meta.url);
const readJson = async (name) => JSON.parse(await readFile(file(name), 'utf8'));
const experienceOrder = ['adaptive-zero', 'motionlab', 'data-analysis'];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

function renderList(items, className, label) {
  return '<ul class="' + className + '"' + (label ? ' aria-label="' + label + '"' : '') + '>' +
    items.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') +
    '</ul>';
}

function renderLink(link) {
  if (!/^#[a-z][a-z0-9-]*$/.test(link.url)) {
    if (new URL(link.url).protocol !== 'https:') {
      throw new Error('Experience links must use HTTPS or point to a section on this page.');
    }
  }
  const label = escapeHtml(link.label);
  const target = link.newTab ? ' target="_blank" rel="noopener" aria-label="' + label + ' (opens in a new tab)"' : '';
  const icon = link.newTab ? '<span aria-hidden="true">&nbsp;↗</span>' : '';
  return '<a class="text-link" href="' + escapeHtml(link.url) + '"' + target + '>' + label + icon + '</a>';
}

const assets = new Set(await readdir(file('public/assets/previews/')));
const media = new Map();

function mediaPath(filename) {
  if (!assets.has(filename)) throw new Error('Missing preview file: ' + filename);
  return './assets/previews/' + filename;
}

// The links work on their own. The viewer adds playback, zoom and navigation.
function renderMedia(item, style, anchor) {
  const { video, image, related, duration, caption, title, alt } = item;
  const key = video || image;
  const validKey = value => typeof value === 'string' && /^[a-z0-9-]+$/.test(value);
  if (Boolean(video) === Boolean(image) || !validKey(key) || media.has(key) ||
      (related && (!image || !validKey(related))) ||
      !title || !caption || (image && !alt) || (video && !/^\d+:[0-5]\d$/.test(duration))) {
    throw new Error('Invalid or duplicate preview: ' + key);
  }
  media.set(key, item);
  const thumb = mediaPath(key + (image ? '.jpg' : '.webp'));
  const href = image ? thumb : mediaPath(key + '.mp4');
  const hero = style === 'hero-reel';
  const label = escapeHtml(title);
  const description = escapeHtml(caption);
  const play = '<span class="play-icon" aria-hidden="true"></span>';
  const clock = '<span class="duration">' + escapeHtml(duration || '') + '</span>';
  const expand = '<span class="expand-icon" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8V3h5m4 0h5v5M3 12v5h5m4 0h5v-5"/></svg></span>';
  return [
    '<figure class="media-card ' + style + '" id="' + (anchor || key) + '">',
    '  <a class="media-link" href="' + href + '" data-media="' + key + '" data-kind="' + (video ? 'video' : 'image') + '"',
    '     data-title="' + label + '" data-caption="' + description + '"' + (related ? ' data-related="' + escapeHtml(related) + '"' : ''),
    '     aria-label="' + (video ? 'Play ' : 'Enlarge ') + label + (video ? ', ' + duration : '') + '">',
    '    <span class="media-frame">',
    '      <img src="' + thumb + '" alt="' + escapeHtml(alt || '') + '" width="1280" height="720" ' +
      (hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"') + '>',
    !hero ? (video ? play + clock : expand) : '',
    '    </span>',
    '    <strong class="media-title">' + (hero ? play + label + clock : label) + '</strong>',
    '  </a>',
    ...(style === 'project-preview' || image ? [
      '  <figcaption>' + description,
      ...(related ? [
        '    <a class="watch-match" href="' + mediaPath(related + '.mp4') + '" data-clip="' + related + '" aria-label="Watch the move from ' + label + '">' +
        play + 'Watch the move</a>',
      ] : []),
      '  </figcaption>',
    ] : []),
    '</figure>',
  ].join('\n');
}

function renderGallery(id, gallery) {
  const images = gallery.items.every(item => item.image);
  return [
    '<section class="gallery ' + (images ? 'screens' : 'clips') + '" id="' + id + '-gallery" aria-labelledby="' + id + '-gallery-title">',
    '  <h4 id="' + id + '-gallery-title">' + escapeHtml(gallery.title) + '</h4>',
    '  <div class="gallery-grid">',
    ...gallery.items.map(item => renderMedia(item, 'gallery-item')),
    '  </div>',
    '</section>',
  ].join('\n');
}

function renderExperience(id, entry) {
  const proof = entry.proof;
  return [
    '<article class="experience-row" id="' + id + '" aria-labelledby="' + id + '-title">',
    '  <header class="project-header">',
    '    <div>',
    '      <p class="label">' + escapeHtml(entry.category) + '</p>',
    '      <h3 id="' + id + '-title">' + escapeHtml(entry.title) + '</h3>',
    '    </div>',
    '    <div class="project-byline">',
    '      <p class="experience-role">' + escapeHtml(entry.role) + '</p>',
    '      <p class="dates">' + escapeHtml(entry.dates) + '</p>',
    '    </div>',
    '  </header>',
    '  <div class="experience-meta">',
    ...(entry.description ? ['    <p class="project-description">' + escapeHtml(entry.description) + '</p>'] : []),
    ...(entry.preview ? [renderMedia(entry.preview, 'project-preview', id + '-preview')] : []),
    ...(entry.comparison ? [renderComparison(entry.comparison)] : []),
    '  </div>',
    '  <div class="experience-detail">',
    ...(entry.result ? ['    <p class="project-result">' + escapeHtml(entry.result) + '</p>'] : []),
    '    ' + renderList(entry.highlights, 'highlights'),
    '    ' + renderList(entry.tools, 'tool-list', 'Tools used'),
    ...(entry.link ? ['    ' + renderLink(entry.link)] : []),
    ...(proof ? [
      '    <details class="project-proof" id="' + escapeHtml(proof.anchor) + '">',
      '      <summary>' + escapeHtml(proof.label) + '</summary>',
      '      <p>' + escapeHtml(proof.text) + '</p>',
      ...(proof.link ? ['      ' + renderLink(proof.link)] : []),
      '    </details>',
    ] : []),
    '  </div>',
    ...(entry.gallery ? [renderGallery(id, entry.gallery)] : []),
    '</article>',
  ].join('\n');
}

function renderComparison({ caption, columns, rows, source }) {
  return [
    '<table class="project-comparison">',
    '<caption>' + escapeHtml(caption) + '</caption>',
    '<thead><tr>' + columns.map((label) => '<th scope="col">' + escapeHtml(label) + '</th>').join('') + '</tr></thead>',
    '<tbody>' + rows.map(([label, ...values]) =>
      '<tr><th scope="row">' + escapeHtml(label) + '</th>' +
      values.map((value) => '<td>' + escapeHtml(value) + '</td>').join('') + '</tr>'
    ).join('') + '</tbody></table>',
    ...(source ? [renderLink(source)] : []),
  ].join('\n');
}

function renderEducation(education) {
  return education.map(({ degree, school, dates, detail }) => [
    '<div class="education-entry">',
    '  <h4>' + escapeHtml(degree) + '</h4>',
    '  <p>' + escapeHtml(school) + '</p>',
    '  <p class="dates">' + escapeHtml(dates) + (detail ? ' · ' + escapeHtml(detail) : '') + '</p>',
    '</div>',
  ].join('\n')).join('\n');
}

function renderSkills(skills) {
  return skills.map(({ label, items }) => [
    '<div class="skill-group">',
    '  <h4>' + escapeHtml(label) + '</h4>',
    '  ' + renderList(items, 'tool-list'),
    '</div>',
  ].join('\n')).join('\n');
}

const [template, background, entries] = await Promise.all([
  readFile(file('templates/index.html'), 'utf8'),
  readJson('content/background.json'),
  Promise.all(experienceOrder.map((id) => readJson('content/experiences/' + id + '.json'))),
]);
const reel = entries.find(entry => entry.reel).reel;
const game = entries[experienceOrder.indexOf('adaptive-zero')];
const html = template
  .replace('<!-- GAME_LINK -->', () => game.link ? renderLink({ ...game.link, label: game.title }) : escapeHtml(game.title))
  .replace('<!-- HERO_REEL -->', () => renderMedia(reel, 'hero-reel'))
  .replace('<!-- REEL_POSTER -->', () => mediaPath(reel.video + '.webp').slice(1))
  .replace('<!-- EXPERIENCE_ROWS -->', () => entries.map((entry, index) => renderExperience(experienceOrder[index], entry)).join('\n'))
  .replace('<!-- EDUCATION_ROWS -->', () => renderEducation(background.education))
  .replace('<!-- SKILL_GROUPS -->', () => renderSkills(background.skills));

for (const item of media.values()) {
  if (item.related && !media.get(item.related)?.video) {
    throw new Error('Missing related video: ' + item.related);
  }
}
await mkdir(file('dist/'), { recursive: true });
await cp(file('public/'), file('dist/'), { recursive: true });
await writeFile(file('dist/index.html'), html, 'utf8');
console.log('Built portfolio with ' + entries.length + ' experience entries.');
