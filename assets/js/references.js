// Match filter buttons to the themes in the source records.
const records = window.references;
const topics = {
  All: [],
  Leadership: ['Trusted leadership'],
  Analysis: ['Finance transformation', 'Commercial strategy'],
  Communication: ['Stakeholder influence'],
  Mentoring: ['Developing others']
};

// Reader layout and selection.
const people = document.querySelector('#people');
const preview = document.querySelector('#preview');
const filters = document.querySelector('#filters');
const mobile = matchMedia('(max-width: 950px)');
let pinned;
let selected;

// Insert text without interpreting it as HTML.
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Show the selected source alongside the list or under its mobile row.
function show(person) {
  if (selected === person) return;
  selected = person;
  const row = people.querySelector('[data-id="' + person.id + '"]');
  people.querySelector('.selected')?.classList.remove('selected');
  row.classList.add('selected');
  if (mobile.matches) row.after(preview);
  preview.scrollTop = 0;
  preview.replaceChildren(element('h2', person.name), element('p', person.role),
    element('blockquote', '“' + person.quote + '”'));
  // LinkedIn provides a section link. Keep written letters distinct.
  const sources = element('div', '', 'reference-sources');
  for (const source of person.sources) {
    if (source === 'LinkedIn') {
      const link = element('a', 'View recommendations on LinkedIn ↗');
      link.href = 'https://www.linkedin.com/in/mohammedafhussain/details/recommendations/';
      link.target = '_blank';
      link.rel = 'noopener';
      sources.append(link);
    } else {
      sources.append(element('span', source));
    }
  }
  preview.append(sources);

  // A single source can have multiple letters.
  for (const entry of person.texts) {
    const details = element('details');
    details.append(element('summary', entry.title), element('p', entry.text, 'letter'));
    details.addEventListener('toggle', () => {
      if (details.open && details.isConnected) pin(person);
    });
    preview.append(details);
  }
  const release = element('button', 'Unpin preview', 'unpin');
  release.hidden = !pinned;
  release.onclick = unpin;
  preview.append(release);
}

// Keep a chosen preview open while browsing other names.
function pin(person) {
  pinned = person;
  show(person);
  preview.querySelector('.unpin').hidden = false;
  for (const row of people.querySelectorAll('.person')) {
    row.setAttribute('aria-pressed', String(row.dataset.id === person.id));
  }
}

function unpin() {
  pinned = null;
  preview.querySelector('.unpin').hidden = true;
  people.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
}

// Rebuild the matching rows and select the first result.
function filter(topic) {
  pinned = null;
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.textContent === topic));
  }
  const matches = records.filter(person => topic === 'All' ||
    person.themes.some(theme => topics[topic].includes(theme)));
  people.replaceChildren();
  for (const person of matches) {
    const { skill, excerpt } = person;
    const row = element('button', '', 'person');
    row.dataset.id = person.id;
    row.setAttribute('aria-pressed', 'false');
    row.setAttribute('aria-controls', 'preview');
    const info = element('span');
    info.append(element('strong', person.name), element('span', skill, 'badge'),
      element('span', person.role, 'role'), element('em', '“' + excerpt + '”'));
    row.append(element('span', person.initials, 'initials'), info);
    const peek = () => { if (!mobile.matches && !pinned) show(person); };
    row.onmouseenter = peek;
    row.onfocus = peek;
    row.onclick = () => { if (pinned === person) unpin(); else pin(person); };
    people.append(row);
  }
  selected = null;
  show(matches[0]);
}

// Build the filter controls once.
for (const topic of Object.keys(topics)) {
  const button = element('button', topic, 'pill');
  button.onclick = () => filter(topic);
  filters.append(button);
}
mobile.onchange = () => {
  const anchor = mobile.matches ? people.querySelector('.selected') : people;
  anchor.after(preview);
};
filter('All');

// Count both kinds of recommendation.
const entries = records.flatMap(person => person.texts);
const linked = entries.filter(entry => entry.title.includes('LinkedIn')).length;
document.querySelector('#counts').textContent =
  records.length + ' sources · ' + linked + ' LinkedIn recommendations · ' + (entries.length - linked) + ' written references';

// Only build the complete portfolio when the browser prints it.
const printed = document.querySelector('#printed');
window.addEventListener('beforeprint', () => {
  printed.replaceChildren();
  for (const person of records) {
    printed.append(element('h2', person.name), element('p', person.role));
    for (const entry of person.texts) {
      printed.append(element('h3', entry.title), element('p', entry.text, 'letter'));
    }
  }
});
window.addEventListener('afterprint', () => printed.replaceChildren());
document.querySelector('#print').onclick = () => window.print();