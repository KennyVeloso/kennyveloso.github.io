import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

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
  return '<a class="text-link" href="' + escapeHtml(link.url) + '">' + escapeHtml(link.label) + '</a>';
}

function renderPreview(id, preview) {
  for (const [path, extension] of [[preview.video, 'mp4'], [preview.poster, 'webp']]) {
    if (!new RegExp('^assets/previews/[a-z0-9-]+\\.' + extension + '$').test(path)) {
      throw new Error('Preview assets must be local files in public/assets/previews.');
    }
  }
  return [
    '    <figure class="project-preview" id="' + id + '-preview">',
    '      <video controls playsinline preload="none" width="' + preview.width + '" height="' + preview.height + '"',
    '        poster="./' + escapeHtml(preview.poster) + '" aria-labelledby="' + id + '-preview-title" aria-describedby="' + id + '-preview-caption">',
    '        <source src="./' + escapeHtml(preview.video) + '" type="video/mp4">',
    '        <a href="./' + escapeHtml(preview.video) + '">Open video</a>',
    '      </video>',
    '      <figcaption>',
    '        <strong id="' + id + '-preview-title">' + escapeHtml(preview.title) + '</strong>',
    '        <p id="' + id + '-preview-caption">' + escapeHtml(preview.caption) + '</p>',
    '      </figcaption>',
    '    </figure>',
  ].join('\n');
}

function renderExperience(id, entry) {
  const proof = entry.proof;
  return [
    '<article class="experience-row" id="' + id + '" aria-labelledby="' + id + '-title">',
    '  <div class="experience-meta">',
    '    <p class="label">' + escapeHtml(entry.category) + '</p>',
    '    <h3 id="' + id + '-title">' + escapeHtml(entry.title) + '</h3>',
    '    <p class="experience-role">' + escapeHtml(entry.role) + '</p>',
    '    <p class="dates">' + escapeHtml(entry.dates) + '</p>',
    ...(entry.description ? ['    <p class="project-description">' + escapeHtml(entry.description) + '</p>'] : []),
    ...(entry.preview ? [renderPreview(id, entry.preview)] : []),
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
const html = template
  .replace('<!-- EXPERIENCE_ROWS -->', () => entries.map((entry, index) => renderExperience(experienceOrder[index], entry)).join('\n'))
  .replace('<!-- EDUCATION_ROWS -->', () => renderEducation(background.education))
  .replace('<!-- SKILL_GROUPS -->', () => renderSkills(background.skills));

await mkdir(file('dist/'), { recursive: true });
await cp(file('public/'), file('dist/'), { recursive: true });
await writeFile(file('dist/index.html'), html, 'utf8');
console.log('Built portfolio with ' + entries.length + ' experience entries.');
